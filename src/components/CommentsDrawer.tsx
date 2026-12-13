import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Send, Trash2, X } from 'lucide-react';
import { CampusPost, PostComment, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import {
  addPostComment,
  deletePostComment,
  fetchPostComments,
  formatRelativeTime,
} from '../lib/campusService';
import { AssetImage } from './AssetImage';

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

  useEffect(() => {
    if (!post) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchPostComments(post.id)
      .then((items) => {
        if (active) setComments(items);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load comments.');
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
    setSubmitting(true);
    setError(null);
    try {
      const created = await addPostComment(post, student, text);
      setComments((prev) => [...prev, created]);
      setText('');
      onCommentAdded(post.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!post) return;
    try {
      await deletePostComment(post.id, commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete comment.');
    }
  };

  return (
    <AnimatePresence>
      {post && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-slate-900 truncate">
                  Comments on {post.authorName}&apos;s Post
                </h2>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comments"
                className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D91E2A]">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-[#D91E2A]" />
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No comments yet. Start the conversation below!
                </div>
              ) : (
                comments.map((comment, idx) => {
                  const avatar =
                    comment.authorUid === student.uid
                      ? student.avatarUrl
                      : studentsByUid[comment.authorUid]?.avatarUrl || '';
                  return (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.15) }}
                      className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 last:border-b-0"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AssetImage
                          src={avatar}
                          alt={comment.authorName}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="bg-[#F0F2F5] rounded-2xl px-3.5 py-2">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="font-semibold text-slate-900">
                                {comment.authorName}
                              </span>
                              <span className="font-mono-tabular text-slate-500">
                                {comment.authorSchoolId}
                              </span>
                            </div>
                            <p className="text-sm text-slate-800 mt-0.5 break-words">
                              {comment.text}
                            </p>
                          </div>
                          <span className="text-[11px] text-slate-400 pl-2 mt-0.5 inline-block">
                            {formatRelativeTime(comment.createdAt)}
                          </span>
                        </div>
                      </div>

                      {comment.authorUid === student.uid && (
                        <button
                          type="button"
                          onClick={() => handleDelete(comment.id)}
                          aria-label="Delete comment"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#D91E2A] hover:bg-red-50 shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-slate-200 bg-slate-50/70 rounded-b-2xl flex items-center gap-2.5"
            >
              <AssetImage
                src={student.avatarUrl}
                alt={student.fullName}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={SCHEMA_LIMITS.commentMax}
                placeholder="Write a comment..."
                className="flex-1 h-10 px-3.5 rounded-full border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#D91E2A]"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.94 }}
                disabled={submitting || !text.trim()}
                className="h-10 px-4 rounded-full bg-[#D91E2A] text-white text-sm font-semibold hover:bg-[#B91520] disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Send</span>
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
