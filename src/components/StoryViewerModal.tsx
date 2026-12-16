import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  CampusPost,
  POST_BG_PRESETS,
  REACTION_OPTIONS,
  ReactionType,
  SCHEMA_LIMITS,
} from '../types/campus';
import { formatRelativeTime } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';
import { markStoryViewed } from './StoriesStrip';

interface FloatingReactionBurst {
  id: number;
  emoji: string;
}

interface StoryViewerModalProps {
  stories: CampusPost[];
  initialIndex: number | null;
  currentUid?: string;
  isAdmin?: boolean;
  verifiedUids?: Set<string>;
  onClose: () => void;
  onOpenAuthor: (uid: string) => void;
  onOpenComments: (post: CampusPost) => void;
  onReactStory?: (post: CampusPost, reaction: ReactionType) => Promise<void>;
  onReplyStory?: (post: CampusPost, text: string) => Promise<void>;
  onDeleteStory?: (post: CampusPost) => Promise<void>;
}

const STORY_QUICK_REACTIONS = REACTION_OPTIONS.slice(0, 6);

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  initialIndex,
  currentUid,
  isAdmin = false,
  verifiedUids,
  onClose,
  onOpenAuthor,
  onOpenComments,
  onReactStory,
  onReplyStory,
  onDeleteStory,
}) => {
  const [index, setIndex] = useState<number>(initialIndex ?? 0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replySentHint, setReplySentHint] = useState<string | null>(null);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [bursts, setBursts] = useState<FloatingReactionBurst[]>([]);

  useEffect(() => {
    if (initialIndex !== null) {
      setIndex(initialIndex);
      setConfirmDelete(false);
      setReplyText('');
      setReplySentHint(null);
      setReplyError(null);
    }
  }, [initialIndex]);

  useEffect(() => {
    if (index >= stories.length && stories.length > 0) {
      setIndex(stories.length - 1);
    }
    setConfirmDelete(false);
  }, [stories.length, index]);

  const current = initialIndex !== null ? stories[index] : null;

  useEffect(() => {
    if (current?.id) {
      markStoryViewed(current.id);
    }
  }, [current?.id]);

  useEffect(() => {
    if (initialIndex === null || stories.length === 0) return;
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

  const spawnFloatingEmoji = (emoji: string) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-8), { id, emoji }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 950);
  };

  const handleTapEmoji = (reaction: ReactionType, emoji: string) => {
    if (!current) return;
    spawnFloatingEmoji(emoji);
    void onReactStory?.(current, reaction);
  };

  const handleSendQuickReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || !replyText.trim() || sendingReply) return;
    setSendingReply(true);
    setReplyError(null);
    try {
      if (onReplyStory) {
        await onReplyStory(current, replyText.trim());
        setReplyText('');
        setReplySentHint('Reply sent!');
        window.setTimeout(() => setReplySentHint(null), 2000);
      } else {
        onClose();
        onOpenComments(current);
      }
    } catch (err) {
      setReplyError(getReadableErrorMessage(err, 'Could not send story reply.'));
    } finally {
      setSendingReply(false);
    }
  };

  const hasMedia = Boolean(current?.mediaAssetId || current?.externalVideoUrl);
  const isVideoStory = Boolean(
    current &&
      ((current.videoSourceType === 'upload' && current.mediaAssetId) ||
        current.externalVideoUrl)
  );
  const canDelete = Boolean(
    current &&
      onDeleteStory &&
      (isAdmin || (Boolean(currentUid) && current.authorUid === currentUid))
  );
  const bgPreset = current?.bgStyle
    ? POST_BG_PRESETS.find((b) => b.id === current.bgStyle)
    : undefined;

  return (
    <AnimatePresence>
      {initialIndex !== null && current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex items-center justify-center p-0 sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md h-[100dvh] sm:h-[86vh] sm:max-h-[760px] rounded-none sm:rounded-3xl overflow-hidden bg-black sm:border border-white/10 shadow-2xl flex flex-col justify-between pb-safe"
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
                      Story · {current.authorGrade} · {formatRelativeTime(current.createdAt)}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {canDelete && onDeleteStory && (
                    !confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        aria-label="Delete story"
                        title="Delete story"
                        className="w-9 h-9 rounded-full bg-white/15 hover:bg-rose-600/80 text-white flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 bg-black/80 border border-rose-400/50 rounded-full px-2 py-1">
                        <span className="text-[11px] font-semibold text-rose-200 px-1">Delete?</span>
                        <button
                          type="button"
                          onClick={() => {
                            const target = current;
                            setConfirmDelete(false);
                            if (stories.length <= 1) onClose();
                            void onDeleteStory(target);
                          }}
                          aria-label="Confirm delete story"
                          className="w-7 h-7 rounded-full bg-[#E41E3F] text-white flex items-center justify-center"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          aria-label="Cancel delete story"
                          className="w-7 h-7 rounded-full bg-white/15 text-white flex items-center justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )
                  )}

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
            </div>

            {/* Story Media or Text Card */}
            <div className="flex-1 relative flex items-center justify-center overflow-hidden">
              {hasMedia ? (
                <MediaRenderer
                  key={current.id}
                  kind={current.kind}
                  mediaAssetId={current.mediaAssetId}
                  externalVideoUrl={current.externalVideoUrl}
                  videoSourceType={current.videoSourceType}
                  alt={current.caption || `${current.authorName}'s story`}
                  verticalReel
                  immersiveReel={isVideoStory}
                  isActive
                  soundControlClassName="top-3 right-3 z-30"
                  progressBarClassName="bottom-0 inset-x-0 z-30"
                />
              ) : (
                <div
                  className={`w-full h-full ${
                    bgPreset?.className || 'bg-gradient-to-br from-[#1877F2] via-[#1D4ED8] to-[#0E7490]'
                  } flex flex-col items-center justify-center p-8 text-center`}
                >
                  <p
                    className={`font-display text-2xl sm:text-3xl font-bold leading-snug drop-shadow ${
                      bgPreset?.textClass || 'text-white'
                    }`}
                  >
                    <AppleEmojiText text={current.caption || current.feeling || 'Story'} />
                  </p>
                  {current.feeling && current.caption && (
                    <span className="mt-4 text-xs font-medium text-white/80">
                      — {current.feeling}
                    </span>
                  )}
                </div>
              )}

              {/* Floating Reaction Bursts */}
              <div className="pointer-events-none fixed sm:absolute bottom-24 right-8 z-40">
                {bursts.map((burst) => (
                  <motion.div
                    key={burst.id}
                    initial={{ opacity: 0, y: 10, scale: 0.6 }}
                    animate={{ opacity: [0, 1, 1, 0], y: -110, scale: [0.6, 1.35, 1.1] }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className="absolute bottom-0 right-0"
                  >
                    <AppleEmoji emoji={burst.emoji} sizeClassName="w-10 h-10 drop-shadow-xl" eager />
                  </motion.div>
                ))}
              </div>
            </div>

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

            {/* Authentic Facebook Bottom Story Bar: Caption + Reply Input + Tap-to-React Emojis */}
            <div className="relative z-20 p-3.5 pb-[calc(0.85rem+env(safe-area-inset-bottom,0px))] sm:pb-3.5 bg-gradient-to-t from-black/90 via-black/65 to-transparent text-white space-y-2.5">
              {hasMedia && current.caption && (
                <p className="text-xs sm:text-sm text-white/95 line-clamp-2 leading-relaxed px-1">
                  <AppleEmojiText text={current.caption} />
                </p>
              )}

              {replySentHint && (
                <div className="text-center text-[11px] font-semibold text-emerald-300">
                  {replySentHint}
                </div>
              )}
              {replyError && (
                <div className="text-center text-[11px] font-semibold text-rose-300">
                  {replyError}
                </div>
              )}

              <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar py-0.5">
                {STORY_QUICK_REACTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTapEmoji(item.id, item.emoji)}
                    title={item.label}
                    className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/10 hover:bg-white/25 hover:scale-110 active:scale-90 transition-all flex items-center justify-center shrink-0"
                  >
                    <AppleEmoji emoji={item.emoji} sizeClassName="w-6 h-6" eager />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <form onSubmit={handleSendQuickReply} className="flex-1 flex items-center gap-1.5 min-w-0">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    maxLength={SCHEMA_LIMITS.commentMax}
                    placeholder="Send a message..."
                    className="flex-1 min-w-0 h-11 sm:h-10 px-4 rounded-full bg-white/15 border border-white/25 text-base sm:text-sm text-white placeholder:text-white/70 focus:outline-none focus:bg-black/50 focus:border-white/50"
                  />
                  {replyText.trim() && (
                    <button
                      type="submit"
                      disabled={sendingReply}
                      aria-label="Send story reply"
                      className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white flex items-center justify-center shrink-0"
                    >
                      {sendingReply ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </form>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenComments(current);
                  }}
                  className="h-11 sm:h-10 px-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold shrink-0"
                >
                  Comments ({current.commentsCount})
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
