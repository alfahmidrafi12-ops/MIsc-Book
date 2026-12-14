import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink, Film, ImageOff, Loader2, Volume2, VolumeX } from 'lucide-react';
import { getCachedMedia, loadMediaAssetUrl, parseVideoUrl } from '../lib/mediaPipeline';
import { VideoSourceType } from '../types/campus';

// Global sound preference: defaults to unmuted (sound ON) across all feed videos & reels.
let globalMuted = false;
let hasUserInteracted = false;
const muteListeners = new Set<() => void>();

function subscribeMute(listener: () => void): () => void {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
}

function getGlobalMuted(): boolean {
  return globalMuted;
}

export function setGlobalMuted(next: boolean): void {
  if (globalMuted === next) return;
  globalMuted = next;
  muteListeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  const markInteracted = () => {
    hasUserInteracted = true;
  };
  window.addEventListener('pointerdown', markInteracted, { capture: true, passive: true });
  window.addEventListener('keydown', markInteracted, { capture: true, passive: true });
}

interface AutoPlayVideoProps {
  src: string;
  compact?: boolean;
  verticalReel?: boolean;
  soundControlClassName?: string;
  onError: () => void;
}

const AutoPlayVideo: React.FC<AutoPlayVideoProps> = ({
  src,
  compact = false,
  verticalReel = false,
  soundControlClassName = 'top-3 right-3',
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastProgrammaticMuteRef = useRef<{ value: boolean; at: number } | null>(null);
  const userMutedPref = useSyncExternalStore(subscribeMute, getGlobalMuted);
  const [inView, setInView] = useState<boolean>(verticalReel);
  const [browserBlockedSound, setBrowserBlockedSound] = useState(false);

  const setVideoMutedSafely = (video: HTMLVideoElement, nextMuted: boolean) => {
    lastProgrammaticMuteRef.current = { value: nextMuted, at: Date.now() };
    video.muted = nextMuted;
    video.defaultMuted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
    }
  };

  // Track viewport visibility for feed videos so only the active video plays
  useEffect(() => {
    if (verticalReel) {
      setInView(true);
      return;
    }
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting && entry.intersectionRatio >= 0.45);
      },
      { threshold: [0, 0.25, 0.45, 0.75] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [verticalReel]);

  // Attempt unmuted autoplay when visible; fall back to muted autoplay if browser blocks audio before first gesture
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!inView) {
      if (!video.paused) {
        video.pause();
      }
      return;
    }

    let cancelled = false;

    const startPlayback = async () => {
      setVideoMutedSafely(video, userMutedPref);

      try {
        await video.play();
        if (!cancelled) {
          setBrowserBlockedSound(false);
        }
      } catch {
        if (cancelled) return;
        // Browser blocked unmuted autoplay before first interaction -> start muted immediately
        setVideoMutedSafely(video, true);
        setBrowserBlockedSound(true);
        try {
          await video.play();
        } catch {
          // Wait for explicit interaction if even muted autoplay is deferred
        }
      }
    };

    void startPlayback();

    return () => {
      cancelled = true;
    };
  }, [inView, src, userMutedPref]);

  // As soon as the user taps/clicks/presses anywhere on the page while sound was browser-blocked, unmute automatically
  useEffect(() => {
    if (!browserBlockedSound || userMutedPref || !inView) return;

    const unlockSound = () => {
      hasUserInteracted = true;
      const video = videoRef.current;
      if (!video) return;
      setVideoMutedSafely(video, false);
      setBrowserBlockedSound(false);
      if (video.paused) {
        void video.play().catch(() => {});
      }
    };

    if (hasUserInteracted) {
      // Retry on next micro-gesture if previous attempt happened mid-mount
      window.addEventListener('pointerdown', unlockSound, { capture: true, once: true });
      window.addEventListener('keydown', unlockSound, { capture: true, once: true });
    } else {
      window.addEventListener('pointerdown', unlockSound, { capture: true, once: true });
      window.addEventListener('keydown', unlockSound, { capture: true, once: true });
    }
    return () => {
      window.removeEventListener('pointerdown', unlockSound, { capture: true });
      window.removeEventListener('keydown', unlockSound, { capture: true });
    };
  }, [browserBlockedSound, userMutedPref, inView]);

  const effectiveMuted = userMutedPref || browserBlockedSound;

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    hasUserInteracted = true;
    const video = videoRef.current;
    if (browserBlockedSound || userMutedPref) {
      setGlobalMuted(false);
      setBrowserBlockedSound(false);
      if (video) {
        setVideoMutedSafely(video, false);
        if (video.paused) {
          void video.play().catch(() => {});
        }
      }
    } else {
      setGlobalMuted(true);
      if (video) {
        setVideoMutedSafely(video, true);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full flex items-center justify-center">
      <video
        ref={videoRef}
        src={src}
        loop
        controls
        playsInline
        preload="auto"
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (inView && !userMutedPref && !browserBlockedSound) {
            setVideoMutedSafely(el, false);
            if (el.paused) {
              void el.play().catch(() => {
                setVideoMutedSafely(el, true);
                setBrowserBlockedSound(true);
                void el.play().catch(() => {});
              });
            }
          }
        }}
        onVolumeChange={(e) => {
          const el = e.currentTarget;
          const recent = lastProgrammaticMuteRef.current;
          // Ignore volumechange events fired by our own programmatic mute/unmute calls
          if (recent && recent.value === el.muted && Date.now() - recent.at < 250) {
            return;
          }
          if (!el.muted) {
            setBrowserBlockedSound(false);
            setGlobalMuted(false);
          } else {
            setGlobalMuted(true);
          }
        }}
        onError={onError}
        className={`w-full ${
          verticalReel ? 'h-full max-h-full' : compact ? 'max-h-72' : 'max-h-[540px]'
        } object-contain mx-auto`}
      />

      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={effectiveMuted ? 'Turn video sound on' : 'Mute video sound'}
        title={effectiveMuted ? 'Tap for sound' : 'Mute'}
        className={`absolute ${soundControlClassName} z-20 inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border transition-all shadow-md ${
          browserBlockedSound && !userMutedPref
            ? 'px-3 py-1.5 bg-[#1877F2]/95 border-white/30 text-white text-xs font-semibold animate-pulse'
            : effectiveMuted
              ? 'px-2.5 py-1.5 bg-black/70 hover:bg-black/85 border-white/25 text-white text-xs font-medium'
              : 'w-9 h-9 justify-center bg-black/60 hover:bg-black/80 border-white/25 text-white'
        }`}
      >
        {effectiveMuted ? (
          <>
            <VolumeX className="w-4 h-4 shrink-0" />
            <span>{browserBlockedSound && !userMutedPref ? 'Tap for Sound' : 'Muted'}</span>
          </>
        ) : (
          <Volume2 className="w-4 h-4 shrink-0" />
        )}
      </button>
    </div>
  );
};

interface AutoPlayIframeProps {
  embedUrl: string;
  title: string;
  verticalReel?: boolean;
}

const AutoPlayYouTubeIframe: React.FC<AutoPlayIframeProps> = ({
  embedUrl,
  title,
  verticalReel = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const userMutedPref = useSyncExternalStore(subscribeMute, getGlobalMuted);
  const [shouldAutoPlay, setShouldAutoPlay] = useState<boolean>(verticalReel);

  useEffect(() => {
    if (verticalReel) {
      setShouldAutoPlay(true);
      return;
    }
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.55;
        if (visible) {
          setShouldAutoPlay(true);
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'playVideo', args: '' }),
            '*'
          );
          if (!userMutedPref) {
            iframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'unMute', args: '' }),
              '*'
            );
            iframeRef.current?.contentWindow?.postMessage(
              JSON.stringify({ event: 'command', func: 'setVolume', args: [100] }),
              '*'
            );
          }
        } else {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }),
            '*'
          );
        }
      },
      { threshold: [0, 0.55] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [verticalReel, userMutedPref]);

  const sep = embedUrl.includes('?') ? '&' : '?';
  const finalSrc = shouldAutoPlay
    ? `${embedUrl}${sep}autoplay=1&mute=${userMutedPref ? 1 : 0}`
    : embedUrl;

  return (
    <div ref={containerRef} className="w-full h-full">
      <iframe
        ref={iframeRef}
        src={finalSrc}
        title={title}
        className="w-full h-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};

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
  soundControlClassName?: string;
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
  soundControlClassName = 'top-3 right-3',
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
        <div
          className={`w-full ${verticalReel ? 'h-full' : ''} overflow-hidden bg-slate-950 ${frameClass}`}
        >
          <AutoPlayVideo
            src={src}
            compact={compact}
            verticalReel={verticalReel}
            soundControlClassName={soundControlClassName}
            onError={() => setVideoFailed(true)}
          />
        </div>
      );
    }

    if (externalVideoUrl) {
      const parsed = parseVideoUrl(externalVideoUrl);
      if (parsed.type === 'youtube') {
        return (
          <div className={`w-full aspect-video overflow-hidden bg-slate-950 ${frameClass}`}>
            <AutoPlayYouTubeIframe
              embedUrl={parsed.embedUrl}
              title={alt}
              verticalReel={verticalReel}
            />
          </div>
        );
      }
      if (parsed.type === 'drive') {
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
          <div
            className={`w-full ${verticalReel ? 'h-full' : ''} overflow-hidden bg-slate-950 ${frameClass}`}
          >
            <AutoPlayVideo
              src={parsed.embedUrl}
              compact={compact}
              verticalReel={verticalReel}
              soundControlClassName={soundControlClassName}
              onError={() => setVideoFailed(true)}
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
