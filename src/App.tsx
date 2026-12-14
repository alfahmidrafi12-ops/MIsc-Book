import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowUp,
  Bookmark,
  Camera,
  Check,
  CheckCircle2,
  Clapperboard,
  Home,
  Loader2,
  Megaphone,
  MessageCircle,
  Plus,
  Smile,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { auth } from './lib/firebase';
import {
  acceptFriendRequest,
  checkIsFirestoreAdmin,
  deleteCampusPost,
  fetchStudentProfile,
  fetchStudentsDirectory,
  fetchUserReactionsForPosts,
  incrementPostView,
  markAllNotificationsRead,
  markNotificationRead,
  removeFriendship,
  sendFriendRequest,
  setPostReaction,
  signInWithGoogle,
  signOutStudent,
  subscribeAnnouncements,
  subscribeCampusPosts,
  subscribeChatThreads,
  subscribeFriendships,
  subscribeNotifications,
  subscribeSavedPostIds,
  toggleSavePost,
  updatePostCaption,
} from './lib/campusService';
import {
  ActiveTab,
  CAMPUS_LOGO_PATH,
  CampusAnnouncement,
  CampusPost,
  ChatThread,
  Friendship,
  PostKind,
  ReactionType,
  StudentNotification,
  StudentProfile,
} from './types/campus';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { OnboardingModal } from './components/OnboardingModal';
import { Navbar } from './components/Navbar';
import { PostCard } from './components/PostCard';
import { CreatePostModal } from './components/CreatePostModal';
import { CommentsDrawer } from './components/CommentsDrawer';
import { ShareModal } from './components/ShareModal';
import { ReelsStage } from './components/ReelsStage';
import { StudentDirectoryView } from './components/StudentDirectoryView';
import { StudentProfilePage } from './components/StudentProfilePage';
import { StoriesStrip } from './components/StoriesStrip';
import { StoryViewerModal } from './components/StoryViewerModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { MessagesView } from './components/MessagesView';
import { AssetImage } from './components/AssetImage';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

type FeedFilter = 'all' | 'photo' | 'reel';
type ToastState = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

function CampusWorkspace() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [feedFilter, setFeedFilter] = useState<FeedFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [posts, setPosts] = useState<CampusPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [studentsList, setStudentsList] = useState<StudentProfile[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [userReactions, setUserReactions] = useState<Record<string, ReactionType>>({});
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [friendships, setFriendships] = useState<Friendship[]>([]);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [announcements, setAnnouncements] = useState<CampusAnnouncement[]>([]);
  const [selectedChatUid, setSelectedChatUid] = useState<string | null>(null);

  const [isFirestoreAdmin, setIsFirestoreAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createInitialKind, setCreateInitialKind] = useState<PostKind>('photo');
  const [commentsPost, setCommentsPost] = useState<CampusPost | null>(null);
  const [sharePost, setSharePost] = useState<CampusPost | null>(null);
  const [profileTarget, setProfileTarget] = useState<StudentProfile | null>(null);
  const [storyViewer, setStoryViewer] = useState<{
    stories: CampusPost[];
    index: number;
  } | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const viewedPostsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = (msg: string, action?: { label: string; onClick: () => void }) => {
    const next: ToastState = {
      message: msg,
      actionLabel: action?.label,
      onAction: action?.onClick,
    };
    setToast(next);
    setTimeout(() => {
      setToast((prev) => (prev === next ? null : prev));
    }, 3800);
  };

  const handleRecordReelView = useCallback((postId: string) => {
    if (viewedPostsRef.current.has(postId)) return;
    viewedPostsRef.current.add(postId);
    void incrementPostView(postId);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setProfileLoading(true);
        try {
          const [prof, adminFlag] = await Promise.all([
            fetchStudentProfile(nextUser.uid),
            checkIsFirestoreAdmin(nextUser.uid, nextUser.email),
          ]);
          setStudent(prof);
          setIsFirestoreAdmin(adminFlag);
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Unable to load student profile.');
        } finally {
          setProfileLoading(false);
          setAuthReady(true);
        }
      } else {
        setStudent(null);
        setIsFirestoreAdmin(false);
        setAdminOpen(false);
        setAdminToken(null);
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Global Admin Panel shortcuts: Shift+Ctrl+A (when not captured by browser), Alt+Shift+A, Ctrl+Alt+A
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isAKey = e.code === 'KeyA' || (e.key ?? '').toLowerCase() === 'a';
      if (!isAKey) return;
      const matchesCombo =
        ((e.ctrlKey || e.metaKey) && e.shiftKey) ||
        (e.altKey && e.shiftKey) ||
        ((e.ctrlKey || e.metaKey) && e.altKey);
      if (matchesCombo) {
        e.preventDefault();
        if (user && student) {
          setAdminOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [user, student]);

  useEffect(() => {
    if (!authReady || !user || !student) return;
    setPostsLoading(true);

    const unsubPosts = subscribeCampusPosts(
      (items) => {
        setPosts(items);
        setPostsLoading(false);
        if (items.length > 0) {
          fetchUserReactionsForPosts(
            user.uid,
            items.map((p) => p.id)
          ).then(setUserReactions);
        }
      },
      () => {
        setPostsLoading(false);
      }
    );

    const unsubSaved = subscribeSavedPostIds(user.uid, setSavedPostIds);
    const unsubFriends = subscribeFriendships(user.uid, setFriendships);
    const unsubChats = subscribeChatThreads(user.uid, setChatThreads);
    const unsubNotifs = subscribeNotifications(user.uid, setNotifications);
    const unsubAnn = subscribeAnnouncements(setAnnouncements);

    setStudentsLoading(true);
    fetchStudentsDirectory()
      .then(setStudentsList)
      .catch(() => {})
      .finally(() => setStudentsLoading(false));

    return () => {
      unsubPosts();
      unsubSaved();
      unsubFriends();
      unsubChats();
      unsubNotifs();
      unsubAnn();
    };
  }, [authReady, user?.uid, student?.uid]);

  useEffect(() => {
    if (!posts.length) return;
    const params = new URLSearchParams(window.location.search);
    const linkedId = params.get('post');
    if (linkedId) {
      const target = posts.find((p) => p.id === linkedId);
      if (target) {
        setCommentsPost(target);
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
  }, [posts]);

  const studentsByUid = useMemo(() => {
    const map: Record<string, StudentProfile> = {};
    studentsList.forEach((s) => {
      map[s.uid] = s;
    });
    return map;
  }, [studentsList]);

  const incomingRequests = useMemo(
    () =>
      user
        ? friendships.filter((f) => f.status === 'pending' && f.recipientUid === user.uid)
        : [],
    [friendships, user]
  );

  const acceptedFriendUids = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(
      friendships
        .filter((f) => f.status === 'accepted')
        .map((f) => f.users.find((u) => u !== user.uid))
        .filter((u): u is string => Boolean(u))
    );
  }, [friendships, user]);

  const unreadMessagesCount = useMemo(
    () =>
      user
        ? chatThreads.reduce(
            (sum, t) => (t.unreadByUid === user.uid ? sum + (t.unreadCount || 0) : sum),
            0
          )
        : 0,
    [chatThreads, user]
  );

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setProfileTarget(null);
    setSelectedChatUid(null);
    setAdminOpen(false);
    setAdminToken(null);
    await signOutStudent();
  };

  const handleOpenCreate = (kind: PostKind = 'photo') => {
    setCreateInitialKind(kind);
    setCreateOpen(true);
  };

  const openProfilePage = (target: StudentProfile) => {
    setProfileTarget(target);
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChatWithStudent = (target: StudentProfile) => {
    setSelectedChatUid(target.uid);
    setActiveTab('messages');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReact = async (post: CampusPost, nextReaction: ReactionType | null) => {
    if (!student) return;
    const prevReaction = userReactions[post.id];

    let delta = 0;
    if (!prevReaction && nextReaction) delta = 1;
    else if (prevReaction && !nextReaction) delta = -1;

    setUserReactions((prev) => {
      const next = { ...prev };
      if (nextReaction) next[post.id] = nextReaction;
      else delete next[post.id];
      return next;
    });

    if (delta !== 0) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, likesCount: Math.max(0, p.likesCount + delta) }
            : p
        )
      );
    }

    try {
      await setPostReaction(post, student, prevReaction, nextReaction);
    } catch (err) {
      setUserReactions((prev) => {
        const next = { ...prev };
        if (prevReaction) next[post.id] = prevReaction;
        else delete next[post.id];
        return next;
      });
      if (delta !== 0) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? { ...p, likesCount: Math.max(0, p.likesCount - delta) }
              : p
          )
        );
      }
      showToast(err instanceof Error ? err.message : 'Unable to update reaction.');
    }
  };

  const handleToggleSave = async (postId: string) => {
    if (!user) return;
    const currentlySaved = savedPostIds.has(postId);
    setSavedPostIds((prev) => {
      const next = new Set(prev);
      if (currentlySaved) next.delete(postId);
      else next.add(postId);
      return next;
    });
    try {
      await toggleSavePost(user.uid, postId, currentlySaved);
      showToast(currentlySaved ? 'Removed from saved posts.' : 'Saved to your collection.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update saved posts.');
    }
  };

  const handleDeletePost = async (p: CampusPost) => {
    try {
      const targetAuthor = studentsByUid[p.authorUid];
      await deleteCampusPost(
        p.id,
        p.authorUid,
        targetAuthor?.postsCount ?? (p.authorUid === student?.uid ? student.postsCount : 0),
        p.externalVideoUrl
      );
      if (p.externalVideoUrl?.startsWith('/api/videos/') && adminToken) {
        try {
          const idToken = await user?.getIdToken();
          if (idToken) {
            const videoId = p.externalVideoUrl.replace('/api/videos/', '');
            await fetch(`/api/admin/videos/${encodeURIComponent(videoId)}`, {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${idToken}`,
                'x-admin-token': adminToken,
              },
            });
          }
        } catch {
          // Optional local server video cleanup should not mask Firestore deletion
        }
      }
      if (student && p.authorUid === student.uid) {
        setStudent((prev) =>
          prev ? { ...prev, postsCount: Math.max(0, prev.postsCount - 1) } : prev
        );
      }
      setStudentsList((prev) =>
        prev.map((s) =>
          s.uid === p.authorUid ? { ...s, postsCount: Math.max(0, s.postsCount - 1) } : s
        )
      );
      showToast(
        isFirestoreAdmin && p.authorUid !== student?.uid
          ? 'Post removed by Admin.'
          : 'Post deleted.'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete post.');
    }
  };

  const handleOpenAuthor = async (uid: string) => {
    if (student && uid === student.uid) {
      openProfilePage(student);
      return;
    }
    const existing = studentsByUid[uid];
    if (existing) {
      openProfilePage(existing);
      return;
    }
    const fetched = await fetchStudentProfile(uid);
    if (fetched) openProfilePage(fetched);
  };

  const handleNotificationClick = async (notif: StudentNotification) => {
    if (user && !notif.read) {
      void markNotificationRead(user.uid, notif.id);
    }
    if (notif.type === 'message' || notif.type === 'friend_accept') {
      setSelectedChatUid(notif.actorUid);
      setActiveTab('messages');
      return;
    }
    if (notif.type === 'friend_request') {
      setActiveTab('friends');
      return;
    }
    if (notif.postId) {
      const target = posts.find((p) => p.id === notif.postId);
      if (target) {
        if (target.kind === 'reel') setActiveTab('reels');
        else setCommentsPost(target);
      }
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (feedFilter !== 'all' && p.kind !== feedFilter) return false;
      if (!q) return true;
      return (
        (p.authorName || '').toLowerCase().includes(q) ||
        (p.authorSchoolId || '').toLowerCase().includes(q) ||
        (p.caption || '').toLowerCase().includes(q)
      );
    });
  }, [posts, feedFilter, searchQuery]);

  const savedPosts = useMemo(
    () => posts.filter((p) => savedPostIds.has(p.id)),
    [posts, savedPostIds]
  );

  const reelsOnly = useMemo(() => posts.filter((p) => p.kind === 'reel'), [posts]);

  const activeProfile = profileTarget || student;

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] flex flex-col items-center justify-center gap-3 p-6">
        <img
          src={CAMPUS_LOGO_PATH}
          alt="MISC Students Book"
          referrerPolicy="no-referrer"
          className="w-14 h-14 rounded-2xl border border-slate-200 object-cover shadow-sm"
        />
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
          Loading MISC Students Book...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LandingView
        onGoogleSignIn={handleGoogleSignIn}
        signingIn={signingIn}
        authError={authError}
      />
    );
  }

  if (!student) {
    return (
      <OnboardingModal
        user={user}
        onComplete={(createdProfile) => {
          setStudent(createdProfile);
          showToast(`Welcome to MISC Students Book, ${createdProfile.fullName}!`);
        }}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-10">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenCreate={() => handleOpenCreate('photo')}
        onOpenMyProfile={() => openProfilePage(student)}
        isAdmin={isFirestoreAdmin}
        onOpenAdmin={() => setAdminOpen(true)}
        student={student}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pendingRequestsCount={incomingRequests.length}
        unreadMessagesCount={unreadMessagesCount}
        friendships={friendships}
        onAcceptFriendRequest={async (f) => {
          await acceptFriendRequest(student, f);
          const requester = studentsByUid[f.requesterUid];
          showToast(
            requester
              ? `You and ${requester.fullName} are now friends!`
              : 'Friend request accepted!',
            {
              label: 'Message',
              onClick: () => {
                setSelectedChatUid(f.requesterUid);
                setActiveTab('messages');
              },
            }
          );
        }}
        onDeclineFriendRequest={async (pairId) => {
          await removeFriendship(pairId);
          showToast('Friend request removed.');
        }}
        notifications={notifications}
        onNotificationClick={handleNotificationClick}
        onMarkAllRead={() => {
          const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
          void markAllNotificationsRead(user.uid, unreadIds);
        }}
      />

      <main className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pt-2.5 sm:pt-5 pb-24 md:pb-10">
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div
              key="tab-feed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Facebook Left Sidebar */}
              <aside className="hidden lg:block lg:col-span-3 space-y-1.5 sticky top-20">
                <button
                  type="button"
                  onClick={() => openProfilePage(student)}
                  className="w-full p-2.5 rounded-xl hover:bg-white/80 hover:shadow-xs flex items-center gap-3 text-left transition-all duration-150"
                >
                  <AssetImage
                    src={student.avatarUrl}
                    alt={student.fullName}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold text-sm text-slate-900 truncate block">
                      {student.fullName}
                    </span>
                    <p className="text-xs text-slate-500 font-mono-tabular truncate">
                      {student.schoolId} · {student.gradeClass}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('feed')}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#E7F3FF] text-[#1877F2] font-semibold text-sm flex items-center gap-3 shadow-2xs"
                >
                  <span className="w-8 h-8 rounded-full bg-[#1877F2] text-white flex items-center justify-center">
                    <Home className="w-4 h-4" />
                  </span>
                  <span>Feed</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reels')}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center gap-3 transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                    <Clapperboard className="w-4 h-4" />
                  </span>
                  <span>Reels</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('friends')}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#E4E6EB]/80 text-[#050505] flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </span>
                    <span>Friends</span>
                  </span>
                  {incomingRequests.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#1877F2] text-white text-xs font-mono-tabular">
                      {incomingRequests.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('messages')}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <span>Messages</span>
                  </span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E41E3F] text-white text-xs font-mono-tabular">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('saved')}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#E4E6EB]/80 text-[#050505] flex items-center justify-center">
                      <Bookmark className="w-4 h-4" />
                    </span>
                    <span>Saved Posts</span>
                  </span>
                  {savedPosts.length > 0 && (
                    <span className="text-xs font-mono-tabular text-[#65676B]">
                      {savedPosts.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openProfilePage(student)}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center gap-3 transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#E4E6EB]/80 text-[#050505] flex items-center justify-center">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <span>My Profile</span>
                </button>

                <div className="pt-2">
                  <PWAInstallButton variant="card" />
                </div>
              </aside>

              {/* Facebook Center Feed Stream */}
              <section className="lg:col-span-6 w-full max-w-[640px] mx-auto space-y-3 sm:space-y-4">
                <div className="lg:hidden px-3 sm:px-0 empty:hidden">
                  <PWAInstallButton variant="card" />
                </div>
                {announcements.length > 0 && (
                  <div className="lg:hidden px-3 sm:px-0">
                    <div className="bg-white border border-[#E4E6EB] rounded-2xl p-3.5 shadow-xs flex items-start gap-3">
                      <span className="w-8 h-8 rounded-xl bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center shrink-0">
                        <Megaphone className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900">
                          {announcements[0].title}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                          {announcements[0].message}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {incomingRequests.length > 0 && (
                  <div className="lg:hidden px-3 sm:px-0">
                    <div className="bg-white border border-[#1877F2]/25 rounded-2xl p-3.5 shadow-xs space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                            <Users className="w-4 h-4" />
                          </span>
                          <p className="font-display text-sm font-bold text-[#050505]">
                            Friend Requests ({incomingRequests.length})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('friends')}
                          className="text-xs font-semibold text-[#1877F2] hover:underline"
                        >
                          See All
                        </button>
                      </div>
                      <div className="space-y-2">
                        {incomingRequests.slice(0, 2).map((req) => {
                          const requester = studentsByUid[req.requesterUid];
                          if (!requester) return null;
                          return (
                            <div
                              key={req.id}
                              className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-[#F0F2F5]/75"
                            >
                              <button
                                type="button"
                                onClick={() => openProfilePage(requester)}
                                className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                              >
                                <AssetImage
                                  src={requester.avatarUrl}
                                  alt={requester.fullName}
                                  className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#050505] truncate">
                                    {requester.fullName}
                                  </p>
                                  <p className="text-[11px] text-[#65676B] truncate">
                                    {requester.gradeClass}
                                  </p>
                                </div>
                              </button>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await acceptFriendRequest(student, req);
                                    showToast(`You and ${requester.fullName} are now friends!`, {
                                      label: 'Message',
                                      onClick: () => openChatWithStudent(requester),
                                    });
                                  }}
                                  className="h-9 px-3 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] inline-flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void removeFriendship(req.id)}
                                  aria-label="Decline friend request"
                                  className="h-9 px-2.5 rounded-lg bg-[#E4E6EB] text-[#050505] text-xs font-semibold hover:bg-[#D8DADF]"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <StoriesStrip
                  student={student}
                  posts={posts}
                  onCreateStoryOrReel={() => handleOpenCreate('reel')}
                  onSelectStoryIndex={(idx, items) =>
                    setStoryViewer({ stories: items, index: idx })
                  }
                />

                {/* Facebook "What's on your mind?" Composer Card */}
                <div className="fb-feed-card p-3.5 sm:p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openProfilePage(student)}
                      className="shrink-0"
                    >
                      <AssetImage
                        src={student.avatarUrl}
                        alt={student.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200"
                      />
                    </button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleOpenCreate('text')}
                      className="flex-1 text-left px-4 h-11 sm:h-10 rounded-full bg-[#F0F2F5] hover:bg-slate-200/80 text-sm text-slate-500 transition-colors truncate"
                    >
                      What&apos;s on your mind, {student.fullName.split(' ')[0]}?
                    </motion.button>
                  </div>

                  <div className="border-t border-slate-200/80 pt-2 grid grid-cols-3 gap-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('photo')}
                      className="min-h-[44px] rounded-xl hover:bg-[#F0F2F5] text-xs sm:text-sm font-semibold text-[#050505] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <Camera className="w-4 h-4 text-[#45BD62] shrink-0" />
                      <span>Photo</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('reel')}
                      className="min-h-[44px] rounded-xl hover:bg-[#F0F2F5] text-xs sm:text-sm font-semibold text-[#050505] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <Clapperboard className="w-4 h-4 text-[#1877F2] shrink-0" />
                      <span className="sm:hidden">Reel</span>
                      <span className="hidden sm:inline">Video / Reel</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('text')}
                      className="min-h-[44px] rounded-xl hover:bg-[#F0F2F5] text-xs sm:text-sm font-semibold text-[#050505] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <Smile className="w-4 h-4 text-[#F7B928] shrink-0" />
                      <span>Feeling</span>
                    </motion.button>
                  </div>
                </div>

                {/* Animated Feed Filter Switcher + Mobile Saved Shortcut */}
                <div className="px-3 sm:px-0 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E4E6EB] w-fit overflow-x-auto no-scrollbar">
                    {(
                      [
                        { id: 'all', label: 'All Posts' },
                        { id: 'photo', label: 'Photos' },
                        { id: 'reel', label: 'Reels' },
                      ] as { id: FeedFilter; label: string }[]
                    ).map((f) => {
                      const active = feedFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFeedFilter(f.id)}
                          className={`relative px-3.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                            active ? 'text-[#1877F2]' : 'text-[#65676B] hover:text-[#050505]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="feed-filter-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-lg bg-[#E7F3FF]"
                            />
                          )}
                          <span className="relative z-10">{f.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="text-xs font-medium text-[#1877F2] hover:underline whitespace-nowrap"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveTab('saved')}
                      className="md:hidden inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#E4E6EB] text-xs font-semibold text-[#050505] hover:bg-[#F0F2F5] shadow-2xs whitespace-nowrap"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-[#1877F2]" />
                      <span>Saved</span>
                      {savedPosts.length > 0 && (
                        <span className="font-mono-tabular text-[#65676B]">
                          {savedPosts.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Posts Feed */}
                {postsLoading ? (
                  <div className="space-y-3 px-3 sm:px-0">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-64 rounded-2xl bg-white border border-[#E4E6EB] skeleton-shimmer"
                      />
                    ))}
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="fb-feed-card p-8 sm:p-10 text-center space-y-3">
                    <img
                      src={CAMPUS_LOGO_PATH}
                      alt="MISC Students Book"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-2xl mx-auto border border-[#E4E6EB] object-cover"
                    />
                    <h3 className="font-display text-lg font-bold text-[#050505]">
                      Share the First Update
                    </h3>
                    <p className="text-sm text-[#65676B] max-w-sm mx-auto">
                      Post a photo, write an update, or upload a video reel of any length.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenCreate('photo')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Create Post
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {filteredPosts.map((post, idx) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        index={idx}
                        currentUid={user.uid}
                        isAdmin={isFirestoreAdmin}
                        userReaction={userReactions[post.id]}
                        isSaved={savedPostIds.has(post.id)}
                        onReact={handleReact}
                        onToggleSave={handleToggleSave}
                        onOpenComments={setCommentsPost}
                        onOpenShare={setSharePost}
                        onUpdateCaption={async (postId, caption) => {
                          await updatePostCaption(postId, caption);
                          showToast('Post updated.');
                        }}
                        onDeletePost={handleDeletePost}
                        onOpenAuthor={handleOpenAuthor}
                        onLightboxImage={(src, title) => setLightbox({ src, title })}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Facebook Right Rail: Campus Notices, Friend Requests & Classmates */}
              <aside className="hidden lg:block lg:col-span-3 space-y-4 sticky top-20">
                {announcements.length > 0 && (
                  <div className="fb-card p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#1877F2]" />
                      <h2 className="font-display text-sm font-bold text-[#050505]">
                        Campus Notices
                      </h2>
                    </div>
                    <div className="space-y-2.5">
                      {announcements.slice(0, 3).map((a) => (
                        <div
                          key={a.id}
                          className="p-3 rounded-xl bg-[#F0F2F5]/80 border border-[#E4E6EB] space-y-1"
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                a.priority === 'urgent'
                                  ? 'bg-rose-100 text-[#E41E3F]'
                                  : a.priority === 'event'
                                    ? 'bg-emerald-100 text-[#31A24C]'
                                    : 'bg-[#E7F3FF] text-[#1877F2]'
                              }`}
                            >
                              {a.priority}
                            </span>
                            <p className="text-xs font-bold text-[#050505] truncate">{a.title}</p>
                          </div>
                          <p className="text-xs text-[#65676B] leading-relaxed line-clamp-3">
                            {a.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {incomingRequests.length > 0 && (
                  <div className="fb-card p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-sm font-bold text-[#050505]">
                        Friend Requests
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('friends')}
                        className="text-xs font-semibold text-[#1877F2] hover:underline"
                      >
                        See All
                      </button>
                    </div>
                    <div className="space-y-3">
                      {incomingRequests.slice(0, 3).map((req) => {
                        const requester = studentsByUid[req.requesterUid];
                        if (!requester) return null;
                        return (
                          <div key={req.id} className="space-y-2">
                            <button
                              type="button"
                              onClick={() => openProfilePage(requester)}
                              className="flex items-center gap-2.5 text-left w-full"
                            >
                              <AssetImage
                                src={requester.avatarUrl}
                                alt={requester.fullName}
                                className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-[#050505] truncate">
                                  {requester.fullName}
                                </p>
                                <p className="text-[11px] text-[#65676B] truncate">
                                  {requester.gradeClass}
                                </p>
                              </div>
                            </button>
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await acceptFriendRequest(student, req);
                                  showToast(`You and ${requester.fullName} are now friends!`, {
                                    label: 'Message',
                                    onClick: () => openChatWithStudent(requester),
                                  });
                                }}
                                className="h-8 rounded-lg bg-[#1877F2] text-white text-[11px] font-semibold hover:bg-[#166FE5] inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                <Check className="w-3 h-3" />
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => void removeFriendship(req.id)}
                                className="h-7 rounded-lg bg-[#E4E6EB] text-[#050505] text-[11px] font-semibold hover:bg-[#D8DADF] transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="fb-card p-4 space-y-2">
                  <div className="flex items-center justify-between pb-1">
                    <h2 className="font-display text-sm font-bold text-[#050505]">Classmates</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('friends')}
                      className="text-xs font-semibold text-[#1877F2] hover:underline"
                    >
                      See All
                    </button>
                  </div>
                  <div className="space-y-1">
                    {studentsList
                      .filter((s) => s.uid !== student.uid)
                      .slice(0, 10)
                      .map((s) => {
                        const isFriend = acceptedFriendUids.has(s.uid);
                        return (
                          <div
                            key={s.uid}
                            className="w-full flex items-center gap-1.5 hover:bg-slate-100 p-1.5 rounded-xl transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => openProfilePage(s)}
                              className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                            >
                              <div className="relative shrink-0">
                                <AssetImage
                                  src={s.avatarUrl}
                                  alt={s.fullName}
                                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                                />
                                {isFriend && (
                                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#31A24C] border-2 border-white" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900 truncate">
                                  {s.fullName}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {s.gradeClass} ·{' '}
                                  <span className="font-mono-tabular">{s.schoolId}</span>
                                </p>
                              </div>
                            </button>
                            {isFriend && (
                              <button
                                type="button"
                                onClick={() => openChatWithStudent(s)}
                                aria-label={`Message ${s.fullName}`}
                                title={`Message ${s.fullName}`}
                                className="w-7 h-7 rounded-full bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </aside>
            </motion.div>
          )}

          {activeTab === 'reels' && (
            <motion.div
              key="tab-reels"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="px-2 sm:px-0"
            >
              <ReelsStage
                reels={reelsOnly}
                currentUid={user.uid}
                isAdmin={isFirestoreAdmin}
                userReactions={userReactions}
                savedPostIds={savedPostIds}
                onReact={handleReact}
                onToggleSave={handleToggleSave}
                onOpenComments={setCommentsPost}
                onOpenShare={setSharePost}
                onOpenCreateReel={() => handleOpenCreate('reel')}
                onOpenAuthor={handleOpenAuthor}
                onViewReel={handleRecordReelView}
                onDeleteReel={handleDeletePost}
              />
            </motion.div>
          )}

          {activeTab === 'friends' && (
            <motion.div
              key="tab-friends"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="px-3 sm:px-0"
            >
              <StudentDirectoryView
                currentUid={user.uid}
                students={studentsList}
                friendships={friendships}
                loading={studentsLoading}
                onSelectStudent={openProfilePage}
                onMessageStudent={openChatWithStudent}
                onSendRequest={async (targetUid) => {
                  await sendFriendRequest(student, targetUid);
                  showToast('Friend request sent.');
                }}
                onAcceptRequest={async (friendship) => {
                  await acceptFriendRequest(student, friendship);
                  const requester = studentsByUid[friendship.requesterUid];
                  showToast(
                    requester
                      ? `You and ${requester.fullName} are now friends!`
                      : 'Friend request accepted!',
                    {
                      label: 'Message',
                      onClick: () => {
                        setSelectedChatUid(friendship.requesterUid);
                        setActiveTab('messages');
                      },
                    }
                  );
                }}
                onRemoveFriendship={async (pairId) => {
                  await removeFriendship(pairId);
                }}
              />
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <motion.div
              key="tab-messages"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="px-2 sm:px-0"
            >
              <MessagesView
                currentStudent={student}
                students={studentsList}
                friendships={friendships}
                threads={chatThreads}
                selectedFriendUid={selectedChatUid}
                onSelectFriendUid={setSelectedChatUid}
                onOpenStudentProfile={openProfilePage}
                onOpenFriendsTab={() => setActiveTab('friends')}
                onAcceptRequestAndChat={async (f, requester) => {
                  await acceptFriendRequest(student, f);
                  setSelectedChatUid(requester.uid);
                  showToast(`You can now message ${requester.fullName}!`);
                }}
                onDeclineRequest={async (pairId) => {
                  await removeFriendship(pairId);
                  showToast('Friend request removed.');
                }}
                onToast={showToast}
              />
            </motion.div>
          )}

          {activeTab === 'saved' && (
            <motion.div
              key="tab-saved"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl mx-auto px-0 sm:px-0 space-y-4"
            >
              <div className="fb-feed-card p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-xl font-bold text-slate-900">Saved Posts</h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Posts and reels you bookmarked for later
                  </p>
                </div>
                <span className="text-xs font-mono-tabular font-semibold text-slate-600 shrink-0">
                  {savedPosts.length} saved
                </span>
              </div>

              {savedPosts.length === 0 ? (
                <div className="fb-feed-card p-10 text-center space-y-2">
                  <Bookmark className="w-7 h-7 text-slate-400 mx-auto" />
                  <p className="text-sm font-semibold text-slate-800">No saved posts yet</p>
                  <p className="text-xs text-slate-500">
                    Tap the bookmark icon on any post or reel to save it here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {savedPosts.map((post, idx) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      index={idx}
                      currentUid={user.uid}
                      isAdmin={isFirestoreAdmin}
                      userReaction={userReactions[post.id]}
                      isSaved={true}
                      onReact={handleReact}
                      onToggleSave={handleToggleSave}
                      onOpenComments={setCommentsPost}
                      onOpenShare={setSharePost}
                      onUpdateCaption={async (postId, caption) => {
                        await updatePostCaption(postId, caption);
                        showToast('Post updated.');
                      }}
                      onDeletePost={handleDeletePost}
                      onOpenAuthor={handleOpenAuthor}
                      onLightboxImage={(src, title) => setLightbox({ src, title })}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'profile' && activeProfile && (
            <StudentProfilePage
              key={`profile-${activeProfile.uid}`}
              profile={activeProfile}
              currentUid={user.uid}
              isAdmin={isFirestoreAdmin}
              studentPosts={posts.filter((p) => p.authorUid === activeProfile.uid)}
              allStudents={studentsList}
              friendships={friendships}
              userReactions={userReactions}
              savedPostIds={savedPostIds}
              onBack={() => setActiveTab('feed')}
              onProfileUpdated={(updated) => {
                setStudent(updated);
                setProfileTarget(updated);
                setStudentsList((prev) => prev.map((s) => (s.uid === updated.uid ? updated : s)));
                showToast('Profile updated.');
              }}
              onSignOut={handleSignOut}
              onOpenCreate={handleOpenCreate}
              onOpenAuthor={handleOpenAuthor}
              onReact={handleReact}
              onToggleSave={handleToggleSave}
              onOpenComments={setCommentsPost}
              onOpenShare={setSharePost}
              onUpdateCaption={async (postId, caption) => {
                await updatePostCaption(postId, caption);
                showToast('Post updated.');
              }}
              onDeletePost={handleDeletePost}
              onLightboxImage={(src, title) => setLightbox({ src, title })}
              onSendFriendRequest={async (targetUid) => {
                await sendFriendRequest(student, targetUid);
                showToast('Friend request sent.');
              }}
              onAcceptFriendRequest={async (f) => {
                await acceptFriendRequest(student, f);
                const requester = studentsByUid[f.requesterUid];
                showToast('Friend request accepted!', {
                  label: 'Message',
                  onClick: () => {
                    if (requester) openChatWithStudent(requester);
                    else {
                      setSelectedChatUid(f.requesterUid);
                      setActiveTab('messages');
                    }
                  },
                });
              }}
              onRemoveFriendship={async (pairId) => {
                await removeFriendship(pairId);
              }}
              onMessageStudent={openChatWithStudent}
            />
          )}
        </AnimatePresence>
      </main>

      <CreatePostModal
        open={createOpen}
        initialKind={createInitialKind}
        student={student}
        onClose={() => setCreateOpen(false)}
        onPublished={(msg) => {
          setStudent((prev) => (prev ? { ...prev, postsCount: prev.postsCount + 1 } : prev));
          showToast(msg);
        }}
      />

      <CommentsDrawer
        post={commentsPost}
        student={student}
        studentsByUid={studentsByUid}
        onClose={() => setCommentsPost(null)}
        onCommentAdded={(postId) => {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
            )
          );
        }}
      />

      <ShareModal
        post={sharePost}
        student={student}
        onClose={() => setSharePost(null)}
        onShareSuccess={(msg) => showToast(msg)}
      />

      <StoryViewerModal
        stories={storyViewer?.stories || []}
        initialIndex={storyViewer ? storyViewer.index : null}
        onClose={() => setStoryViewer(null)}
        onOpenAuthor={handleOpenAuthor}
        onOpenComments={setCommentsPost}
        onWatchReels={() => setActiveTab('reels')}
      />

      <AdminPanelModal
        open={adminOpen}
        user={user}
        currentStudent={student}
        isFirestoreAdmin={isFirestoreAdmin}
        adminToken={adminToken}
        onAdminTokenChange={setAdminToken}
        posts={posts}
        students={studentsList}
        announcements={announcements}
        onClose={() => setAdminOpen(false)}
        onOpenStudentProfile={openProfilePage}
        onToast={showToast}
      />

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative max-w-4xl w-full flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between text-white">
                <span className="text-sm font-medium truncate">{lightbox.title}</span>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Close image preview"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <img
                src={lightbox.src}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="max-h-[82vh] w-auto rounded-2xl border border-white/15 object-contain bg-white"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-20 md:bottom-6 left-3 sm:left-6 z-30 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#E4E6EB] text-[#050505] hover:text-[#1877F2] shadow-lg flex items-center justify-center transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      <OfflineIndicator />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="fixed bottom-20 md:bottom-6 inset-x-3 sm:inset-x-auto sm:right-6 z-50 bg-[#050505] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center justify-between gap-3 text-sm font-medium"
          >
            <span className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#45BD62] shrink-0" />
              <span className="truncate">{toast.message}</span>
            </span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  const fn = toast.onAction;
                  setToast(null);
                  fn?.();
                }}
                className="px-3 py-1 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold shrink-0 transition-colors"
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
        <CampusWorkspace />
      </MotionConfig>
    </ErrorBoundary>
  );
}
