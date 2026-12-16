import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CornerDownRight, Loader2, Send, ThumbsUp, Trash2, X } from 'lucide-react';
import { CampusPost, PostComment, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import {
  addPostComment,
  deletePostComment,
  fetchPostComments,
  fetchUserCommentLikes,
  formatRelativeTime,
  getTimestampMillis,
  toggleCommentLike,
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
  onOpenProfile?: (uid: string) => void;
}

export const CommentsDrawer: React.FC<CommentsDrawerProps> = ({
  post,
  student,
  studentsByUid = {},
  onClose,
  onCommentAdded,
  onOpenProfile,
}) => {
  const [comments, setComments] = useState<PostComment[]>([]);
  const [likedCommentIds, setLikedCommentIds] = useState<Set<string>>(new Set());
  const [sortMode, setSortMode] = useState<'relevant' | 'newest'>('relevant');
  const [replyingTo, setReplyingTo] = useState<{
    parentCommentId: string;
    replyToName: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitAttemptRef = useRef(0);
  const activePostIdRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    activePostIdRef.current = post?.id || null;
    submitAttemptRef.current += 1;
    setSubmitting(false);
    setText('');
    setReplyingTo(null);
    setLikedCommentIds(new Set());
    if (!post) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchPostComments(post.id)
      .then(async (items) => {
        if (!active) return;
        setComments(items);
        const likedSet = await fetchUserCommentLikes(
          post.id,
          student.uid,
          items.map((c) => c.id)
        );
        if (active) setLikedCommentIds(likedSet);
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
  }, [post, student.uid]);

  const { topComments, repliesByParent } = useMemo(() => {
    const childrenMap: Record<string, PostComment[]> = {};
    const top: PostComment[] = [];

    const existingIds = new Set(comments.map((c) => c.id));
    comments.forEach((c) => {
      if (c.parentCommentId && existingIds.has(c.parentCommentId)) {
        if (!childrenMap[c.parentCommentId]) childrenMap[c.parentCommentId] = [];
        childrenMap[c.parentCommentId].push(c);
      } else {
        top.push(c);
      }
    });

    Object.values(childrenMap).forEach((arr) => {
      arr.sort((a, b) => getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt));
    });

    if (sortMode === 'newest') {
      top.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
    } else {
      top.sort((a, b) => {
        const aScore = (a.likesCount || 0) * 2 + (childrenMap[a.id]?.length || 0);
        const bScore = (b.likesCount || 0) * 2 + (childrenMap[b.id]?.length || 0);
        if (aScore !== bScore) return bScore - aScore;
        return getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt);
      });
    }

    return { topComments: top, repliesByParent: childrenMap };
  }, [comments, sortMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !text.trim() || submitting) return;
    const attemptId = ++submitAttemptRef.current;
    const targetPost = post;
    const draft = text;
    const activeReply = replyingTo;
    setSubmitting(true);
    setError(null);
    try {
      const created = await addPostComment(targetPost, student, draft, activeReply);
      if (submitAttemptRef.current !== attemptId || activePostIdRef.current !== targetPost.id) return;
      setComments((prev) => [...prev, created]);
      setText('');
      setReplyingTo(null);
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

  const handleToggleLike = async (comment: PostComment) => {
    if (!post) return;
    const currentlyLiked = likedCommentIds.has(comment.id);
    setLikedCommentIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(comment.id);
      else next.add(comment.id);
      return next;
    });
    setComments((prev) =>
      prev.map((c) =>
        c.id === comment.id
          ? { ...c, likesCount: Math.max(0, (c.likesCount || 0) + (currentlyLiked ? -1 : 1)) }
          : c
      )
    );
    try {
      await toggleCommentLike(post.id, comment.id, student.uid, currentlyLiked);
    } catch {
      // Revert on failure
      setLikedCommentIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.add(comment.id);
        else next.delete(comment.id);
        return next;
      });
      setComments((prev) =>
        prev.map((c) =>
          c.id === comment.id
            ? { ...c, likesCount: Math.max(0, (c.likesCount || 0) + (currentlyLiked ? 1 : -1)) }
            : c
        )
      );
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

  const handleStartReply = (parentId: string, name: string) => {
    setReplyingTo({ parentCommentId: parentId, replyToName: name });
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const renderCommentNode = (
    comment: PostComment,
    isReply: boolean,
    topParentId: string,
    idx: number
  ) => {
    const liveAuthor =
      comment.authorUid === student.uid ? student : studentsByUid[comment.authorUid];
    const avatar = liveAuthor?.avatarUrl || '';
    const displayName = liveAuthor?.fullName || comment.authorName;
    const liked = likedCommentIds.has(comment.id);
    const likesCount = comment.likesCount || 0;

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
        className={`flex items-start gap-2 min-w-0 ${isReply ? 'mt-2' : ''}`}
      >
        <button
          type="button"
          onClick={() => {
            if (onOpenProfile) {
              onClose();
              onOpenProfile(comment.authorUid);
            }
          }}
          className="shrink-0 mt-0.5"
        >
          <AssetImage
            src={avatar}
            alt={displayName}
            className={`${
              isReply ? 'w-7 h-7' : 'w-8 h-8'
            } rounded-full object-cover border border-[#E4E6EB]`}
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="relative inline-block max-w-full">
            <div className="bg-[#F0F2F5] rounded-2xl px-3.5 py-2 inline-block max-w-full">
              <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenProfile) {
                      onClose();
                      onOpenProfile(comment.authorUid);
                    }
                  }}
                  className="font-semibold text-[#050505] hover:underline inline-flex items-center gap-1"
                >
                  <span>{displayName}</span>
                  {liveAuthor?.isVerified && <VerifiedBadge size="xs" />}
                </button>
              </div>
              <p className="text-[14px] text-[#050505] mt-0.5 break-words leading-snug">
                {comment.replyToName && (
                  <span className="font-semibold text-[#1877F2] mr-1">
                    {comment.replyToName}
                  </span>
                )}
                <AppleEmojiText text={comment.text} />
              </p>
            </div>

            {likesCount > 0 && (
              <span className="inline-flex items-center gap-1 ml-1.5 px-1.5 py-0.5 rounded-full bg-white border border-[#E4E6EB] shadow-2xs text-[11px] font-mono-tabular text-[#65676B] align-middle">
                <span className="w-3.5 h-3.5 rounded-full bg-[#1877F2] text-white inline-flex items-center justify-center">
                  <ThumbsUp className="w-2 h-2 fill-white" />
                </span>
                {likesCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3.5 pl-3 mt-1 text-[12px] text-[#65676B]">
            <span>{formatRelativeTime(comment.createdAt)}</span>
            <button
              type="button"
              onClick={() => void handleToggleLike(comment)}
              className={`font-bold hover:underline ${
                liked ? 'text-[#1877F2]' : 'text-[#65676B]'
              }`}
            >
              Like
            </button>
            <button
              type="button"
              onClick={() => handleStartReply(topParentId, displayName)}
              className="font-bold text-[#65676B] hover:underline"
            >
              Reply
            </button>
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
      </motion.div>
    );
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
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2.5 sm:hidden shrink-0" />
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[#E4E6EB] flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="font-display text-base font-bold text-[#050505] truncate flex items-center gap-1">
                  <span className="truncate">{post.authorName}&apos;s Post</span>
                  {(post.authorUid === student.uid
                    ? student.isVerified
                    : studentsByUid[post.authorUid]?.isVerified) && <VerifiedBadge size="xs" />}
                </h2>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-[#65676B] font-mono-tabular">
                    {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
                  </p>
                  {comments.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSortMode((prev) => (prev === 'relevant' ? 'newest' : 'relevant'))
                      }
                      className="text-xs font-semibold text-[#1877F2] hover:underline"
                    >
                      · {sortMode === 'relevant' ? 'Most relevant' : 'Newest'}
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comments"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3.5">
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
                topComments.map((comment, idx) => {
                  const childReplies = repliesByParent[comment.id] || [];
                  return (
                    <div key={comment.id}>
                      {renderCommentNode(comment, false, comment.id, idx)}
                      {childReplies.length > 0 && (
                        <div className="ml-9 pl-3 border-l-2 border-[#E4E6EB] space-y-1.5">
                          {childReplies.map((reply, rIdx) =>
                            renderCommentNode(reply, true, comment.id, rIdx)
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-[#E4E6EB] bg-white sm:rounded-b-2xl">
              {replyingTo && (
                <div className="px-4 py-1.5 bg-[#E7F3FF]/70 border-b border-[#E4E6EB] flex items-center justify-between text-xs">
                  <span className="text-[#050505] inline-flex items-center gap-1.5 font-medium">
                    <CornerDownRight className="w-3.5 h-3.5 text-[#1877F2]" />
                    Replying to <strong>{replyingTo.replyToName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="font-semibold text-[#1877F2] hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              )}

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
                  ref={inputRef}
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={SCHEMA_LIMITS.commentMax}
                  placeholder={
                    replyingTo
                      ? `Reply to ${replyingTo.replyToName}...`
                      : 'Write a comment...'
                  }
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
