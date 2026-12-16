import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Send, Trash2, X } from 'lucide-react';
import { CampusPost, PostComment, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import {
  addPostComment,
  deletePostComment,
  fetchPostComments,
  formatRelativeTime,
} from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';

const QUICK_COMMENT_EMOJIS = ['❤️', '😂', '😍', '🔥', '👏', '😮', '😢', '🙌'];

interface CommentsDrawerProps {
  post: CampusPost | null;
  student: StudentProfile;
  studentsByUid?: Record<string, StudentProfile>;
  onClose: () => void;
  onCommentAdded: (postId: string) => void;
}

export const CommentsDrawer: React.FC<CommentsDrawerProps> = ({
  post,
  student,
  studentsByUid = {},
  onClose,
  onCommentAdded,
}) => {
  const [comments, setComments] = useState<PostComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitAttemptRef = useRef(0);
  const activePostIdRef = useRef<string | null>(null);

  useEffect(() => {
    activePostIdRef.current = post?.id || null;
    submitAttemptRef.current += 1;
    setSubmitting(false);
    setText('');
    if (!post) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchPostComments(post.id)
      .then((items) => {
        if (active) setComments(items);
      })
      .catch((err) => {
        if (active) setError(getReadableErrorMessage(err, 'Unable to load comments.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [post]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !text.trim() || submitting) return;
    const attemptId = ++submitAttemptRef.current;
    const targetPost = post;
    const draft = text;
    setSubmitting(true);
    setError(null);
    try {
      const created = await addPostComment(targetPost, student, draft);
      if (submitAttemptRef.current !== attemptId || activePostIdRef.current !== targetPost.id) return;
      setComments((prev) => [...prev, created]);
      setText('');
      onCommentAdded(targetPost.id);
    } catch (err) {
      if (submitAttemptRef.current !== attemptId || activePostIdRef.current !== targetPost.id) return;
      setError(getReadableErrorMessage(err, 'Could not send comment.'));
    } finally {
      if (submitAttemptRef.current === attemptId) {
        setSubmitting(false);
      }
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!post) return;
    try {
      await deletePostComment(post.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not delete comment.'));
    }
  };

  return (
    <AnimatePresence>
      {post && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 32, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2.5 sm:hidden shrink-0" />
            <div className="px-5 py-3.5 sm:py-4 border-b border-[#E4E6EB] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-[#050505] truncate flex items-center gap-1">
                  <span className="truncate">{post.authorName}&apos;s Post</span>
                  {(post.authorUid === student.uid
                    ? student.isVerified
                    : studentsByUid[post.authorUid]?.isVerified) && <VerifiedBadge size="xs" />}
                </h2>
                <p className="text-xs text-[#65676B] font-mono-tabular">
                  {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comments"
                className="w-9 h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#65676B]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#65676B]">
                  No comments yet. Be the first to comment!
                </div>
              ) : (
                comments.map((comment, idx) => {
                  const liveAuthor =
                    comment.authorUid === student.uid
                      ? student
                      : studentsByUid[comment.authorUid];
                  const avatar = liveAuthor?.avatarUrl || '';
                  const displayName = liveAuthor?.fullName || comment.authorName;
                  return (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.16,
                        ease: [0.22, 1, 0.36, 1],
                        delay: Math.min(idx * 0.02, 0.1),
                      }}
                      className="flex items-start justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <AssetImage
                          src={avatar}
                          alt={displayName}
                          className="w-8 h-8 rounded-full object-cover border border-[#E4E6EB] shrink-0 mt-0.5"
                        />
                        <div className="min-w-0">
                          <div className="bg-[#F0F2F5] rounded-2xl px-3.5 py-2 inline-block max-w-full">
                            <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                              <span className="font-semibold text-[#050505] inline-flex items-center gap-1">
                                <span>{displayName}</span>
                                {liveAuthor?.isVerified && <VerifiedBadge size="xs" />}
                              </span>
                            </div>
                            <p className="text-[14px] text-[#050505] mt-0.5 break-words leading-snug">
                              <AppleEmojiText text={comment.text} />
                            </p>
                          </div>
                          <div className="flex items-center gap-3 pl-3 mt-1 text-[12px] text-[#65676B]">
                            <span>{formatRelativeTime(comment.createdAt)}</span>
                            {comment.authorUid === student.uid && (
                              <button
                                type="button"
                                onClick={() => handleDelete(comment.id)}
                                aria-label="Delete comment"
                                className="font-semibold text-[#65676B] hover:text-[#E41E3F] hover:underline inline-flex items-center gap-1"
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            <div className="border-t border-[#E4E6EB] bg-white sm:rounded-b-2xl">
              <div className="px-3.5 pt-2 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
                {QUICK_COMMENT_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setText((prev) => `${prev}${emoji}`.slice(0, SCHEMA_LIMITS.commentMax))}
                    className="min-w-[38px] min-h-[36px] rounded-full hover:bg-[#F0F2F5] active:scale-90 transition-all flex items-center justify-center shrink-0"
                    aria-label={`Insert ${emoji}`}
                  >
                    <AppleEmoji emoji={emoji} sizeClassName="w-6 h-6" eager />
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="px-3.5 py-2.5 sm:px-4 sm:py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:pb-3.5 flex items-center gap-2"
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
                  className="flex-1 h-10 px-4 rounded-full border border-transparent bg-[#F0F2F5] text-[14px] text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:border-[#E4E6EB] focus:ring-2 focus:ring-[#1877F2]/20 transition-all"
                />
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.94 }}
                  disabled={submitting || !text.trim()}
                  className="h-10 px-4 rounded-full bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-45 inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Post</span>
                </motion.button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
