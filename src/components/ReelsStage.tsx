import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  MoreHorizontal,
  Music2,
  Play,
  Trash2,
  UserCheck,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { CampusPost, Friendship, REACTION_OPTIONS, ReactionType } from '../types/campus';
import { formatRelativeTime } from '../lib/campusService';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';
import {
  FbCommentIcon,
  FbFollowIcon,
  FbFollowingIcon,
  FbPlusIcon,
  FbReelsColorIcon,
  FbReelsIcon,
  FbSavedIcon,
  FbShareIcon,
  FbThumbUpIcon,
} from './FacebookIcons';

interface ReelsStageProps {
  reels: CampusPost[];
  currentUid?: string;
  isAdmin?: boolean;
  verifiedUids?: Set<string>;
  userReactions: Record<string, ReactionType>;
  savedPostIds: Set<string>;
  friendships?: Friendship[];
  followingUids?: Set<string>;
  onToggleFollow?: (targetUid: string) => Promise<void>;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onToggleSave: (postId: string) => Promise<void>;
  onOpenComments: (post: CampusPost) => void;
  onOpenShare: (post: CampusPost) => void;
  onAddFriend?: (targetUid: string) => Promise<void>;
  onAcceptFriend?: (friendship: Friendship) => Promise<void>;
  onCopyLink?: (post: CampusPost) => void;
  onDeleteReel?: (post: CampusPost) => Promise<void>;
  onOpenCreateReel: () => void;
  onOpenAuthor: (uid: string) => void;
  onViewReel?: (postId: string) => void;
}

function formatCompactCount(count: number | undefined): string {
  const n = count || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

export const ReelsStage: React.FC<ReelsStageProps> = ({
  reels,
  currentUid,
  isAdmin = false,
  verifiedUids,
  userReactions,
  savedPostIds,
  friendships = [],
  followingUids,
  onToggleFollow,
  onReact,
  onToggleSave,
  onOpenComments,
  onOpenShare,
  onAddFriend,
  onAcceptFriend,
  onCopyLink,
  onDeleteReel,
  onOpenCreateReel,
  onOpenAuthor,
  onViewReel,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [mobilePickerPostId, setMobilePickerPostId] = useState<string | null>(null);
  const [desktopPickerOpen, setDesktopPickerOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [expandedCaptions, setExpandedCaptions] = useState<Record<string, boolean>>({});
  const [busyFriendUid, setBusyFriendUid] = useState<string | null>(null);
  const [showDesktopQueue, setShowDesktopQueue] = useState(true);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );

  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reelLongPressRef = useRef<number | null>(null);
  const desktopHoverTimerRef = useRef<number | null>(null);
  const lastWheelNavRef = useRef<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (activeIndex >= reels.length && reels.length > 0) {
      setActiveIndex(0);
    }
    setMobilePickerPostId(null);
    setDesktopPickerOpen(false);
    setMobileMoreOpen(false);
    setDesktopMoreOpen(false);
    setConfirmDeleteId(null);
  }, [reels.length, activeIndex]);

  useEffect(() => {
    const active = reels[activeIndex];
    if (active && onViewReel) {
      onViewReel(active.id);
    }
  }, [activeIndex, reels, onViewReel]);

  // Observe vertical scroll-snap slides on mobile so the centered reel plays cleanly
  useEffect(() => {
    const root = mobileScrollRef.current;
    if (!root || reels.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const idxAttr = entry.target.getAttribute('data-reel-index');
            const parsed = idxAttr ? Number(idxAttr) : -1;
            if (!Number.isNaN(parsed) && parsed >= 0) {
              bestRatio = entry.intersectionRatio;
              bestIdx = parsed;
            }
          }
        }
        if (bestIdx >= 0 && bestRatio >= 0.55) {
          setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
        }
      },
      { root, threshold: [0.25, 0.6, 0.85] }
    );

    slideRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [reels.length, isDesktop]);

  useEffect(() => {
    if (reels.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setDirection(1);
        setActiveIndex((prev) => (prev + 1) % reels.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setDirection(-1);
        setActiveIndex((prev) => (prev - 1 + reels.length) % reels.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reels.length]);

  const getRelationship = (authorUid: string) => {
    if (!currentUid || authorUid === currentUid) {
      return { kind: 'self' as const };
    }
    const rel = friendships.find((f) => f.users.includes(currentUid) && f.users.includes(authorUid));
    if (!rel) return { kind: 'none' as const };
    if (rel.status === 'accepted') return { kind: 'friends' as const, rel };
    if (rel.requesterUid === currentUid) return { kind: 'outgoing' as const, rel };
    return { kind: 'incoming' as const, rel };
  };

  const handleFriendAction = async (authorUid: string) => {
    const relState = getRelationship(authorUid);
    if (busyFriendUid) return;
    setBusyFriendUid(authorUid);
    try {
      if (relState.kind === 'none' && onAddFriend) {
        await onAddFriend(authorUid);
      } else if (relState.kind === 'incoming' && onAcceptFriend) {
        await onAcceptFriend(relState.rel);
      }
    } finally {
      setBusyFriendUid(null);
    }
  };

  const renderFriendBadgeButton = (authorUid: string) => {
    const relState = getRelationship(authorUid);
    if (relState.kind === 'self') return null;

    if (onToggleFollow) {
      const isFollowing = Boolean(followingUids?.has(authorUid));
      return (
        <span className="inline-flex items-center gap-1.5 shrink-0">
          {relState.kind === 'friends' && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-white/80">
              <span>·</span>
              <UserCheck className="w-3 h-3 text-[#4599FF]" />
              <span>Friends</span>
            </span>
          )}
          <button
            type="button"
            disabled={busyFriendUid === authorUid}
            onClick={(e) => {
              e.stopPropagation();
              if (busyFriendUid) return;
              setBusyFriendUid(authorUid);
              void onToggleFollow(authorUid).finally(() => setBusyFriendUid(null));
            }}
            className={`ml-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors shrink-0 ${
              isFollowing
                ? 'bg-white/15 border border-white/35 text-white/90 hover:bg-white/25'
                : 'border border-white/75 hover:bg-white/15 text-white'
            }`}
          >
            {isFollowing ? (
              <FbFollowingIcon className="w-3 h-3" />
            ) : (
              <FbFollowIcon className="w-3 h-3" />
            )}
            <span>
              {busyFriendUid === authorUid ? '...' : isFollowing ? 'Following' : 'Follow'}
            </span>
          </button>
        </span>
      );
    }

    if (relState.kind === 'friends') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/80 shrink-0">
          <span>·</span>
          <UserCheck className="w-3 h-3 text-[#4599FF]" />
          <span>Friends</span>
        </span>
      );
    }

    if (relState.kind === 'outgoing') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white/75 shrink-0">
          <span>·</span>
          <span>Requested</span>
        </span>
      );
    }

    if (relState.kind === 'incoming' && onAcceptFriend) {
      return (
        <button
          type="button"
          disabled={busyFriendUid === authorUid}
          onClick={(e) => {
            e.stopPropagation();
            void handleFriendAction(authorUid);
          }}
          className="ml-1 px-2.5 py-0.5 rounded-md bg-[#1877F2] hover:bg-[#166FE5] text-white text-[11px] font-semibold transition-colors shrink-0"
        >
          {busyFriendUid === authorUid ? '...' : 'Confirm'}
        </button>
      );
    }

    if (relState.kind === 'none' && onAddFriend) {
      return (
        <button
          type="button"
          disabled={busyFriendUid === authorUid}
          onClick={(e) => {
            e.stopPropagation();
            void handleFriendAction(authorUid);
          }}
          className="ml-1 px-2.5 py-0.5 rounded-md border border-white/65 hover:bg-white/15 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors shrink-0"
        >
          <UserPlus className="w-3 h-3" />
          <span>{busyFriendUid === authorUid ? 'Sending' : 'Follow'}</span>
        </button>
      );
    }

    return null;
  };

  if (reels.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="fb-card p-8 sm:p-12 text-center max-w-2xl mx-auto mt-4"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center mx-auto mb-4">
          <FbReelsColorIcon className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#050505] mb-2">No Reels Yet</h2>
        <p className="text-sm text-[#65676B] max-w-md mx-auto mb-6">
          Share short campus clips, highlights, or videos with your friends just like Facebook Reels.
        </p>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpenCreateReel}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] shadow-xs transition-colors"
        >
          <Camera className="w-4 h-4" />
          Create Reel
        </motion.button>
      </motion.div>
    );
  }

  const currentReel = reels[activeIndex] || reels[0];
  const currentReaction = userReactions[currentReel.id];
  const reactionMeta = currentReaction
    ? REACTION_OPTIONS.find((r) => r.id === currentReaction)
    : undefined;
  const isSaved = savedPostIds.has(currentReel.id);
  const canDeleteCurrentReel =
    Boolean(onDeleteReel) && (isAdmin || (Boolean(currentUid) && currentReel.authorUid === currentUid));

  const goPrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + reels.length) % reels.length);
  };
  const goNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % reels.length);
  };
  const selectIndex = (idx: number) => {
    setDirection(idx >= activeIndex ? 1 : -1);
    setActiveIndex(idx);
  };

  const handleDesktopWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (reels.length <= 1) return;
    if (Math.abs(e.deltaY) < 28) return;
    const now = Date.now();
    if (now - lastWheelNavRef.current < 480) return;
    lastWheelNavRef.current = now;
    if (e.deltaY > 0) goNext();
    else goPrev();
  };

  if (!isDesktop) {
    return (
      <div className="relative h-[calc(100dvh-100px-env(safe-area-inset-bottom,0px))] min-h-[440px] w-full bg-black overflow-hidden">
        {/* Top Floating Facebook Reels Header */}
        <div className="pointer-events-none absolute top-0 inset-x-0 z-30 px-3.5 pt-3 pb-8 bg-gradient-to-b from-black/65 via-black/25 to-transparent flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-display text-[20px] font-extrabold tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
              Reels
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onOpenCreateReel}
              className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Create</span>
            </motion.button>
          </div>
        </div>

        {/* Native Vertical Snap-Scroll Feed */}
        <div
          ref={mobileScrollRef}
          className="h-full w-full overflow-y-scroll snap-y snap-mandatory overscroll-y-contain no-scrollbar bg-black"
        >
          {reels.map((reel, idx) => {
            const isActive = idx === activeIndex;
            const shouldMountMedia = Math.abs(idx - activeIndex) <= 1;
            const rReaction = userReactions[reel.id];
            const rMeta = rReaction
              ? REACTION_OPTIONS.find((item) => item.id === rReaction)
              : undefined;
            const rSaved = savedPostIds.has(reel.id);
            const isExpanded = Boolean(expandedCaptions[reel.id]);

            return (
              <div
                key={reel.id}
                ref={(el) => {
                  slideRefs.current[idx] = el;
                }}
                data-reel-index={idx}
                className="relative h-full w-full snap-start snap-always shrink-0 overflow-hidden bg-black"
              >
                {shouldMountMedia ? (
                  <MediaRenderer
                    kind="reel"
                    mediaAssetId={reel.mediaAssetId}
                    externalVideoUrl={reel.externalVideoUrl}
                    videoSourceType={reel.videoSourceType}
                    alt={reel.caption || 'Reel'}
                    verticalReel
                    immersiveReel
                    isActive={isActive}
                    soundControlClassName="top-3 right-[108px] z-30"
                    progressBarClassName="bottom-0 inset-x-0 z-30"
                    onDoubleTap={() => {
                      if (rReaction !== 'love') {
                        void onReact(reel, 'love');
                      }
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-black" />
                )}

                {/* Authentic Facebook Right Floating Action Column */}
                <div className="absolute right-2.5 bottom-4 flex flex-col items-center gap-3 z-20">
                  {/* Like + Long-Press Reaction Picker */}
                  <div className="relative flex flex-col items-center">
                    <AnimatePresence>
                      {mobilePickerPostId === reel.id && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.85, x: 10 }}
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.85, x: 10 }}
                          className="absolute right-14 -top-1 max-w-[calc(100vw-74px)] overflow-x-auto no-scrollbar bg-white border border-slate-200 rounded-full px-1.5 py-1 shadow-2xl flex items-center gap-0.5 z-40"
                        >
                          {REACTION_OPTIONS.map((opt) => (
                            <motion.button
                              key={opt.id}
                              type="button"
                              whileHover={{ scale: 1.25 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setMobilePickerPostId(null);
                                void onReact(reel, rReaction === opt.id ? null : opt.id);
                              }}
                              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                            >
                              <AppleEmoji emoji={opt.emoji} sizeClassName="w-6 h-6" eager />
                            </motion.button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.84 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        void onReact(reel, rReaction ? null : 'like');
                      }}
                      onTouchStart={() => {
                        reelLongPressRef.current = window.setTimeout(
                          () => setMobilePickerPostId(reel.id),
                          360
                        );
                      }}
                      onTouchEnd={() => {
                        if (reelLongPressRef.current) window.clearTimeout(reelLongPressRef.current);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setMobilePickerPostId((prev) => (prev === reel.id ? null : reel.id));
                      }}
                      className="flex flex-col items-center gap-1 text-white min-w-[44px]"
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-transform ${
                          rMeta ? 'scale-110' : 'active:scale-90'
                        }`}
                      >
                        {rMeta ? (
                          <AppleEmoji emoji={rMeta.emoji} sizeClassName="w-8 h-8 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]" eager />
                        ) : (
                          <FbThumbUpIcon active className="w-7 h-7 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]" />
                        )}
                      </span>
                      <span className="text-[12px] font-mono-tabular font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        {formatCompactCount(reel.likesCount)}
                      </span>
                    </motion.button>
                  </div>

                  {/* Comment */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.86 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenComments(reel);
                    }}
                    className="flex flex-col items-center gap-1 text-white min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full flex items-center justify-center">
                      <FbCommentIcon active className="w-7 h-7 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]" />
                    </span>
                    <span className="text-[12px] font-mono-tabular font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                      {formatCompactCount(reel.commentsCount)}
                    </span>
                  </motion.button>

                  {/* Share */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.86 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenShare(reel);
                    }}
                    className="flex flex-col items-center gap-1 text-white min-w-[44px]"
                  >
                    <span className="w-11 h-11 rounded-full flex items-center justify-center">
                      <FbShareIcon active className="w-7 h-7 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]" />
                    </span>
                    <span className="text-[12px] font-mono-tabular font-semibold drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                      {formatCompactCount(reel.sharesCount)}
                    </span>
                  </motion.button>

                  {/* More (...) */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.86 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileMoreOpen(true);
                    }}
                    aria-label="More options"
                    className="flex flex-col items-center text-white min-w-[44px]"
                  >
                    <span className="w-10 h-10 rounded-full flex items-center justify-center">
                      <MoreHorizontal className="w-6 h-6 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]" />
                    </span>
                  </motion.button>

                  {/* Spinning Original Audio Creator Disc */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenAuthor(reel.authorUid);
                    }}
                    aria-label={`${reel.authorName} audio`}
                    className="mt-0.5 w-9 h-9 rounded-full p-[3px] bg-gradient-to-tr from-zinc-800 via-zinc-600 to-zinc-800 border border-white/40 shadow-lg animate-spin-slow"
                  >
                    <AssetImage
                      src={reel.authorAvatarUrl}
                      alt={reel.authorName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </button>
                </div>

                {/* Authentic Facebook Bottom-Left Creator, Caption & Audio Overlay */}
                <div className="pointer-events-none absolute bottom-0 inset-x-0 px-3.5 pt-20 pb-5 pr-[72px] bg-gradient-to-t from-black/90 via-black/45 to-transparent text-white z-10">
                  <div className="pointer-events-auto flex items-center gap-2.5 mb-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAuthor(reel.authorUid);
                      }}
                      className="shrink-0"
                    >
                      <AssetImage
                        src={reel.authorAvatarUrl}
                        alt={reel.authorName}
                        className="w-9 h-9 rounded-full object-cover border-2 border-white/80 shadow-md"
                      />
                    </button>
                    <div className="min-w-0 flex items-center flex-wrap gap-x-1 gap-y-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenAuthor(reel.authorUid);
                        }}
                        className="font-semibold text-[15px] text-white inline-flex items-center gap-1 max-w-[180px] drop-shadow"
                      >
                        <span className="truncate">{reel.authorName}</span>
                        {verifiedUids?.has(reel.authorUid) && <VerifiedBadge size="xs" />}
                      </button>
                      {renderFriendBadgeButton(reel.authorUid)}
                    </div>
                  </div>

                  {reel.caption && (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        if (reel.caption.length > 80) {
                          setExpandedCaptions((prev) => ({
                            ...prev,
                            [reel.id]: !prev[reel.id],
                          }));
                        }
                      }}
                      className="pointer-events-auto mb-2 cursor-pointer"
                    >
                      <p
                        className={`text-[13.5px] text-white/95 leading-snug drop-shadow ${
                          isExpanded ? '' : 'line-clamp-2'
                        }`}
                      >
                        <AppleEmojiText text={reel.caption} />
                      </p>
                      {reel.caption.length > 80 && (
                        <span className="text-[12px] font-semibold text-white/75">
                          {isExpanded ? 'See less' : 'See more'}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Music / Original Audio Track + Unboxed View Count */}
                  <div className="flex items-center gap-2 text-[12px] text-white/85 min-w-0">
                    <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                      <Music2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Original audio · {reel.authorName}</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular shrink-0 text-white/80">
                      <Eye className="w-3 h-3" />
                      {formatCompactCount(reel.viewsCount)}
                    </span>
                    {reel.isBoosted && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold shrink-0">
                          <Zap className="w-3 h-3 fill-amber-400" />
                          Featured
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Saved Subtle Floating Indicator if bookmarked */}
                {rSaved && (
                  <span className="sr-only">Saved reel</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Bottom Sheet for More Options (Save / Copy / Delete) */}
        <AnimatePresence>
          {mobileMoreOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setMobileMoreOpen(false);
                setConfirmDeleteId(null);
              }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end"
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-[#242526] text-white rounded-t-3xl border-t border-white/10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] space-y-1.5"
              >
                <div className="w-10 h-1 rounded-full bg-white/25 mx-auto mb-3" />
                <button
                  type="button"
                  onClick={() => {
                    void onToggleSave(currentReel.id);
                    setMobileMoreOpen(false);
                  }}
                  className="w-full min-h-[48px] px-3.5 rounded-xl hover:bg-white/10 flex items-center gap-3 text-sm font-semibold"
                >
                  <FbSavedIcon active={isSaved} className={`w-5 h-5 ${isSaved ? 'text-[#4599FF]' : ''}`} />
                  <span>{isSaved ? 'Remove from Saved Reels' : 'Save Reel'}</span>
                </button>

                {onCopyLink && (
                  <button
                    type="button"
                    onClick={() => {
                      onCopyLink(currentReel);
                      setMobileMoreOpen(false);
                    }}
                    className="w-full min-h-[48px] px-3.5 rounded-xl hover:bg-white/10 flex items-center gap-3 text-sm font-semibold"
                  >
                    <Copy className="w-5 h-5" />
                    <span>Copy Reel link</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMoreOpen(false);
                    onOpenAuthor(currentReel.authorUid);
                  }}
                  className="w-full min-h-[48px] px-3.5 rounded-xl hover:bg-white/10 flex items-center gap-3 text-sm font-semibold"
                >
                  <AssetImage
                    src={currentReel.authorAvatarUrl}
                    alt={currentReel.authorName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span>View {currentReel.authorName}&apos;s profile</span>
                </button>

                {canDeleteCurrentReel && onDeleteReel && (
                  confirmDeleteId === currentReel.id ? (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-rose-200">Delete this reel permanently?</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            setMobileMoreOpen(false);
                            void onDeleteReel(currentReel);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#E41E3F] text-white text-xs font-semibold"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(currentReel.id)}
                      className="w-full min-h-[48px] px-3.5 rounded-xl hover:bg-rose-500/15 text-rose-400 flex items-center gap-3 text-sm font-semibold"
                    >
                      <Trash2 className="w-5 h-5" />
                      <span>Delete Reel</span>
                    </button>
                  )
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      onWheel={handleDesktopWheel}
      className="flex rounded-2xl overflow-hidden bg-[#18191A] text-white shadow-2xl border border-white/10 h-[calc(100dvh-100px)] min-h-[600px] max-h-[860px]"
    >
        {/* Main Dark Theater Stage */}
        <div className="flex-1 relative flex items-center justify-center p-5 overflow-hidden">
          {/* Top-Left Reels Header + Metadata */}
          <div className="absolute top-4 left-5 z-20 flex items-center gap-3">
            <div className="flex items-center gap-2">
              <FbReelsColorIcon className="w-8 h-8 shadow-md" />
              <h1 className="font-display text-lg font-extrabold tracking-tight text-white">
                Reels
              </h1>
            </div>
            <span className="text-xs text-white/60 font-mono-tabular">
              {activeIndex + 1} / {reels.length} · {formatCompactCount(currentReel.viewsCount)} views
            </span>
          </div>

          {/* Top-Right Create Reel & Queue Toggle */}
          <div className="absolute top-4 right-5 z-20 flex items-center gap-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={onOpenCreateReel}
              className="inline-flex items-center gap-1.5 px-4 h-9 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold shadow-md transition-colors"
            >
              <FbPlusIcon className="w-4 h-4" />
              <span>Create Reel</span>
            </motion.button>
            <button
              type="button"
              onClick={() => setShowDesktopQueue((v) => !v)}
              className="hidden xl:inline-flex items-center px-3 h-9 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white/90 transition-colors"
            >
              {showDesktopQueue ? 'Hide Queue' : 'Show Queue'}
            </button>
          </div>

          {/* Center Facebook 9:16 Video Frame + Floating Action Rail */}
          <div className="flex items-end justify-center gap-4 h-full pt-10 pb-2">
            <div className="relative h-full max-h-[750px] aspect-[9/16] rounded-2xl overflow-hidden bg-black shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/12">
              <motion.div
                key={currentReel.id}
                initial={{ opacity: 0.4, y: direction * 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <MediaRenderer
                  kind="reel"
                  mediaAssetId={currentReel.mediaAssetId}
                  externalVideoUrl={currentReel.externalVideoUrl}
                  videoSourceType={currentReel.videoSourceType}
                  alt={currentReel.caption || 'Reel'}
                  verticalReel
                  immersiveReel
                  isActive
                  soundControlClassName="top-3.5 right-3.5 z-30"
                  progressBarClassName="bottom-0 inset-x-0 z-30"
                  onDoubleTap={() => {
                    if (currentReaction !== 'love') {
                      void onReact(currentReel, 'love');
                    }
                  }}
                />
              </motion.div>

              {/* Bottom-Left Overlay Inside Video Frame (Author, Follow, Caption, Audio) */}
              <div className="pointer-events-none absolute bottom-0 inset-x-0 px-4 pt-20 pb-5 bg-gradient-to-t from-black/90 via-black/45 to-transparent text-white z-20">
                <div className="pointer-events-auto flex items-center gap-2.5 mb-2">
                  <button
                    type="button"
                    onClick={() => onOpenAuthor(currentReel.authorUid)}
                    className="shrink-0"
                  >
                    <AssetImage
                      src={currentReel.authorAvatarUrl}
                      alt={currentReel.authorName}
                      className="w-10 h-10 rounded-full object-cover border-2 border-white/80 shadow-md"
                    />
                  </button>
                  <div className="min-w-0 flex items-center flex-wrap gap-x-1 gap-y-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenAuthor(currentReel.authorUid)}
                      className="font-semibold text-[15px] text-white hover:underline inline-flex items-center gap-1 max-w-[180px]"
                    >
                      <span className="truncate">{currentReel.authorName}</span>
                      {verifiedUids?.has(currentReel.authorUid) && <VerifiedBadge size="xs" />}
                    </button>
                    {renderFriendBadgeButton(currentReel.authorUid)}
                  </div>
                </div>

                {currentReel.caption && (
                  <div
                    onClick={() => {
                      if (currentReel.caption.length > 90) {
                        setExpandedCaptions((prev) => ({
                          ...prev,
                          [currentReel.id]: !prev[currentReel.id],
                        }));
                      }
                    }}
                    className="pointer-events-auto mb-2 cursor-pointer"
                  >
                    <p
                      className={`text-[13.5px] text-white/95 leading-snug ${
                        expandedCaptions[currentReel.id] ? '' : 'line-clamp-2'
                      }`}
                    >
                      <AppleEmojiText text={currentReel.caption} />
                    </p>
                    {currentReel.caption.length > 90 && (
                      <span className="text-[12px] font-semibold text-white/75">
                        {expandedCaptions[currentReel.id] ? 'See less' : 'See more'}
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 text-[12px] text-white/85 min-w-0">
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                    <Music2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Original audio · {currentReel.authorName}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-white/75 shrink-0">
                    {formatRelativeTime(currentReel.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Floating Facebook Action Rail Beside the 9:16 Card */}
            <div className="flex flex-col items-center gap-3.5 pb-2 relative z-20">
              {/* Like / Hover Reactions */}
              <div
                className="relative flex flex-col items-center"
                onMouseEnter={() => {
                  if (desktopHoverTimerRef.current) window.clearTimeout(desktopHoverTimerRef.current);
                  desktopHoverTimerRef.current = window.setTimeout(() => setDesktopPickerOpen(true), 160);
                }}
                onMouseLeave={() => {
                  if (desktopHoverTimerRef.current) window.clearTimeout(desktopHoverTimerRef.current);
                  desktopHoverTimerRef.current = window.setTimeout(() => setDesktopPickerOpen(false), 180);
                }}
              >
                <AnimatePresence>
                  {desktopPickerOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: 6 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 26 }}
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-white border border-slate-200 rounded-full px-2 py-1.5 shadow-2xl flex items-center gap-1 z-30"
                    >
                      {REACTION_OPTIONS.map((r) => (
                        <motion.button
                          key={r.id}
                          type="button"
                          whileHover={{ scale: 1.28, y: -3 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() => {
                            setDesktopPickerOpen(false);
                            void onReact(currentReel, currentReaction === r.id ? null : r.id);
                          }}
                          title={r.label}
                          className="w-9 h-9 rounded-full flex items-center justify-center"
                        >
                          <AppleEmoji emoji={r.emoji} sizeClassName="w-6 h-6" eager />
                        </motion.button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => void onReact(currentReel, currentReaction ? null : 'like')}
                  aria-label="Like reel"
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                    reactionMeta
                      ? 'bg-[#1877F2]/25 ring-2 ring-[#1877F2] text-white'
                      : 'bg-[#3A3B3C] hover:bg-[#4E4F50] text-white'
                  }`}
                >
                  {reactionMeta ? (
                    <AppleEmoji emoji={reactionMeta.emoji} sizeClassName="w-6 h-6" eager />
                  ) : (
                    <FbThumbUpIcon active className="w-5 h-5" />
                  )}
                </motion.button>
                <span className="text-xs font-mono-tabular font-semibold text-white/90 mt-1">
                  {formatCompactCount(currentReel.likesCount)}
                </span>
              </div>

              {/* Comment */}
              <div className="flex flex-col items-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onOpenComments(currentReel)}
                  aria-label="Comment on reel"
                  className="w-12 h-12 rounded-full bg-[#3A3B3C] hover:bg-[#4E4F50] text-white flex items-center justify-center transition-colors"
                >
                  <FbCommentIcon active className="w-5 h-5" />
                </motion.button>
                <span className="text-xs font-mono-tabular font-semibold text-white/90 mt-1">
                  {formatCompactCount(currentReel.commentsCount)}
                </span>
              </div>

              {/* Share */}
              <div className="flex flex-col items-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onOpenShare(currentReel)}
                  aria-label="Share reel"
                  className="w-12 h-12 rounded-full bg-[#3A3B3C] hover:bg-[#4E4F50] text-white flex items-center justify-center transition-colors"
                >
                  <FbShareIcon active className="w-5 h-5" />
                </motion.button>
                <span className="text-xs font-mono-tabular font-semibold text-white/90 mt-1">
                  {formatCompactCount(currentReel.sharesCount)}
                </span>
              </div>

              {/* Save Bookmark */}
              <div className="flex flex-col items-center">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => void onToggleSave(currentReel.id)}
                  aria-label={isSaved ? 'Remove bookmark' : 'Save reel'}
                  title={isSaved ? 'Saved' : 'Save reel'}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                    isSaved
                      ? 'bg-[#1877F2] text-white'
                      : 'bg-[#3A3B3C] hover:bg-[#4E4F50] text-white'
                  }`}
                >
                  <FbSavedIcon active={isSaved} className="w-5 h-5" />
                </motion.button>
                <span className="text-[11px] font-medium text-white/75 mt-1">
                  {isSaved ? 'Saved' : 'Save'}
                </span>
              </div>

              {/* More Menu */}
              <div className="relative">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setDesktopMoreOpen((prev) => !prev)}
                  aria-label="More reel options"
                  className="w-12 h-12 rounded-full bg-[#3A3B3C] hover:bg-[#4E4F50] text-white flex items-center justify-center transition-colors"
                >
                  <MoreHorizontal className="w-5 h-5" />
                </motion.button>

                <AnimatePresence>
                  {desktopMoreOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, x: 8 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.94, x: 8 }}
                      className="absolute bottom-0 left-14 w-56 rounded-xl bg-[#242526] border border-white/15 shadow-2xl p-1.5 z-40"
                    >
                      {onCopyLink && (
                        <button
                          type="button"
                          onClick={() => {
                            onCopyLink(currentReel);
                            setDesktopMoreOpen(false);
                          }}
                          className="w-full px-3 py-2.5 rounded-lg hover:bg-white/10 text-left text-xs font-semibold flex items-center gap-2.5"
                        >
                          <Copy className="w-4 h-4 text-white/80" />
                          Copy Reel link
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setDesktopMoreOpen(false);
                          onOpenAuthor(currentReel.authorUid);
                        }}
                        className="w-full px-3 py-2.5 rounded-lg hover:bg-white/10 text-left text-xs font-semibold flex items-center gap-2.5"
                      >
                        <AssetImage
                          src={currentReel.authorAvatarUrl}
                          alt={currentReel.authorName}
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        View creator profile
                      </button>
                      {canDeleteCurrentReel && onDeleteReel && (
                        confirmDeleteId === currentReel.id ? (
                          <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-400/30 flex items-center justify-between gap-1.5 mt-1">
                            <span className="text-[11px] font-semibold text-rose-200">Delete?</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  setDesktopMoreOpen(false);
                                  void onDeleteReel(currentReel);
                                }}
                                aria-label="Confirm delete reel"
                                className="p-1 rounded bg-[#E41E3F] text-white"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                aria-label="Cancel delete reel"
                                className="p-1 rounded bg-white/15 text-white"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(currentReel.id)}
                            className="w-full px-3 py-2.5 rounded-lg hover:bg-rose-500/15 text-rose-400 text-left text-xs font-semibold flex items-center gap-2.5"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete Reel
                          </button>
                        )
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right-Edge Up / Down Facebook Web Reels Navigation Arrows */}
          {reels.length > 1 && (
            <div className="absolute right-5 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-20">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                onClick={goPrev}
                aria-label="Previous reel"
                title="Previous reel (Arrow Up)"
                className="w-12 h-12 rounded-full bg-[#3A3B3C] hover:bg-[#4E4F50] border border-white/10 text-white shadow-xl flex items-center justify-center transition-colors"
              >
                <ChevronUp className="w-6 h-6" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                onClick={goNext}
                aria-label="Next reel"
                title="Next reel (Arrow Down)"
                className="w-12 h-12 rounded-full bg-[#3A3B3C] hover:bg-[#4E4F50] border border-white/10 text-white shadow-xl flex items-center justify-center transition-colors"
              >
                <ChevronDown className="w-6 h-6" />
              </motion.button>
            </div>
          )}
        </div>

        {/* Optional Collapsible Dark Side Queue on Wide Desktop (xl:) */}
        {showDesktopQueue && (
          <aside className="hidden xl:flex flex-col w-80 bg-[#242526] border-l border-white/10 shrink-0">
            <div className="px-4 py-3.5 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-white">Up Next</h2>
              <span className="text-xs font-mono-tabular text-white/60">
                {reels.length} reels
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
              {reels.map((reel, idx) => {
                const selected = idx === activeIndex;
                return (
                  <motion.button
                    key={reel.id}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => selectIndex(idx)}
                    className={`w-full text-left p-2.5 rounded-xl transition-colors flex items-center gap-3 ${
                      selected
                        ? 'bg-[#1877F2]/20 ring-1 ring-[#1877F2]/60'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="relative w-12 h-16 rounded-lg overflow-hidden bg-black border border-white/10 shrink-0 flex items-center justify-center">
                      <AssetImage
                        src={reel.authorAvatarUrl}
                        alt={reel.authorName}
                        className="w-full h-full object-cover opacity-80"
                      />
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        {selected ? (
                          <Play className="w-4 h-4 text-[#4599FF] fill-[#4599FF]" />
                        ) : (
                          <FbReelsIcon className="w-4 h-4 text-white/90" />
                        )}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white truncate">
                        <AppleEmojiText text={reel.caption || `${reel.authorName}'s Reel`} />
                      </p>
                      <p className="text-[11px] text-white/75 truncate mt-0.5 flex items-center gap-1">
                        <span className="truncate">{reel.authorName}</span>
                        {verifiedUids?.has(reel.authorUid) && <VerifiedBadge size="xs" />}
                      </p>
                      <p className="text-[11px] text-white/50 font-mono-tabular mt-0.5">
                        {formatCompactCount(reel.viewsCount)} views · {formatCompactCount(reel.likesCount)} likes
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
  );
};
