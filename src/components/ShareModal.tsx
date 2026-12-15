import React, { useState } from 'react';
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

export const ShareModal: React.FC<ShareModalProps> = ({
  post,
  student,
  onClose,
  onShareSuccess,
}) => {
  const [copied, setCopied] = useState(false);
  const [reposting, setReposting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shareUrl = post
    ? `${window.location.origin}/?post=${encodeURIComponent(post.id)}`
    : '';

  const handleCopyLink = async () => {
    if (!post) return;
    setError(null);
    try {
      await navigator.clipboard.writeText(shareUrl);
      await recordPostShare(post, student, 'copy_link');
      setCopied(true);
      onShareSuccess('Post link copied.');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to copy post link.'));
    }
  };

  const handleRepost = async () => {
    if (!post) return;
    setError(null);
    setReposting(true);
    try {
      await recordPostShare(post, student, 'repost');
      await createCampusPost(student, {
        kind: post.kind,
        caption: `Shared from ${post.authorName} (${post.authorSchoolId})${
          post.caption ? `: "${post.caption}"` : ''
        }`,
        mediaAssetId: post.mediaAssetId,
        externalVideoUrl: post.externalVideoUrl,
        videoSourceType: post.videoSourceType,
      });
      onShareSuccess('Shared to your feed.');
      onClose();
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to share right now.'));
    } finally {
      setReposting(false);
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
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 14, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-900">Share Post</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share modal"
                className="min-h-[36px] min-w-[36px] rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                {error}
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#F0F2F5]/80 border border-[#E4E6EB] flex items-center justify-between gap-2">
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
                <span>{copied ? 'Copied' : 'Copy Link'}</span>
              </motion.button>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleRepost}
              disabled={reposting}
              className="w-full h-11 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-60 inline-flex items-center justify-center gap-2 transition-colors"
            >
              {reposting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sharing to Feed...
                </>
              ) : (
                <>
                  <Repeat2 className="w-4 h-4" />
                  Share to Your Feed
                </>
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
