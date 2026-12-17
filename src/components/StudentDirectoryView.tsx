import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, UserMinus, X } from 'lucide-react';
import { FollowRecord, Friendship, StudentProfile } from '../types/campus';
import { getFriendshipPairId, matchesStudentSearch } from '../lib/campusService';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmojiText } from './AppleEmoji';
import {
  FbAddFriendIcon,
  FbFollowIcon,
  FbFollowingIcon,
  FbFriendsCheckIcon,
  FbFriendsIcon,
  FbMessengerIcon,
  FbSearchIcon,
} from './FacebookIcons';

type FriendsFilterTab =
  | 'all'
  | 'requests'
  | 'suggestions'
  | 'friends'
  | 'following'
  | 'followers'
  | 'sent';

interface StudentDirectoryViewProps {
  currentUid: string;
  students: StudentProfile[];
  friendships: Friendship[];
  follows?: FollowRecord[];
  onlineUids?: Set<string>;
  loading: boolean;
  onSelectStudent: (student: StudentProfile) => void;
  onMessageStudent: (student: StudentProfile) => void;
  onSendRequest: (targetUid: string) => Promise<void>;
  onAcceptRequest: (friendship: Friendship) => Promise<void>;
  onRemoveFriendship: (pairId: string) => Promise<void>;
  onToggleFollow?: (target: StudentProfile) => Promise<void>;
}

export const StudentDirectoryView: React.FC<StudentDirectoryViewProps> = ({
  currentUid,
  students,
  friendships,
  follows = [],
  onlineUids,
  loading,
  onSelectStudent,
  onMessageStudent,
  onSendRequest,
  onAcceptRequest,
  onRemoveFriendship,
  onToggleFollow,
}) => {
  const [query, setQuery] = useState('');
  const [subTab, setSubTab] = useState<FriendsFilterTab>('all');
  const [busyPairId, setBusyPairId] = useState<string | null>(null);
  const [busyFollowUid, setBusyFollowUid] = useState<string | null>(null);

  const friendshipByUid = useMemo(() => {
    const map: Record<string, Friendship> = {};
    for (const f of friendships) {
      const otherUid = f.users.find((u) => u !== currentUid);
      if (otherUid) map[otherUid] = f;
    }
    return map;
  }, [friendships, currentUid]);

  const studentsByUid = useMemo(() => {
    const map: Record<string, StudentProfile> = {};
    students.forEach((s) => {
      map[s.uid] = s;
    });
    return map;
  }, [students]);

  const followerCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of follows) {
      counts[f.targetUid] = (counts[f.targetUid] || 0) + 1;
    }
    return counts;
  }, [follows]);

  const myFollowingUids = useMemo(
    () => new Set(follows.filter((f) => f.followerUid === currentUid).map((f) => f.targetUid)),
    [follows, currentUid]
  );

  const myFollowerUids = useMemo(
    () => new Set(follows.filter((f) => f.targetUid === currentUid).map((f) => f.followerUid)),
    [follows, currentUid]
  );

  const myAcceptedFriendUids = useMemo(() => {
    const set = new Set<string>();
    friendships
      .filter((f) => f.status === 'accepted')
      .forEach((f) => {
        const other = f.users.find((u) => u !== currentUid);
        if (other) set.add(other);
      });
    return set;
  }, [friendships, currentUid]);

  const incomingRequests = useMemo(
    () =>
      friendships.filter(
        (f) => f.status === 'pending' && f.recipientUid === currentUid
      ),
    [friendships, currentUid]
  );

  const sentRequests = useMemo(
    () =>
      friendships.filter(
        (f) => f.status === 'pending' && f.requesterUid === currentUid
      ),
    [friendships, currentUid]
  );

  const acceptedFriends = useMemo(
    () => students.filter((s) => myAcceptedFriendUids.has(s.uid)),
    [students, myAcceptedFriendUids]
  );

  const followingStudents = useMemo(
    () => students.filter((s) => myFollowingUids.has(s.uid)),
    [students, myFollowingUids]
  );

  const followerStudents = useMemo(
    () => students.filter((s) => myFollowerUids.has(s.uid)),
    [students, myFollowerUids]
  );

  const suggestions = useMemo(
    () =>
      students.filter((s) => s.uid !== currentUid && !friendshipByUid[s.uid]),
    [students, currentUid, friendshipByUid]
  );

  const getMutualFriendsFor = (target: StudentProfile): StudentProfile[] => {
    return acceptedFriends.filter(
      (f) => f.uid !== target.uid && f.gradeClass === target.gradeClass
    );
  };

  const filteredStudents = useMemo(() => {
    const baseList =
      subTab === 'suggestions'
        ? suggestions
        : subTab === 'following'
          ? followingStudents
          : subTab === 'followers'
            ? followerStudents
            : subTab === 'sent'
              ? sentRequests
                  .map((r) => studentsByUid[r.recipientUid])
                  .filter((s): s is StudentProfile => Boolean(s))
              : students.filter((s) => s.uid !== currentUid);

    if (!query.trim()) return baseList;
    return baseList.filter((s) => matchesStudentSearch(s, query));
  }, [
    students,
    suggestions,
    followingStudents,
    followerStudents,
    sentRequests,
    studentsByUid,
    currentUid,
    subTab,
    query,
  ]);

  const runAction = async (pairId: string, fn: () => Promise<void>) => {
    setBusyPairId(pairId);
    try {
      await fn();
    } finally {
      setBusyPairId(null);
    }
  };

  const runFollowAction = async (target: StudentProfile) => {
    if (!onToggleFollow || busyFollowUid) return;
    setBusyFollowUid(target.uid);
    try {
      await onToggleFollow(target);
    } finally {
      setBusyFollowUid(null);
    }
  };

  const tabItems: { id: FriendsFilterTab; label: string; count?: number }[] = [
    { id: 'all', label: 'All' },
    { id: 'requests', label: 'Requests', count: incomingRequests.length },
    { id: 'suggestions', label: 'Suggestions', count: suggestions.length },
    { id: 'friends', label: 'Friends', count: acceptedFriends.length },
    { id: 'following', label: 'Following', count: followingStudents.length },
    { id: 'followers', label: 'Followers', count: followerStudents.length },
    { id: 'sent', label: 'Sent', count: sentRequests.length },
  ];

  const showRequestsSection =
    incomingRequests.length > 0 && (subTab === 'all' || subTab === 'requests');
  const showFriendsSection =
    subTab === 'friends' || (subTab === 'all' && acceptedFriends.length > 0 && !query.trim());
  const showDirectoryCards =
    subTab === 'all' ||
    subTab === 'suggestions' ||
    subTab === 'following' ||
    subTab === 'followers' ||
    subTab === 'sent';

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Facebook Friends & Follow Header & Tabs */}
      <div className="fb-feed-card p-3.5 sm:p-6 space-y-3.5 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#050505]">Friends</h1>
            <p className="text-sm text-[#65676B] mt-0.5">
              <span className="font-mono-tabular font-semibold text-[#050505]">
                {acceptedFriends.length}
              </span>{' '}
              {acceptedFriends.length === 1 ? 'friend' : 'friends'} ·{' '}
              <span className="font-mono-tabular font-semibold text-[#050505]">
                {followerStudents.length}
              </span>{' '}
              {followerStudents.length === 1 ? 'follower' : 'followers'} ·{' '}
              <span className="font-mono-tabular font-semibold text-[#050505]">
                {followingStudents.length}
              </span>{' '}
              following
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <FbSearchIcon className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim() && subTab !== 'all') setSubTab('all');
              }}
              placeholder="Search @username, name, or ID..."
              className="w-full h-10 pl-10 pr-3.5 rounded-full border border-transparent bg-[#F0F2F5] text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:border-[#1877F2] focus:ring-2 focus:ring-[#1877F2]/15 transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-2 border-t border-[#E4E6EB] overflow-x-auto no-scrollbar">
          {tabItems.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`relative px-3.5 min-h-[38px] rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 ${
                  active ? 'text-[#1877F2]' : 'text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="friends-subtab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#E7F3FF]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`relative z-10 min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-mono-tabular inline-flex items-center justify-center ${
                      active ? 'bg-[#1877F2] text-white' : 'bg-[#E4E6EB] text-[#050505]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Incoming Friend Requests */}
      {showRequestsSection && (
        <section className="space-y-2.5 sm:space-y-3 px-2.5 sm:px-0">
          <h2 className="font-display text-base font-bold text-[#050505] px-1">
            Friend Requests ({incomingRequests.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {incomingRequests.map((req, idx) => {
              const requester = studentsByUid[req.requesterUid];
              if (!requester) return null;
              const isBusy = busyPairId === req.id;
              const sharedClassmates = getMutualFriendsFor(requester);
              return (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.18,
                    ease: [0.22, 1, 0.36, 1],
                    delay: Math.min(idx * 0.025, 0.14),
                  }}
                  whileHover={{ y: -2 }}
                  className="fb-card fb-card-hover p-4 space-y-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectStudent(requester)}
                    className="flex items-center gap-3 text-left w-full group"
                  >
                    <AssetImage
                      src={requester.avatarUrl}
                      alt={requester.fullName}
                      className="w-16 h-16 rounded-full object-cover border border-[#E4E6EB] bg-white shrink-0 group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-bold text-[#050505] flex items-center gap-1 group-hover:text-[#1877F2] transition-colors min-w-0">
                        <span className="truncate">{requester.fullName}</span>
                        {requester.isVerified && <VerifiedBadge size="xs" />}
                      </p>
                      <p className="text-xs text-[#65676B] truncate mt-0.5">
                        <span className="font-mono-tabular">{requester.schoolId}</span> ·{' '}
                        {requester.gradeClass}
                      </p>
                      {sharedClassmates.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="flex -space-x-1.5">
                            {sharedClassmates.slice(0, 2).map((mf) => (
                              <AssetImage
                                key={mf.uid}
                                src={mf.avatarUrl}
                                alt={mf.fullName}
                                className="w-4 h-4 rounded-full object-cover ring-1 ring-white"
                              />
                            ))}
                          </div>
                          <span className="text-[11px] text-[#65676B]">
                            {sharedClassmates.length} classmate{' '}
                            {sharedClassmates.length === 1 ? 'connection' : 'connections'}
                          </span>
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={isBusy}
                      onClick={() => runAction(req.id, () => onAcceptRequest(req))}
                      className="h-11 sm:h-9 rounded-lg bg-[#1877F2] text-white text-xs sm:text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-50 inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Confirm
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={isBusy}
                      onClick={() => runAction(req.id, () => onRemoveFriendship(req.id))}
                      className="h-11 sm:h-9 rounded-lg bg-[#E4E6EB] text-[#050505] text-xs sm:text-sm font-semibold hover:bg-[#D8DADF] disabled:opacity-50 inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Delete
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {subTab === 'requests' && incomingRequests.length === 0 && (
        <div className="fb-card p-10 text-center space-y-2">
          <FbFriendsIcon active className="w-7 h-7 text-[#65676B] mx-auto" />
          <p className="text-sm font-semibold text-[#050505]">No pending friend requests</p>
          <p className="text-xs text-[#65676B]">
            When classmates send you friend requests, they appear here.
          </p>
        </div>
      )}

      {/* Your Friends */}
      {showFriendsSection && (
        <section className="space-y-2.5 sm:space-y-3 px-2.5 sm:px-0">
          <h2 className="font-display text-base font-bold text-[#050505] px-1">
            Your Friends ({acceptedFriends.length})
          </h2>
          {acceptedFriends.length === 0 ? (
            <div className="fb-card p-10 text-center space-y-2">
              <FbFriendsIcon active className="w-7 h-7 text-[#65676B] mx-auto" />
              <p className="text-sm font-semibold text-[#050505]">No friends added yet</p>
              <p className="text-xs text-[#65676B]">
                Browse classmates and tap Add Friend to connect.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {acceptedFriends.map((friend, idx) => {
                const pairId = getFriendshipPairId(currentUid, friend.uid);
                const isBusy = busyPairId === pairId;
                return (
                  <motion.div
                    key={friend.uid}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.18,
                      ease: [0.22, 1, 0.36, 1],
                      delay: Math.min(idx * 0.025, 0.14),
                    }}
                    whileHover={{ y: -2 }}
                    className="fb-card fb-card-hover p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectStudent(friend)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 group"
                    >
                      <div className="relative shrink-0">
                        <AssetImage
                          src={friend.avatarUrl}
                          alt={friend.fullName}
                          className="w-12 h-12 rounded-full object-cover border border-[#E4E6EB] group-hover:scale-105 transition-transform"
                        />
                        {onlineUids?.has(friend.uid) && (
                          <span
                            title="Online now"
                            className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#31A24C] border-2 border-white"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-[#050505] flex items-center gap-1 group-hover:text-[#1877F2] transition-colors min-w-0">
                          <span className="truncate">{friend.fullName}</span>
                          {friend.isVerified && <VerifiedBadge size="xs" />}
                        </p>
                        <p className="text-xs text-[#65676B] truncate">
                          <span className="font-mono-tabular">{friend.schoolId}</span> ·{' '}
                          {friend.gradeClass}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onMessageStudent(friend)}
                        className="flex-1 sm:flex-initial h-11 sm:h-9 px-3.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <FbMessengerIcon className="w-3.5 h-3.5" cutoutColor="#1877F2" />
                        <span>Message</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                        title="Unfriend"
                        aria-label="Unfriend"
                        className="h-11 w-11 sm:h-9 sm:w-9 rounded-lg bg-[#E4E6EB] text-[#050505] hover:bg-rose-50 hover:text-rose-600 inline-flex items-center justify-center transition-colors shrink-0"
                      >
                        <FbFriendsCheckIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Classmates / Suggestions / Following / Followers / Sent Requests Cards */}
      {showDirectoryCards && (
        <section className="space-y-2.5 sm:space-y-3 px-2.5 sm:px-0">
          <h2 className="font-display text-base font-bold text-[#050505] px-1">
            {query.trim()
              ? 'Search Results'
              : subTab === 'suggestions'
                ? 'People You May Know'
                : subTab === 'following'
                  ? `People You Follow (${followingStudents.length})`
                  : subTab === 'followers'
                    ? `Your Followers (${followerStudents.length})`
                    : subTab === 'sent'
                      ? `Sent Friend Requests (${sentRequests.length})`
                      : 'People You May Know'}
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-2xl bg-white border border-[#E4E6EB] skeleton-shimmer"
                />
              ))}
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="fb-card p-10 text-center">
              <FbFriendsIcon active className="w-7 h-7 text-[#65676B] mx-auto mb-2" />
              <p className="text-sm font-medium text-[#050505]">
                {subTab === 'sent'
                  ? 'No outgoing friend requests.'
                  : subTab === 'following'
                    ? 'You are not following anyone yet.'
                    : subTab === 'followers'
                      ? 'No followers yet.'
                      : subTab === 'suggestions'
                        ? 'You are connected with everyone shown!'
                        : 'No classmates found.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {filteredStudents.map((s, idx) => {
                const friendship = friendshipByUid[s.uid];
                const pairId = getFriendshipPairId(currentUid, s.uid);
                const isBusy = busyPairId === pairId;
                const sharedClassmates = getMutualFriendsFor(s);

                return (
                  <motion.div
                    key={s.uid}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.18,
                      ease: [0.22, 1, 0.36, 1],
                      delay: Math.min(idx * 0.025, 0.14),
                    }}
                    whileHover={{ y: -2 }}
                    className="fb-card fb-card-hover overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Clean Cover Strip */}
                      <div className="h-14 bg-gradient-to-r from-[#1877F2] via-[#3584EC] to-[#4599FF] relative overflow-hidden">
                        {s.coverUrl && (
                          <AssetImage
                            src={s.coverUrl}
                            alt=""
                            className="w-full h-full object-cover opacity-90"
                          />
                        )}
                      </div>

                      <div className="px-4 pb-3">
                        <div className="relative z-10 -mt-7 mb-2 flex items-end justify-between">
                          <button
                            type="button"
                            onClick={() => onSelectStudent(s)}
                            className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
                          >
                            <AssetImage
                              src={s.avatarUrl}
                              alt={s.fullName}
                              className="w-16 h-16 rounded-full object-cover border-[3px] border-white bg-white shadow-sm group-hover:scale-105 transition-transform"
                            />
                            {onlineUids?.has(s.uid) && (
                              <span
                                title="Online now"
                                className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#31A24C] border-2 border-white"
                              />
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectStudent(s)}
                          className="text-left w-full group"
                        >
                          <h3 className="font-display text-[15px] font-bold text-[#050505] flex items-center gap-1 group-hover:underline transition-colors min-w-0">
                            <span className="truncate">{s.fullName}</span>
                            {s.isVerified && <VerifiedBadge size="xs" />}
                          </h3>
                          <p className="text-xs text-[#65676B] truncate mt-0.5">
                            {s.username ? (
                              <span className="font-mono-tabular text-[#1877F2] font-medium">
                                @{s.username}
                              </span>
                            ) : (
                              <span className="font-mono-tabular">{s.schoolId}</span>
                            )}{' '}
                            · {s.gradeClass}
                            {s.section ? ` · ${s.section}` : ''}
                          </p>
                        </button>

                        {sharedClassmates.length > 0 && (
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <div className="flex -space-x-1.5">
                              {sharedClassmates.slice(0, 2).map((mf) => (
                                <AssetImage
                                  key={mf.uid}
                                  src={mf.avatarUrl}
                                  alt={mf.fullName}
                                  className="w-4 h-4 rounded-full object-cover ring-1 ring-white"
                                />
                              ))}
                            </div>
                            <span className="text-[11px] text-[#65676B]">
                              {sharedClassmates.length} mutual class{' '}
                              {sharedClassmates.length === 1 ? 'friend' : 'friends'}
                            </span>
                          </div>
                        )}

                        {s.bio && (
                          <p className="text-xs text-[#65676B] line-clamp-2 leading-relaxed mt-2">
                            <AppleEmojiText text={s.bio} />
                          </p>
                        )}
                        <p className="text-[11px] text-[#65676B] mt-2 font-medium">
                          <span className="font-mono-tabular font-semibold text-[#050505]">
                            {followerCounts[s.uid] || 0}
                          </span>{' '}
                          {(followerCounts[s.uid] || 0) === 1 ? 'follower' : 'followers'}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-1 flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        {!friendship ? (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={isBusy}
                            onClick={() => runAction(pairId, () => onSendRequest(s.uid))}
                            className="w-full h-11 sm:h-9 rounded-lg bg-[#E7F3FF] text-[#1877F2] hover:bg-[#DBEAFE] text-[13.5px] font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                          >
                            <FbAddFriendIcon className="w-4 h-4" />
                            Add Friend
                          </motion.button>
                        ) : friendship.status === 'accepted' ? (
                          <div className="grid grid-cols-2 gap-1.5">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => onMessageStudent(s)}
                              className="h-11 sm:h-9 rounded-lg bg-[#1877F2] text-white hover:bg-[#166FE5] text-[13px] font-semibold transition-colors inline-flex items-center justify-center gap-1"
                            >
                              <FbMessengerIcon className="w-3.5 h-3.5" cutoutColor="#1877F2" />
                              Message
                            </motion.button>
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              disabled={isBusy}
                              onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                              className="h-11 sm:h-9 rounded-lg bg-[#E7F3FF] text-[#1877F2] hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1"
                            >
                              <FbFriendsCheckIcon className="w-3.5 h-3.5" />
                              Friends
                            </motion.button>
                          </div>
                        ) : friendship.requesterUid === currentUid ? (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={isBusy}
                            onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                            className="w-full h-11 sm:h-9 rounded-lg bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                          >
                            <UserMinus className="w-4 h-4" />
                            Cancel Request
                          </motion.button>
                        ) : (
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => runAction(pairId, () => onAcceptRequest(friendship))}
                              className="h-11 sm:h-9 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] transition-colors"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                              className="h-11 sm:h-9 rounded-lg bg-[#E4E6EB] text-[#050505] text-xs font-semibold hover:bg-[#D8DADF] transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {onToggleFollow && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={busyFollowUid === s.uid}
                          onClick={() => void runFollowAction(s)}
                          title={myFollowingUids.has(s.uid) ? 'Following — tap to unfollow' : 'Follow'}
                          className={`h-11 sm:h-9 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0 transition-colors ${
                            myFollowingUids.has(s.uid)
                              ? 'bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]'
                              : 'bg-[#1877F2] text-white hover:bg-[#166FE5]'
                          }`}
                        >
                          {myFollowingUids.has(s.uid) ? (
                            <>
                              <FbFollowingIcon className="w-3.5 h-3.5 text-[#1877F2]" />
                              <span>Following</span>
                            </>
                          ) : (
                            <>
                              <FbFollowIcon className="w-3.5 h-3.5" />
                              <span>Follow</span>
                            </>
                          )}
                        </motion.button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
