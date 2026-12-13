import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Eye,
  MessageCircle,
  Plus,
  Share2,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { CampusPost, REACTION_OPTIONS, ReactionType } from '../types/campus';
import { formatRelativeTime } from '../lib/campusService';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';

interface ReelsStageProps {
  reels: CampusPost[];
  userReactions: Record<string, ReactionType>;
  savedPostIds: Set<string>;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onToggleSave: (postId: string) => Promise<void>;
  onOpenComments: (post: CampusPost) => void;
  onOpenShare: (post: CampusPost) => void;
  onOpenCreateReel: () => void;
  onOpenAuthor: (uid: string) => void;
  onViewReel?: (postId: string) => void;
}

export const ReelsStage: React.FC<ReelsStageProps> = ({
  reels,
  userReactions,
  savedPostIds,
  onReact,
  onToggleSave,
  onOpenComments,
  onOpenShare,
  onOpenCreateReel,
  onOpenAuthor,
  onViewReel,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [desktopPickerOpen, setDesktopPickerOpen] = useState(false);

  useEffect(() => {
    if (activeIndex >= reels.length && reels.length > 0) {
      setActiveIndex(0);
    }
    setPickerOpen(false);
    setDesktopPickerOpen(false);
  }, [reels.length, activeIndex]);

  useEffect(() => {
    const active = reels[activeIndex];
    if (active && onViewReel) {
      onViewReel(active.id);
    }
  }, [activeIndex, reels, onViewReel]);

  if (reels.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="fb-card p-8 sm:p-12 text-center max-w-2xl mx-auto"
      >
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#D91E2A] flex items-center justify-center mx-auto mb-4">
          <Clapperboard className="w-7 h-7" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">No Reels Yet</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto mb-6">
          Upload a video of any length or share a YouTube or Drive link with your classmates.
        </p>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={onOpenCreateReel}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D91E2A] text-white text-sm font-semibold hover:bg-[#B91520] shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Upload Reel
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

  return (
    <>
      {/* Mobile Vertical Full-Viewport Reels Experience */}
      <div className="lg:hidden relative h-[calc(100dvh-132px)] min-h-[480px] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-lg flex flex-col justify-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentReel.id}
            initial={{ opacity: 0, y: direction * 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: direction * -28 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <MediaRenderer
              kind="reel"
              mediaAssetId={currentReel.mediaAssetId}
              externalVideoUrl={currentReel.externalVideoUrl}
              videoSourceType={currentReel.videoSourceType}
              alt={currentReel.caption || 'Reel'}
              verticalReel
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute top-0 inset-x-0 p-3 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent pointer-events-none z-10">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono-tabular text-white/90 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-xs">
              {activeIndex + 1} / {reels.length}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono-tabular text-white/90 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-xs">
              <Eye className="w-3.5 h-3.5" />
              {currentReel.viewsCount || 0}
            </span>
            {currentReel.isBoosted && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-xs">
                <Zap className="w-3 h-3 fill-amber-400" />
                Featured
              </span>
            )}
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={onOpenCreateReel}
            className="pointer-events-auto inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#D91E2A] text-white text-xs font-semibold min-h-[36px] shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Reel
          </motion.button>
        </div>

        {/* Floating Right Action Rail */}
        <div className="absolute right-2.5 bottom-24 flex flex-col items-center gap-3 z-10">
          {reels.length > 1 && (
            <div className="flex flex-col gap-1.5 mb-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={goPrev}
                aria-label="Previous reel"
                className="w-11 h-11 rounded-full bg-black/55 text-white border border-white/15 flex items-center justify-center backdrop-blur-xs"
              >
                <ChevronUp className="w-5 h-5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={goNext}
                aria-label="Next reel"
                className="w-11 h-11 rounded-full bg-black/55 text-white border border-white/15 flex items-center justify-center backdrop-blur-xs"
              >
                <ChevronDown className="w-5 h-5" />
              </motion.button>
            </div>
          )}

          <div className="relative">
            <AnimatePresence>
              {pickerOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.85, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.85, x: 10 }}
                  className="absolute right-14 top-0 bg-white border border-slate-200 rounded-full px-2 py-1.5 shadow-xl flex items-center gap-1"
                >
                  {REACTION_OPTIONS.map((r) => (
                    <motion.button
                      key={r.id}
                      type="button"
                      whileHover={{ scale: 1.25 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        setPickerOpen(false);
                        void onReact(currentReel, currentReaction === r.id ? null : r.id);
                      }}
                      className="w-8 h-8 rounded-full text-lg flex items-center justify-center"
                    >
                      {r.emoji}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => void onReact(currentReel, currentReaction ? null : 'like')}
              onContextMenu={(e) => {
                e.preventDefault();
                setPickerOpen((prev) => !prev);
              }}
              className="flex flex-col items-center gap-0.5 text-white min-w-[44px]"
            >
              <span
                className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-xs border transition-colors ${
                  reactionMeta
                    ? 'bg-[#D91E2A] border-[#D91E2A]'
                    : 'bg-black/55 border-white/15'
                }`}
              >
                {reactionMeta ? (
                  <span className="text-lg">{reactionMeta.emoji}</span>
                ) : (
                  <ThumbsUp className="w-5 h-5" />
                )}
              </span>
              <span className="text-[11px] font-mono-tabular font-semibold drop-shadow">
                {currentReel.likesCount}
              </span>
            </motion.button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => onOpenComments(currentReel)}
            className="flex flex-col items-center gap-0.5 text-white min-w-[44px]"
          >
            <span className="w-11 h-11 rounded-full bg-black/55 border border-white/15 flex items-center justify-center backdrop-blur-xs">
              <MessageCircle className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-mono-tabular font-semibold drop-shadow">
              {currentReel.commentsCount}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => onOpenShare(currentReel)}
            className="flex flex-col items-center gap-0.5 text-white min-w-[44px]"
          >
            <span className="w-11 h-11 rounded-full bg-black/55 border border-white/15 flex items-center justify-center backdrop-blur-xs">
              <Share2 className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-mono-tabular font-semibold drop-shadow">
              {currentReel.sharesCount}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => void onToggleSave(currentReel.id)}
            aria-label={isSaved ? 'Remove bookmark' : 'Save reel'}
            className="flex flex-col items-center gap-0.5 text-white min-w-[44px]"
          >
            <span
              className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-xs border transition-colors ${
                isSaved
                  ? 'bg-[#0B7A2C] border-[#0B7A2C]'
                  : 'bg-black/55 border-white/15'
              }`}
            >
              <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-white' : ''}`} />
            </span>
          </motion.button>
        </div>

        {/* Bottom Author & Caption Scrim */}
        <div className="absolute bottom-0 inset-x-0 p-4 pr-16 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white z-10">
          <button
            type="button"
            onClick={() => onOpenAuthor(currentReel.authorUid)}
            className="flex items-center gap-2.5 text-left mb-1.5"
          >
            <AssetImage
              src={currentReel.authorAvatarUrl}
              alt={currentReel.authorName}
              className="w-9 h-9 rounded-full object-cover border border-white/40"
            />
            <div className="min-w-0">
              <span className="font-semibold text-sm truncate block">
                {currentReel.authorName}
              </span>
              <p className="text-[11px] text-white/75 font-mono-tabular">
                {currentReel.authorSchoolId} · {currentReel.authorGrade}
              </p>
            </div>
          </button>
          {currentReel.caption && (
            <p className="text-xs text-white/95 line-clamp-2 leading-relaxed">
              {currentReel.caption}
            </p>
          )}
        </div>
      </div>

      {/* Desktop 2-Column Cinema Stage + Queue */}
      <div className="hidden lg:grid grid-cols-12 gap-6 items-start">
        <div className="col-span-8 fb-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onOpenAuthor(currentReel.authorUid)}
              className="flex items-center gap-3 text-left min-w-0 group"
            >
              <AssetImage
                src={currentReel.authorAvatarUrl}
                alt={currentReel.authorName}
                className="w-10 h-10 rounded-full object-cover border border-slate-200 group-hover:scale-105 transition-transform"
              />
              <div className="min-w-0">
                <span className="font-semibold text-sm text-slate-900 group-hover:text-[#D91E2A] truncate block transition-colors">
                  {currentReel.authorName}
                </span>
                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tabular">{currentReel.authorSchoolId}</span> ·{' '}
                  <span>{currentReel.authorGrade}</span> ·{' '}
                  <span>{formatRelativeTime(currentReel.createdAt)}</span> ·{' '}
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-700 font-semibold">
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    {currentReel.viewsCount || 0} views
                  </span>
                  {currentReel.isBoosted && (
                    <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                      · <Zap className="w-3 h-3 fill-amber-500" /> Featured
                    </span>
                  )}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => void onToggleSave(currentReel.id)}
                aria-label="Save reel"
                className={`min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center transition-colors ${
                  isSaved
                    ? 'border-[#0B7A2C] bg-emerald-50 text-[#0B7A2C]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#0B7A2C]' : ''}`} />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={goPrev}
                disabled={reels.length <= 1}
                aria-label="Previous reel"
                className="min-h-[38px] min-w-[38px] rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center"
              >
                <ChevronUp className="w-4 h-4" />
              </motion.button>
              <span className="text-xs font-mono-tabular text-slate-500 px-1.5">
                {activeIndex + 1}/{reels.length}
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={goNext}
                disabled={reels.length <= 1}
                aria-label="Next reel"
                className="min-h-[38px] min-w-[38px] rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center"
              >
                <ChevronDown className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentReel.id}
              initial={{ opacity: 0, y: direction * 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: direction * -18 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <MediaRenderer
                kind="reel"
                mediaAssetId={currentReel.mediaAssetId}
                externalVideoUrl={currentReel.externalVideoUrl}
                videoSourceType={currentReel.videoSourceType}
                alt={currentReel.caption || 'Reel'}
              />
            </motion.div>
          </AnimatePresence>

          {currentReel.caption && (
            <p className="text-sm text-slate-800 leading-relaxed">{currentReel.caption}</p>
          )}

          <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1 relative">
            <div
              className="relative"
              onMouseEnter={() => setDesktopPickerOpen(true)}
              onMouseLeave={() => setDesktopPickerOpen(false)}
            >
              <AnimatePresence>
                {desktopPickerOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    className="flex absolute bottom-full left-0 mb-1.5 z-20 bg-white border border-slate-200 rounded-full px-2 py-1.5 shadow-xl items-center gap-1"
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
                        className="w-9 h-9 rounded-full text-xl flex items-center justify-center"
                      >
                        {r.emoji}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => void onReact(currentReel, currentReaction ? null : 'like')}
                className={`w-full min-h-[42px] rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${
                  reactionMeta
                    ? `${reactionMeta.colorClass} bg-red-50/70`
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {reactionMeta ? (
                  <>
                    <span className="text-base">{reactionMeta.emoji}</span>
                    <span>{reactionMeta.label}</span>
                  </>
                ) : (
                  <>
                    <ThumbsUp className="w-4 h-4" />
                    <span>Like</span>
                  </>
                )}
                <span className="font-mono-tabular">({currentReel.likesCount})</span>
              </motion.button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenComments(currentReel)}
              className="min-h-[42px] rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Comment</span>
              <span className="font-mono-tabular">({currentReel.commentsCount})</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onOpenShare(currentReel)}
              className="min-h-[42px] rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
              <span className="font-mono-tabular">({currentReel.sharesCount})</span>
            </motion.button>
          </div>
        </div>

        <aside className="col-span-4 fb-card p-4 space-y-3 sticky top-20">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">Up Next</h2>
            <button
              type="button"
              onClick={onOpenCreateReel}
              className="text-xs font-semibold text-[#D91E2A] hover:underline"
            >
              + New Reel
            </button>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {reels.map((reel, idx) => {
              const selected = idx === activeIndex;
              return (
                <motion.button
                  key={reel.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selectIndex(idx)}
                  className={`relative w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-3 ${
                    selected
                      ? 'border-[#D91E2A] bg-red-50/45'
                      : 'border-slate-200/80 bg-white hover:bg-slate-50'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="active-reel-indicator"
                      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                      className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-[#D91E2A]"
                    />
                  )}
                  <span
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      selected ? 'bg-[#D91E2A] text-white' : 'bg-slate-900 text-white'
                    }`}
                  >
                    <Clapperboard className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {reel.caption || `${reel.authorName}'s Reel`}
                      </p>
                      {reel.isBoosted && (
                        <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {reel.authorName} ·{' '}
                      <span className="font-mono-tabular">{reel.viewsCount || 0}</span> views ·{' '}
                      <span className="font-mono-tabular">{reel.likesCount}</span> likes
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </aside>
      </div>
    </>
  );
};
