import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Loader2, MessageCircle, Repeat2, Send, X } from 'lucide-react';
import { CampusPost, ChatThread, SCHEMA_LIMITS, StudentProfile } from '../types/campus';
import {
  createCampusPost,
  recordPostShare,
  sendDirectMessage,
} from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';

interface ShareModalProps {
  post: CampusPost | null;
  student: StudentProfile;
  friends?: StudentProfile[];
  threads?: ChatThread[];
  threadsLoaded?: boolean;
  onClose: () => void;
  onShareSuccess: (message: string) => void;
}

async function copyTextWithFallback(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await Promise.race([
        navigator.clipboard.writeText(text),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error('clipboard-timeout')), 1500)
        ),
      ]);
      return;
    } catch {
      // Fall through to execCommand fallback inside sandboxed iframes/WebViews
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Could not copy link automatically. Please copy from the box.');
  }
}

export const ShareModal: React.FC<ShareModalProps> = ({
  post,
  student,
  friends = [],
  threads = [],
  threadsLoaded = false,
  onClose,
  onShareSuccess,
}) => {
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [reposting, setReposting] = useState(false);
  const [sendingUid, setSendingUid] = useState<string | null>(null);
  const [sentUids, setSentUids] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const attemptRef = useRef(0);

  useEffect(() => {
    attemptRef.current += 1;
    setNote('');
    setCopied(false);
    setReposting(false);
    setSendingUid(null);
    setSentUids(new Set());
    setError(null);
  }, [post?.id]);

  const shareUrl = post
    ? `${window.location.origin}/?post=${encodeURIComponent(post.id)}`
    : '';

  const handleClose = () => {
    attemptRef.current += 1;
    setReposting(false);
    setError(null);
    onClose();
  };

  const handleCopyLink = async () => {
    if (!post) return;
    setError(null);
    try {
      await copyTextWithFallback(shareUrl);
      setCopied(true);
      onShareSuccess('Post link copied.');
      window.setTimeout(() => setCopied(false), 2000);
      void recordPostShare(post, student, 'copy_link').catch(() => {});
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to copy post link.'));
    }
  };

  const handleRepost = async () => {
    if (!post || reposting) return;
    const myAttempt = ++attemptRef.current;
    setError(null);
    setReposting(true);
    try {
      const targetKind =
        post.kind === 'story'
          ? post.videoSourceType !== 'none' || Boolean(post.externalVideoUrl)
            ? 'reel'
            : post.mediaAssetId
              ? 'photo'
              : 'text'
          : post.kind === 'reel'
            ? 'reel'
            : post.mediaAssetId
              ? 'photo'
              : 'text';

      const sourceSnap = post.sharedPostSnapshot || {
        authorUid: post.authorUid,
        authorName: post.authorName,
        authorUsername: post.authorUsername || '',
        authorAvatarUrl: post.authorAvatarUrl,
        authorGrade: post.authorGrade,
        caption: post.caption || '',
        mediaAssetId: post.mediaAssetId || '',
        externalVideoUrl: post.externalVideoUrl || '',
        videoSourceType: post.videoSourceType || 'none',
        ...(post.bgStyle ? { bgStyle: post.bgStyle } : {}),
      };

      await createCampusPost(student, {
        kind: targetKind,
        caption: note.trim(),
        sharedPostId: post.sharedPostId || post.id,
        sharedPostSnapshot: sourceSnap,
        mediaAssetId: '',
        externalVideoUrl: '',
        videoSourceType: 'none',
      });
      void recordPostShare(post, student, 'repost').catch(() => {});
      if (attemptRef.current !== myAttempt) return;
      onShareSuccess('Shared to your feed.');
      onClose();
    } catch (err) {
      if (attemptRef.current !== myAttempt) return;
      setError(getReadableErrorMessage(err, 'Unable to share right now.'));
    } finally {
      if (attemptRef.current === myAttempt) {
        setReposting(false);
      }
    }
  };

  const handleSendInMessenger = async (friend: StudentProfile) => {
    if (!post || sendingUid || sentUids.has(friend.uid)) return;
    setSendingUid(friend.uid);
    setError(null);
    try {
      const preview = post.caption
        ? `"${post.caption.slice(0, 90)}"`
        : `a ${post.kind} by ${post.authorName}`;
      const existingThread = threads.find((t) => t.users.includes(friend.uid));
      const threadKnownMissing = !existingThread && threadsLoaded && threads.length < 40;
      await sendDirectMessage(
        student,
        friend.uid,
        `Shared ${post.authorName}'s post: ${preview}\n${shareUrl}`,
        '',
        null,
        existingThread,
        { threadKnownMissing }
      );
      setSentUids((prev) => new Set(prev).add(friend.uid));
      void recordPostShare(post, student, 'copy_link').catch(() => {});
      onShareSuccess(`Sent to ${friend.fullName} in Messenger.`);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not send post in Messenger.'));
    } finally {
      setSendingUid(null);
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
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 14, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#CED0D4] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2 sm:hidden" />
            <div className="relative px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-center">
              <h2 className="font-display text-[18px] font-bold text-[#050505]">Share</h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close share modal"
                className="absolute right-3 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] transition-colors flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4 space-y-3.5 max-h-[82dvh] overflow-y-auto overscroll-contain">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                  {error}
                </div>
              )}

              {/* Author + Custom Repost Note */}
              <div className="flex items-start gap-2.5">
                <AssetImage
                  src={student.avatarUrl}
                  alt={student.fullName}
                  className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#050505]">{student.fullName}</p>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={SCHEMA_LIMITS.captionMax}
                    placeholder="Say something about this..."
                    className="mt-1 w-full bg-transparent text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none resize-none"
                  />
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleRepost}
                disabled={reposting}
                className="w-full h-11 rounded-lg bg-[#1877F2] text-white text-[15px] font-semibold hover:bg-[#166FE5] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
              >
                {reposting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sharing to Feed...
                  </>
                ) : (
                  <>
                    <Repeat2 className="w-4 h-4" />
                    Share now (Feed)
                  </>
                )}
              </motion.button>

              {/* Send in Messenger Row */}
              {friends.length > 0 && (
                <div className="pt-1 border-t border-[#E4E6EB] space-y-2">
                  <p className="text-xs font-bold text-[#65676B] uppercase tracking-wide flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-[#1877F2]" />
                    Send in Messenger
                  </p>
                  <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {friends.slice(0, 12).map((friend) => {
                      const sent = sentUids.has(friend.uid);
                      const sending = sendingUid === friend.uid;
                      return (
                        <button
                          key={friend.uid}
                          type="button"
                          onClick={() => void handleSendInMessenger(friend)}
                          disabled={sending || sent}
                          className="w-16 shrink-0 flex flex-col items-center gap-1 group"
                        >
                          <div className="relative">
                            <AssetImage
                              src={friend.avatarUrl}
                              alt={friend.fullName}
                              className="w-11 h-11 rounded-full object-cover border border-[#E4E6EB] group-hover:scale-105 transition-transform"
                            />
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full flex items-center justify-center text-white shadow-xs ${
                                sent ? 'bg-[#31A24C]' : 'bg-[#1877F2]'
                              }`}
                            >
                              {sending ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : sent ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Send className="w-2.5 h-2.5" />
                              )}
                            </span>
                          </div>
                          <span className="text-[11px] font-medium text-[#050505] truncate w-full text-center">
                            {friend.fullName.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Copy Link Row */}
              <div className="p-2.5 rounded-xl bg-[#F0F2F5] border border-[#E4E6EB] flex items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular text-[#65676B] truncate">{shareUrl}</span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCopyLink}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors shrink-0 ${
                    copied
                      ? 'bg-[#E7F3FF] border-[#1877F2]/30 text-[#1877F2]'
                      : 'bg-white border-[#E4E6EB] text-[#050505] hover:bg-[#E4E6EB]/70'
                  }`}
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#31A24C]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy link'}</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
