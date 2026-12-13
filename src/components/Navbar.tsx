import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Bookmark,
  CheckCheck,
  Clapperboard,
  Home,
  Plus,
  Search,
  Shield,
  User,
  Users,
} from 'lucide-react';
import {
  ActiveTab,
  CAMPUS_LOGO_PATH,
  StudentNotification,
  StudentProfile,
} from '../types/campus';
import { formatRelativeTime } from '../lib/campusService';
import { AssetImage } from './AssetImage';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenCreate: () => void;
  onOpenMyProfile: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  student: StudentProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  pendingRequestsCount: number;
  notifications: StudentNotification[];
  onNotificationClick: (notif: StudentNotification) => void;
  onMarkAllRead: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCreate,
  onOpenMyProfile,
  isAdmin = false,
  onOpenAdmin,
  student,
  searchQuery,
  onSearchChange,
  pendingRequestsCount,
  notifications,
  onNotificationClick,
  onMarkAllRead,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const logoTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleBrandClick = () => {
    onSelectTab('feed');
    if (!onOpenAdmin) return;
    const now = Date.now();
    const nextCount = now - logoTapRef.current.lastAt < 800 ? logoTapRef.current.count + 1 : 1;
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
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: {
    id: Exclude<ActiveTab, 'profile'>;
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
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3 md:gap-6">
          {/* Zone 1: Brand + Facebook Search */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleBrandClick}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D91E2A] rounded-xl"
            >
              <img
                src={CAMPUS_LOGO_PATH}
                alt="MISC Students Book"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-xs"
              />
              <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                MISC Students Book
              </span>
            </motion.button>

            <div className="hidden xl:flex items-center relative w-60 ml-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search MISC Students Book"
                className="w-full h-9 pl-9 pr-3.5 rounded-full bg-[#F0F2F5] text-xs text-slate-900 placeholder:text-slate-500 transition-all focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#D91E2A]/25"
              />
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
                  className={`relative px-5 lg:px-7 inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors rounded-xl my-1 ${
                    isActive
                      ? 'text-[#D91E2A]'
                      : 'text-slate-500 hover:bg-[#F0F2F5] hover:text-slate-900'
                  }`}
                >
                  <motion.span
                    animate={isActive ? { scale: 1.08 } : { scale: 1 }}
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
                      className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#D91E2A] text-white text-[10px] font-bold font-mono-tabular inline-flex items-center justify-center"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute -bottom-1 left-2 right-2 h-[3px] rounded-full bg-[#D91E2A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Create + Notifications + Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="xl:hidden w-9 h-9 rounded-full bg-[#F0F2F5] hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenCreate}
              aria-label="Create post"
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 h-9 rounded-full bg-[#D91E2A] text-white text-xs sm:text-sm font-semibold hover:bg-[#B91520] shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Create</span>
            </motion.button>

            {isAdmin && onOpenAdmin && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={onOpenAdmin}
                aria-label="Open Admin Panel"
                title="Open Admin Panel (Alt + Shift + A)"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 shadow-xs transition-colors whitespace-nowrap shrink-0"
              >
                <Shield className="w-4 h-4 text-[#D91E2A]" />
                <span className="hidden sm:inline">Admin</span>
              </motion.button>
            )}

            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                  notifOpen
                    ? 'bg-red-50 text-[#D91E2A]'
                    : 'bg-[#F0F2F5] hover:bg-slate-200 text-slate-800'
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D91E2A] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border-2 border-white"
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
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50 origin-top-right"
                  >
                    <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        Notifications
                      </h3>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkAllRead}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B7A2C] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500">
                          You&apos;re all caught up. Likes, comments, shares, and friend requests
                          appear here.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              onNotificationClick(n);
                              setNotifOpen(false);
                            }}
                            className={`w-full px-4 py-3 text-left flex items-start gap-3 hover:bg-slate-50 transition-colors ${
                              n.read ? 'bg-white' : 'bg-red-50/40'
                            }`}
                          >
                            <AssetImage
                              src={n.actorAvatarUrl}
                              alt={n.actorName}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs text-slate-800 leading-snug">
                                <strong className="font-semibold text-slate-900">
                                  {n.actorName}
                                </strong>{' '}
                                {n.type === 'like'
                                  ? 'reacted to your post'
                                  : n.type === 'comment'
                                    ? 'commented on your post'
                                    : n.type === 'share'
                                      ? 'shared your post'
                                      : n.type === 'friend_request'
                                        ? 'sent you a friend request'
                                        : 'accepted your friend request'}
                              </p>
                              {n.previewText && (
                                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                  {n.previewText}
                                </p>
                              )}
                              <p className="text-[11px] font-medium text-[#D91E2A] mt-0.5">
                                {formatRelativeTime(n.createdAt)}
                              </p>
                            </div>
                            {!n.read && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#D91E2A] mt-1.5 shrink-0" />
                            )}
                          </button>
                        ))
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
              className={`w-9 h-9 rounded-full overflow-hidden border-2 bg-slate-100 shrink-0 transition-colors ${
                activeTab === 'profile' ? 'border-[#D91E2A]' : 'border-slate-200'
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
              className="xl:hidden overflow-hidden border-t border-slate-100 bg-white"
            >
              <div className="px-3 pb-2.5 pt-2">
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search students, posts, or School ID..."
                  className="w-full h-9 px-3.5 rounded-full bg-[#F0F2F5] text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#D91E2A]/20"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-2px_12px_rgba(15,23,42,0.07)]"
      >
        <div className="grid grid-cols-5 items-center h-14 px-1">
          <button
            type="button"
            onClick={() => onSelectTab('feed')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'feed' ? 'text-[#D91E2A]' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Feed</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('reels')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'reels' ? 'text-[#D91E2A]' : 'text-slate-500'
            }`}
          >
            <Clapperboard className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Reels</span>
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onOpenCreate}
            aria-label="Create post or reel"
            className="min-h-[44px] flex items-center justify-center"
          >
            <span className="w-10 h-10 rounded-full bg-[#D91E2A] text-white flex items-center justify-center shadow-md">
              <Plus className="w-5 h-5" />
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => onSelectTab('friends')}
            className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'friends' ? 'text-[#D91E2A]' : 'text-slate-500'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Friends</span>
            {pendingRequestsCount > 0 && (
              <span className="absolute top-1 right-3 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D91E2A] text-white text-[9px] font-bold flex items-center justify-center">
                {pendingRequestsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMyProfile}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'profile' ? 'text-[#D91E2A]' : 'text-slate-500'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </div>
      </nav>
    </>
  );
};
