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

/**
 * Compresses an uploaded image or icon via Canvas into a compact WebP/PNG/JPEG data URL
 * strictly below the Firestore document safety cap.
 */
export async function compressImageFile(
  file: File,
  options: { maxDim: number; quality: number; preserveAlpha?: boolean }
): Promise<{ dataUrl: string; mimeType: string }> {
  if (!file.type.startsWith('image/')) {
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

    const targetMime = options.preserveAlpha ? 'image/png' : 'image/webp';
    let dataUrl = canvas.toDataURL(targetMime, options.quality);

    if (dataUrl.length > SCHEMA_LIMITS.maxInlineDataUrlLength - 20000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.72);
    }

    if (dataUrl.length > SCHEMA_LIMITS.maxInlineDataUrlLength - 10000) {
      const smallerCanvas = document.createElement('canvas');
      smallerCanvas.width = Math.max(1, Math.round(width * 0.7));
      smallerCanvas.height = Math.max(1, Math.round(height * 0.7));
      const sCtx = smallerCanvas.getContext('2d');
      if (sCtx) {
        sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
        dataUrl = smallerCanvas.toDataURL('image/jpeg', 0.68);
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
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

/**
 * Streams a video file of ANY size to the backend server in 2 MB binary chunks
 * with real-time progress reporting.
 */
export async function uploadUnlimitedVideoFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!file.type.startsWith('video/')) {
    throw new Error('Please choose a valid video file (MP4, WebM, MOV, MKV, or OGG).');
  }
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first to upload videos.');
  }

  const token = await user.getIdToken();
  const mimeType = file.type.toLowerCase().split(';')[0] || 'video/mp4';

  const initRes = await fetch('/api/videos/init', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ mimeType }),
  });

  if (!initRes.ok) {
    const errBody = (await initRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'Could not start video upload.');
  }

  const { videoId } = (await initRes.json()) as { videoId: string };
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
      const errBody = (await chunkRes.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error || 'Video upload interrupted.');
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

  if (!completeRes.ok) {
    const errBody = (await completeRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'Could not finalize video.');
  }

  const completed = (await completeRes.json()) as { streamUrl: string };
  onProgress?.(100);
  return completed.streamUrl;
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
          embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0`,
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
