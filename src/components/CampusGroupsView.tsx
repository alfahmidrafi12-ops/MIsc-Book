import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Compass,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  CampusGroup,
  CampusGroupMember,
  CampusPost,
  ReactionType,
  SCHEMA_LIMITS,
  StudentProfile,
} from '../types/campus';
import { fetchGroupMembers, formatRelativeTime } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { AssetImage } from './AssetImage';
import { PostCard } from './PostCard';
import { AppleEmojiText } from './AppleEmoji';

interface CampusGroupsViewProps {
  student: StudentProfile;
  isAdmin?: boolean;
  groups: CampusGroup[];
  joinedGroupIds: Set<string>;
  posts: CampusPost[];
  studentsByUid: Record<string, StudentProfile>;
  verifiedUids: Set<string>;
  userReactions: Record<string, ReactionType>;
  savedPostIds: Set<string>;
  followingUids?: Set<string>;
  onToggleFollow?: (targetUid: string) => Promise<void>;
  selectedGroupId: string | null;
  onSelectGroupId: (groupId: string | null) => void;
  onJoinGroup: (groupId: string) => Promise<void>;
  onLeaveGroup: (groupId: string) => Promise<void>;
  onCreateGroup: (payload: {
    name: string;
    description: string;
    category: string;
    coverColor: string;
  }) => Promise<string>;
  onDeleteGroup: (groupId: string) => Promise<void>;
  onCreatePostInGroup: (group: { id: string; name: string }) => void;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onToggleSave: (postId: string) => Promise<void>;
  onOpenComments: (post: CampusPost) => void;
  onOpenReactions: (post: CampusPost) => void;
  onOpenShare: (post: CampusPost) => void;
  onUpdateCaption: (postId: string, caption: string) => Promise<void>;
  onDeletePost: (post: CampusPost) => Promise<void>;
  onOpenAuthor: (uid: string) => void;
  onLightboxImage: (src: string, title: string, post?: CampusPost) => void;
  onToast: (msg: string) => void;
}

const GROUP_CATEGORIES = [
  'Study Group',
  'Science & Tech',
  'Arts & Culture',
  'Sports & Athletics',
  'Batch & Section',
  'Campus Club',
];

// Note: Keep every coverColor value <= 40 characters to satisfy firestore.rules!
const GROUP_COVER_GRADIENTS: { id: string; label: string; value: string }[] = [
  { id: 'blue', label: 'Facebook Blue', value: 'from-[#1877F2] to-[#0E3F8A]' },
  { id: 'purple', label: 'Royal Violet', value: 'from-[#7C3AED] to-[#4C1D95]' },
  { id: 'emerald', label: 'Campus Mint', value: 'from-[#059669] to-[#065F46]' },
  { id: 'sunset', label: 'Sunset Coral', value: 'from-[#F97316] to-[#DC2626]' },
  { id: 'teal', label: 'Ocean Teal', value: 'from-[#0891B2] to-[#155E75]' },
  { id: 'slate', label: 'Midnight', value: 'from-[#334155] to-[#0F172A]' },
];

export const CampusGroupsView: React.FC<CampusGroupsViewProps> = ({
  student,
  isAdmin = false,
  groups,
  joinedGroupIds,
  posts,
  studentsByUid,
  verifiedUids,
  userReactions,
  savedPostIds,
  followingUids,
  onToggleFollow,
  selectedGroupId,
  onSelectGroupId,
  onJoinGroup,
  onLeaveGroup,
  onCreateGroup,
  onDeleteGroup,
  onCreatePostInGroup,
  onReact,
  onToggleSave,
  onOpenComments,
  onOpenReactions,
  onOpenShare,
  onUpdateCaption,
  onDeletePost,
  onOpenAuthor,
  onLightboxImage,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'discover' | 'joined'>('discover');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(GROUP_CATEGORIES[0]);
  const [coverColor, setCoverColor] = useState(GROUP_COVER_GRADIENTS[0].value);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);
  const [deletingGroupId, setDeletingGroupId] = useState<string | null>(null);
  const [members, setMembers] = useState<CampusGroupMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const activeGroup = useMemo(
    () => (selectedGroupId ? groups.find((g) => g.id === selectedGroupId) || null : null),
    [groups, selectedGroupId]
  );

  useEffect(() => {
    if (!activeGroup) {
      setMembers([]);
      return;
    }
    let active = true;
    setLoadingMembers(true);
    fetchGroupMembers(activeGroup.id)
      .then((list) => {
        if (active) setMembers(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingMembers(false);
      });
    return () => {
      active = false;
    };
  }, [activeGroup?.id, activeGroup?.membersCount]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups.filter((g) => {
      if (subTab === 'joined' && !joinedGroupIds.has(g.id)) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [groups, subTab, joinedGroupIds, search]);

  const groupPosts = useMemo(() => {
    if (!activeGroup) return [];
    return posts.filter((p) => p.groupId === activeGroup.id && p.kind !== 'story');
  }, [posts, activeGroup]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreateError(null);
    setCreating(true);
    try {
      const createdId = await onCreateGroup({
        name,
        description,
        category,
        coverColor,
      });
      setName('');
      setDescription('');
      setCategory(GROUP_CATEGORIES[0]);
      setCoverColor(GROUP_COVER_GRADIENTS[0].value);
      setCreateOpen(false);
      onSelectGroupId(createdId);
      onToast('Group created!');
    } catch (err) {
      setCreateError(getReadableErrorMessage(err, 'Could not create group.'));
    } finally {
      setCreating(false);
    }
  };

  const handleToggleMembership = async (group: CampusGroup) => {
    if (busyGroupId) return;
    const isJoined = joinedGroupIds.has(group.id);
    setBusyGroupId(group.id);
    try {
      if (isJoined) {
        await onLeaveGroup(group.id);
        onToast(`Left ${group.name}.`);
      } else {
        await onJoinGroup(group.id);
        onToast(`Joined ${group.name}!`);
      }
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Could not update group membership.'));
    } finally {
      setBusyGroupId(null);
    }
  };

  const handleDelete = async (group: CampusGroup) => {
    if (deletingGroupId) return;
    setDeletingGroupId(group.id);
    try {
      await onDeleteGroup(group.id);
      if (selectedGroupId === group.id) onSelectGroupId(null);
      onToast('Group removed.');
    } catch (err) {
      onToast(getReadableErrorMessage(err, 'Could not delete group.'));
    } finally {
      setDeletingGroupId(null);
    }
  };

  if (activeGroup) {
    const isJoined = joinedGroupIds.has(activeGroup.id);
    const canDelete = activeGroup.creatorUid === student.uid || isAdmin;
    const isBusy = busyGroupId === activeGroup.id;

    return (
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Group Header Cover Card */}
        <div className="fb-feed-card overflow-hidden">
          <div
            className={`relative h-36 sm:h-48 bg-gradient-to-br ${
              activeGroup.coverColor || 'from-[#1877F2] to-[#0E3F8A]'
            } p-4 sm:p-6 flex flex-col justify-between text-white`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onSelectGroupId(null)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/30 hover:bg-black/45 backdrop-blur-xs text-xs font-semibold text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                All Groups
              </button>
              <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-xs text-[11px] font-bold">
                {activeGroup.category}
              </span>
            </div>

            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold leading-tight drop-shadow-xs">
                <AppleEmojiText text={activeGroup.name} />
              </h1>
              <p className="text-xs sm:text-sm text-white/90 mt-0.5 font-medium">
                Campus Public Group · {activeGroup.membersCount}{' '}
                {activeGroup.membersCount === 1 ? 'member' : 'members'}
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#050505] leading-relaxed flex-1 min-w-[200px]">
                <AppleEmojiText text={activeGroup.description} />
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleToggleMembership(activeGroup)}
                  className={`h-9 px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 ${
                    isJoined
                      ? 'bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505]'
                      : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
                  }`}
                >
                  {isBusy ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isJoined ? (
                    <UserCheck className="w-4 h-4 text-[#1877F2]" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {isJoined ? 'Joined' : 'Join Group'}
                </button>

                {canDelete && (
                  <button
                    type="button"
                    disabled={deletingGroupId === activeGroup.id}
                    onClick={() => void handleDelete(activeGroup)}
                    title="Delete Group"
                    aria-label="Delete Group"
                    className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#E41E3F] flex items-center justify-center transition-colors disabled:opacity-50"
                  >
                    {deletingGroupId === activeGroup.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Members Preview Strip */}
            <div className="pt-3 border-t border-[#E4E6EB] flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                {loadingMembers ? (
                  <span className="text-xs text-[#65676B] inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1877F2]" />
                    Loading members...
                  </span>
                ) : (
                  <>
                    <div className="flex -space-x-2">
                      {members.slice(0, 6).map((m) => (
                        <button
                          key={m.uid}
                          type="button"
                          onClick={() => onOpenAuthor(m.uid)}
                          title={m.name}
                          className="w-8 h-8 rounded-full overflow-hidden border-2 border-white bg-[#F0F2F5] hover:scale-105 transition-transform"
                        >
                          <AssetImage
                            src={studentsByUid[m.uid]?.avatarUrl || m.avatarUrl}
                            alt={m.name}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                    <span className="text-xs text-[#65676B] truncate">
                      Created by{' '}
                      <button
                        type="button"
                        onClick={() => onOpenAuthor(activeGroup.creatorUid)}
                        className="font-semibold text-[#050505] hover:underline"
                      >
                        {studentsByUid[activeGroup.creatorUid]?.fullName || activeGroup.creatorName}
                      </button>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Inline Group Composer Trigger */}
        <div className="fb-feed-card p-3 sm:p-4 flex items-center gap-2.5">
          <AssetImage
            src={student.avatarUrl}
            alt={student.fullName}
            className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
          />
          <button
            type="button"
            onClick={() => onCreatePostInGroup({ id: activeGroup.id, name: activeGroup.name })}
            className="flex-1 h-10 px-4 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-left text-sm text-[#65676B] transition-colors truncate"
          >
            Write something to {activeGroup.name}...
          </button>
          <button
            type="button"
            onClick={() => onCreatePostInGroup({ id: activeGroup.id, name: activeGroup.name })}
            className="h-10 px-4 rounded-full bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Post
          </button>
        </div>

        {/* Group Feed Stream */}
        {groupPosts.length === 0 ? (
          <div className="fb-feed-card p-10 text-center space-y-3">
            <Users className="w-8 h-8 text-[#1877F2] mx-auto" />
            <h3 className="font-display text-base font-bold text-[#050505]">
              No posts in {activeGroup.name} yet
            </h3>
            <p className="text-xs text-[#65676B] max-w-sm mx-auto">
              Start a study thread, share notes, or upload photos for group members.
            </p>
            <button
              type="button"
              onClick={() => onCreatePostInGroup({ id: activeGroup.id, name: activeGroup.name })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create First Group Post
            </button>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {groupPosts.map((post, idx) => (
              <PostCard
                key={post.id}
                post={post}
                index={idx}
                currentUid={student.uid}
                isAdmin={isAdmin}
                authorVerified={verifiedUids.has(post.authorUid)}
                userReaction={userReactions[post.id]}
                isSaved={savedPostIds.has(post.id)}
                isFollowing={followingUids?.has(post.authorUid)}
                onToggleFollow={onToggleFollow}
                onReact={onReact}
                onToggleSave={onToggleSave}
                onOpenComments={onOpenComments}
                onOpenReactions={onOpenReactions}
                onOpenShare={onOpenShare}
                onUpdateCaption={onUpdateCaption}
                onDeletePost={onDeletePost}
                onOpenAuthor={onOpenAuthor}
                onOpenGroup={onSelectGroupId}
                onLightboxImage={onLightboxImage}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header Bar */}
      <div className="fb-feed-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl font-extrabold text-[#050505]">Campus Groups</h1>
            <p className="text-xs text-[#65676B] mt-0.5">
              Join study circles, clubs, and batch communities across MISC
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Create Group
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F0F2F5] w-fit">
            <button
              type="button"
              onClick={() => setSubTab('discover')}
              className={`px-3.5 h-8 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                subTab === 'discover'
                  ? 'bg-white text-[#1877F2] shadow-2xs'
                  : 'text-[#65676B] hover:text-[#050505]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Discover ({groups.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('joined')}
              className={`px-3.5 h-8 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                subTab === 'joined'
                  ? 'bg-white text-[#1877F2] shadow-2xs'
                  : 'text-[#65676B] hover:text-[#050505]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Your Groups ({joinedGroupIds.size})
            </button>
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-[#65676B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search groups or clubs..."
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[#F0F2F5] text-xs sm:text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25"
            />
          </div>
        </div>
      </div>

      {/* Groups Grid */}
      {filteredGroups.length === 0 ? (
        <div className="fb-feed-card p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-display text-base font-bold text-[#050505]">
            {subTab === 'joined' ? 'You have not joined any groups yet' : 'No campus groups yet'}
          </h3>
          <p className="text-xs text-[#65676B] max-w-sm mx-auto">
            Create the first study group, robotics club, or batch space for MISC classmates.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create New Group
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredGroups.map((group) => {
            const isJoined = joinedGroupIds.has(group.id);
            const isBusy = busyGroupId === group.id;
            const groupPostCount = posts.filter((p) => p.groupId === group.id).length;

            return (
              <div
                key={group.id}
                className="fb-feed-card overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectGroupId(group.id)}
                    className={`w-full h-24 bg-gradient-to-br ${
                      group.coverColor || 'from-[#1877F2] to-[#0E3F8A]'
                    } p-3.5 text-left flex flex-col justify-between text-white group`}
                  >
                    <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[10px] font-bold w-fit">
                      {group.category}
                    </span>
                    <p className="font-display text-base font-bold truncate group-hover:underline">
                      <AppleEmojiText text={group.name} />
                    </p>
                  </button>

                  <div className="p-3.5 space-y-2">
                    <p className="text-xs text-[#65676B] line-clamp-2 leading-relaxed min-h-[2.4em]">
                      <AppleEmojiText text={group.description} />
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#65676B] font-medium pt-1">
                      <span>
                        {group.membersCount} {group.membersCount === 1 ? 'member' : 'members'}
                      </span>
                      <span>
                        {groupPostCount} {groupPostCount === 1 ? 'post' : 'posts'} ·{' '}
                        {formatRelativeTime(group.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectGroupId(group.id)}
                    className="h-11 sm:h-9 rounded-xl bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505] text-xs font-semibold transition-colors"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleToggleMembership(group)}
                    className={`h-11 sm:h-9 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-50 ${
                      isJoined
                        ? 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#DBEAFE]'
                        : 'bg-[#1877F2] hover:bg-[#166FE5] text-white'
                    }`}
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isJoined ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Joined
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        Join
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Group Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => !creating && setCreateOpen(false)}
          >
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E6EB] shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col"
            >
              <div className="w-10 h-1 rounded-full bg-[#CED0D4] mx-auto mt-2.5 sm:hidden shrink-0" />
              <div className="px-4 py-3.5 border-b border-[#E4E6EB] flex items-center justify-between shrink-0">
                <h2 className="font-display text-base font-bold text-[#050505]">Create Group</h2>
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => setCreateOpen(false)}
                  aria-label="Close create group modal"
                  className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#65676B] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4 space-y-3.5 overflow-y-auto overscroll-contain">
                {createError && (
                  <p className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                    {createError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1">Group Name</label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.groupNameMax}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Grade 10 Physics Study Hub"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30"
                  >
                    {GROUP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={SCHEMA_LIMITS.groupDescriptionMax}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share what this group is for, exam prep, projects, or club updates..."
                    className="w-full p-3 rounded-xl bg-[#F0F2F5] text-sm text-[#050505] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/30 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#050505] mb-1.5">
                    Cover Theme
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {GROUP_COVER_GRADIENTS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setCoverColor(g.value)}
                        title={g.label}
                        className={`w-9 h-9 rounded-full bg-gradient-to-br ${g.value} flex items-center justify-center transition-transform ${
                          coverColor === g.value
                            ? 'ring-2 ring-offset-2 ring-[#1877F2] scale-110'
                            : 'hover:scale-105'
                        }`}
                      >
                        {coverColor === g.value && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creating || name.trim().length < 2 || description.trim().length < 2}
                  className="w-full h-11 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Create Campus Group
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
