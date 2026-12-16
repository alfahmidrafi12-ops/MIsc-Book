import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, X } from 'lucide-react';
import {
  CampusPost,
  PostReactionRecord,
  REACTION_OPTIONS,
  ReactionType,
  StudentProfile,
  getReactionMeta,
} from '../types/campus';
import { fetchPostReactions } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji } from './AppleEmoji';

interface ReactionsModalProps {
  post: CampusPost | null;
  studentsByUid: Record<string, StudentProfile>;
  onClose: () => void;
  onOpenProfile: (uid: string) => void;
}

export const ReactionsModal: React.FC<ReactionsModalProps> = ({
  post,
  studentsByUid,
  onClose,
  onOpenProfile,
}) => {
  const [reactions, setReactions] = useState<PostReactionRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | ReactionType>('all');

  useEffect(() => {
    setFilter('all');
    if (!post) return;
    let active = true;
    setLoading(true);
    setError(null);
    fetchPostReactions(post.id)
      .then((list) => {
        if (active) setReactions(list);
      })
      .catch((err) => {
        if (active) setError(getReadableErrorMessage(err, 'Unable to load reactions.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [post]);

  const countsByType = useMemo(() => {
    const map: Partial<Record<ReactionType, number>> = {};
    reactions.forEach((r) => {
      const key = (r.reaction || 'like') as ReactionType;
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [reactions]);

  const visibleReactions = useMemo(() => {
    if (filter === 'all') return reactions;
    return reactions.filter((r) => (r.reaction || 'like') === filter);
  }, [reactions, filter]);

  return (
    <AnimatePresence>
      {post && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#CED0D4] shadow-2xl flex flex-col max-h-[80dvh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2 sm:hidden shrink-0" />

            <div className="relative px-4 pt-3 pb-2 border-b border-[#E4E6EB] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pr-10">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`px-3 py-2 rounded-lg text-[13.5px] font-semibold transition-colors whitespace-nowrap ${
                    filter === 'all'
                      ? 'text-[#1877F2] border-b-2 border-[#1877F2] rounded-b-none'
                      : 'text-[#65676B] hover:bg-[#F0F2F5]'
                  }`}
                >
                  All {reactions.length > 0 ? reactions.length : post.likesCount}
                </button>
                {REACTION_OPTIONS.filter((opt) => (countsByType[opt.id] || 0) > 0).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFilter(opt.id)}
                    className={`px-2.5 py-2 rounded-lg text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 ${
                      filter === opt.id
                        ? 'text-[#1877F2] border-b-2 border-[#1877F2] rounded-b-none'
                        : 'text-[#65676B] hover:bg-[#F0F2F5]'
                    }`}
                  >
                    <AppleEmoji emoji={opt.emoji} sizeClassName="w-4 h-4" eager />
                    <span className="font-mono-tabular">{countsByType[opt.id]}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close reactions list"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] space-y-1">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#65676B]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                  Loading reactions...
                </div>
              ) : visibleReactions.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#65676B]">
                  {post.likesCount > 0
                    ? `${post.likesCount} total reactions recorded.`
                    : 'No reactions yet.'}
                </div>
              ) : (
                visibleReactions.map((item) => {
                  const profile = studentsByUid[item.uid];
                  const name = profile?.fullName || item.reactorName || 'Student';
                  const avatar = profile?.avatarUrl || item.reactorAvatarUrl || '';
                  const meta = getReactionMeta(item.reaction) || REACTION_OPTIONS[0];
                  return (
                    <button
                      key={item.uid}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProfile(item.uid);
                      }}
                      className="w-full min-h-[52px] px-2.5 py-2 rounded-xl hover:bg-[#F0F2F5] flex items-center gap-3 text-left transition-colors"
                    >
                      <div className="relative shrink-0">
                        <AssetImage
                          src={avatar}
                          alt={name}
                          className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB]"
                        />
                        <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white ring-2 ring-white flex items-center justify-center shadow-xs">
                          <AppleEmoji emoji={meta.emoji} sizeClassName="w-4 h-4" eager />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] font-semibold text-[#050505] truncate inline-flex items-center gap-1">
                          <span className="truncate">{name}</span>
                          {profile?.isVerified && <VerifiedBadge size="xs" />}
                        </p>
                        {profile?.gradeClass && (
                          <p className="text-xs text-[#65676B] truncate">
                            {profile.gradeClass}
                            {profile.section ? ` · ${profile.section}` : ''}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
