import React, { useEffect, useState } from 'react';
import { ExternalLink, Film, ImageOff, Loader2 } from 'lucide-react';
import { getCachedMedia, loadMediaAssetUrl, parseVideoUrl } from '../lib/mediaPipeline';
import { VideoSourceType } from '../types/campus';

interface MediaRendererProps {
  kind: 'photo' | 'reel' | 'icon' | 'text';
  mediaAssetId?: string;
  externalVideoUrl?: string;
  videoSourceType?: VideoSourceType;
  alt: string;
  onImageClick?: (resolvedSrc: string) => void;
  compact?: boolean;
  edgeToEdge?: boolean;
  verticalReel?: boolean;
}

export const MediaRenderer: React.FC<MediaRendererProps> = ({
  kind,
  mediaAssetId = '',
  externalVideoUrl = '',
  videoSourceType = 'none',
  alt,
  onImageClick,
  compact = false,
  edgeToEdge = false,
  verticalReel = false,
}) => {
  const [src, setSrc] = useState<string>(() =>
    mediaAssetId ? getCachedMedia(mediaAssetId) || '' : ''
  );
  const [loading, setLoading] = useState<boolean>(
    Boolean(mediaAssetId && !getCachedMedia(mediaAssetId))
  );
  const [failed, setFailed] = useState<boolean>(false);
  const [videoFailed, setVideoFailed] = useState<boolean>(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [mediaAssetId, externalVideoUrl]);

  useEffect(() => {
    let active = true;
    if (!mediaAssetId) {
      setLoading(false);
      return;
    }
    const cached = getCachedMedia(mediaAssetId);
    if (cached) {
      setSrc(cached);
      setLoading(false);
      setFailed(false);
      return;
    }
    setLoading(true);
    setFailed(false);
    loadMediaAssetUrl(mediaAssetId)
      .then((resolved) => {
        if (!active) return;
        if (resolved) {
          setSrc(resolved);
        } else {
          setFailed(true);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setFailed(true);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaAssetId]);

  if (kind === 'text') return null;

  const frameClass = edgeToEdge ? 'border-y border-slate-200/80' : 'rounded-xl border border-slate-200';

  if (kind === 'reel') {
    if (videoSourceType === 'upload' && mediaAssetId) {
      if (loading) {
        return (
          <div
            className={`w-full aspect-video ${frameClass} bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-500`}
          >
            <Loader2 className="w-6 h-6 animate-spin text-[#1877F2]" />
            <span className="text-xs font-medium">Loading campus reel...</span>
          </div>
        );
      }
      if (failed || videoFailed || !src) {
        return (
          <div
            className={`w-full aspect-video ${frameClass} bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-500`}
          >
            <Film className="w-7 h-7 text-slate-400" />
            <span className="text-xs font-medium">Video clip unavailable</span>
          </div>
        );
      }
      return (
        <div className={`w-full overflow-hidden bg-slate-950 ${frameClass}`}>
          <video
            src={src}
            controls
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className={`w-full ${
              verticalReel ? 'h-full max-h-full' : compact ? 'max-h-72' : 'max-h-[540px]'
            } object-contain mx-auto`}
          />
        </div>
      );
    }

    if (externalVideoUrl) {
      const parsed = parseVideoUrl(externalVideoUrl);
      if (parsed.type === 'youtube' || parsed.type === 'drive') {
        return (
          <div className={`w-full aspect-video overflow-hidden bg-slate-950 ${frameClass}`}>
            <iframe
              src={parsed.embedUrl}
              title={alt}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      }
      if (parsed.type === 'direct') {
        const isServerVideo = externalVideoUrl.startsWith('/api/videos/');
        if (videoFailed) {
          return (
            <div
              className={`w-full aspect-video ${frameClass} bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-500 p-4 text-center`}
            >
              <Film className="w-7 h-7 text-slate-400" />
              <span className="text-xs font-medium">
                {isServerVideo
                  ? 'This video stream is stored on another server instance.'
                  : 'Unable to play this video link.'}
              </span>
            </div>
          );
        }
        return (
          <div className={`w-full overflow-hidden bg-slate-950 ${frameClass}`}>
            <video
              src={parsed.embedUrl}
              controls
              playsInline
              preload="metadata"
              onError={() => setVideoFailed(true)}
              className={`w-full ${
                verticalReel ? 'h-full max-h-full' : compact ? 'max-h-72' : 'max-h-[540px]'
              } object-contain mx-auto`}
            />
            {!isServerVideo && !verticalReel && (
              <div className="bg-slate-900 px-3 py-1.5 flex items-center justify-between text-xs text-slate-300">
                <span className="truncate">{externalVideoUrl}</span>
                <a
                  href={externalVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white hover:underline shrink-0 ml-2"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        );
      }
    }
  }

  if (loading) {
    return (
      <div
        className={`w-full ${kind === 'icon' ? 'h-48' : 'h-72'} ${frameClass} skeleton-shimmer`}
      />
    );
  }

  if (failed || !src) {
    return (
      <div
        className={`w-full ${kind === 'icon' ? 'h-44' : 'h-64'} ${frameClass} bg-gradient-to-br from-slate-100 via-white to-slate-100 flex flex-col items-center justify-center gap-2 text-slate-500 p-4 text-center`}
      >
        <ImageOff className="w-6 h-6 text-slate-400" />
        <span className="text-xs font-medium">{alt || 'Media unavailable'}</span>
      </div>
    );
  }

  if (kind === 'icon') {
    return (
      <div
        className={`w-full py-7 px-4 ${frameClass} bg-slate-50 flex flex-col items-center justify-center`}
      >
        <button
          type="button"
          onClick={() => onImageClick?.(src)}
          className="w-32 h-32 rounded-2xl bg-white border border-slate-200 shadow-sm p-3 flex items-center justify-center hover:scale-[1.03] transition-transform duration-300 ease-out"
        >
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-contain rounded-xl"
          />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onImageClick?.(src)}
      className={`group/media block w-full overflow-hidden bg-slate-100 ${frameClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full ${compact ? 'max-h-72' : 'max-h-[560px]'} object-cover group-hover/media:scale-[1.02] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
      />
    </button>
  );
};
