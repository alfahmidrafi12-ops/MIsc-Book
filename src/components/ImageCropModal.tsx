import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Loader2,
  Move,
  RotateCw,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { cropImageToDataUrl, isValidImageFile } from '../lib/mediaPipeline';

export type CropMode = 'avatar' | 'cover';

interface ImageCropModalProps {
  open: boolean;
  mode: CropMode;
  file: File | null;
  saving?: boolean;
  onCancel: () => void;
  onConfirm: (compressed: { dataUrl: string; mimeType: string }) => Promise<void> | void;
}

interface LoadedBitmap {
  previewUrl: string;
  width: number;
  height: number;
  element: HTMLImageElement | HTMLCanvasElement;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  open,
  mode,
  file,
  saving = false,
  onCancel,
  onConfirm,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const [bitmap, setBitmap] = useState<LoadedBitmap | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({
    w: mode === 'avatar' ? 280 : 480,
    h: mode === 'avatar' ? 280 : 180,
  });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotating, setRotating] = useState(false);

  // Decode selected File cleanly (handling EXIF orientation & huge mobile photos)
  useEffect(() => {
    if (!open || !file) {
      setBitmap(null);
      setLoadError(null);
      return;
    }

    if (!isValidImageFile(file)) {
      setLoadError('Please select a valid image file (PNG, JPG, WebP, or GIF).');
      setBitmap(null);
      return;
    }

    let cancelled = false;
    let activeObjectUrl: string | null = null;
    setLoadError(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const loadViaImgElement = () => {
      const objectUrl = URL.createObjectURL(file);
      activeObjectUrl = objectUrl;
      const img = new Image();
      img.onload = () => {
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setBitmap({
          previewUrl: objectUrl,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          element: img,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        if (!cancelled) {
          setLoadError('Could not read this image. Please try another JPG or PNG photo.');
          setBitmap(null);
        }
      };
      img.src = objectUrl;
    };

    if (typeof createImageBitmap === 'function') {
      createImageBitmap(file)
        .then((imgBitmap) => {
          if (cancelled) {
            imgBitmap.close();
            return;
          }
          const scale = Math.min(1, 1600 / Math.max(imgBitmap.width, imgBitmap.height));
          const w = Math.max(1, Math.round(imgBitmap.width * scale));
          const h = Math.max(1, Math.round(imgBitmap.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            imgBitmap.close();
            loadViaImgElement();
            return;
          }
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(imgBitmap, 0, 0, w, h);
          imgBitmap.close();
          const previewUrl = canvas.toDataURL('image/jpeg', 0.9);
          setBitmap({
            previewUrl,
            width: w,
            height: h,
            element: canvas,
          });
        })
        .catch(() => {
          if (!cancelled) loadViaImgElement();
        });
    } else {
      loadViaImgElement();
    }

    return () => {
      cancelled = true;
      if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
    };
  }, [open, file]);

  // Measure responsive crop stage so CSS preview matches exported pixels 1:1
  useEffect(() => {
    if (!open) return;
    const el = frameRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setFrameSize({ w: rect.width, h: rect.height });
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, bitmap, mode]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onCancel]);

  const baseScale = bitmap
    ? Math.max(frameSize.w / bitmap.width, frameSize.h / bitmap.height)
    : 1;
  const totalScale = baseScale * zoom;
  const dispW = bitmap ? bitmap.width * totalScale : frameSize.w;
  const dispH = bitmap ? bitmap.height * totalScale : frameSize.h;
  const maxOffsetX = Math.max(0, (dispW - frameSize.w) / 2);
  const maxOffsetY = Math.max(0, (dispH - frameSize.h) / 2);
  const clampedOffset = {
    x: clamp(offset.x, -maxOffsetX, maxOffsetX),
    y: clamp(offset.y, -maxOffsetY, maxOffsetY),
  };

  // Re-clamp pan offset whenever zoom or stage dimensions shrink
  useEffect(() => {
    setOffset((prev) => {
      const nextX = clamp(prev.x, -maxOffsetX, maxOffsetX);
      const nextY = clamp(prev.y, -maxOffsetY, maxOffsetY);
      if (nextX === prev.x && nextY === prev.y) return prev;
      return { x: nextX, y: nextY };
    });
  }, [maxOffsetX, maxOffsetY]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!bitmap || saving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: clampedOffset.x,
      originY: clampedOffset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: clamp(dragRef.current.originX + dx, -maxOffsetX, maxOffsetX),
      y: clamp(dragRef.current.originY + dy, -maxOffsetY, maxOffsetY),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
    }
  };

  const handleRotate90 = () => {
    if (!bitmap || rotating || saving) return;
    setRotating(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.height;
      canvas.height = bitmap.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(bitmap.element, -bitmap.width / 2, -bitmap.height / 2);
      const rotatedUrl = canvas.toDataURL('image/png');
      setBitmap({
        previewUrl: rotatedUrl,
        width: canvas.width,
        height: canvas.height,
        element: canvas,
      });
      setOffset({ x: 0, y: 0 });
    } finally {
      setRotating(false);
    }
  };

  const handleSave = async () => {
    if (!bitmap || saving) return;
    setLoadError(null);
    try {
      const imgLeft = frameSize.w / 2 + clampedOffset.x - dispW / 2;
      const imgTop = frameSize.h / 2 + clampedOffset.y - dispH / 2;
      const sx = clamp(-imgLeft / totalScale, 0, bitmap.width);
      const sy = clamp(-imgTop / totalScale, 0, bitmap.height);
      const sw = clamp(frameSize.w / totalScale, 1, bitmap.width - sx);
      const sh = clamp(frameSize.h / totalScale, 1, bitmap.height - sy);

      const compressed = cropImageToDataUrl(bitmap.element, {
        sx,
        sy,
        sw,
        sh,
        outputWidth: mode === 'avatar' ? 512 : 1280,
        outputHeight: mode === 'avatar' ? 512 : 480,
        quality: mode === 'avatar' ? 0.86 : 0.84,
      });
      await onConfirm(compressed);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to save cropped photo.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => {
            if (!saving) onCancel();
          }}
        >
          <motion.div
            initial={{ y: 28, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 sm:hidden shrink-0" />

            <div className="px-5 py-3.5 sm:py-4 border-b border-[#E4E6EB] flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-display text-lg font-bold text-[#050505]">
                  {mode === 'avatar' ? 'Crop Profile Photo' : 'Crop Cover Photo'}
                </h2>
                <p className="text-xs text-[#65676B]">
                  {mode === 'avatar'
                    ? 'Drag to center your face and zoom for your profile picture'
                    : 'Drag and zoom to frame your profile banner'}
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={onCancel}
                aria-label="Close crop dialog"
                className="w-9 h-9 rounded-full hover:bg-[#F0F2F5] text-[#65676B] hover:text-[#050505] flex items-center justify-center transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              {loadError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                  {loadError}
                </div>
              )}

              {/* Interactive Pan & Zoom Stage */}
              <div className="flex flex-col items-center justify-center bg-[#F0F2F5] rounded-2xl p-4 sm:p-5 border border-[#E4E6EB]">
                <div
                  ref={frameRef}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onWheel={(e) => {
                    if (!bitmap || saving) return;
                    e.preventDefault();
                    const delta = e.deltaY < 0 ? 0.12 : -0.12;
                    setZoom((prev) => clamp(Number((prev + delta).toFixed(2)), 1, 3));
                  }}
                  className={`relative overflow-hidden bg-slate-900 select-none touch-none cursor-grab active:cursor-grabbing shadow-inner ${
                    mode === 'avatar'
                      ? 'w-64 h-64 sm:w-72 sm:h-72 rounded-2xl'
                      : 'w-full aspect-[16/6] rounded-xl'
                  }`}
                >
                  {bitmap ? (
                    <img
                      src={bitmap.previewUrl}
                      alt="Crop preview"
                      draggable={false}
                      style={{
                        width: `${dispW}px`,
                        height: `${dispH}px`,
                        transform: `translate(${frameSize.w / 2 + clampedOffset.x - dispW / 2}px, ${
                          frameSize.h / 2 + clampedOffset.y - dispH / 2
                        }px)`,
                      }}
                      className="max-w-none pointer-events-none select-none block"
                    />
                  ) : !loadError ? (
                    <div className="w-full h-full flex items-center justify-center text-white/80 text-xs gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading image...
                    </div>
                  ) : null}

                  {/* Crop Guide Overlay */}
                  {mode === 'avatar' ? (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-full h-full rounded-full ring-2 ring-white/95 shadow-[0_0_0_9999px_rgba(5,5,5,0.56)]" />
                    </div>
                  ) : (
                    <div className="pointer-events-none absolute inset-0 ring-2 ring-inset ring-white/85 rounded-xl">
                      <div className="w-full h-full grid grid-cols-3 grid-rows-3 opacity-35">
                        {Array.from({ length: 9 }).map((_, idx) => (
                          <div key={idx} className="border border-white/40" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <p className="mt-2.5 text-[11px] font-medium text-[#65676B] inline-flex items-center gap-1.5">
                  <Move className="w-3.5 h-3.5 text-[#1877F2]" />
                  Drag photo to reposition
                </p>
              </div>

              {/* Zoom & Transform Toolbar */}
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!bitmap || zoom <= 1 || saving}
                    onClick={() => setZoom((z) => clamp(Number((z - 0.15).toFixed(2)), 1, 3))}
                    aria-label="Zoom out"
                    className="w-10 h-10 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505] flex items-center justify-center disabled:opacity-40 transition-colors shrink-0"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    disabled={!bitmap || saving}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    aria-label="Zoom level"
                    className="flex-1 accent-[#1877F2] h-2 cursor-pointer"
                  />
                  <button
                    type="button"
                    disabled={!bitmap || zoom >= 3 || saving}
                    onClick={() => setZoom((z) => clamp(Number((z + 0.15).toFixed(2)), 1, 3))}
                    aria-label="Zoom in"
                    className="w-10 h-10 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505] flex items-center justify-center disabled:opacity-40 transition-colors shrink-0"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono-tabular text-[#65676B] w-11 text-right shrink-0">
                    {zoom.toFixed(1)}x
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!bitmap || rotating || saving}
                    onClick={handleRotate90}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-xs font-semibold text-[#050505] inline-flex items-center gap-1.5 disabled:opacity-45 transition-colors"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Rotate 90°
                  </button>
                  <button
                    type="button"
                    disabled={!bitmap || saving}
                    onClick={() => {
                      setZoom(1);
                      setOffset({ x: 0, y: 0 });
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-xs font-semibold text-[#65676B] hover:text-[#050505] inline-flex items-center gap-1.5 disabled:opacity-45 transition-colors"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-3.5 border-t border-[#E4E6EB] bg-white flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                disabled={saving}
                onClick={onCancel}
                className="min-h-[44px] px-4 rounded-xl border border-[#E4E6EB] text-sm font-semibold text-[#050505] hover:bg-[#F0F2F5] disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!bitmap || saving}
                onClick={() => void handleSave()}
                className="min-h-[44px] px-5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 transition-colors shadow-xs"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    {mode === 'avatar' ? 'Save Profile Photo' : 'Save Cover Photo'}
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
