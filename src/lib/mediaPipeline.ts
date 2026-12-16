import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, withTimeout } from './firebase';
import { SCHEMA_LIMITS } from '../types/campus';

const mediaCache = new Map<string, string>();
const inFlightMediaLoads = new Map<string, Promise<string>>();

const IDB_NAME = 'misc-book-media-cache-v1';
const IDB_STORE = 'assets';
const IDB_MAX_ENTRIES = 180;

interface StoredMediaEntry {
  assetId: string;
  dataUrl: string;
  savedAt: number;
}

let idbPromise: Promise<IDBDatabase | null> | null = null;

function openMediaDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (idbPromise) return idbPromise;

  idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const dbInst = req.result;
        if (!dbInst.objectStoreNames.contains(IDB_STORE)) {
          const store = dbInst.createObjectStore(IDB_STORE, { keyPath: 'assetId' });
          store.createIndex('savedAt', 'savedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return idbPromise;
}

async function idbGetMedia(assetId: string): Promise<string | undefined> {
  const idb = await openMediaDb();
  if (!idb) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = idb.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(assetId);
      req.onsuccess = () => {
        const entry = req.result as StoredMediaEntry | undefined;
        resolve(entry?.dataUrl);
      };
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function idbSetMedia(assetId: string, dataUrl: string): Promise<void> {
  const idb = await openMediaDb();
  if (!idb) return;
  try {
    const tx = idb.transaction(IDB_STORE, 'readwrite');
    const store = tx.objectStore(IDB_STORE);
    store.put({ assetId, dataUrl, savedAt: Date.now() } satisfies StoredMediaEntry);

    const countReq = store.count();
    countReq.onsuccess = () => {
      if (countReq.result > IDB_MAX_ENTRIES) {
        const excess = countReq.result - IDB_MAX_ENTRIES;
        const idx = store.index('savedAt');
        let deleted = 0;
        const cursorReq = idx.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (cursor && deleted < excess) {
            cursor.delete();
            deleted += 1;
            cursor.continue();
          }
        };
      }
    };
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getCachedMedia(assetId: string): string | undefined {
  return mediaCache.get(assetId);
}

export function setCachedMedia(assetId: string, dataUrl: string): void {
  mediaCache.set(assetId, dataUrl);
  void idbSetMedia(assetId, dataUrl);
}

export function generateSafeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'avif', 'heic', 'heif']);

export function isValidImageFile(file: File): boolean {
  if (file.type && file.type.toLowerCase().startsWith('image/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return IMAGE_EXTENSIONS.has(ext);
}

function drawOnWhiteBackground(source: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  const ctx = canvas.getContext('2d');
  if (!ctx) return source;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function compressCanvasToDataUrl(
  canvas: HTMLCanvasElement,
  options: { quality: number; preserveAlpha?: boolean; targetMaxLength?: number }
): { dataUrl: string; mimeType: string } {
  const safeLimit = Math.min(
    SCHEMA_LIMITS.maxInlineDataUrlLength - 15000,
    options.targetMaxLength ?? 175_000
  );
  const targetMime = options.preserveAlpha ? 'image/png' : 'image/webp';
  let dataUrl = canvas.toDataURL(targetMime, options.quality);

  // Safari/WebKit returns PNG when WebP encoding is unsupported — prefer compact JPEG for photos
  if (!options.preserveAlpha && dataUrl.startsWith('data:image/png')) {
    dataUrl = canvas.toDataURL('image/jpeg', options.quality);
  }

  if (dataUrl.length <= safeLimit) {
    return {
      dataUrl,
      mimeType: dataUrl.startsWith('data:image/png')
        ? 'image/png'
        : dataUrl.startsWith('data:image/webp')
          ? 'image/webp'
          : 'image/jpeg',
    };
  }

  // Try WebP at lower quality steps before downscaling
  if (!options.preserveAlpha) {
    for (const q of [Math.min(0.68, options.quality - 0.08), 0.56]) {
      const probe = canvas.toDataURL('image/webp', q);
      if (probe.startsWith('data:image/webp') && probe.length <= safeLimit) {
        return { dataUrl: probe, mimeType: 'image/webp' };
      }
    }
  }

  // Fallback progressive JPEG passes across strictly shrinking scale steps
  const estimatedRatio = safeLimit / Math.max(1, dataUrl.length);
  const startScale = estimatedRatio < 0.45 ? Math.max(0.42, Math.sqrt(estimatedRatio) * 1.1) : 0.82;
  const scales = [
    startScale,
    Math.min(0.62, startScale * 0.72),
    Math.min(0.44, startScale * 0.48),
    0.3,
    0.2,
  ];
  const qualities = [Math.min(0.74, options.quality), 0.62, 0.5];

  for (const scale of scales) {
    const targetW = Math.max(1, Math.round(canvas.width * scale));
    const targetH = Math.max(1, Math.round(canvas.height * scale));
    const workCanvas = drawOnWhiteBackground(canvas, targetW, targetH);

    for (const q of qualities) {
      dataUrl = workCanvas.toDataURL('image/jpeg', q);
      if (dataUrl.length <= safeLimit) {
        return { dataUrl, mimeType: 'image/jpeg' };
      }
    }
  }

  if (dataUrl.length <= SCHEMA_LIMITS.maxInlineDataUrlLength) {
    return { dataUrl, mimeType: 'image/jpeg' };
  }

  throw new Error('Image is too large even after compression. Please pick another photo.');
}

export function cropImageToDataUrl(
  source: HTMLImageElement | HTMLCanvasElement,
  crop: {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
    outputWidth: number;
    outputHeight: number;
    quality?: number;
  }
): { dataUrl: string; mimeType: string } {
  const canvas = document.createElement('canvas');
  canvas.width = crop.outputWidth;
  canvas.height = crop.outputHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas image processing is unavailable in this browser.');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    source,
    crop.sx,
    crop.sy,
    crop.sw,
    crop.sh,
    0,
    0,
    crop.outputWidth,
    crop.outputHeight
  );
  return compressCanvasToDataUrl(canvas, { quality: crop.quality ?? 0.84 });
}

/**
 * Compresses an uploaded image or icon via Canvas into a compact WebP/PNG/JPEG data URL
 * strictly below the Firestore document safety cap. Uses createImageBitmap first for EXIF accuracy
 * and low memory footprint on high-resolution mobile cameras.
 */
export async function compressImageFile(
  file: File,
  options: { maxDim: number; quality: number; preserveAlpha?: boolean; targetMaxLength?: number }
): Promise<{ dataUrl: string; mimeType: string }> {
  if (!isValidImageFile(file)) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }

  if (typeof createImageBitmap === 'function') {
    let bitmap: ImageBitmap | null = null;
    try {
      bitmap = await withTimeout(
        createImageBitmap(file),
        12_000,
        'Image decoding timed out. Please try a smaller photo.'
      );
      const scale = Math.min(1, options.maxDim / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas image processing is unavailable.');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bitmap, 0, 0, width, height);
      return compressCanvasToDataUrl(canvas, {
        quality: options.quality,
        preserveAlpha: options.preserveAlpha,
        targetMaxLength: options.targetMaxLength,
      });
    } catch {
      // Fall through to <img> decoding below if createImageBitmap is unsupported or times out
    } finally {
      bitmap?.close();
    }
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      const timer = window.setTimeout(
        () => reject(new Error('Image took too long to load. Please try another photo.')),
        12_000
      );
      el.onload = () => {
        window.clearTimeout(timer);
        resolve(el);
      };
      el.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('Unable to decode the selected image file.'));
      };
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, options.maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas image processing is unavailable in this browser.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);

    return compressCanvasToDataUrl(canvas, {
      quality: options.quality,
      preserveAlpha: options.preserveAlpha,
      targetMaxLength: options.targetMaxLength,
    });
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

async function safeReadVideoJson<T>(res: Response): Promise<{
  isJson: boolean;
  data: T | null;
}> {
  const raw = await res.text();
  if (!raw) return { isJson: false, data: null };
  try {
    return { isJson: true, data: JSON.parse(raw) as T };
  } catch {
    return { isJson: false, data: null };
  }
}

const VIDEO_EXT_MIME_MAP: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mkv: 'video/x-matroska',
  ogg: 'video/ogg',
  ogv: 'video/ogg',
  '3gp': 'video/3gpp',
  avi: 'video/x-msvideo',
  mpeg: 'video/mpeg',
  mpg: 'video/mpeg',
};

export function isValidVideoFile(file: File): boolean {
  if (file.type && file.type.toLowerCase().startsWith('video/')) return true;
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return ext in VIDEO_EXT_MIME_MAP;
}

export function inferVideoMimeType(file: File): string {
  const raw = (file.type || '').toLowerCase().split(';')[0].trim();
  if (raw.startsWith('video/')) {
    if (raw === 'video/x-m4v' || raw === 'video/m4v') return 'video/mp4';
    return raw;
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  return VIDEO_EXT_MIME_MAP[ext] || 'video/mp4';
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return withTimeout(
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read selected video file.'));
      reader.readAsDataURL(file);
    }),
    12_000,
    'Reading selected video timed out.'
  );
}

function pickSupportedRecorderMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = [
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4;codecs=avc1,mp4a.40.2',
    'video/mp4',
  ];
  return candidates.find((m) => {
    try {
      return MediaRecorder.isTypeSupported(m);
    } catch {
      return false;
    }
  });
}

async function encodeVideoPass(
  file: File,
  preferredMime: string,
  params: { maxDim: number; fps: number; maxSecLimit: number; targetBytes: number },
  onProgress?: (percent: number) => void
): Promise<{ blob: Blob; mimeType: string }> {
  const objUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = false;
  video.volume = 1;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = objUrl;

  let audioCtx: AudioContext | null = null;
  const cleanMime = preferredMime.split(';')[0] || 'video/webm';

  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(
        () => reject(new Error('Timed out reading video metadata.')),
        12_000
      );
      video.onloadedmetadata = () => {
        window.clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('Unable to decode this video format in the browser.'));
      };
    });

    const durationSec = Math.max(1, Number.isFinite(video.duration) ? video.duration : 15);
    const maxSec = Math.min(durationSec, params.maxSecLimit);
    const scale = Math.min(1, params.maxDim / Math.max(video.videoWidth || 480, video.videoHeight || 640));
    const width = Math.max(2, Math.round(((video.videoWidth || 480) * scale) / 2) * 2);
    const height = Math.max(2, Math.round(((video.videoHeight || 640) * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas video processing is unavailable.');
    }

    const canvasStream = canvas.captureStream(params.fps);
    const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    // Preserve audio cleanly without blocking if AudioContext.resume() stalls outside a gesture
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          await Promise.race([
            audioCtx.resume().catch(() => {}),
            new Promise<void>((r) => window.setTimeout(r, 350)),
          ]);
        }
        if (audioCtx.state === 'running') {
          const source = audioCtx.createMediaElementSource(video);
          const dest = audioCtx.createMediaStreamDestination();
          source.connect(dest);
          dest.stream.getAudioTracks().forEach((track) => combinedTracks.push(track));
        } else {
          video.muted = true;
        }
      } else {
        video.muted = true;
      }
    } catch {
      video.muted = true;
    }

    const stream = new MediaStream(combinedTracks);
    const targetBitsPerSec = Math.max(
      130_000,
      Math.min(700_000, Math.floor((params.targetBytes * 8) / maxSec))
    );
    const recorder = new MediaRecorder(stream, {
      mimeType: preferredMime,
      videoBitsPerSecond: targetBitsPerSec,
    });
    const parts: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) parts.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(parts, { type: cleanMime }));
      recorder.onerror = () => reject(new Error('Video compression failed.'));
    });

    let rafId = 0;
    const drawFrame = () => {
      if (video.paused || video.ended || video.currentTime >= maxSec) return;
      ctx.drawImage(video, 0, 0, width, height);
      const pct = Math.min(68, 5 + Math.round((video.currentTime / maxSec) * 63));
      onProgress?.(pct);
      rafId = requestAnimationFrame(drawFrame);
    };

    recorder.start(250);
    try {
      await withTimeout(video.play(), 4_000, 'Video playback timed out.');
    } catch {
      video.muted = true;
      await withTimeout(video.play(), 4_000, 'Could not start video processing.');
    }
    rafId = requestAnimationFrame(drawFrame);

    await new Promise<void>((resolve) => {
      let finished = false;
      const safetyTimer = window.setTimeout(() => {
        if (!finished) {
          finished = true;
          resolve();
        }
      }, Math.round(maxSec * 1450) + 8000);

      const finish = () => {
        if (finished) return;
        finished = true;
        window.clearTimeout(safetyTimer);
        resolve();
      };

      const checkStop = () => {
        if (finished) return;
        if (video.ended || video.currentTime >= maxSec) {
          finish();
        } else {
          setTimeout(checkStop, 120);
        }
      };
      video.onended = finish;
      checkStop();
    });

    cancelAnimationFrame(rafId);
    video.pause();
    if (recorder.state !== 'inactive') recorder.stop();
    const outBlob = await donePromise;
    return { blob: outBlob, mimeType: cleanMime };
  } finally {
    if (audioCtx) {
      void audioCtx.close().catch(() => {});
    }
    URL.revokeObjectURL(objUrl);
  }
}

async function compressVideoForFirestore(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{ blob: Blob; mimeType: string }> {
  const preferredMime = pickSupportedRecorderMime();
  if (!preferredMime) {
    throw new Error(
      'This browser cannot compress large videos for static hosting. Please pick a video under 3 MB or paste a YouTube / Google Drive link.'
    );
  }

  const pass1 = await encodeVideoPass(
    file,
    preferredMime,
    { maxDim: 540, fps: 22, maxSecLimit: 40, targetBytes: 1_850_000 },
    onProgress
  );
  if (pass1.blob.size <= 3_000_000) {
    return pass1;
  }

  // Second lighter pass if MediaRecorder overshot the 3 MB ceiling
  onProgress?.(12);
  const pass2 = await encodeVideoPass(
    file,
    preferredMime,
    { maxDim: 380, fps: 18, maxSecLimit: 26, targetBytes: 1_350_000 },
    onProgress
  );
  if (pass2.blob.size <= 3_050_000) {
    return pass2;
  }

  throw new Error(
    'Video is still larger than 3 MB after optimization. Please trim it slightly or paste a YouTube / Google Drive link.'
  );
}

async function commitBatchWithRetry(
  commitFn: () => Promise<void>,
  timeoutMs = 25_000,
  timeoutMessage = 'Upload timed out. Please try again.'
): Promise<void> {
  try {
    await withTimeout(commitFn(), timeoutMs, timeoutMessage);
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('quota') || msg.includes('offline')) {
      throw err;
    }
    await new Promise((r) => setTimeout(r, 500));
    await withTimeout(commitFn(), timeoutMs, timeoutMessage);
  }
}

export async function uploadVideoAssetToFirestore(
  ownerUid: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  onProgress?.(5);
  let targetBlob: Blob = file;
  let mimeType = inferVideoMimeType(file);

  // Firestore allows up to 8 chunks * ~510 KB base64 chars (~3.05 MB raw binary)
  if (file.size > 3_050_000) {
    const compressed = await compressVideoForFirestore(file, onProgress);
    targetBlob = compressed.blob;
    mimeType = compressed.mimeType;
  }

  onProgress?.(72);
  const dataUrl = await readFileAsDataUrl(targetBlob);
  const chunkSize = 510_000;
  const chunkCount = Math.ceil(dataUrl.length / chunkSize);
  if (chunkCount > 8) {
    throw new Error(
      'Video exceeds static storage limit (3 MB). Try a shorter clip or paste a YouTube / Google Drive link.'
    );
  }

  const assetId = generateSafeId('vid');
  const path = `mediaAssets/${assetId}`;
  try {
    // Batch 1: Parent doc + first chunk (keeps each network write ~510 KB–1 MB on mobile connections)
    const firstBatch = writeBatch(db);
    firstBatch.set(doc(db, 'mediaAssets', assetId), {
      id: assetId,
      ownerUid,
      mimeType: mimeType.slice(0, 80),
      kind: 'video',
      isChunked: true,
      chunkCount,
      inlineDataUrl: '',
      createdAt: serverTimestamp(),
    });
    if (chunkCount > 0) {
      firstBatch.set(doc(db, 'mediaAssets', assetId, 'chunks', '0'), {
        assetId,
        index: 0,
        ownerUid,
        data: dataUrl.slice(0, chunkSize),
      });
    }
    onProgress?.(78);
    await commitBatchWithRetry(() => firstBatch.commit());

    // Remaining chunks in compact batches of 2 chunks (~1 MB per request)
    for (let i = 1; i < chunkCount; i += 2) {
      const nextBatch = writeBatch(db);
      for (let j = i; j < Math.min(i + 2, chunkCount); j++) {
        nextBatch.set(doc(db, 'mediaAssets', assetId, 'chunks', String(j)), {
          assetId,
          index: j,
          ownerUid,
          data: dataUrl.slice(j * chunkSize, (j + 1) * chunkSize),
        });
      }
      await commitBatchWithRetry(() => nextBatch.commit());
      const pct = 78 + Math.round(((Math.min(i + 2, chunkCount)) / chunkCount) * 21);
      onProgress?.(Math.min(99, pct));
    }

    setCachedMedia(assetId, dataUrl);
    onProgress?.(100);
    return assetId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export type ReelUploadResult =
  | { mode: 'server'; streamUrl: string }
  | { mode: 'firestore'; mediaAssetId: string };

const FAST_UPLOAD_MAX_BYTES = 12 * 1024 * 1024; // 12 MB single-request upload
const MULTI_CHUNK_BYTES = 2 * 1024 * 1024; // 2 MB chunks for reliable proxy streaming

function sendBinaryWithProgress(
  method: 'POST' | 'PUT',
  url: string,
  headers: Record<string, string>,
  body: Blob | ArrayBuffer,
  onUploadProgress?: (loaded: number, total: number) => void
): Promise<{ status: number; isJson: boolean; data: Record<string, unknown> | null }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.timeout = 45_000;
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));

    if (xhr.upload && onUploadProgress) {
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && ev.total > 0) {
          onUploadProgress(ev.loaded, ev.total);
        }
      };
    }

    xhr.onload = () => {
      const raw = xhr.responseText || '';
      try {
        const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
        resolve({ status: xhr.status, isJson: parsed !== null, data: parsed });
      } catch {
        resolve({ status: xhr.status, isJson: false, data: null });
      }
    };
    xhr.onerror = () => reject(new Error('Network connection interrupted while uploading.'));
    xhr.ontimeout = () => reject(new Error('Upload timed out. Please try again.'));
    xhr.send(body);
  });
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 12_000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Uploads a campus reel or story video:
 * - For <= 12 MB files, attempts 1 single HTTP request (/api/videos/fast-upload).
 * - Automatically falls back to 2 MB chunked upload (/api/videos/init + /chunk) if fast-upload hits a proxy size/network cap.
 * - Seamlessly falls back to chunked Firestore mediaAssets on static hosts.
 */
export async function uploadCampusReelVideo(
  ownerUid: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<ReelUploadResult> {
  if (!isValidVideoFile(file)) {
    throw new Error('Please choose a valid video file (MP4, WebM, MOV, MKV, or OGG).');
  }
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to upload videos.');
  }

  const token = await withTimeout(
    user.getIdToken(),
    10_000,
    'Authentication token timed out. Please try again.'
  );
  const mimeType = inferVideoMimeType(file);

  onProgress?.(4);

  // Fast path: 1 single HTTP upload for videos up to 12 MB
  if (file.size <= FAST_UPLOAD_MAX_BYTES) {
    try {
      const fastRes = await sendBinaryWithProgress(
        'POST',
        '/api/videos/fast-upload',
        {
          'Content-Type': 'application/octet-stream',
          'x-video-mime': mimeType,
          Authorization: `Bearer ${token}`,
        },
        file,
        (loaded, total) => {
          const pct = Math.min(96, 4 + Math.round((loaded / total) * 92));
          onProgress?.(pct);
        }
      );

      const streamUrl =
        typeof fastRes.data?.streamUrl === 'string' ? fastRes.data.streamUrl : '';
      if (fastRes.status >= 200 && fastRes.status < 300 && streamUrl) {
        onProgress?.(100);
        return { mode: 'server', streamUrl };
      }

      if (fastRes.status === 401 || fastRes.status === 403 || fastRes.status === 400) {
        const errMsg =
          typeof fastRes.data?.error === 'string' ? fastRes.data.error : 'Could not upload video.';
        throw new Error(errMsg);
      }
      // On 404/405/413/5xx/non-JSON, fall through to chunked / Firestore path
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (
        msg &&
        !msg.includes('Network connection interrupted') &&
        !msg.includes('Upload timed out')
      ) {
        throw err;
      }
    }
  }

  let initRes: Response | null = null;
  let initParsed: { isJson: boolean; data: { videoId?: string; error?: string } | null } = {
    isJson: false,
    data: null,
  };

  try {
    initRes = await fetchWithTimeout(
      '/api/videos/init',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mimeType }),
      },
      12_000
    );
    initParsed = await safeReadVideoJson<{ videoId?: string; error?: string }>(initRes);
  } catch {
    initRes = null;
  }

  // Fallback to Firestore chunked video storage when running on static hosting
  if (
    !initRes ||
    !initParsed.isJson ||
    initRes.status === 404 ||
    initRes.status === 405 ||
    initRes.status >= 502
  ) {
    const mediaAssetId = await uploadVideoAssetToFirestore(ownerUid, file, onProgress);
    return { mode: 'firestore', mediaAssetId };
  }

  if (!initRes.ok || !initParsed.data?.videoId) {
    throw new Error(initParsed.data?.error || 'Could not start video upload.');
  }

  const videoId = initParsed.data.videoId;
  const totalBytes = Math.max(1, file.size);
  let offset = 0;

  while (offset < file.size) {
    const end = Math.min(offset + MULTI_CHUNK_BYTES, file.size);
    const slice = file.slice(offset, end);

    let chunkOk = false;
    let lastErrMsg = 'Video upload interrupted.';
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const chunkRes = await sendBinaryWithProgress(
          'PUT',
          `/api/videos/chunk/${encodeURIComponent(videoId)}`,
          {
            'Content-Type': 'application/octet-stream',
            Authorization: `Bearer ${token}`,
          },
          slice,
          (loaded) => {
            const pct = Math.min(95, Math.round(((offset + loaded) / totalBytes) * 95));
            onProgress?.(pct);
          }
        );

        if (chunkRes.status >= 200 && chunkRes.status < 300) {
          chunkOk = true;
          break;
        }
        lastErrMsg =
          typeof chunkRes.data?.error === 'string' ? chunkRes.data.error : lastErrMsg;
        if (chunkRes.status < 500) break;
      } catch {
        // Retry transient network drop
      }
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }

    if (!chunkOk) {
      throw new Error(lastErrMsg);
    }

    offset = end;
    const pct = Math.min(96, Math.round((offset / totalBytes) * 95));
    onProgress?.(pct);
  }

  const completeRes = await fetchWithTimeout(
    `/api/videos/complete/${encodeURIComponent(videoId)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
    20_000
  );

  const completedParsed = await safeReadVideoJson<{ streamUrl?: string; error?: string }>(
    completeRes
  );
  if (!completeRes.ok || !completedParsed.data?.streamUrl) {
    throw new Error(completedParsed.data?.error || 'Could not finalize video.');
  }

  onProgress?.(100);
  return { mode: 'server', streamUrl: completedParsed.data.streamUrl };
}

export async function uploadUnlimitedVideoFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in first to upload videos.');
  const res = await uploadCampusReelVideo(user.uid, file, onProgress);
  return res.mode === 'server' ? res.streamUrl : res.mediaAssetId;
}

export async function deleteServerVideo(streamUrl: string): Promise<void> {
  if (!streamUrl.startsWith('/api/videos/')) return;
  const videoId = streamUrl.slice('/api/videos/'.length).split('?')[0];
  if (!/^[a-zA-Z0-9_-]{6,80}$/.test(videoId)) return;
  const user = auth.currentUser;
  if (!user) return;
  try {
    const token = await withTimeout(user.getIdToken(), 8_000, 'Auth token timed out.');
    await fetchWithTimeout(
      `/api/videos/${encodeURIComponent(videoId)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      },
      10_000
    );
  } catch {
    // Non-blocking server file cleanup
  }
}

export async function uploadImageAsset(
  ownerUid: string,
  kind: 'photo' | 'icon',
  compressed: { dataUrl: string; mimeType: string }
): Promise<string> {
  const assetId = generateSafeId(kind);
  const path = `mediaAssets/${assetId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'mediaAssets', assetId), {
      id: assetId,
      ownerUid,
      mimeType: compressed.mimeType,
      kind,
      isChunked: false,
      chunkCount: 0,
      inlineDataUrl: compressed.dataUrl,
      createdAt: serverTimestamp(),
    });
    await commitBatchWithRetry(
      () => batch.commit(),
      15_000,
      'Photo upload timed out. Please try again.'
    );
    setCachedMedia(assetId, compressed.dataUrl);
    return assetId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

async function fetchMediaAssetFromFirestore(assetId: string): Promise<string> {
  const path = `mediaAssets/${assetId}`;
  try {
    const snap = await withTimeout(
      getDoc(doc(db, 'mediaAssets', assetId)),
      12_000,
      'Loading image timed out.'
    );
    if (!snap.exists()) return '';
    const data = snap.data() as {
      isChunked: boolean;
      chunkCount: number;
      inlineDataUrl: string;
    };

    if (!data.isChunked) {
      if (data.inlineDataUrl) {
        setCachedMedia(assetId, data.inlineDataUrl);
      }
      return data.inlineDataUrl || '';
    }

    const chunkPromises: Promise<string>[] = [];
    for (let i = 0; i < data.chunkCount; i++) {
      chunkPromises.push(
        withTimeout(
          getDoc(doc(db, 'mediaAssets', assetId, 'chunks', String(i))),
          12_000,
          'Loading video chunk timed out.'
        ).then((cSnap) =>
          cSnap.exists() ? String((cSnap.data() as { data: string }).data || '') : ''
        )
      );
    }
    const parts = await Promise.all(chunkPromises);
    const fullUrl = parts.join('');
    if (fullUrl) {
      setCachedMedia(assetId, fullUrl);
    }
    return fullUrl;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function loadMediaAssetUrl(assetId: string): Promise<string> {
  if (!assetId) return Promise.resolve('');
  const memCached = getCachedMedia(assetId);
  if (memCached) return Promise.resolve(memCached);

  const existingPromise = inFlightMediaLoads.get(assetId);
  if (existingPromise) return existingPromise;

  const task = (async () => {
    const diskCached = await idbGetMedia(assetId);
    if (diskCached) {
      mediaCache.set(assetId, diskCached);
      return diskCached;
    }
    return await fetchMediaAssetFromFirestore(assetId);
  })().finally(() => {
    inFlightMediaLoads.delete(assetId);
  });

  inFlightMediaLoads.set(assetId, task);
  return task;
}

export interface ParsedVideoEmbed {
  type: 'youtube' | 'drive' | 'direct' | 'invalid';
  embedUrl: string;
}

export function parseVideoUrl(rawUrl: string): ParsedVideoEmbed {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { type: 'invalid', embedUrl: '' };

  if (/^\/api\/videos\/[a-zA-Z0-9_-]{6,80}$/.test(trimmed)) {
    return { type: 'direct', embedUrl: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (videoId && /^[a-zA-Z0-9_\-]{6,20}$/.test(videoId)) {
        return {
          type: 'youtube',
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0&playsinline=1&enablejsapi=1`,
        };
      }
    }

    if (host.includes('drive.google.com')) {
      const match = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_\-]+)/);
      if (match?.[1]) {
        return {
          type: 'drive',
          embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
        };
      }
    }

    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return {
        type: 'direct',
        embedUrl: trimmed,
      };
    }

    return { type: 'invalid', embedUrl: '' };
  } catch {
    return { type: 'invalid', embedUrl: '' };
  }
}
