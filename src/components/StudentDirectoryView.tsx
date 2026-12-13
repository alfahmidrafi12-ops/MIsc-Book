import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Search, UserCheck, UserMinus, UserPlus, Users, X } from 'lucide-react';
import { Friendship, StudentProfile } from '../types/campus';
import { getFriendshipPairId } from '../lib/campusService';
import { AssetImage } from './AssetImage';

type FriendsFilterTab = 'all' | 'requests' | 'friends';

interface StudentDirectoryViewProps {
  currentUid: string;
  students: StudentProfile[];
  friendships: Friendship[];
  loading: boolean;
  onSelectStudent: (student: StudentProfile) => void;
  onSendRequest: (targetUid: string) => Promise<void>;
  onAcceptRequest: (friendship: Friendship) => Promise<void>;
  onRemoveFriendship: (pairId: string) => Promise<void>;
}

export const StudentDirectoryView: React.FC<StudentDirectoryViewProps> = ({
  currentUid,
  students,
  friendships,
  loading,
  onSelectStudent,
  onSendRequest,
  onAcceptRequest,
  onRemoveFriendship,
}) => {
  const [query, setQuery] = useState('');
  const [subTab, setSubTab] = useState<FriendsFilterTab>('all');
  const [busyPairId, setBusyPairId] = useState<string | null>(null);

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

  const incomingRequests = useMemo(
    () =>
      friendships.filter(
        (f) => f.status === 'pending' && f.recipientUid === currentUid
      ),
    [friendships, currentUid]
  );

  const acceptedFriends = useMemo(() => {
    const friendUids = new Set(
      friendships
        .filter((f) => f.status === 'accepted')
        .map((f) => f.users.find((u) => u !== currentUid))
        .filter((u): u is string => Boolean(u))
    );
    return students.filter((s) => friendUids.has(s.uid));
  }, [friendships, students, currentUid]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = students.filter((s) => s.uid !== currentUid);
    if (!q) return list;
    return list.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.schoolId.toLowerCase().includes(q) ||
        s.gradeClass.toLowerCase().includes(q) ||
        s.section.toLowerCase().includes(q)
    );
  }, [students, currentUid, query]);

  const runAction = async (pairId: string, fn: () => Promise<void>) => {
    setBusyPairId(pairId);
    try {
      await fn();
    } finally {
      setBusyPairId(null);
    }
  };

  const tabItems: { id: FriendsFilterTab; label: string; count?: number }[] = [
    { id: 'all', label: 'All Classmates' },
    { id: 'requests', label: 'Friend Requests', count: incomingRequests.length },
    { id: 'friends', label: 'Your Friends', count: acceptedFriends.length },
  ];

  const showRequestsSection =
    incomingRequests.length > 0 && (subTab === 'all' || subTab === 'requests');
  const showFriendsSection =
    (subTab === 'friends' || (subTab === 'all' && acceptedFriends.length > 0 && !query.trim()));
  const showAllClassmatesSection = subTab === 'all';

  return (
    <div className="space-y-5">
      {/* Facebook Friends Header & Sub-Tabs */}
      <div className="fb-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Friends</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              <span className="font-mono-tabular font-semibold text-slate-800">
                {acceptedFriends.length}
              </span>{' '}
              {acceptedFriends.length === 1 ? 'friend' : 'friends'} ·{' '}
              <span className="font-mono-tabular font-semibold text-slate-800">
                {incomingRequests.length}
              </span>{' '}
              pending {incomingRequests.length === 1 ? 'request' : 'requests'}
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim() && subTab !== 'all') setSubTab('all');
              }}
              placeholder="Search classmates or ID..."
              className="w-full h-11 pl-10 pr-3.5 rounded-full border border-slate-200 bg-[#F0F2F5] text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-[#D91E2A]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-100">
          {tabItems.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                  active ? 'text-white' : 'text-slate-600 hover:bg-[#F0F2F5] hover:text-slate-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="friends-subtab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-slate-900"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span
                    className={`relative z-10 min-w-[18px] h-[18px] px-1.5 rounded-full text-[11px] font-mono-tabular inline-flex items-center justify-center ${
                      active ? 'bg-[#D91E2A] text-white' : 'bg-slate-200 text-slate-700'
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
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 px-1">
            Friend Requests ({incomingRequests.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {incomingRequests.map((req, idx) => {
              const requester = studentsByUid[req.requesterUid];
              if (!requester) return null;
              const isBusy = busyPairId === req.id;
              return (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: Math.min(idx * 0.04, 0.2) }}
                  whileHover={{ y: -3 }}
                  className="fb-card overflow-hidden flex flex-col"
                >
                  <div className="h-14 bg-gradient-to-r from-[#D91E2A]/90 via-slate-900 to-[#0B7A2C]/90" />
                  <div className="p-4 -mt-8 space-y-3">
                    <button
                      type="button"
                      onClick={() => onSelectStudent(requester)}
                      className="flex items-end gap-3 text-left w-full"
                    >
                      <AssetImage
                        src={requester.avatarUrl}
                        alt={requester.fullName}
                        className="w-16 h-16 rounded-2xl object-cover border-4 border-white bg-white shadow-sm shrink-0"
                      />
                      <div className="min-w-0 pb-0.5">
                        <p className="font-display text-base font-bold text-slate-900 truncate">
                          {requester.fullName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          <span className="font-mono-tabular">{requester.schoolId}</span> ·{' '}
                          {requester.gradeClass}
                        </p>
                      </div>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        disabled={isBusy}
                        onClick={() => runAction(req.id, () => onAcceptRequest(req))}
                        className="h-9 rounded-xl bg-[#D91E2A] text-white text-xs font-semibold hover:bg-[#B91520] disabled:opacity-50 inline-flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Confirm
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        disabled={isBusy}
                        onClick={() => runAction(req.id, () => onRemoveFriendship(req.id))}
                        className="h-9 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 disabled:opacity-50 inline-flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        Delete
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {subTab === 'requests' && incomingRequests.length === 0 && (
        <div className="fb-card p-10 text-center space-y-2">
          <Users className="w-7 h-7 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">No pending friend requests</p>
          <p className="text-xs text-slate-500">
            When classmates send you friend requests, they appear here.
          </p>
        </div>
      )}

      {/* Your Friends */}
      {showFriendsSection && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 px-1">
            Your Friends ({acceptedFriends.length})
          </h2>
          {acceptedFriends.length === 0 ? (
            <div className="fb-card p-10 text-center space-y-2">
              <Users className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">No friends added yet</p>
              <p className="text-xs text-slate-500">
                Browse classmates and tap Add Friend to connect.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {acceptedFriends.map((friend, idx) => {
                const pairId = getFriendshipPairId(currentUid, friend.uid);
                const isBusy = busyPairId === pairId;
                return (
                  <motion.div
                    key={friend.uid}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.2) }}
                    whileHover={{ y: -2 }}
                    className="fb-card p-4 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectStudent(friend)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 group"
                    >
                      <AssetImage
                        src={friend.avatarUrl}
                        alt={friend.fullName}
                        className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0 group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-slate-900 truncate group-hover:text-[#D91E2A] transition-colors">
                          {friend.fullName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          <span className="font-mono-tabular">{friend.schoolId}</span> ·{' '}
                          {friend.gradeClass}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                      title="Unfriend"
                      className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-[#D91E2A] hover:border-red-200 shrink-0 inline-flex items-center gap-1"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#0B7A2C]" />
                      <span>Friends</span>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* All Classmates */}
      {showAllClassmatesSection && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-bold text-slate-900 px-1">
            {query.trim() ? 'Search Results' : 'Classmates'}
          </h2>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-48 rounded-2xl bg-white border border-slate-200 skeleton-shimmer"
                />
              ))}
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="fb-card p-10 text-center">
              <Users className="w-7 h-7 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">No classmates found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredStudents.map((s, idx) => {
                const friendship = friendshipByUid[s.uid];
                const pairId = getFriendshipPairId(currentUid, s.uid);
                const isBusy = busyPairId === pairId;

                return (
                  <motion.div
                    key={s.uid}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: Math.min(idx * 0.03, 0.24) }}
                    whileHover={{ y: -3 }}
                    className="fb-card overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Subtle Facebook Banner Header */}
                      <div className="h-14 bg-gradient-to-r from-slate-900 via-slate-800 to-[#D91E2A]/85 relative overflow-hidden">
                        {s.coverUrl && (
                          <AssetImage
                            src={s.coverUrl}
                            alt=""
                            className="w-full h-full object-cover opacity-80"
                          />
                        )}
                      </div>

                      <div className="px-4 pb-3 -mt-7">
                        <button
                          type="button"
                          onClick={() => onSelectStudent(s)}
                          className="flex items-end gap-3 min-w-0 text-left w-full group"
                        >
                          <AssetImage
                            src={s.avatarUrl}
                            alt={s.fullName}
                            className="w-15 h-15 rounded-2xl object-cover border-4 border-white bg-white shadow-sm shrink-0 group-hover:scale-105 transition-transform"
                          />
                          <div className="min-w-0 flex-1 pb-0.5">
                            <h3 className="font-display text-base font-bold text-slate-900 truncate group-hover:text-[#D91E2A] transition-colors">
                              {s.fullName}
                            </h3>
                            <p className="text-xs text-slate-500 truncate">
                              <span className="font-mono-tabular">{s.schoolId}</span> ·{' '}
                              {s.gradeClass}
                              {s.section ? ` · ${s.section}` : ''}
                            </p>
                          </div>
                        </button>

                        {s.bio && (
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mt-2.5">
                            {s.bio}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-1">
                      {!friendship ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={isBusy}
                          onClick={() => runAction(pairId, () => onSendRequest(s.uid))}
                          className="w-full h-9 rounded-xl bg-[#D91E2A]/10 text-[#D91E2A] hover:bg-[#D91E2A] hover:text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Add Friend
                        </motion.button>
                      ) : friendship.status === 'accepted' ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={isBusy}
                          onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                          className="w-full h-9 rounded-xl bg-emerald-50 text-[#0B7A2C] hover:bg-red-50 hover:text-[#D91E2A] text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          Friends
                        </motion.button>
                      ) : friendship.requesterUid === currentUid ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          disabled={isBusy}
                          onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                          className="w-full h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                          Cancel Request
                        </motion.button>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => runAction(pairId, () => onAcceptRequest(friendship))}
                            className="h-9 rounded-xl bg-[#D91E2A] text-white text-xs font-semibold hover:bg-[#B91520]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => runAction(pairId, () => onRemoveFriendship(pairId))}
                            className="h-9 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                          >
                            Delete
                          </button>
                        </div>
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
