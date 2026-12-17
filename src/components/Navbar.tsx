import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  CheckCheck,
  ChevronDown,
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
import {
  FbBellIcon,
  FbEventsColorIcon,
  FbFriendsIcon,
  FbGroupsIcon,
  FbHomeIcon,
  FbMenuGridIcon,
  FbMessengerIcon,
  FbPlusIcon,
  FbReelsIcon,
  FbSavedIcon,
  FbSearchIcon,
  FbUserIcon,
} from './FacebookIcons';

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const [busyNotifPairId, setBusyNotifPairId] = useState<string | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const logoTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );
  const verifiedUids = useMemo(() => {
    const set = new Set(
      students.filter((s) => Boolean(s.isVerified)).map((s) => s.uid)
    );
    if (student.isVerified) set.add(student.uid);
    return set;
  }, [students, student.isVerified, student.uid]);
  const matchedStudents = useMemo(
    () =>
      searchQuery.trim()
        ? students.filter((s) => matchesStudentSearch(s, searchQuery)).slice(0, 6)
        : [],
    [students, searchQuery]
  );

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
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (desktopSearchRef.current && !desktopSearchRef.current.contains(e.target as Node)) {
        setDesktopSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: {
    id: Exclude<ActiveTab, 'profile' | 'messages' | 'events'>;
    label: string;
    renderIcon: (active: boolean) => React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'feed',
      label: 'Home',
      renderIcon: (active) => <FbHomeIcon active={active} className="w-[26px] h-[26px]" />,
    },
    {
      id: 'reels',
      label: 'Reels',
      renderIcon: (active) => <FbReelsIcon active={active} className="w-[25px] h-[25px]" />,
    },
    {
      id: 'friends',
      label: 'Friends',
      renderIcon: (active) => <FbFriendsIcon active={active} className="w-[26px] h-[26px]" />,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
    },
    {
      id: 'groups',
      label: 'Groups',
      renderIcon: (active) => <FbGroupsIcon active={active} className="w-[25px] h-[25px]" />,
    },
    {
      id: 'saved',
      label: 'Saved',
      renderIcon: (active) => <FbSavedIcon active={active} className="w-[24px] h-[24px]" />,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-[#E4E6EB] shadow-[0_1px_2px_rgba(0,0,0,0.08)] pt-safe">
        <div className="w-full px-2.5 sm:px-4 h-12 md:h-14 flex items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] gap-2">
          {/* Zone 1: Facebook-Style Brand Mark + Search Pill (Flush Left) */}
          <div className="flex items-center gap-2 min-w-0 flex-1 md:flex-initial md:justify-self-start">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleBrandClick}
              className="flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2] rounded-full group shrink-0"
            >
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-[#003DFF] shadow-xs shrink-0 group-hover:scale-105 transition-transform duration-200 flex items-center justify-center">
                <img
                  src={CAMPUS_LOGO_PATH}
                  alt="MISC Students Book"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.16]"
                />
              </span>
              <span className="font-display text-[17px] sm:text-xl font-extrabold tracking-tight text-[#1877F2] lg:hidden whitespace-nowrap truncate">
                MBook
              </span>
            </motion.button>

            <div className="hidden lg:flex items-center relative w-56 xl:w-[244px] ml-0.5" ref={desktopSearchRef}>
              <FbSearchIcon className="w-4 h-4 text-[#65676B] absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setDesktopSearchOpen(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setDesktopSearchOpen(true);
                }}
                placeholder="Search MISC Book"
                className="w-full h-10 pl-9 pr-3.5 rounded-full bg-[#F0F2F5] border border-transparent text-[14px] text-[#050505] placeholder:text-[#65676B] transition-all duration-150 focus:outline-none focus:bg-white focus:border-[#E4E6EB] focus:shadow-sm"
              />
              {desktopSearchOpen && searchQuery.trim().length > 0 && onSelectStudent && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E4E6EB] rounded-xl shadow-2xl overflow-hidden z-50">
                  <div className="px-3.5 py-2 border-b border-[#E4E6EB] flex items-center justify-between text-[11px] font-semibold text-[#65676B]">
                    <span>Matching Students</span>
                    <span className="font-mono-tabular">{matchedStudents.length}</span>
                  </div>
                  {matchedStudents.length === 0 ? (
                    <div className="px-3.5 py-4 text-xs text-[#65676B] text-center">
                      No matching usernames or students found.
                    </div>
                  ) : (
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#F0F2F5]">
                      {matchedStudents.map((s) => (
                        <button
                          key={s.uid}
                          type="button"
                          onClick={() => {
                            setDesktopSearchOpen(false);
                            onSelectStudent(s);
                          }}
                          className="w-full px-3.5 py-2.5 flex items-center gap-2.5 hover:bg-[#F0F2F5] text-left transition-colors"
                        >
                          <AssetImage
                            src={s.avatarUrl}
                            alt={s.fullName}
                            className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[#050505] flex items-center gap-1 min-w-0">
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

          {/* Zone 2: Dead-Center Facebook Icon Tabs with Flush Bottom Indicator */}
          <nav
            className="hidden md:flex items-stretch justify-center h-full gap-1 lg:gap-1.5 md:justify-self-center"
            aria-label="Primary"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  title={item.label}
                  aria-label={item.label}
                  className={`relative w-[76px] lg:w-[96px] xl:w-[108px] 2xl:w-[116px] h-full inline-flex items-center justify-center transition-colors group ${
                    isActive
                      ? 'text-[#1877F2]'
                      : 'text-[#65676B] hover:text-[#050505]'
                  }`}
                >
                  {!isActive && (
                    <span className="absolute inset-x-0.5 inset-y-1 rounded-lg group-hover:bg-[#F0F2F5] transition-colors pointer-events-none" />
                  )}
                  <motion.span
                    animate={isActive ? { scale: 1.04 } : { scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    className="relative z-10 inline-flex items-center justify-center"
                  >
                    {item.renderIcon(isActive)}
                    {item.badge !== undefined && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center border-2 border-white"
                      >
                        {item.badge}
                      </motion.span>
                    )}
                  </motion.span>
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#1877F2]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Facebook Circular Utility Icons (Flush Right) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 md:justify-self-end">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectTab('friends')}
              className={`hidden xl:inline-flex h-9 px-3.5 rounded-full text-[14px] font-semibold items-center justify-center transition-colors whitespace-nowrap ${
                activeTab === 'friends'
                  ? 'bg-[#E7F3FF] text-[#1877F2]'
                  : 'bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505]'
              }`}
            >
              Find friends
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className={`lg:hidden w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                mobileSearchOpen
                  ? 'bg-[#E7F3FF] text-[#1877F2]'
                  : 'bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505]'
              }`}
            >
              <FbSearchIcon className="w-[18px] h-[18px]" />
            </motion.button>

            {/* Facebook 9-Dot Menu Shortcuts (Groups, Events, Saved, Messenger, Profile) */}
            <div className="relative" ref={menuRef}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Campus Menu"
                title="Menu"
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  menuOpen || activeTab === 'groups' || activeTab === 'events'
                    ? 'bg-[#E7F3FF] text-[#1877F2]'
                    : 'bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505]'
                }`}
              >
                <FbMenuGridIcon className="w-[19px] h-[19px]" />
              </motion.button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="fixed sm:absolute left-2.5 right-2.5 sm:left-auto sm:right-0 top-[52px] sm:top-full sm:mt-2 sm:w-72 max-h-[72dvh] overflow-y-auto overscroll-contain bg-white border border-[#E4E6EB] rounded-2xl shadow-2xl z-50 origin-top sm:origin-top-right p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] space-y-1"
                  >
                    <p className="px-3 py-1.5 text-xs font-bold text-[#65676B] uppercase tracking-wider">
                      Campus Menu
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSelectTab('groups');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors ${
                        activeTab === 'groups'
                          ? 'bg-[#E7F3FF] text-[#1877F2]'
                          : 'hover:bg-[#F0F2F5] text-[#050505]'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center shrink-0">
                        <FbGroupsIcon active className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">Groups</p>
                        <p className="text-[11px] text-[#65676B]">Study circles &amp; clubs</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSelectTab('events');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors ${
                        activeTab === 'events'
                          ? 'bg-[#E7F3FF] text-[#1877F2]'
                          : 'hover:bg-[#F0F2F5] text-[#050505]'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                        <FbEventsColorIcon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">Events</p>
                        <p className="text-[11px] text-[#65676B]">Campus fests &amp; RSVPs</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSelectTab('saved');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors ${
                        activeTab === 'saved'
                          ? 'bg-[#E7F3FF] text-[#1877F2]'
                          : 'hover:bg-[#F0F2F5] text-[#050505]'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-violet-50 text-[#7C3AED] flex items-center justify-center shrink-0">
                        <FbSavedIcon active className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">Saved</p>
                        <p className="text-[11px] text-[#65676B]">Your bookmarked posts</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSelectTab('messages');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left transition-colors ${
                        activeTab === 'messages'
                          ? 'bg-[#E7F3FF] text-[#1877F2]'
                          : 'hover:bg-[#F0F2F5] text-[#050505]'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-[#F0F2F5] flex items-center justify-center shrink-0">
                        <FbMessengerIcon color className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">Messenger</p>
                        <p className="text-[11px] text-[#65676B]">Direct chats &amp; themes</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenMyProfile();
                      }}
                      className="w-full px-3 py-2.5 rounded-xl flex items-center gap-3 text-left hover:bg-[#F0F2F5] text-[#050505] transition-colors"
                    >
                      <AssetImage
                        src={student.avatarUrl}
                        alt={student.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{student.fullName}</p>
                        <p className="text-[11px] text-[#65676B]">See your profile</p>
                      </div>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={onOpenCreate}
              aria-label="Create post"
              title="Create"
              className="hidden md:inline-flex w-10 h-10 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] items-center justify-center transition-colors shrink-0"
            >
              <FbPlusIcon className="w-5 h-5" />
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
                  : 'Messenger'
              }
              title={
                unreadMessagesCount > 0
                  ? `${unreadMessagesCount} unread message${unreadMessagesCount === 1 ? '' : 's'}`
                  : 'Messenger'
              }
              className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                activeTab === 'messages'
                  ? 'bg-[#E7F3FF] text-[#1877F2]'
                  : unreadMessagesCount > 0
                    ? 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#DBEAFE]'
                    : 'bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505]'
              }`}
            >
              <FbMessengerIcon
                className="w-[21px] h-[21px]"
                cutoutColor={activeTab === 'messages' || unreadMessagesCount > 0 ? '#E7F3FF' : '#E4E6EB'}
              />
              {unreadMessagesCount > 0 && (
                <motion.span
                  key={unreadMessagesCount}
                  initial={{ scale: 0.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border-2 border-white shadow-xs"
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
                title="Notifications"
                className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  notifOpen
                    ? 'bg-[#E7F3FF] text-[#1877F2]'
                    : 'bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505]'
                }`}
              >
                <FbBellIcon active={notifOpen} className="w-5 h-5" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border-2 border-white"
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

                    <div className="max-h-[65dvh] sm:max-h-96 overflow-y-auto overscroll-contain divide-y divide-[#F0F2F5] pb-[env(safe-area-inset-bottom,0px)]">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-xs text-[#65676B]">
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
                                        : n.type === 'follow'
                                          ? 'started following you'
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
                                          className="min-h-[38px] px-3.5 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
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
                                          className="min-h-[38px] px-3.5 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] text-[#050505] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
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
              className="hidden md:block relative w-10 h-10 rounded-full shrink-0 group"
            >
              <span
                className={`block w-full h-full rounded-full overflow-hidden border-2 bg-[#F0F2F5] transition-colors ${
                  activeTab === 'profile'
                    ? 'border-[#1877F2]'
                    : 'border-transparent group-hover:brightness-95'
                }`}
              >
                <AssetImage
                  src={student.avatarUrl}
                  alt={student.fullName}
                  eager
                  className="w-full h-full object-cover"
                />
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E4E6EB] border-2 border-white flex items-center justify-center text-[#050505]">
                <ChevronDown className="w-2.5 h-2.5 stroke-[3]" />
              </span>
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
              className="lg:hidden overflow-hidden border-t border-[#E4E6EB] bg-white"
            >
              <div className="px-3 pb-2.5 pt-2 space-y-2">
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search @username, name, or ID..."
                  className="w-full h-10 px-4 rounded-full bg-[#F0F2F5] text-base md:text-sm text-[#050505] placeholder:text-[#65676B] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1877F2]/25"
                />
                {searchQuery.trim().length > 0 && onSelectStudent && (
                  <div className="rounded-xl border border-[#E4E6EB] bg-white overflow-hidden">
                    {matchedStudents.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-[#65676B] text-center">
                        No students matched &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                    ) : (
                      <div className="max-h-56 overflow-y-auto overscroll-contain divide-y divide-[#F0F2F5]">
                        {matchedStudents.map((s) => (
                          <button
                            key={s.uid}
                            type="button"
                            onClick={() => {
                              setMobileSearchOpen(false);
                              onSelectStudent(s);
                            }}
                            className="w-full min-h-[48px] px-3 py-2 flex items-center gap-2.5 hover:bg-[#F0F2F5] text-left"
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
              <FbHomeIcon active={activeTab === 'feed'} className="w-[22px] h-[22px]" />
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
              <FbReelsIcon active={activeTab === 'reels'} className="w-[22px] h-[22px]" />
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
              <FbPlusIcon className="w-5 h-5" />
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
              <FbFriendsIcon active={activeTab === 'friends'} className="w-[22px] h-[22px]" />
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
              <FbUserIcon active={activeTab === 'profile'} className="w-[22px] h-[22px]" />
            </motion.span>
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>
      )}
    </>
  );
};
