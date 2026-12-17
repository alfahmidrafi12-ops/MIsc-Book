import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Check,
  ChevronRight,
  Eye,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  CampusPost,
  POST_BG_PRESETS,
  PollVoteRecord,
  REACTION_OPTIONS,
  ReactionType,
  SCHEMA_LIMITS,
  getReactionMeta,
} from '../types/campus';
import {
  castPollVote,
  fetchPollVotes,
  formatRelativeTime,
} from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { MediaRenderer } from './MediaRenderer';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmoji, AppleEmojiText } from './AppleEmoji';
import {
  FbCommentIcon,
  FbGlobeIcon,
  FbGroupsIcon,
  FbSavedIcon,
  FbShareIcon,
  FbThumbUpIcon,
} from './FacebookIcons';

interface PostCardProps {
  post: CampusPost;
  currentUid: string;
  isAdmin?: boolean;
  authorVerified?: boolean;
  userReaction?: ReactionType;
  isSaved: boolean;
  isFollowing?: boolean;
  onToggleFollow?: (targetUid: string) => Promise<void>;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onToggleSave: (postId: string) => Promise<void>;
  onOpenComments: (post: CampusPost) => void;
  onOpenReactions?: (post: CampusPost) => void;
  onOpenShare: (post: CampusPost) => void;
  onUpdateCaption: (postId: string, caption: string) => Promise<void>;
  onDeletePost: (post: CampusPost) => Promise<void>;
  onOpenAuthor: (uid: string) => void;
  onOpenGroup?: (groupId: string) => void;
  onLightboxImage: (src: string, title: string, post?: CampusPost) => void;
  index?: number;
}

export const PostCard: React.FC<PostCardProps> = memo(({
  post,
  currentUid,
  isAdmin = false,
  authorVerified = false,
  userReaction,
  isSaved,
  isFollowing = false,
  onToggleFollow,
  onReact,
  onToggleSave,
  onOpenComments,
  onOpenReactions,
  onOpenShare,
  onUpdateCaption,
  onDeletePost,
  onOpenAuthor,
  onOpenGroup,
  onLightboxImage,
  index = 0,
}) => {
  const isAuthor = post.authorUid === currentUid;
  const canDelete = isAuthor || isAdmin;
  const [editing, setEditing] = useState(false);
  const [draftCaption, setDraftCaption] = useState(post.caption);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busyReact, setBusyReact] = useState(false);
  const [busyFollow, setBusyFollow] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Interactive Campus Poll state
  const hasPoll = Boolean(post.pollOptions && post.pollOptions.length >= 2);
  const [pollVotes, setPollVotes] = useState<PollVoteRecord[]>([]);
  const [votingIndex, setVotingIndex] = useState<number | null>(null);

  const hoverTimerRef = useRef<number | null>(null);
  const longPressRef = useRef<number | null>(null);
  const pickerContainerRef = useRef<HTMLDivElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editing) {
      setDraftCaption(post.caption);
      setEditError(null);
    }
  }, [post.caption, editing]);

  useEffect(() => {
    if (!hasPoll) return;
    let active = true;
    fetchPollVotes(post.id)
      .then((votes) => {
        if (active) setPollVotes(votes);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [post.id, hasPoll]);

  useEffect(() => {
    if (!pickerOpen && !menuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (pickerOpen && pickerContainerRef.current && !pickerContainerRef.current.contains(target)) {
        setPickerOpen(false);
      }
      if (menuOpen && menuContainerRef.current && !menuContainerRef.current.contains(target)) {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [pickerOpen, menuOpen]);

  const kindLabel =
    post.kind === 'reel' ? 'Reel' : post.kind === 'photo' ? 'Photo' : 'Status';

  const activeReactionMeta = getReactionMeta(userReaction);
  const bgPreset = useMemo(
    () => (post.bgStyle ? POST_BG_PRESETS.find((b) => b.id === post.bgStyle) : undefined),
    [post.bgStyle]
  );
  const hasColoredBgCard = Boolean(
    bgPreset &&
      bgPreset.id &&
      post.kind === 'text' &&
      !post.mediaAssetId &&
      !post.externalVideoUrl &&
      !hasPoll &&
      !post.sharedPostSnapshot
  );

  const myPollVote = useMemo(
    () => pollVotes.find((v) => v.uid === currentUid),
    [pollVotes, currentUid]
  );

  const handleCastVote = async (optionIdx: number) => {
    if (votingIndex !== null) return;
    setVotingIndex(optionIdx);
    const prevVotes = pollVotes;
    // Optimistic update
    setPollVotes((curr) => {
      const others = curr.filter((v) => v.uid !== currentUid);
      if (myPollVote && myPollVote.optionIndex === optionIdx) {
        return others;
      }
      return [
        ...others,
        {
          uid: currentUid,
          postId: post.id,
          optionIndex: optionIdx,
          createdAt: myPollVote?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    });
    try {
      await castPollVote(post.id, currentUid, optionIdx, myPollVote);
    } catch {
      setPollVotes(prevVotes);
    } finally {
      setVotingIndex(null);
    }
  };

  const handleSaveCaption = async () => {
    setSavingEdit(true);
    setEditError(null);
    try {
      await onUpdateCaption(post.id, draftCaption);
      setEditing(false);
    } catch (err) {
      setEditError(getReadableErrorMessage(err, 'Could not save your post changes.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSelectReaction = async (next: ReactionType | null) => {
    if (busyReact) return;
    setPickerOpen(false);
    setBusyReact(true);
    try {
      await onReact(post, next);
    } finally {
      setBusyReact(false);
    }
  };

  const handlePrimaryLikeClick = async () => {
    if (pickerOpen) {
      setPickerOpen(false);
      return;
    }
    await handleSelectReaction(userReaction ? null : 'like');
  };

  const openPickerDelayed = () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setPickerOpen(true), 180);
  };

  const closePickerDelayed = () => {
    if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => setPickerOpen(false), 180);
  };

  const snapBgPreset = post.sharedPostSnapshot?.bgStyle
    ? POST_BG_PRESETS.find((b) => b.id === post.sharedPostSnapshot?.bgStyle)
    : undefined;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.24,
        delay: Math.min(index * 0.025, 0.12),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`fb-feed-card fb-card-hover overflow-visible relative ${
        post.isBoosted ? 'border-[#1877F2]/40' : ''
      }`}
    >
      {post.isBoosted && (
        <div className="h-[3px] sm:rounded-t-2xl bg-gradient-to-r from-[#1877F2] via-[#4599FF] to-[#31A24C]" />
      )}

      {/* Author Header */}
      <div className="px-3.5 sm:px-4 pt-3.5 pb-2.5 flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenAuthor(post.authorUid)}
            className="shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2] rounded-full"
          >
            <AssetImage
              src={post.authorAvatarUrl}
              alt={post.authorName}
              className="w-10 h-10 rounded-full object-cover border border-slate-200 bg-slate-100 group-hover:scale-105 transition-transform"
            />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-1 min-w-0 text-[15px] leading-snug">
              <button
                type="button"
                onClick={() => onOpenAuthor(post.authorUid)}
                className="inline-flex items-center gap-1 min-w-0 max-w-full font-semibold text-[#050505] hover:underline text-left"
              >
                <span className="truncate">{post.authorName}</span>
                {authorVerified && <VerifiedBadge size="xs" />}
              </button>

              {!isAuthor && onToggleFollow && !post.groupName && (
                <span className="inline-flex items-center gap-1">
                  <span className="text-[#65676B]" aria-hidden="true">·</span>
                  <button
                    type="button"
                    disabled={busyFollow}
                    onClick={async () => {
                      setBusyFollow(true);
                      try {
                        await onToggleFollow(post.authorUid);
                      } finally {
                        setBusyFollow(false);
                      }
                    }}
                    className={`text-[14px] font-semibold transition-colors ${
                      isFollowing
                        ? 'text-[#65676B] hover:text-[#050505]'
                        : 'text-[#1877F2] hover:underline'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </span>
              )}

              {post.groupName && post.groupId && (
                <span className="inline-flex items-center gap-0.5 text-[14px] text-[#65676B]">
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  <button
                    type="button"
                    onClick={() => onOpenGroup?.(post.groupId!)}
                    className="font-semibold text-[#050505] hover:underline inline-flex items-center gap-1 truncate max-w-[160px]"
                  >
                    <FbGroupsIcon active className="w-3.5 h-3.5 text-[#1877F2] shrink-0" />
                    <span className="truncate">{post.groupName}</span>
                  </button>
                </span>
              )}

              {post.feeling && (
                <span className="text-[13.5px] text-[#65676B] font-normal inline-flex items-center gap-1">
                  <span>is</span>
                  <span className="font-semibold text-[#050505]">
                    <AppleEmojiText text={post.feeling} />
                  </span>
                </span>
              )}

              {post.taggedNames && post.taggedNames.length > 0 && (
                <span className="text-[13.5px] text-[#65676B] font-normal">
                  with{' '}
                  <button
                    type="button"
                    onClick={() => {
                      if (post.taggedUids?.[0]) onOpenAuthor(post.taggedUids[0]);
                    }}
                    className="font-semibold text-[#050505] hover:underline"
                  >
                    {post.taggedNames.length === 1
                      ? post.taggedNames[0]
                      : `${post.taggedNames[0]} and ${post.taggedNames.length - 1} ${
                          post.taggedNames.length - 1 === 1 ? 'other' : 'others'
                        }`}
                  </button>
                </span>
              )}

              {post.location && (
                <span className="text-[13.5px] text-[#65676B] font-normal inline-flex items-center gap-0.5">
                  <span>at</span>
                  <MapPin className="w-3.5 h-3.5 text-[#F5533D] inline shrink-0" />
                  <span className="font-semibold text-[#050505]">{post.location}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-[#65676B] mt-0.5">
              {post.authorUsername ? (
                <span className="font-mono-tabular text-[#1877F2] font-medium">
                  @{post.authorUsername}
                </span>
              ) : (
                <span className="font-mono-tabular">{post.authorSchoolId}</span>
              )}
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[120px] sm:max-w-none">{post.authorGrade}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <FbGlobeIcon className="w-3 h-3 inline-block shrink-0" />
              {post.isBoosted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                    <Zap className="w-3 h-3 fill-amber-500" />
                    Featured
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Direct Save Bookmark + Post Options Menu (•••) */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => void onToggleSave(post.id)}
            aria-label={isSaved ? 'Unsave post' : 'Save post'}
            title={isSaved ? 'Saved — tap to remove' : 'Save post'}
            className={`min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center transition-colors ${
              isSaved
                ? 'text-[#1877F2] bg-[#E7F3FF]/85 hover:bg-[#E7F3FF]'
                : 'text-[#65676B] hover:text-[#050505] hover:bg-[#F0F2F5]'
            }`}
          >
            <FbSavedIcon active={isSaved} className="w-[18px] h-[18px]" />
          </button>

          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setConfirmDelete(false);
              }}
              aria-label="Post options"
              className="min-h-[44px] min-w-[44px] rounded-full text-[#65676B] hover:text-[#050505] hover:bg-[#F0F2F5] flex items-center justify-center transition-colors"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-full mt-1 w-56 rounded-xl bg-white border border-[#E4E6EB] shadow-xl p-1.5 z-30"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onToggleSave(post.id);
                    }}
                    className="w-full px-3 py-2.5 rounded-lg hover:bg-[#F0F2F5] flex items-center gap-2.5 text-left text-[13.5px] font-semibold text-[#050505]"
                  >
                    <FbSavedIcon
                      active={isSaved}
                      className={`w-4 h-4 shrink-0 ${
                        isSaved ? 'text-[#1877F2]' : 'text-[#65676B]'
                      }`}
                    />
                    <span>{isSaved ? 'Unsave post' : 'Save post'}</span>
                  </button>

                  {isAuthor && (
                    <button
                      type="button"
                      onClick={() => {
                        setDraftCaption(post.caption);
                        setEditing((prev) => !prev);
                        setMenuOpen(false);
                      }}
                      className="w-full px-3 py-2.5 rounded-lg hover:bg-[#F0F2F5] flex items-center gap-2.5 text-left text-[13.5px] font-semibold text-[#050505]"
                    >
                      <Pencil className="w-4 h-4 text-[#65676B] shrink-0" />
                      <span>Edit post</span>
                    </button>
                  )}

                  {canDelete && (
                    !confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="w-full px-3 py-2.5 rounded-lg hover:bg-rose-50 flex items-center gap-2.5 text-left text-[13.5px] font-semibold text-[#E41E3F]"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>{isAdmin && !isAuthor ? 'Delete post (Admin)' : 'Delete post'}</span>
                      </button>
                    ) : (
                      <div className="px-2.5 py-2 rounded-lg bg-rose-50 border border-rose-200 space-y-2 mt-1">
                        <p className="text-xs font-semibold text-[#E41E3F]">
                          Delete this post permanently?
                        </p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDelete(false);
                              setMenuOpen(false);
                              void onDeletePost(post);
                            }}
                            className="flex-1 py-1.5 rounded-md bg-[#E41E3F] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="flex-1 py-1.5 rounded-md bg-white border border-[#E4E6EB] text-[#050505] text-xs font-semibold inline-flex items-center justify-center gap-1"
                          >
                            <X className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Caption / Colored Background Box */}
      {editing ? (
        <div className="px-4 pb-3 space-y-2">
          {editError && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
              {editError}
            </div>
          )}
          <textarea
            value={draftCaption}
            onChange={(e) => setDraftCaption(e.target.value)}
            maxLength={SCHEMA_LIMITS.captionMax}
            rows={3}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E6EB] text-sm text-[#050505] focus:outline-none focus:border-[#1877F2] resize-none"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setEditError(null);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#65676B] hover:bg-[#F0F2F5]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCaption}
              disabled={savingEdit}
              className="px-3.5 py-1.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] disabled:opacity-60"
            >
              {savingEdit ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      ) : hasColoredBgCard && post.caption ? (
        <div
          className={`w-full min-h-[240px] px-6 sm:px-10 py-10 flex items-center justify-center text-center ${bgPreset!.className} ${bgPreset!.textClass}`}
        >
          <p className="text-[22px] sm:text-[26px] font-bold leading-snug whitespace-pre-wrap break-words drop-shadow-2xs">
            <AppleEmojiText text={post.caption} />
          </p>
        </div>
      ) : (
        post.caption && (
          <p
            className={`px-3.5 sm:px-4 pb-3 text-[#050505] whitespace-pre-wrap break-words ${
              post.kind === 'text' && post.caption.length <= 120 && !hasPoll && !post.sharedPostSnapshot
                ? 'text-[18px] sm:text-[20px] leading-snug font-normal'
                : 'text-[15px] leading-relaxed'
            }`}
          >
            <AppleEmojiText text={post.caption} />
          </p>
        )
      )}

      {/* Interactive Campus Poll Card */}
      {hasPoll && post.pollOptions && (
        <div className="mx-3.5 sm:mx-4 mb-3 rounded-xl border border-[#CED0D4] bg-[#F7F8FA] p-3.5 space-y-2.5">
          {post.pollQuestion && (
            <div className="flex items-start gap-2">
              <BarChart3 className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5" />
              <p className="text-[15px] font-bold text-[#050505] leading-snug">
                <AppleEmojiText text={post.pollQuestion} />
              </p>
            </div>
          )}
          <div className="space-y-2">
            {post.pollOptions.map((option, idx) => {
              const count = pollVotes.filter((v) => v.optionIndex === idx).length;
              const total = pollVotes.length;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              const isSelected = myPollVote?.optionIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void handleCastVote(idx)}
                  disabled={votingIndex !== null}
                  className={`relative w-full min-h-[42px] rounded-lg border text-left overflow-hidden transition-all ${
                    isSelected
                      ? 'border-[#1877F2] bg-white ring-1 ring-[#1877F2]/30'
                      : 'border-[#CED0D4] bg-white hover:border-[#1877F2]/50'
                  }`}
                >
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                      isSelected ? 'bg-[#E7F3FF]' : 'bg-[#F0F2F5]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative z-10 px-3 py-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#1877F2] border-[#1877F2] text-white'
                            : 'border-[#BCC0C4] bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                      <span
                        className={`text-[13.5px] truncate ${
                          isSelected ? 'font-bold text-[#050505]' : 'font-medium text-[#050505]'
                        }`}
                      >
                        <AppleEmojiText text={option} />
                      </span>
                    </span>
                    <span className="text-xs font-mono-tabular font-semibold text-[#65676B] shrink-0">
                      {total > 0 ? `${pct}%` : '0%'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] font-medium text-[#65676B]">
            {pollVotes.length} {pollVotes.length === 1 ? 'vote' : 'votes'} · Tap an option to vote
          </p>
        </div>
      )}

      {/* Quoted / Shared Post Preview Card */}
      {post.sharedPostSnapshot ? (
        <div className="mx-3.5 sm:mx-4 mb-2 rounded-xl border border-[#CED0D4] bg-white overflow-hidden">
          {(post.sharedPostSnapshot.mediaAssetId || post.sharedPostSnapshot.externalVideoUrl) && (
            <MediaRenderer
              kind={post.sharedPostSnapshot.videoSourceType !== 'none' ? 'reel' : 'photo'}
              mediaAssetId={post.sharedPostSnapshot.mediaAssetId}
              externalVideoUrl={post.sharedPostSnapshot.externalVideoUrl}
              videoSourceType={post.sharedPostSnapshot.videoSourceType}
              alt={post.sharedPostSnapshot.caption || `${post.sharedPostSnapshot.authorName}'s post`}
              onImageClick={(src) =>
                onLightboxImage(
                  src,
                  `${post.sharedPostSnapshot!.authorName}`,
                  post
                )
              }
            />
          )}
          <div className="p-3 space-y-2 border-t border-[#F0F2F5]">
            <button
              type="button"
              onClick={() => onOpenAuthor(post.sharedPostSnapshot!.authorUid)}
              className="flex items-center gap-2 text-left group"
            >
              <AssetImage
                src={post.sharedPostSnapshot.authorAvatarUrl}
                alt={post.sharedPostSnapshot.authorName}
                className="w-7 h-7 rounded-full object-cover border border-[#E4E6EB]"
              />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#050505] group-hover:underline truncate">
                  {post.sharedPostSnapshot.authorName}
                </p>
                <p className="text-[11px] text-[#65676B] truncate">
                  {post.sharedPostSnapshot.authorGrade}
                </p>
              </div>
            </button>
            {post.sharedPostSnapshot.caption && (
              snapBgPreset &&
              snapBgPreset.id &&
              !post.sharedPostSnapshot.mediaAssetId &&
              !post.sharedPostSnapshot.externalVideoUrl ? (
                <div
                  className={`rounded-lg px-4 py-6 text-center ${snapBgPreset.className} ${snapBgPreset.textClass}`}
                >
                  <p className="text-base font-bold">
                    <AppleEmojiText text={post.sharedPostSnapshot.caption} />
                  </p>
                </div>
              ) : (
                <p className="text-[13.5px] text-[#050505] whitespace-pre-wrap break-words leading-relaxed">
                  <AppleEmojiText text={post.sharedPostSnapshot.caption} />
                </p>
              )
            )}
          </div>
        </div>
      ) : (
        /* Edge-to-Edge Direct Media */
        <MediaRenderer
          kind={post.kind}
          mediaAssetId={post.mediaAssetId}
          externalVideoUrl={post.externalVideoUrl}
          videoSourceType={post.videoSourceType}
          alt={post.caption || `${post.authorName}'s ${kindLabel}`}
          edgeToEdge
          onImageClick={(src) =>
            onLightboxImage(src, `${post.authorName} · ${post.authorSchoolId}`, post)
          }
        />
      )}

      {/* Reaction & Counts Summary Row */}
      <div className="px-3.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] text-[#65676B]">
        <button
          type="button"
          onClick={() => {
            if (onOpenReactions && post.likesCount > 0) {
              onOpenReactions(post);
            } else {
              setPickerOpen((prev) => !prev);
            }
          }}
          className="flex items-center gap-1.5 hover:underline"
          title={onOpenReactions && post.likesCount > 0 ? 'See who reacted' : 'Choose reaction'}
        >
          <motion.span
            key={activeReactionMeta?.id || 'default'}
            initial={{ scale: 0.7 }}
            animate={{ scale: [0.7, 1.2, 1] }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center -space-x-1"
          >
            {activeReactionMeta ? (
              <span className="relative z-10 inline-flex rounded-full ring-2 ring-white">
                <AppleEmoji emoji={activeReactionMeta.emoji} sizeClassName="w-[18px] h-[18px]" eager />
              </span>
            ) : (
              <>
                <span className="relative z-10 w-[18px] h-[18px] rounded-full bg-gradient-to-tr from-[#1877F2] to-[#4599FF] text-white inline-flex items-center justify-center ring-2 ring-white">
                  <FbThumbUpIcon active className="w-2.5 h-2.5" />
                </span>
                {post.likesCount > 1 && (
                  <span className="relative z-0 w-[18px] h-[18px] rounded-full bg-[#F33E58] text-white inline-flex items-center justify-center ring-2 ring-white text-[10px]">
                    <AppleEmoji emoji="❤️" sizeClassName="w-3.5 h-3.5" eager />
                  </span>
                )}
              </>
            )}
          </motion.span>
          <span className="font-mono-tabular font-normal text-[#65676B]">{post.likesCount}</span>
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3 font-mono-tabular text-[13px] text-[#65676B]">
          {(post.kind === 'reel' || (post.viewsCount || 0) > 0) && (
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {post.viewsCount || 0} {(post.viewsCount || 0) === 1 ? 'view' : 'views'}
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenComments(post)}
            className="hover:underline"
          >
            {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
          </button>
          <button
            type="button"
            onClick={() => onOpenShare(post)}
            className="hover:underline"
          >
            {post.sharesCount} {post.sharesCount === 1 ? 'share' : 'shares'}
          </button>
        </div>
      </div>

      {/* Equal-Thirds Facebook Action Bar with 7-Reaction Dock */}
      <div className="mx-3 sm:mx-4 border-t border-[#CED0D4]/75 py-1 grid grid-cols-3 gap-1 relative">
        <div
          ref={pickerContainerRef}
          className="relative"
          onMouseEnter={openPickerDelayed}
          onMouseLeave={closePickerDelayed}
        >
          <AnimatePresence>
            {pickerOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 440, damping: 24 }}
                onMouseEnter={() => {
                  if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
                }}
                onMouseLeave={closePickerDelayed}
                className="absolute bottom-full left-0 mb-1.5 z-30 max-w-[calc(100vw-24px)] overflow-x-auto no-scrollbar bg-white border border-[#E4E6EB] rounded-full px-1.5 sm:px-2 py-1.5 shadow-xl flex items-center gap-0.5 sm:gap-1"
              >
                {REACTION_OPTIONS.map((r, i) => (
                  <motion.button
                    key={r.id}
                    type="button"
                    initial={{ scale: 0, y: 8 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{
                      delay: i * 0.025,
                      type: 'spring',
                      stiffness: 500,
                      damping: 20,
                    }}
                    whileHover={{ scale: 1.32, y: -4 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => void handleSelectReaction(userReaction === r.id ? null : r.id)}
                    title={r.label}
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      userReaction === r.id ? 'bg-[#E7F3FF] ring-2 ring-[#1877F2]/35' : ''
                    }`}
                  >
                    <AppleEmoji emoji={r.emoji} sizeClassName="w-6 h-6" eager />
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handlePrimaryLikeClick}
            onTouchStart={() => {
              longPressRef.current = window.setTimeout(() => setPickerOpen(true), 360);
            }}
            onTouchEnd={() => {
              if (longPressRef.current) window.clearTimeout(longPressRef.current);
            }}
            disabled={busyReact}
            className={`w-full min-h-[44px] rounded-md inline-flex items-center justify-center gap-1.5 sm:gap-2 px-1 text-[13px] sm:text-[14px] font-semibold transition-colors whitespace-nowrap ${
              activeReactionMeta
                ? `${activeReactionMeta.colorClass} ${
                    activeReactionMeta.id === 'love'
                      ? 'bg-rose-50/75'
                      : activeReactionMeta.id === 'angry'
                        ? 'bg-orange-50/75'
                        : activeReactionMeta.id === 'clap'
                          ? 'bg-emerald-50/75'
                          : activeReactionMeta.id === 'care' ||
                              activeReactionMeta.id === 'haha' ||
                              activeReactionMeta.id === 'wow' ||
                              activeReactionMeta.id === 'sad'
                            ? 'bg-amber-50/75'
                            : 'bg-[#E7F3FF]'
                  }`
                : 'text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505]'
            }`}
          >
            {activeReactionMeta ? (
              <>
                <AppleEmoji emoji={activeReactionMeta.emoji} sizeClassName="w-5 h-5" eager />
                <span>{activeReactionMeta.label}</span>
              </>
            ) : (
              <>
                <FbThumbUpIcon className="w-[19px] h-[19px] shrink-0" />
                <span>Like</span>
              </>
            )}
          </motion.button>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => onOpenComments(post)}
          className="min-h-[44px] rounded-md inline-flex items-center justify-center gap-1.5 sm:gap-2 px-1 text-[13px] sm:text-[14px] font-semibold text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505] transition-colors whitespace-nowrap"
        >
          <FbCommentIcon className="w-[19px] h-[19px] shrink-0" />
          <span>Comment</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => onOpenShare(post)}
          className="min-h-[44px] rounded-md inline-flex items-center justify-center gap-1.5 sm:gap-2 px-1 text-[13px] sm:text-[14px] font-semibold text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505] transition-colors whitespace-nowrap"
        >
          <FbShareIcon className="w-[19px] h-[19px] shrink-0" />
          <span>Share</span>
        </motion.button>
      </div>
    </motion.article>
  );
});

PostCard.displayName = 'PostCard';
