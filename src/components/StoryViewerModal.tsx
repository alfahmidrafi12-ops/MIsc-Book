import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Clapperboard, MessageCircle, X } from 'lucide-react';
import { CampusPost } from '../types/campus';
import { formatRelativeTime } from '../lib/campusService';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';
import { VerifiedBadge } from './VerifiedBadge';

interface StoryViewerModalProps {
  stories: CampusPost[];
  initialIndex: number | null;
  verifiedUids?: Set<string>;
  onClose: () => void;
  onOpenAuthor: (uid: string) => void;
  onOpenComments: (post: CampusPost) => void;
  onWatchReels: () => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  initialIndex,
  verifiedUids,
  onClose,
  onOpenAuthor,
  onOpenComments,
  onWatchReels,
}) => {
  const [index, setIndex] = useState<number>(initialIndex ?? 0);

  useEffect(() => {
    if (initialIndex !== null) {
      setIndex(initialIndex);
    }
  }, [initialIndex]);

  useEffect(() => {
    if (initialIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setIndex((prev) => (prev + 1 < stories.length ? prev + 1 : 0));
      }
      if (e.key === 'ArrowLeft') {
        setIndex((prev) => (prev - 1 >= 0 ? prev - 1 : stories.length - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [initialIndex, stories.length, onClose]);

  const current = initialIndex !== null ? stories[index] : null;

  return (
    <AnimatePresence>
      {initialIndex !== null && current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md h-[86vh] max-h-[760px] rounded-3xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl flex flex-col justify-between"
          >
            {/* Top Progress Segments + Author Header */}
            <div className="relative z-20 p-3.5 bg-gradient-to-b from-black/80 via-black/40 to-transparent space-y-3">
              <div className="flex items-center gap-1.5">
                {stories.map((s, i) => (
                  <div
                    key={s.id}
                    className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden"
                  >
                    <motion.div
                      initial={i === index ? { width: '0%' } : false}
                      animate={{
                        width: i < index ? '100%' : i === index ? '100%' : '0%',
                      }}
                      transition={
                        i === index ? { duration: 5, ease: 'linear' } : { duration: 0.2 }
                      }
                      className="h-full bg-white rounded-full"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuthor(current.authorUid);
                  }}
                  className="flex items-center gap-2.5 text-left min-w-0"
                >
                  <AssetImage
                    src={current.authorAvatarUrl}
                    alt={current.authorName}
                    className="w-9 h-9 rounded-full object-cover border border-white/40 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white flex items-center gap-1 min-w-0">
                      <span className="truncate">{current.authorName}</span>
                      {verifiedUids?.has(current.authorUid) && <VerifiedBadge size="xs" />}
                    </p>
                    <p className="text-[11px] text-white/75 font-mono-tabular">
                      {current.authorGrade} · {formatRelativeTime(current.createdAt)}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close story"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Story Media */}
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
                className="flex-1 flex items-center justify-center overflow-hidden px-2"
              >
                <MediaRenderer
                  kind={current.kind}
                  mediaAssetId={current.mediaAssetId}
                  externalVideoUrl={current.externalVideoUrl}
                  videoSourceType={current.videoSourceType}
                  alt={current.caption || `${current.authorName}'s story`}
                  verticalReel
                />
              </motion.div>
            </AnimatePresence>

            {/* Prev / Next Navigation Buttons */}
            {stories.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev - 1 + stories.length) % stories.length)}
                  aria-label="Previous story"
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIndex((prev) => (prev + 1) % stories.length)}
                  aria-label="Next story"
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Bottom Caption + Quick Actions */}
            <div className="relative z-20 p-4 bg-gradient-to-t from-black/85 via-black/50 to-transparent text-white space-y-2.5">
              {current.caption && (
                <p className="text-xs sm:text-sm text-white/95 line-clamp-3 leading-relaxed">
                  {current.caption}
                </p>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenComments(current);
                  }}
                  className="flex-1 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 backdrop-blur-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Comment ({current.commentsCount})
                </button>
                {current.kind === 'reel' && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onWatchReels();
                    }}
                    className="h-10 px-4 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Clapperboard className="w-3.5 h-3.5" />
                    Open Reels
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
