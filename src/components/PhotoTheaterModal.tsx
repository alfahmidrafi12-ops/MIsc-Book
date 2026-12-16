import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Globe,
  Loader2,
  MessageCircle,
  Send,
  Share2,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  CampusPost,
  PostComment,
  ReactionType,
  SCHEMA_LIMITS,
  StudentProfile,
  getReactionMeta,
} from '../types/campus';
import {
  addPostComment,
  fetchPostComments,
  formatRelativeTime,
} from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';

interface PhotoTheaterModalProps {
  lightbox: { src: string; title: string; post?: CampusPost } | null;
  student: StudentProfile;
  studentsByUid: Record<string, StudentProfile>;
  reactionsByPost: Record<string, ReactionType>;
  onClose: () => void;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onOpenShare: (post: CampusPost) => void;
  onOpenAuthor: (uid: string) => void;
  onCommentAdded: (postId: string) => void;
}

export const PhotoTheaterModal: React.FC<PhotoTheaterModalProps> = ({
  lightbox,
  student,
  studentsByUid,
  reactionsByPost,
  onClose,
  onReact,
  onOpenShare,
  onOpenAuthor,
  onCommentAdded,
}) => {
  const post = lightbox?.post;
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText('');
    setError(null);
    if (!post) {
      setComments([]);
      return;
    }
    let active = true;
    setLoadingComments(true);
    fetchPostComments(post.id)
      .then((list) => {
        if (active) setComments(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingComments(false);
      });
    return () => {
      active = false;
    };
  }, [post]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !text.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await addPostComment(post, student, text);
      setComments((prev) => [...prev, created]);
      setText('');
      onCommentAdded(post.id);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not post comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  const userReaction = post ? reactionsByPost[post.id] : undefined;
  const activeMeta = getReactionMeta(userReaction);
  const authorProfile = post
    ? post.authorUid === student.uid
      ? student
      : studentsByUid[post.authorUid]
    : undefined;

  return (
    <AnimatePresence>
      {lightbox && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black flex flex-col lg:flex-row overflow-hidden"
          onClick={onClose}
        >
          {/* Left Stage: Full-screen Dark Image Canvas */}
          <div className="relative flex-1 min-h-0 flex items-center justify-center bg-[#050505] p-3 sm:p-6">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo theater"
              className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.img
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              src={lightbox.src}
              alt={lightbox.title}
              onClick={(e) => e.stopPropagation()}
              className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
            />

            {!post && (
              <div className="absolute bottom-4 inset-x-4 text-center pointer-events-none">
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-black/65 text-white text-xs font-medium backdrop-blur-xs">
                  {lightbox.title}
                </span>
              </div>
            )}
          </div>

          {/* Right Sidebar: Authentic Facebook Photo Details & Live Comments */}
          {post && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full lg:w-[380px] xl:w-[410px] max-h-[44dvh] lg:max-h-none bg-white border-t lg:border-t-0 lg:border-l border-[#E4E6EB] flex flex-col shrink-0"
            >
              <div className="px-4 py-3 border-b border-[#E4E6EB] flex items-center justify-between gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuthor(post.authorUid);
                  }}
                  className="flex items-center gap-2.5 min-w-0 text-left group"
                >
                  <AssetImage
                    src={post.authorAvatarUrl}
                    alt={post.authorName}
                    className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB]"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#050505] group-hover:underline truncate inline-flex items-center gap-1">
                      <span className="truncate">{post.authorName}</span>
                      {authorProfile?.isVerified && <VerifiedBadge size="xs" />}
                    </p>
                    <p className="text-[11px] text-[#65676B] flex items-center gap-1">
                      <span>{formatRelativeTime(post.createdAt)}</span>
                      <span>·</span>
                      <Globe className="w-3 h-3" />
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close sidebar"
                  className="hidden lg:flex w-8 h-8 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505] items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0">
                {post.caption && (
                  <p className="text-[14px] text-[#050505] leading-relaxed whitespace-pre-wrap break-words">
                    <AppleEmojiText text={post.caption} />
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-[#65676B] py-1.5 border-y border-[#E4E6EB]">
                  <span className="font-mono-tabular">
                    {post.likesCount} {post.likesCount === 1 ? 'reaction' : 'reactions'}
                  </span>
                  <span className="font-mono-tabular">
                    {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1 pb-2 border-b border-[#E4E6EB]">
                  <button
                    type="button"
                    onClick={() => void onReact(post, userReaction ? null : 'like')}
                    className={`h-9 rounded-md inline-flex items-center justify-center gap-1.5 text-xs font-semibold ${
                      activeMeta
                        ? `${activeMeta.colorClass} bg-[#E7F3FF]/70`
                        : 'text-[#65676B] hover:bg-[#F0F2F5]'
                    }`}
                  >
                    {activeMeta ? (
                      <>
                        <AppleEmoji emoji={activeMeta.emoji} sizeClassName="w-4 h-4" eager />
                        <span>{activeMeta.label}</span>
                      </>
                    ) : (
                      <>
                        <ThumbsUp className="w-4 h-4" />
                        <span>Like</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="h-9 rounded-md inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#65676B] hover:bg-[#F0F2F5]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Comment</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenShare(post)}
                    className="h-9 rounded-md inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#65676B] hover:bg-[#F0F2F5]"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                </div>

                {error && (
                  <p className="text-xs text-[#E41E3F] bg-rose-50 px-2.5 py-1.5 rounded-lg">
                    {error}
                  </p>
                )}

                {loadingComments ? (
                  <div className="py-6 flex items-center justify-center gap-2 text-xs text-[#65676B]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                    Loading comments...
                  </div>
                ) : comments.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#65676B]">
                    No comments yet. Write the first comment!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {comments.map((c) => {
                      const live = c.authorUid === student.uid ? student : studentsByUid[c.authorUid];
                      return (
                        <div key={c.id} className="flex items-start gap-2">
                          <AssetImage
                            src={live?.avatarUrl || ''}
                            alt={live?.fullName || c.authorName}
                            className="w-7 h-7 rounded-full object-cover border border-[#E4E6EB] shrink-0 mt-0.5"
                          />
                          <div className="min-w-0">
                            <div className="bg-[#F0F2F5] rounded-2xl px-3 py-1.5 inline-block max-w-full">
                              <p className="text-[12.5px] font-semibold text-[#050505]">
                                {live?.fullName || c.authorName}
                              </p>
                              <p className="text-[13px] text-[#050505] break-words">
                                <AppleEmojiText text={c.text} />
                              </p>
                            </div>
                            <p className="text-[11px] text-[#65676B] pl-2 mt-0.5">
                              {formatRelativeTime(c.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="px-3 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom,0px))] border-t border-[#E4E6EB] flex items-center gap-2 bg-white shrink-0"
              >
                <AssetImage
                  src={student.avatarUrl}
                  alt={student.fullName}
                  className="w-8 h-8 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                />
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={SCHEMA_LIMITS.commentMax}
                  placeholder="Write a comment..."
                  className="flex-1 h-9 px-3.5 rounded-full bg-[#F0F2F5] text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:ring-2 focus:ring-[#1877F2]/20"
                />
                <button
                  type="submit"
                  disabled={submitting || !text.trim()}
                  aria-label="Send comment"
                  className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center disabled:opacity-45 hover:bg-[#166FE5] shrink-0"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
