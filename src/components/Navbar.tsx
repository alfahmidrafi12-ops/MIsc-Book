import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Bookmark,
  Check,
  CheckCheck,
  Clapperboard,
  Home,
  MessageCircle,
  Plus,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  ActiveTab,
  CAMPUS_LOGO_PATH,
  Friendship,
  StudentNotification,
  StudentProfile,
} from '../types/campus';
import {
  formatRelativeTime,
  getStudentSearchHandle,
  matchesStudentSearch,
} from '../lib/campusService';
import { AssetImage } from './AssetImage';
import { PWAInstallButton } from './PWAInstallButton';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmojiText } from './AppleEmoji';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenCreate: () => void;
  onOpenMyProfile: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  student: StudentProfile;
  students?: StudentProfile[];
  onSelectStudent?: (student: StudentProfile) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  pendingRequestsCount: number;
  unreadMessagesCount?: number;
  friendships?: Friendship[];
  onAcceptFriendRequest?: (friendship: Friendship) => Promise<void>;
  onDeclineFriendRequest?: (pairId: string) => Promise<void>;
  notifications: StudentNotification[];
  onNotificationClick: (notif: StudentNotification) => void;
  onMarkAllRead: () => void;
  hideMobileBottomNav?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCreate,
  onOpenMyProfile,
  isAdmin = false,
  onOpenAdmin,
  student,
  students = [],
  onSelectStudent,
  searchQuery,
  onSearchChange,
  pendingRequestsCount,
  unreadMessagesCount = 0,
  friendships = [],
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  notifications,
  onNotificationClick,
  onMarkAllRead,
  hideMobileBottomNav = false,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const [busyNotifPairId, setBusyNotifPairId] = useState<string | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const logoTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const unreadCount = notifications.filter((n) => !n.read).length;
  const verifiedUids = new Set(
    students.filter((s) => Boolean(s.isVerified)).map((s) => s.uid)
  );
  if (student.isVerified) verifiedUids.add(student.uid);
  const matchedStudents = searchQuery.trim()
    ? students.filter((s) => matchesStudentSearch(s, searchQuery)).slice(0, 6)
    : [];

  const handleBrandClick = () => {
    onSelectTab('feed');
    if (!onOpenAdmin) return;
    const now = Date.now();
    const nextCount = now - logoTapRef.current.lastAt < 1200 ? logoTapRef.current.count + 1 : 1;
    if (nextCount >= 3) {
      logoTapRef.current = { count: 0, lastAt: 0 };
      onOpenAdmin();
    } else {
      logoTapRef.current = { count: nextCount, lastAt: now };
    }
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(e.target as Node)) {
        setDesktopSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: {
    id: Exclude<ActiveTab, 'profile' | 'messages'>;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'feed', label: 'Feed', icon: <Home className="w-5 h-5" /> },
    { id: 'reels', label: 'Reels', icon: <Clapperboard className="w-5 h-5" /> },
    {
      id: 'friends',
      label: 'Friends',
      icon: <Users className="w-5 h-5" />,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
    },
    { id: 'saved', label: 'Saved', icon: <Bookmark className="w-5 h-5" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 glass-header border-b border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.035)] pt-safe">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-12 md:h-14 flex items-center justify-between gap-2 sm:gap-3 md:gap-6">
          {/* Zone 1: Brand + Facebook Search */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 md:flex-initial">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleBrandClick}
              className="flex items-center gap-2 sm:gap-2.5 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2] rounded-xl group"
            >
              <img
                src={CAMPUS_LOGO_PATH}
                alt="MISC Students Book"
                referrerPolicy="no-referrer"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-300"
              />
              <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#1877F2] sm:hidden whitespace-nowrap truncate">
                MISC Book
              </span>
              <span className="hidden sm:inline font-display text-lg font-extrabold tracking-tight text-[#1877F2] truncate">
                MISC Students Book
              </span>
            </motion.button>

            <div className="hidden xl:flex items-center relative w-72 ml-2" ref={desktopSearchRef}>
              <Search className="w-4 h-4 text-[#65676B] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setDesktopSearchOpen(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setDesktopSearchOpen(true);
                }}
                placeholder="Search @username, name, or posts..."
                className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F0F2F5] border border-transparent text-xs text-[#050505] placeholder:text-[#65676B] transition-all duration-200 focus:outline-none focus:bg-white focus:border-[#E4E6EB] focus:ring-2 focus:ring-[#1877F2]/20"
              />
              {desktopSearchOpen && searchQuery.trim().length > 0 && onSelectStudent && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E4E6EB] rounded-2xl shadow-2xl overflow-hidden z-50">
                  <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between text-[11px] font-semibold text-[#65676B]">
                    <span>Matching Students</span>
                    <span className="font-mono-tabular">{matchedStudents.length}</span>
                  </div>
                  {matchedStudents.length === 0 ? (
                    <div className="px-3.5 py-4 text-xs text-slate-500 text-center">
                      No matching usernames or students found.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {matchedStudents.map((s) => (
                        <button
                          key={s.uid}
                          type="button"
                          onClick={() => {
                            setDesktopSearchOpen(false);
                            onSelectStudent(s);
                          }}
                          className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-[#F0F2F5]/75 text-left transition-colors"
                        >
                          <AssetImage
                            src={s.avatarUrl}
                            alt={s.fullName}
                            className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#050505] flex items-center gap-1 min-w-0">
                              <span className="truncate">{s.fullName}</span>
                              {s.isVerified && <VerifiedBadge size="xs" />}
                            </p>
                            <p className="text-[11px] text-[#65676B] truncate">
                              <span className="font-mono-tabular text-[#1877F2] font-medium">
                                @{getStudentSearchHandle(s)}
                              </span>{' '}
                              · {s.gradeClass}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Zone 2: Center Facebook Tabs with Spring layoutId Bar */}
          <nav className="hidden md:flex items-stretch h-full gap-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative px-5 lg:px-7 inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 rounded-xl my-1.5 ${
                    isActive
                      ? 'text-[#1877F2] bg-[#E7F3FF]/75'
                      : 'text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505]'
                  }`}
                >
                  <motion.span
                    animate={isActive ? { scale: 1.08, y: -0.5 } : { scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    className="inline-flex"
                  >
                    {item.icon}
                  </motion.span>
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute -bottom-1.5 left-2 right-2 h-[3px] rounded-full bg-[#1877F2]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Create + Notifications + Profile */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className={`xl:hidden w-11 h-11 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-colors ${
                mobileSearchOpen
                  ? 'bg-[#E7F3FF] text-[#1877F2]'
                  : 'bg-[#E4E6EB]/85 hover:bg-[#D8DADF] text-[#050505]'
              }`}
            >
              <Search className="w-[18px] h-[18px] md:w-4 md:h-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenCreate}
              aria-label="Create post"
              className="hidden md:inline-flex items-center justify-center gap-1.5 px-4 h-9 rounded-full bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Create</span>
            </motion.button>

            <PWAInstallButton variant="compact" className="hidden sm:inline-flex" />

            {/* Messenger Direct Chats */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => onSelectTab('messages')}
              aria-label={
                unreadMessagesCount > 0
                  ? `Messages (${unreadMessagesCount} unread)`
                  : 'Messages'
              }
              title={
                unreadMessagesCount > 0
                  ? `${unreadMessagesCount} unread message${unreadMessagesCount === 1 ? '' : 's'}`
                  : 'Messages'
              }
              className={`relative w-11 h-11 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'messages'
                  ? 'bg-[#1877F2] text-white shadow-xs'
                  : unreadMessagesCount > 0
                    ? 'bg-[#E7F3FF] text-[#1877F2] ring-2 ring-[#1877F2]/30 hover:bg-[#DBEAFE]'
                    : 'bg-[#E4E6EB]/85 hover:bg-[#D8DADF] text-[#050505]'
              }`}
            >
              <MessageCircle className="w-[18px] h-[18px] md:w-4 md:h-4" />
              {unreadMessagesCount > 0 && (
                <motion.span
                  key={unreadMessagesCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                  className="absolute top-0.5 right-0.5 md:-top-1 md:-right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border-2 border-white shadow-xs"
                >
                  {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                </motion.span>
              )}
            </motion.button>

            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className={`relative w-11 h-11 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-colors ${
                  notifOpen
                    ? 'bg-[#E7F3FF] text-[#1877F2]'
                    : 'bg-[#E4E6EB]/85 hover:bg-[#D8DADF] text-[#050505]'
                }`}
              >
                <Bell className="w-[18px] h-[18px] md:w-4 md:h-4" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="absolute top-0.5 right-0.5 md:-top-0.5 md:-right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border-2 border-white"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </motion.button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="fixed sm:absolute left-2.5 right-2.5 sm:left-auto sm:right-0 top-[52px] sm:top-full sm:mt-2 sm:w-96 bg-white border border-[#E4E6EB] rounded-2xl shadow-2xl overflow-hidden z-50 origin-top sm:origin-top-right"
                  >
                    <div className="px-4 py-3 border-b border-[#E4E6EB] flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-[#050505]">
                        Notifications
                      </h3>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1877F2] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-[65vh] sm:max-h-96 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500">
                          You&apos;re all caught up. Likes, comments, shares, and friend requests
                          appear here.
                        </div>
                      ) : (
                        notifications.map((n) => {
                          const pendingFriendship =
                            n.type === 'friend_request'
                              ? friendships.find(
                                  (f) =>
                                    f.status === 'pending' &&
                                    f.recipientUid === student.uid &&
                                    f.requesterUid === n.actorUid
                                )
                              : undefined;
                          const isBusy =
                            pendingFriendship && busyNotifPairId === pendingFriendship.id;

                          return (
                            <div
                              key={n.id}
                              role="button"
                              tabIndex={0}
                              onClick={() => {
                                onNotificationClick(n);
                                setNotifOpen(false);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  onNotificationClick(n);
                                  setNotifOpen(false);
                                }
                              }}
                              className={`w-full px-4 py-3 text-left flex items-start gap-3 hover:bg-[#F0F2F5]/60 transition-colors cursor-pointer ${
                                n.read ? 'bg-white' : 'bg-[#E7F3FF]/50'
                              }`}
                            >
                              <AssetImage
                                src={n.actorAvatarUrl}
                                alt={n.actorName}
                                className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs text-[#050505] leading-snug">
                                  <strong className="font-semibold text-[#050505] inline-flex items-center gap-1 align-middle">
                                    <span>{n.actorName}</span>
                                    {verifiedUids.has(n.actorUid) && <VerifiedBadge size="xs" />}
                                  </strong>{' '}
                                  {n.type === 'like'
                                    ? 'reacted to your post'
                                    : n.type === 'comment'
                                      ? 'commented on your post'
                                      : n.type === 'share'
                                        ? 'shared your post'
                                        : n.type === 'friend_request'
                                          ? 'sent you a friend request'
                                          : n.type === 'message'
                                            ? 'sent you a message'
                                            : 'accepted your friend request'}
                                </p>
                                {n.previewText && (
                                  <p className="text-[11px] text-[#65676B] truncate mt-0.5">
                                    <AppleEmojiText text={n.previewText} />
                                  </p>
                                )}
                                <p className="text-[11px] font-medium text-[#1877F2] mt-0.5">
                                  {formatRelativeTime(n.createdAt)}
                                </p>

                                {pendingFriendship &&
                                  onAcceptFriendRequest &&
                                  onDeclineFriendRequest && (
                                    <div
                                      className="mt-2 flex items-center gap-2"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={async () => {
                                          setBusyNotifPairId(pendingFriendship.id);
                                          try {
                                            await onAcceptFriendRequest(pendingFriendship);
                                            if (!n.read) onNotificationClick(n);
                                          } finally {
                                            setBusyNotifPairId(null);
                                          }
                                        }}
                                        className="h-8 px-3 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={async () => {
                                          setBusyNotifPairId(pendingFriendship.id);
                                          try {
                                            await onDeclineFriendRequest(pendingFriendship.id);
                                          } finally {
                                            setBusyNotifPairId(null);
                                          }
                                        }}
                                        className="h-8 px-3 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                        Delete
                                      </button>
                                    </div>
                                  )}
                              </div>
                              {!n.read && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#1877F2] mt-1.5 shrink-0" />
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onOpenMyProfile}
              aria-label="Open your profile"
              className={`hidden md:block w-9 h-9 rounded-full overflow-hidden border-2 bg-slate-100 shrink-0 transition-colors ${
                activeTab === 'profile' ? 'border-[#1877F2]' : 'border-[#E4E6EB]'
              }`}
            >
              <AssetImage
                src={student.avatarUrl}
                alt={student.fullName}
                className="w-full h-full object-cover"
              />
            </motion.button>
          </div>
        </div>

        {/* Animated Expandable Search Bar */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="xl:hidden overflow-hidden border-t border-[#E4E6EB] bg-white"
            >
              <div className="px-3 pb-2.5 pt-2 space-y-2">
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search @username, name, or ID..."
                  className="w-full h-9 px-3.5 rounded-full bg-[#F0F2F5] text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25"
                />
                {searchQuery.trim().length > 0 && onSelectStudent && (
                  <div className="rounded-xl border border-[#E4E6EB] bg-white overflow-hidden">
                    {matchedStudents.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-[#65676B] text-center">
                        No students matched &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                    ) : (
                      <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                        {matchedStudents.map((s) => (
                          <button
                            key={s.uid}
                            type="button"
                            onClick={() => {
                              setMobileSearchOpen(false);
                              onSelectStudent(s);
                            }}
                            className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#F0F2F5] text-left"
                          >
                            <AssetImage
                              src={s.avatarUrl}
                              alt={s.fullName}
                              className="w-8 h-8 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-[#050505] flex items-center gap-1 min-w-0">
                                <span className="truncate">{s.fullName}</span>
                                {s.isVerified && <VerifiedBadge size="xs" />}
                              </p>
                              <p className="text-[11px] text-[#65676B] truncate">
                                <span className="font-mono-tabular text-[#1877F2] font-medium">
                                  @{getStudentSearchHandle(s)}
                                </span>{' '}
                                · {s.gradeClass}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar (52px compact height -> <=15% total sticky height) */}
      {!hideMobileBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-header border-t border-[#E4E6EB] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-safe"
        >
          <div className="grid grid-cols-5 items-center h-[52px] px-1">
          <button
            type="button"
            onClick={() => onSelectTab('feed')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'feed' ? 'text-[#1877F2]' : 'text-[#65676B]'
            }`}
          >
            {activeTab === 'feed' && (
              <motion.span
                layoutId="mobile-nav-indicator"
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute top-0 inset-x-4 h-[2.5px] rounded-full bg-[#1877F2]"
              />
            )}
            <motion.span
              animate={activeTab === 'feed' ? { y: -1, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            >
              <Home className="w-5 h-5" />
            </motion.span>
            <span className="text-[10px] font-semibold">Feed</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('reels')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'reels' ? 'text-[#1877F2]' : 'text-[#65676B]'
            }`}
          >
            {activeTab === 'reels' && (
              <motion.span
                layoutId="mobile-nav-indicator"
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute top-0 inset-x-4 h-[2.5px] rounded-full bg-[#1877F2]"
              />
            )}
            <motion.span
              animate={activeTab === 'reels' ? { y: -1, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            >
              <Clapperboard className="w-5 h-5" />
            </motion.span>
            <span className="text-[10px] font-semibold">Reels</span>
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            onClick={onOpenCreate}
            aria-label="Create post or reel"
            className="min-h-[44px] flex items-center justify-center"
          >
            <span className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#1877F2] to-[#3B82F6] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(24,119,242,0.35)]">
              <Plus className="w-5 h-5" />
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => onSelectTab('friends')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'friends' ? 'text-[#1877F2]' : 'text-[#65676B]'
            }`}
          >
            {activeTab === 'friends' && (
              <motion.span
                layoutId="mobile-nav-indicator"
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute top-0 inset-x-4 h-[2.5px] rounded-full bg-[#1877F2]"
              />
            )}
            <motion.span
              animate={activeTab === 'friends' ? { y: -1, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              className="relative inline-flex"
            >
              <Users className="w-5 h-5" />
              {pendingRequestsCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E41E3F] text-white text-[9px] font-bold font-mono-tabular flex items-center justify-center border border-white">
                  {pendingRequestsCount > 9 ? '9+' : pendingRequestsCount}
                </span>
              )}
            </motion.span>
            <span className="text-[10px] font-semibold">Friends</span>
          </button>

          <button
            type="button"
            onClick={onOpenMyProfile}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'profile' ? 'text-[#1877F2]' : 'text-[#65676B]'
            }`}
          >
            {activeTab === 'profile' && (
              <motion.span
                layoutId="mobile-nav-indicator"
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="absolute top-0 inset-x-4 h-[2.5px] rounded-full bg-[#1877F2]"
              />
            )}
            <motion.span
              animate={activeTab === 'profile' ? { y: -1, scale: 1.08 } : { y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            >
              <User className="w-5 h-5" />
            </motion.span>
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>
      )}
    </>
  );
};
