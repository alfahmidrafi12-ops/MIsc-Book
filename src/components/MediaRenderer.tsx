import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ExternalLink, Film, ImageOff, Loader2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { getCachedMedia, loadMediaAssetUrl, parseVideoUrl } from '../lib/mediaPipeline';
import { VideoSourceType } from '../types/campus';
import { AppleEmoji } from './AppleEmoji';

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

function claimExclusiveVideoPlayback(activeVideo: HTMLVideoElement | null): void {
  if (typeof document === 'undefined' || !activeVideo) return;
  const allVideos = document.querySelectorAll('video');
  allVideos.forEach((el) => {
    if (el !== activeVideo && !el.paused) {
      el.pause();
    }
  });
}

interface BurstHeart {
  id: number;
  x: number;
  y: number;
}

interface AutoPlayVideoProps {
  src: string;
  compact?: boolean;
  verticalReel?: boolean;
  immersiveReel?: boolean;
  isActive?: boolean;
  soundControlClassName?: string;
  progressBarClassName?: string;
  onDoubleTap?: () => void;
  onError: () => void;
}

const AutoPlayVideo: React.FC<AutoPlayVideoProps> = ({
  src,
  compact = false,
  verticalReel = false,
  immersiveReel = false,
  isActive = true,
  soundControlClassName = 'top-3 right-3',
  progressBarClassName = 'bottom-0 inset-x-0',
  onDoubleTap,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastProgrammaticMuteRef = useRef<{ value: boolean; at: number } | null>(null);
  const userMutedPref = useSyncExternalStore(subscribeMute, getGlobalMuted);
  const [inView, setInView] = useState<boolean>(verticalReel || immersiveReel ? isActive : false);
  const [browserBlockedSound, setBrowserBlockedSound] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [showTapFeedback, setShowTapFeedback] = useState<'play' | 'pause' | null>(null);
  const [isPortraitVideo, setIsPortraitVideo] = useState<boolean>(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [burstHearts, setBurstHearts] = useState<BurstHeart[]>([]);
  const tapTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);

  const [playableSrc, setPlayableSrc] = useState<string>(() =>
    src.startsWith('data:') ? '' : src
  );

  useEffect(() => {
    if (!src.startsWith('data:')) {
      setPlayableSrc(src);
      return;
    }
    let cancelled = false;
    let objectUrl: string | null = null;
    try {
      const commaIdx = src.indexOf(',');
      if (commaIdx === -1) {
        setPlayableSrc(src);
        return;
      }
      const header = src.slice(5, commaIdx);
      const mime = header.split(';')[0] || 'video/mp4';
      const base64 = src.slice(commaIdx + 1);
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mime });
      objectUrl = URL.createObjectURL(blob);
      if (!cancelled) {
        setPlayableSrc(objectUrl);
      }
    } catch {
      if (!cancelled) setPlayableSrc(src);
    }
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src]);

  useEffect(() => {
    const videoEl = videoRef.current;
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (videoEl) {
        videoEl.pause();
        videoEl.muted = true;
      }
    };
  }, []);

  const setVideoMutedSafely = (video: HTMLVideoElement, nextMuted: boolean) => {
    lastProgrammaticMuteRef.current = { value: nextMuted, at: Date.now() };
    video.muted = nextMuted;
    video.defaultMuted = nextMuted;
    if (!nextMuted) {
      video.volume = 1;
    }
  };

  // Sync active state for immersive / vertical reels or IntersectionObserver for feed videos
  useEffect(() => {
    if (verticalReel || immersiveReel) {
      setInView(isActive);
      if (!isActive) {
        setUserPaused(false);
        const video = videoRef.current;
        if (video) {
          video.pause();
          try {
            video.currentTime = 0;
          } catch {
            // ignore seek error before metadata
          }
        }
        setProgress(0);
      }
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
  }, [verticalReel, immersiveReel, isActive]);

  // Attempt unmuted autoplay when visible; fall back to muted autoplay if browser blocks audio before first gesture
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playableSrc) return;

    if (!inView || userPaused) {
      if (!video.paused) {
        video.pause();
      }
      return;
    }

    let cancelled = false;

    const startPlayback = async () => {
      claimExclusiveVideoPlayback(video);
      setVideoMutedSafely(video, userMutedPref);

      try {
        await video.play();
        if (!cancelled) {
          claimExclusiveVideoPlayback(video);
          setBrowserBlockedSound(false);
        }
      } catch {
        if (cancelled) return;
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
      if (!video.paused) {
        video.pause();
      }
    };
  }, [inView, playableSrc, userMutedPref, userPaused]);

  // Unlock sound as soon as the user interacts if browser policy deferred audio
  useEffect(() => {
    if (!browserBlockedSound || userMutedPref || !inView) return;

    const unlockSound = () => {
      hasUserInteracted = true;
      const video = videoRef.current;
      if (!video) return;
      setVideoMutedSafely(video, false);
      setBrowserBlockedSound(false);
      if (video.paused && !userPaused) {
        void video.play().catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockSound, { capture: true, once: true });
    window.addEventListener('keydown', unlockSound, { capture: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockSound, { capture: true });
      window.removeEventListener('keydown', unlockSound, { capture: true });
    };
  }, [browserBlockedSound, userMutedPref, inView, userPaused]);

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
        if (video.paused && !userPaused) {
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

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || userPaused) {
      setUserPaused(false);
      setVideoMutedSafely(video, userMutedPref);
      setBrowserBlockedSound(false);
      void video.play().catch(() => {
        setVideoMutedSafely(video, true);
        setBrowserBlockedSound(true);
        void video.play().catch(() => {});
      });
      setShowTapFeedback('play');
    } else {
      setUserPaused(true);
      video.pause();
      setShowTapFeedback('pause');
    }
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setShowTapFeedback(null), 550);
  };

  const spawnBurstHeart = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const x = rect ? clientX - rect.left : 180;
    const y = rect ? clientY - rect.top : 280;
    const id = Date.now() + Math.random();
    setBurstHearts((prev) => [...prev.slice(-4), { id, x, y }]);
    window.setTimeout(() => {
      setBurstHearts((prev) => prev.filter((h) => h.id !== id));
    }, 850);
  };

  const handleReelTapAreaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!immersiveReel) return;
    e.stopPropagation();
    hasUserInteracted = true;
    const now = Date.now();
    const elapsed = now - lastTapRef.current;

    if (elapsed < 260) {
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      lastTapRef.current = 0;
      spawnBurstHeart(e.clientX, e.clientY);
      onDoubleTap?.();
      return;
    }

    lastTapRef.current = now;
    const cx = e.clientX;
    const cy = e.clientY;
    void cx;
    void cy;
    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      togglePlayPause();
    }, 240);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video || !duration) return;
    const ratio = Number(e.target.value);
    const nextTime = (ratio / 100) * duration;
    video.currentTime = nextTime;
    setProgress(ratio);
  };

  const videoFitClass = immersiveReel
    ? isPortraitVideo
      ? 'w-full h-full object-cover'
      : 'w-full h-full object-contain'
    : `w-full ${
        verticalReel ? 'h-full max-h-full' : compact ? 'max-h-72' : 'max-h-[540px]'
      } object-contain mx-auto`;

  return (
    <div
      ref={containerRef}
      onClick={immersiveReel ? handleReelTapAreaClick : undefined}
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${
        immersiveReel ? 'cursor-pointer select-none bg-black' : ''
      }`}
    >
      <video
        ref={videoRef}
        src={playableSrc || undefined}
        loop
        controls={!immersiveReel}
        playsInline
        preload={isActive ? 'auto' : 'metadata'}
        onPlay={(e) => {
          claimExclusiveVideoPlayback(e.currentTarget);
        }}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          if (el.videoWidth > 0 && el.videoHeight > 0) {
            setIsPortraitVideo(el.videoHeight / el.videoWidth >= 0.85);
          }
          if (Number.isFinite(el.duration) && el.duration > 0) {
            setDuration(el.duration);
          }
          if (inView && !userPaused && !userMutedPref && !browserBlockedSound) {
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
        onTimeUpdate={(e) => {
          if (!immersiveReel) return;
          const el = e.currentTarget;
          if (el.duration > 0) {
            setDuration(el.duration);
            setProgress((el.currentTime / el.duration) * 100);
          }
        }}
        onVolumeChange={(e) => {
          const el = e.currentTarget;
          const recent = lastProgrammaticMuteRef.current;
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
        className={videoFitClass}
      />

      {/* Immersive Facebook Reels Centered Play / Pause Feedback */}
      {immersiveReel && (userPaused || showTapFeedback) && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <div className="w-16 h-16 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-2xl transition-transform duration-150">
            {showTapFeedback === 'play' ? (
              <Play className="w-7 h-7 fill-white translate-x-0.5" />
            ) : userPaused || showTapFeedback === 'pause' ? (
              <Play className="w-7 h-7 fill-white translate-x-0.5" />
            ) : (
              <Pause className="w-7 h-7 fill-white" />
            )}
          </div>
        </div>
      )}

      {/* Double-tap Facebook Apple Heart Burst */}
      {immersiveReel &&
        burstHearts.map((heart) => (
          <div
            key={heart.id}
            style={{ left: heart.x, top: heart.y }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-30 animate-[reelHeartPop_800ms_ease-out_forwards]"
          >
            <AppleEmoji emoji="❤️" sizeClassName="w-20 h-20 drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]" eager />
          </div>
        ))}

      {/* Sound Toggle Button */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={effectiveMuted ? 'Turn video sound on' : 'Mute video sound'}
        title={effectiveMuted ? 'Tap for sound' : 'Mute'}
        className={`absolute ${soundControlClassName} z-20 inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border transition-all shadow-md ${
          browserBlockedSound && !userMutedPref
            ? 'px-3 py-1.5 bg-[#1877F2]/95 border-white/30 text-white text-xs font-semibold animate-pulse'
            : immersiveReel
              ? 'w-10 h-10 justify-center bg-black/45 hover:bg-black/70 border-white/20 text-white'
              : effectiveMuted
                ? 'px-2.5 py-1.5 bg-black/70 hover:bg-black/85 border-white/25 text-white text-xs font-medium'
                : 'w-9 h-9 justify-center bg-black/60 hover:bg-black/80 border-white/25 text-white'
        }`}
      >
        {effectiveMuted ? (
          <>
            <VolumeX className="w-4 h-4 shrink-0" />
            {!immersiveReel || (browserBlockedSound && !userMutedPref) ? (
              <span>{browserBlockedSound && !userMutedPref ? 'Tap for Sound' : 'Muted'}</span>
            ) : null}
          </>
        ) : (
          <Volume2 className="w-4 h-4 shrink-0" />
        )}
      </button>

      {/* Facebook Reels Thin Bottom Scrubbing Progress Bar */}
      {immersiveReel && duration > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute ${progressBarClassName} z-30 px-0 group/scrub`}
        >
          <div className="relative h-4 flex items-end">
            <div className="w-full h-[2.5px] group-hover/scrub:h-[5px] transition-all bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white transition-[width] duration-100"
                style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={progress}
              onChange={handleSeek}
              aria-label="Seek reel progress"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};

interface AutoPlayIframeProps {
  embedUrl: string;
  title: string;
  verticalReel?: boolean;
  isActive?: boolean;
}

const AutoPlayYouTubeIframe: React.FC<AutoPlayIframeProps> = ({
  embedUrl,
  title,
  verticalReel = false,
  isActive = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const userMutedPref = useSyncExternalStore(subscribeMute, getGlobalMuted);
  const [shouldAutoPlay, setShouldAutoPlay] = useState<boolean>(verticalReel ? isActive : false);

  useEffect(() => {
    if (verticalReel) {
      setShouldAutoPlay(isActive);
      if (isActive) {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'playVideo', args: '' }),
          '*'
        );
      } else {
        iframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }),
          '*'
        );
      }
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
  }, [verticalReel, isActive, userMutedPref]);

  const sep = embedUrl.includes('?') ? '&' : '?';
  const finalSrc = shouldAutoPlay
    ? `${embedUrl}${sep}autoplay=1&mute=${userMutedPref ? 1 : 0}`
    : embedUrl;

  if (verticalReel && !isActive) {
    return <div ref={containerRef} className="w-full h-full bg-black" />;
  }

  return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center bg-black">
      <iframe
        ref={iframeRef}
        src={finalSrc}
        title={title}
        className={verticalReel ? 'w-full aspect-video' : 'w-full h-full'}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
};

interface MediaRendererProps {
  kind: 'photo' | 'reel' | 'icon' | 'text' | 'story';
  mediaAssetId?: string;
  externalVideoUrl?: string;
  videoSourceType?: VideoSourceType;
  alt: string;
  onImageClick?: (resolvedSrc: string) => void;
  compact?: boolean;
  edgeToEdge?: boolean;
  verticalReel?: boolean;
  immersiveReel?: boolean;
  isActive?: boolean;
  soundControlClassName?: string;
  progressBarClassName?: string;
  onDoubleTap?: () => void;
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
  immersiveReel = false,
  isActive = true,
  soundControlClassName = 'top-3 right-3',
  progressBarClassName = 'bottom-0 inset-x-0',
  onDoubleTap,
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
  if (kind === 'story' && !mediaAssetId && !externalVideoUrl) return null;

  const isVideoStory =
    kind === 'story' &&
    ((videoSourceType === 'upload' && Boolean(mediaAssetId)) || Boolean(externalVideoUrl));

  const frameClass = immersiveReel
    ? 'border-0'
    : edgeToEdge
      ? 'border-y border-slate-200/80'
      : 'rounded-xl border border-slate-200';

  if (kind === 'reel' || isVideoStory) {
    if (videoSourceType === 'upload' && mediaAssetId) {
      if (loading) {
        return (
          <div
            className={`w-full ${
              immersiveReel ? 'h-full bg-black text-white/75' : `aspect-video bg-slate-100 text-slate-500 ${frameClass}`
            } flex flex-col items-center justify-center gap-2`}
          >
            <Loader2 className="w-7 h-7 animate-spin text-[#1877F2]" />
            <span className="text-xs font-medium">Loading reel...</span>
          </div>
        );
      }
      if (failed || videoFailed || !src) {
        return (
          <div
            className={`w-full ${
              immersiveReel ? 'h-full bg-black text-white/70' : `aspect-video bg-slate-100 text-slate-500 ${frameClass}`
            } flex flex-col items-center justify-center gap-2`}
          >
            <Film className="w-8 h-8 opacity-60" />
            <span className="text-xs font-medium">Video clip unavailable</span>
          </div>
        );
      }
      return (
        <div
          className={`w-full ${verticalReel || immersiveReel ? 'h-full' : ''} overflow-hidden bg-black ${frameClass}`}
        >
          <AutoPlayVideo
            src={src}
            compact={compact}
            verticalReel={verticalReel}
            immersiveReel={immersiveReel}
            isActive={isActive}
            soundControlClassName={soundControlClassName}
            progressBarClassName={progressBarClassName}
            onDoubleTap={onDoubleTap}
            onError={() => setVideoFailed(true)}
          />
        </div>
      );
    }

    if (externalVideoUrl) {
      const parsed = parseVideoUrl(externalVideoUrl);
      if (parsed.type === 'youtube') {
        return (
          <div
            className={`w-full ${
              verticalReel || immersiveReel ? 'h-full flex items-center justify-center' : 'aspect-video'
            } overflow-hidden bg-black ${frameClass}`}
          >
            <AutoPlayYouTubeIframe
              embedUrl={parsed.embedUrl}
              title={alt}
              verticalReel={verticalReel || immersiveReel}
              isActive={isActive}
            />
          </div>
        );
      }
      if (parsed.type === 'drive') {
        return (
          <div
            className={`w-full ${
              verticalReel || immersiveReel ? 'h-full flex items-center justify-center' : 'aspect-video'
            } overflow-hidden bg-black ${frameClass}`}
          >
            <iframe
              src={parsed.embedUrl}
              title={alt}
              className={verticalReel || immersiveReel ? 'w-full aspect-video' : 'w-full h-full'}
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
              className={`w-full ${
                immersiveReel ? 'h-full bg-black text-white/70' : `aspect-video bg-slate-100 text-slate-500 ${frameClass}`
              } flex flex-col items-center justify-center gap-2 p-4 text-center`}
            >
              <Film className="w-8 h-8 opacity-60" />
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
            className={`w-full ${verticalReel || immersiveReel ? 'h-full' : ''} overflow-hidden bg-black ${frameClass}`}
          >
            <AutoPlayVideo
              src={parsed.embedUrl}
              compact={compact}
              verticalReel={verticalReel}
              immersiveReel={immersiveReel}
              isActive={isActive}
              soundControlClassName={soundControlClassName}
              progressBarClassName={progressBarClassName}
              onDoubleTap={onDoubleTap}
              onError={() => setVideoFailed(true)}
            />
            {!isServerVideo && !verticalReel && !immersiveReel && (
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
            loading="lazy"
            decoding="async"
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
      className={`group/media block w-full overflow-hidden bg-[#F0F2F5] ${frameClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full ${compact ? 'max-h-72' : 'max-h-[560px]'} object-cover group-hover/media:scale-[1.02] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
      />
    </button>
  );
};
