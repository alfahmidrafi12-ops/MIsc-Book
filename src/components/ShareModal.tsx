import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Loader2, Repeat2, X } from 'lucide-react';
import { CampusPost, StudentProfile } from '../types/campus';
import { createCampusPost, recordPostShare } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';

interface ShareModalProps {
  post: CampusPost | null;
  student: StudentProfile;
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
  onClose,
  onShareSuccess,
}) => {
  const [copied, setCopied] = useState(false);
  const [reposting, setReposting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const attemptRef = useRef(0);

  useEffect(() => {
    attemptRef.current += 1;
    setCopied(false);
    setReposting(false);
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
          : post.kind;

      await createCampusPost(student, {
        kind: targetKind,
        caption: `Shared from ${post.authorName} (${post.authorSchoolId})${
          post.caption ? `: "${post.caption}"` : ''
        }`,
        mediaAssetId: post.mediaAssetId,
        externalVideoUrl: post.externalVideoUrl,
        videoSourceType: post.videoSourceType,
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
                className="absolute right-3.5 w-9 h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] transition-colors flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4 space-y-3.5">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                  {error}
                </div>
              )}

              <div className="p-3 rounded-xl bg-[#F0F2F5] border border-[#E4E6EB] flex items-center justify-between gap-2">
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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
