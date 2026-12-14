import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { SCHEMA_LIMITS } from '../types/campus';

const mediaCache = new Map<string, string>();

export function getCachedMedia(assetId: string): string | undefined {
  return mediaCache.get(assetId);
}

export function setCachedMedia(assetId: string, dataUrl: string): void {
  mediaCache.set(assetId, dataUrl);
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

export function compressCanvasToDataUrl(
  canvas: HTMLCanvasElement,
  options: { quality: number; preserveAlpha?: boolean }
): { dataUrl: string; mimeType: string } {
  const targetMime = options.preserveAlpha ? 'image/png' : 'image/webp';
  let dataUrl = canvas.toDataURL(targetMime, options.quality);

  if (dataUrl.length > SCHEMA_LIMITS.maxInlineDataUrlLength - 20000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.76);
  }

  if (dataUrl.length > SCHEMA_LIMITS.maxInlineDataUrlLength - 10000) {
    const smallerCanvas = document.createElement('canvas');
    smallerCanvas.width = Math.max(1, Math.round(canvas.width * 0.72));
    smallerCanvas.height = Math.max(1, Math.round(canvas.height * 0.72));
    const sCtx = smallerCanvas.getContext('2d');
    if (sCtx) {
      sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
      dataUrl = smallerCanvas.toDataURL('image/jpeg', 0.7);
    }
  }

  if (dataUrl.length > SCHEMA_LIMITS.maxInlineDataUrlLength) {
    throw new Error('Image is still too large after compression. Please pick a smaller file.');
  }

  return {
    dataUrl,
    mimeType: dataUrl.startsWith('data:image/png')
      ? 'image/png'
      : dataUrl.startsWith('data:image/webp')
        ? 'image/webp'
        : 'image/jpeg',
  };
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
 * strictly below the Firestore document safety cap.
 */
export async function compressImageFile(
  file: File,
  options: { maxDim: number; quality: number; preserveAlpha?: boolean }
): Promise<{ dataUrl: string; mimeType: string }> {
  if (!isValidImageFile(file)) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to decode the selected image file.'));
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
    ctx.drawImage(img, 0, 0, width, height);

    return compressCanvasToDataUrl(canvas, {
      quality: options.quality,
      preserveAlpha: options.preserveAlpha,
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
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read selected video file.'));
    reader.readAsDataURL(file);
  });
}

async function compressVideoForFirestore(
  file: File,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error(
      'This browser cannot compress large videos for static hosting. Please pick a video under 3 MB or paste a YouTube / Google Drive link.'
    );
  }

  const preferredMime = ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp8', 'video/webm'].find(
    (m) => MediaRecorder.isTypeSupported(m)
  );
  if (!preferredMime) {
    throw new Error(
      'Video compression is unsupported in this browser. Please upload a clip under 3 MB or paste a video link.'
    );
  }

  const objUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = false;
  video.volume = 1;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = objUrl;

  let audioCtx: AudioContext | null = null;

  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('Unable to decode video for upload.'));
    });

    const durationSec = Math.max(1, Number.isFinite(video.duration) ? video.duration : 15);
    const maxSec = Math.min(durationSec, 45);
    const scale = Math.min(1, 540 / Math.max(video.videoWidth || 540, video.videoHeight || 540));
    const width = Math.max(2, Math.round(((video.videoWidth || 480) * scale) / 2) * 2);
    const height = Math.max(2, Math.round(((video.videoHeight || 640) * scale) / 2) * 2);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas video processing is unavailable.');
    }

    const canvasStream = canvas.captureStream(24);
    const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    // Preserve original audio silently during re-encoding when supported
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          await audioCtx.resume().catch(() => {});
        }
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        dest.stream.getAudioTracks().forEach((track) => combinedTracks.push(track));
      } else {
        video.muted = true;
      }
    } catch {
      video.muted = true;
    }

    const stream = new MediaStream(combinedTracks);
    const targetBitsPerSec = Math.max(
      140_000,
      Math.min(750_000, Math.floor((2_200_000 * 8) / maxSec))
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
      recorder.onstop = () => resolve(new Blob(parts, { type: 'video/webm' }));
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
      await video.play();
    } catch {
      video.muted = true;
      await video.play();
    }
    rafId = requestAnimationFrame(drawFrame);

    await new Promise<void>((resolve) => {
      const checkStop = () => {
        if (video.ended || video.currentTime >= maxSec) {
          resolve();
        } else {
          setTimeout(checkStop, 120);
        }
      };
      video.onended = () => resolve();
      checkStop();
    });

    cancelAnimationFrame(rafId);
    video.pause();
    if (recorder.state !== 'inactive') recorder.stop();
    const outBlob = await donePromise;
    if (outBlob.size > 3_100_000) {
      throw new Error(
        'Video is still larger than 3 MB after optimization. Please upload a shorter clip or paste a YouTube / Google Drive link.'
      );
    }
    return outBlob;
  } finally {
    if (audioCtx) {
      void audioCtx.close().catch(() => {});
    }
    URL.revokeObjectURL(objUrl);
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
    targetBlob = await compressVideoForFirestore(file, onProgress);
    mimeType = 'video/webm';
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
    const batch = writeBatch(db);
    batch.set(doc(db, 'mediaAssets', assetId), {
      id: assetId,
      ownerUid,
      mimeType: mimeType.slice(0, 80),
      kind: 'video',
      isChunked: true,
      chunkCount,
      inlineDataUrl: '',
      createdAt: serverTimestamp(),
    });

    for (let i = 0; i < chunkCount; i++) {
      const part = dataUrl.slice(i * chunkSize, (i + 1) * chunkSize);
      batch.set(doc(db, 'mediaAssets', assetId, 'chunks', String(i)), {
        assetId,
        index: i,
        ownerUid,
        data: part,
      });
    }

    onProgress?.(90);
    await batch.commit();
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

/**
 * Uploads a campus reel video: uses the Express streaming endpoint when available
 * (unlimited video size), and seamlessly falls back to chunked Firestore mediaAssets
 * on static hosts (e.g. Vercel).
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

  const token = await user.getIdToken();
  const mimeType = inferVideoMimeType(file);

  let initRes: Response | null = null;
  let initParsed: { isJson: boolean; data: { videoId?: string; error?: string } | null } = {
    isJson: false,
    data: null,
  };

  try {
    initRes = await fetch('/api/videos/init', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mimeType }),
    });
    initParsed = await safeReadVideoJson<{ videoId?: string; error?: string }>(initRes);
  } catch {
    initRes = null;
  }

  // Fallback to Firestore chunked video storage when running on static hosting
  if (!initRes || !initParsed.isJson || initRes.status === 404 || initRes.status >= 502) {
    const mediaAssetId = await uploadVideoAssetToFirestore(ownerUid, file, onProgress);
    return { mode: 'firestore', mediaAssetId };
  }

  if (!initRes.ok || !initParsed.data?.videoId) {
    throw new Error(initParsed.data?.error || 'Could not start video upload.');
  }

  const videoId = initParsed.data.videoId;
  const chunkBytes = 2 * 1024 * 1024; // 2 MB per chunk
  const totalBytes = Math.max(1, file.size);
  let offset = 0;

  onProgress?.(2);

  while (offset < file.size) {
    const end = Math.min(offset + chunkBytes, file.size);
    const slice = file.slice(offset, end);
    const buf = await slice.arrayBuffer();

    const chunkRes = await fetch(`/api/videos/chunk/${encodeURIComponent(videoId)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/octet-stream',
        Authorization: `Bearer ${token}`,
      },
      body: buf,
    });

    if (!chunkRes.ok) {
      const errParsed = await safeReadVideoJson<{ error?: string }>(chunkRes);
      throw new Error(errParsed.data?.error || 'Video upload interrupted.');
    }

    offset = end;
    const pct = Math.min(96, Math.round((offset / totalBytes) * 95));
    onProgress?.(pct);
  }

  const completeRes = await fetch(`/api/videos/complete/${encodeURIComponent(videoId)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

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
    const token = await user.getIdToken();
    await fetch(`/api/videos/${encodeURIComponent(videoId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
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
    await batch.commit();
    setCachedMedia(assetId, compressed.dataUrl);
    return assetId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadMediaAssetUrl(assetId: string): Promise<string> {
  if (!assetId) return '';
  const cached = getCachedMedia(assetId);
  if (cached) return cached;

  const path = `mediaAssets/${assetId}`;
  try {
    const snap = await getDoc(doc(db, 'mediaAssets', assetId));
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
        getDoc(doc(db, 'mediaAssets', assetId, 'chunks', String(i))).then((cSnap) =>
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
