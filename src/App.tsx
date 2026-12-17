import React, { lazy, memo, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowUp,
  Check,
  CheckCircle2,
  Megaphone,
} from 'lucide-react';
import { auth, getReadableErrorMessage, withTimeout } from './lib/firebase';
import {
  acceptFriendRequest,
  addPostComment,
  checkIsFirestoreAdmin,
  createCampusEvent,
  createCampusGroup,
  createStudentOnboarding,
  deleteCampusEvent,
  deleteCampusGroup,
  deleteCampusPost,
  fetchStudentProfile,
  fetchUserEventRsvps,
  fetchUserGroupIds,
  fetchUserReactionsForPosts,
  followStudent,
  getFollowId,
  getStudentSearchHandle,
  getTimestampMillis,
  incrementPostView,
  joinCampusGroup,
  leaveCampusGroup,
  markAllNotificationsRead,
  markNotificationRead,
  matchesStudentSearch,
  removeFriendship,
  rsvpCampusEvent,
  sendDirectMessage,
  sendFriendRequest,
  setPostReaction,
  signInWithGoogle,
  signOutStudent,
  subscribeAnnouncements,
  subscribeCampusEvents,
  subscribeCampusFollows,
  subscribeCampusGroups,
  subscribeCampusPosts,
  subscribeChatThreads,
  subscribeFriendships,
  subscribeNotifications,
  subscribeOnlinePresence,
  subscribeSavedPostIds,
  subscribeStudentsDirectory,
  toggleSavePost,
  unfollowStudent,
  updateMyPresence,
  updatePostCaption,
} from './lib/campusService';
import {
  ActiveTab,
  CAMPUS_LOGO_PATH,
  CampusAnnouncement,
  CampusEvent,
  CampusGroup,
  CampusPost,
  ChatThread,
  FollowRecord,
  Friendship,
  PostKind,
  ReactionType,
  StudentNotification,
  StudentPresence,
  StudentProfile,
} from './types/campus';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView, SignupDraft } from './components/LandingView';
import { OnboardingModal } from './components/OnboardingModal';
import { Navbar } from './components/Navbar';
import { PostCard } from './components/PostCard';
import { StoriesStrip } from './components/StoriesStrip';
import { AssetImage } from './components/AssetImage';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { VerifiedBadge } from './components/VerifiedBadge';
import { AppleEmojiText } from './components/AppleEmoji';
import { IntroSplash } from './components/IntroSplash';
import {
  FbEventsColorIcon,
  FbFeelingColorIcon,
  FbFriendsIcon,
  FbGroupsIcon,
  FbHomeIcon,
  FbMessengerIcon,
  FbPhotoColorIcon,
  FbPlusIcon,
  FbReelsColorIcon,
  FbSavedIcon,
  FbUserIcon,
} from './components/FacebookIcons';

const CreatePostModal = lazy(() =>
  import('./components/CreatePostModal').then((m) => ({ default: m.CreatePostModal }))
);
const CommentsDrawer = lazy(() =>
  import('./components/CommentsDrawer').then((m) => ({ default: m.CommentsDrawer }))
);
const ShareModal = lazy(() =>
  import('./components/ShareModal').then((m) => ({ default: m.ShareModal }))
);
const ReelsStage = lazy(() =>
  import('./components/ReelsStage').then((m) => ({ default: m.ReelsStage }))
);
const StudentDirectoryView = lazy(() =>
  import('./components/StudentDirectoryView').then((m) => ({ default: m.StudentDirectoryView }))
);
const StudentProfilePage = lazy(() =>
  import('./components/StudentProfilePage').then((m) => ({ default: m.StudentProfilePage }))
);
const StoryViewerModal = lazy(() =>
  import('./components/StoryViewerModal').then((m) => ({ default: m.StoryViewerModal }))
);
const AdminPanelModal = lazy(() =>
  import('./components/AdminPanelModal').then((m) => ({ default: m.AdminPanelModal }))
);
const MessagesView = lazy(() =>
  import('./components/MessagesView').then((m) => ({ default: m.MessagesView }))
);
const ReactionsModal = lazy(() =>
  import('./components/ReactionsModal').then((m) => ({ default: m.ReactionsModal }))
);
const PhotoTheaterModal = lazy(() =>
  import('./components/PhotoTheaterModal').then((m) => ({ default: m.PhotoTheaterModal }))
);
const CampusGroupsView = lazy(() =>
  import('./components/CampusGroupsView').then((m) => ({ default: m.CampusGroupsView }))
);
const CampusEventsView = lazy(() =>
  import('./components/CampusEventsView').then((m) => ({ default: m.CampusEventsView }))
);

const TabLoadingFallback: React.FC = () => (
  <div className="max-w-2xl mx-auto px-2.5 sm:px-0 py-3 space-y-3">
    <div className="h-24 rounded-xl bg-white border border-[#E4E6EB] skeleton-shimmer" />
    <div className="h-64 rounded-xl bg-white border border-[#E4E6EB] skeleton-shimmer" />
  </div>
);

const ScrollToTopButton: React.FC = memo(() => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 480;
      setVisible((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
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
          className="fixed bottom-[calc(68px+env(safe-area-inset-bottom,0px))] md:bottom-6 right-3 md:left-6 md:right-auto z-30 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#E4E6EB] text-[#050505] hover:text-[#1877F2] shadow-lg flex items-center justify-center transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
});

ScrollToTopButton.displayName = 'ScrollToTopButton';

type FeedFilter = 'all' | 'photo' | 'reel';
type ToastState = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

function playIncomingMessageChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = [880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.045, now + idx * 0.08 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.17);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 450);
  } catch {
    // Non-blocking sound chime
  }
}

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
  const [follows, setFollows] = useState<FollowRecord[]>([]);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>([]);
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [announcements, setAnnouncements] = useState<CampusAnnouncement[]>([]);
  const [groups, setGroups] = useState<CampusGroup[]>([]);
  const [joinedGroupIds, setJoinedGroupIds] = useState<Set<string>>(new Set());
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [rsvpsByEvent, setRsvpsByEvent] = useState<Record<string, 'going' | 'interested'>>({});
  const [selectedChatUid, setSelectedChatUid] = useState<string | null>(null);

  const [isFirestoreAdmin, setIsFirestoreAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createInitialKind, setCreateInitialKind] = useState<PostKind>('photo');
  const [createOpenFeeling, setCreateOpenFeeling] = useState(false);
  const [createGroupContext, setCreateGroupContext] = useState<{ id: string; name: string } | null>(null);
  const [commentsPost, setCommentsPost] = useState<CampusPost | null>(null);
  const [reactionsPost, setReactionsPost] = useState<CampusPost | null>(null);
  const [sharePost, setSharePost] = useState<CampusPost | null>(null);
  const [profileTarget, setProfileTarget] = useState<StudentProfile | null>(null);
  const [storyViewer, setStoryViewer] = useState<{
    stories: CampusPost[];
    index: number;
  } | null>(null);
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
    post?: CampusPost;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [chatsSnapshotReady, setChatsSnapshotReady] = useState(false);
  const [presenceRecords, setPresenceRecords] = useState<StudentPresence[]>([]);
  const [presenceClock, setPresenceClock] = useState(() => Date.now());
  const [introTimerDone, setIntroTimerDone] = useState(false);
  const [onboardingDraft, setOnboardingDraft] = useState<SignupDraft | null>(null);
  const [onboardingAutoError, setOnboardingAutoError] = useState<string | null>(null);
  const pendingSignupDraftRef = useRef<SignupDraft | null>(null);
  const viewedPostsRef = useRef<Set<string>>(new Set());
  const fetchedReactionPostIdsRef = useRef<Set<string>>(new Set());
  const seenThreadMsgIdsRef = useRef<Map<string, string> | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIntroTimerDone(true);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, []);

  const isStoryViewerOpen = Boolean(storyViewer);

  // Ensure any playing feed/background video stops immediately when switching tabs or opening modals
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('video').forEach((el) => {
      if (!el.paused) el.pause();
    });
  }, [activeTab, createOpen, isStoryViewerOpen]);

  const showToast = useCallback(
    (msg: string, action?: { label: string; onClick: () => void }) => {
      const next: ToastState = {
        message: msg,
        actionLabel: action?.label,
        onAction: action?.onClick,
      };
      setToast(next);
      setTimeout(() => {
        setToast((prev) => (prev === next ? null : prev));
      }, 4500);
    },
    []
  );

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
          const draft = pendingSignupDraftRef.current;
          pendingSignupDraftRef.current = null;

          if (!prof && draft && draft.fullName.trim().length >= 2 && draft.schoolId.trim().length >= 2 && draft.gradeClass.trim().length >= 1) {
            try {
              const created = await createStudentOnboarding(nextUser, draft);
              setStudent(created);
              setOnboardingDraft(null);
              setOnboardingAutoError(null);
              setIsFirestoreAdmin(adminFlag);
              showToast(`Welcome to MISC Students Book, ${created.fullName}!`);
            } catch (createErr) {
              setStudent(null);
              setOnboardingDraft(draft);
              setOnboardingAutoError(
                getReadableErrorMessage(createErr, 'Please review your profile details to finish signing up.')
              );
              setIsFirestoreAdmin(adminFlag);
            }
          } else {
            setStudent(prof);
            setOnboardingDraft(prof ? null : draft);
            setOnboardingAutoError(null);
            setIsFirestoreAdmin(adminFlag);
          }
        } catch (err) {
          setAuthError(getReadableErrorMessage(err, 'Unable to load student profile.'));
        } finally {
          setProfileLoading(false);
          setAuthReady(true);
        }
      } else {
        setStudent(null);
        setOnboardingDraft(null);
        setOnboardingAutoError(null);
        pendingSignupDraftRef.current = null;
        setIsFirestoreAdmin(false);
        setAdminOpen(false);
        setAdminToken(null);
        setFollows([]);
        setChatsSnapshotReady(false);
        seenThreadMsgIdsRef.current = null;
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
    if (!authReady || !user || !student) {
      fetchedReactionPostIdsRef.current.clear();
      setPresenceRecords([]);
      return;
    }
    setPostsLoading(true);
    fetchedReactionPostIdsRef.current.clear();

    const unsubPosts = subscribeCampusPosts(
      (items) => {
        setPosts(items);
        setPostsLoading(false);
        const unseenIds = items
          .map((p) => p.id)
          .filter((id) => !fetchedReactionPostIdsRef.current.has(id));
        if (unseenIds.length > 0) {
          unseenIds.forEach((id) => fetchedReactionPostIdsRef.current.add(id));
          void fetchUserReactionsForPosts(user.uid, unseenIds).then((next) => {
            if (Object.keys(next).length > 0) {
              setUserReactions((prev) => ({ ...prev, ...next }));
            }
          });
        }
      },
      (err) => {
        setPostsLoading(false);
        showToast(getReadableErrorMessage(err, 'Unable to load feed posts right now.'));
      }
    );

    setChatsSnapshotReady(false);
    seenThreadMsgIdsRef.current = null;

    const unsubSaved = subscribeSavedPostIds(user.uid, setSavedPostIds, (err) => {
      showToast(getReadableErrorMessage(err, 'Unable to load saved posts.'));
    });
    const unsubFriends = subscribeFriendships(user.uid, setFriendships);
    const unsubFollows = subscribeCampusFollows(setFollows);
    const unsubChats = subscribeChatThreads(user.uid, (threads) => {
      setChatThreads(threads);
      setChatsSnapshotReady(true);
    });
    const unsubNotifs = subscribeNotifications(user.uid, setNotifications);
    const unsubAnn = subscribeAnnouncements(setAnnouncements);
    const unsubGroups = subscribeCampusGroups(setGroups);
    const unsubEvents = subscribeCampusEvents(setEvents);
    const unsubPresence = subscribeOnlinePresence(setPresenceRecords);

    setStudentsLoading(true);
    const unsubStudents = subscribeStudentsDirectory(
      (list) => {
        setStudentsList(list);
        setStudentsLoading(false);
        const ownFresh = list.find((s) => s.uid === user.uid);
        if (ownFresh) {
          setStudent((prev) => {
            if (
              !prev ||
              prev.avatarUrl !== ownFresh.avatarUrl ||
              prev.coverUrl !== ownFresh.coverUrl ||
              prev.fullName !== ownFresh.fullName ||
              prev.username !== ownFresh.username ||
              prev.schoolId !== ownFresh.schoolId ||
              prev.gradeClass !== ownFresh.gradeClass ||
              prev.section !== ownFresh.section ||
              prev.bio !== ownFresh.bio ||
              prev.postsCount !== ownFresh.postsCount ||
              Boolean(prev.isVerified) !== Boolean(ownFresh.isVerified)
            ) {
              return ownFresh;
            }
            return prev;
          });
        }
      },
      () => {
        setStudentsLoading(false);
      }
    );

    return () => {
      unsubPosts();
      unsubSaved();
      unsubFriends();
      unsubFollows();
      unsubChats();
      unsubNotifs();
      unsubAnn();
      unsubGroups();
      unsubEvents();
      unsubPresence();
      unsubStudents();
    };
  }, [authReady, user?.uid, student?.uid]);

  useEffect(() => {
    if (!user?.uid || groups.length === 0) {
      if (groups.length === 0) setJoinedGroupIds(new Set());
      return;
    }
    if (activeTab !== 'groups' && !createOpen) return;
    let active = true;
    void fetchUserGroupIds(
      user.uid,
      groups.map((g) => g.id)
    ).then((joined) => {
      if (active) setJoinedGroupIds(joined);
    });
    return () => {
      active = false;
    };
  }, [user?.uid, groups, activeTab, createOpen]);

  useEffect(() => {
    if (!user?.uid || events.length === 0) {
      if (events.length === 0) setRsvpsByEvent({});
      return;
    }
    if (activeTab !== 'events') return;
    let active = true;
    void fetchUserEventRsvps(
      user.uid,
      events.map((e) => e.id)
    ).then((rsvps) => {
      if (active) setRsvpsByEvent(rsvps);
    });
    return () => {
      active = false;
    };
  }, [user?.uid, events, activeTab]);

  // Low-quota presence heartbeat (at most 1 write every 3 min while active, plus offline on hide/close)
  useEffect(() => {
    if (!authReady || !user || !student) return;
    const uid = user.uid;
    let lastState: boolean | null = null;
    let lastWriteAt = 0;

    const syncPresence = (online: boolean, force = false) => {
      const now = Date.now();
      if (!force && lastState === online && now - lastWriteAt < 150_000) return;
      if (!force && lastState === online && !online) return;
      lastState = online;
      lastWriteAt = now;
      void updateMyPresence(uid, online);
    };

    syncPresence(document.visibilityState !== 'hidden', true);

    const onVisibility = () => {
      syncPresence(document.visibilityState === 'visible');
    };
    const onPageHide = () => {
      syncPresence(false, true);
    };

    const heartbeatTimer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncPresence(true, true);
      }
    }, 180_000);

    const stalenessClock = window.setInterval(() => {
      setPresenceClock(Date.now());
    }, 30_000);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      window.clearInterval(heartbeatTimer);
      window.clearInterval(stalenessClock);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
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
    if (student) {
      map[student.uid] = {
        ...(map[student.uid] || {}),
        ...student,
      };
    }
    return map;
  }, [studentsList, student]);

  const verifiedUids = useMemo(() => {
    const set = new Set<string>();
    studentsList.forEach((s) => {
      if (s.isVerified) set.add(s.uid);
    });
    if (student?.isVerified) set.add(student.uid);
    return set;
  }, [studentsList, student]);

  const onlineUids = useMemo(() => {
    const set = new Set<string>();
    for (const p of presenceRecords) {
      if (!p.online) continue;
      const ms = getTimestampMillis(p.lastSeenAt);
      if (ms === 0 || presenceClock - ms < 4.5 * 60 * 1000) {
        set.add(p.uid);
      }
    }
    if (student?.uid && typeof document !== 'undefined' && document.visibilityState !== 'hidden') {
      set.add(student.uid);
    }
    return set;
  }, [presenceRecords, presenceClock, student?.uid]);

  const livePosts = useMemo(() => {
    return posts.map((p) => {
      const author = studentsByUid[p.authorUid];
      if (!author) return p;
      const nextAvatar = author.avatarUrl || p.authorAvatarUrl;
      const nextName = author.fullName || p.authorName;
      const nextUsername = author.username || p.authorUsername || '';
      const nextSchoolId = author.schoolId || p.authorSchoolId;
      const nextGrade = `${author.gradeClass}${author.section ? ` · ${author.section}` : ''}`;
      if (
        nextAvatar === p.authorAvatarUrl &&
        nextName === p.authorName &&
        nextUsername === (p.authorUsername || '') &&
        nextSchoolId === p.authorSchoolId &&
        nextGrade === p.authorGrade
      ) {
        return p;
      }
      return {
        ...p,
        authorAvatarUrl: nextAvatar,
        authorName: nextName,
        authorUsername: nextUsername,
        authorSchoolId: nextSchoolId,
        authorGrade: nextGrade || p.authorGrade,
      };
    });
  }, [posts, studentsByUid]);

  const liveNotifications = useMemo(() => {
    return notifications.map((n) => {
      const actor = studentsByUid[n.actorUid];
      if (!actor) return n;
      const nextAvatar = actor.avatarUrl || n.actorAvatarUrl;
      const nextName = actor.fullName || n.actorName;
      if (nextAvatar === n.actorAvatarUrl && nextName === n.actorName) {
        return n;
      }
      return {
        ...n,
        actorAvatarUrl: nextAvatar,
        actorName: nextName,
      };
    });
  }, [notifications, studentsByUid]);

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

  const acceptedFriendsList = useMemo(
    () => studentsList.filter((s) => acceptedFriendUids.has(s.uid)),
    [studentsList, acceptedFriendUids]
  );

  const followingUids = useMemo(() => {
    if (!user) return new Set<string>();
    return new Set(
      follows.filter((f) => f.followerUid === user.uid).map((f) => f.targetUid)
    );
  }, [follows, user]);

  const unreadMessageThreads = useMemo(
    () =>
      user
        ? chatThreads.filter((t) => t.unreadByUid === user.uid && (t.unreadCount || 0) > 0)
        : [],
    [chatThreads, user]
  );

  const unreadMessagesCount = useMemo(
    () => unreadMessageThreads.reduce((sum, t) => sum + (t.unreadCount || 0), 0),
    [unreadMessageThreads]
  );

  const unreadNotificationsCount = useMemo(
    () => liveNotifications.filter((n) => !n.read).length,
    [liveNotifications]
  );

  // Detect new incoming messages in real time to show a pop-up Reply alert + soft tone
  useEffect(() => {
    if (!user || !chatsSnapshotReady) return;

    const prevMap = seenThreadMsgIdsRef.current;
    const nextMap = new Map<string, string>();
    chatThreads.forEach((t) => {
      nextMap.set(t.id, t.lastMessageId);
    });

    if (prevMap === null) {
      seenThreadMsgIdsRef.current = nextMap;
      return;
    }

    const newlyArrived = chatThreads.filter(
      (t) =>
        t.lastMessageId &&
        prevMap.get(t.id) !== t.lastMessageId &&
        t.unreadByUid === user.uid &&
        t.lastMessageSenderUid !== user.uid
    );

    seenThreadMsgIdsRef.current = nextMap;

    for (const thread of newlyArrived) {
      const senderUid = thread.lastMessageSenderUid;
      const isViewingThisChat =
        activeTab === 'messages' && selectedChatUid === senderUid;
      if (isViewingThisChat) continue;

      const sender = studentsByUid[senderUid];
      const senderName = sender?.fullName || 'New message';
      showToast(`${senderName}: ${thread.lastMessageText}`, {
        label: 'Reply',
        onClick: () => {
          setSelectedChatUid(senderUid);
          setActiveTab('messages');
        },
      });
      playIncomingMessageChime();
      break;
    }
  }, [user, chatsSnapshotReady, chatThreads, activeTab, selectedChatUid, studentsByUid, showToast]);

  // Update browser tab title with live unread count
  useEffect(() => {
    if (unreadMessagesCount > 0) {
      document.title = `(${unreadMessagesCount}) New Message · MISC Students Book`;
    } else if (unreadNotificationsCount > 0) {
      document.title = `(${unreadNotificationsCount}) MISC Students Book`;
    } else {
      document.title = 'MISC Students Book';
    }
  }, [unreadMessagesCount, unreadNotificationsCount]);

  // Auto-mark message bell notifications as read when reading that friend's chat
  useEffect(() => {
    if (!user || activeTab !== 'messages' || !selectedChatUid) return;
    const unreadMsgNotifIds = notifications
      .filter((n) => !n.read && n.type === 'message' && n.actorUid === selectedChatUid)
      .map((n) => n.id);
    if (unreadMsgNotifIds.length > 0) {
      void markAllNotificationsRead(user.uid, unreadMsgNotifIds);
    }
  }, [user, activeTab, selectedChatUid, notifications]);

  const handleGoogleSignIn = async (options?: {
    loginHint?: string;
    signupDraft?: SignupDraft | null;
  }) => {
    setAuthError(null);
    setOnboardingAutoError(null);
    pendingSignupDraftRef.current = options?.signupDraft ?? null;
    setSigningIn(true);
    try {
      await signInWithGoogle(options?.loginHint);
    } catch (err) {
      pendingSignupDraftRef.current = null;
      setAuthError(
        getReadableErrorMessage(err, 'Google sign-in was cancelled or blocked.')
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (user?.uid) {
      await updateMyPresence(user.uid, false);
    }
    setProfileTarget(null);
    setSelectedChatUid(null);
    setAdminOpen(false);
    setAdminToken(null);
    await signOutStudent();
  };

  const userReactionsRef = useRef(userReactions);
  userReactionsRef.current = userReactions;
  const savedPostIdsRef = useRef(savedPostIds);
  savedPostIdsRef.current = savedPostIds;
  const studentRef = useRef(student);
  studentRef.current = student;
  const studentsByUidRef = useRef(studentsByUid);
  studentsByUidRef.current = studentsByUid;
  const followingUidsRef = useRef(followingUids);
  followingUidsRef.current = followingUids;
  const followsRef = useRef(follows);
  followsRef.current = follows;

  const handleOpenCreate = useCallback(
    (
      kind: PostKind = 'photo',
      options?: { openFeeling?: boolean; groupContext?: { id: string; name: string } | null }
    ) => {
      setCreateInitialKind(kind);
      setCreateOpenFeeling(Boolean(options?.openFeeling));
      setCreateGroupContext(options?.groupContext || null);
      setCreateOpen(true);
    },
    []
  );

  const openProfilePage = useCallback((target: StudentProfile) => {
    setProfileTarget(target);
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openChatWithStudent = useCallback((target: StudentProfile) => {
    setSelectedChatUid(target.uid);
    setActiveTab('messages');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleReact = useCallback(
    async (post: CampusPost, nextReaction: ReactionType | null) => {
      const currentStudent = studentRef.current;
      if (!currentStudent) return;
      const prevReaction = userReactionsRef.current[post.id];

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
        await setPostReaction(post, currentStudent, prevReaction, nextReaction);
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
        showToast(getReadableErrorMessage(err, 'Unable to update reaction.'));
      }
    },
    [showToast]
  );

  const handleToggleSave = useCallback(
    async (postId: string) => {
      if (!user) return;
      const currentlySaved = savedPostIdsRef.current.has(postId);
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
        setSavedPostIds((prev) => {
          const next = new Set(prev);
          if (currentlySaved) next.add(postId);
          else next.delete(postId);
          return next;
        });
        showToast(getReadableErrorMessage(err, 'Unable to update saved posts.'));
      }
    },
    [user, showToast]
  );

  const handleDeletePost = useCallback(
    async (p: CampusPost) => {
      const currentStudent = studentRef.current;
      try {
        const targetAuthor = studentsByUidRef.current[p.authorUid];
        await deleteCampusPost(
          p.id,
          p.authorUid,
          targetAuthor?.postsCount ??
            (p.authorUid === currentStudent?.uid ? currentStudent.postsCount : 0),
          p.externalVideoUrl
        );
        if (p.externalVideoUrl?.startsWith('/api/videos/') && adminToken) {
          try {
            const idToken = user ? await withTimeout(user.getIdToken(), 8_000, 'Token timeout') : null;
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
        if (currentStudent && p.authorUid === currentStudent.uid) {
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
          isFirestoreAdmin && p.authorUid !== currentStudent?.uid
            ? 'Post removed by Admin.'
            : 'Post deleted.'
        );
      } catch (err) {
        showToast(getReadableErrorMessage(err, 'Unable to delete post.'));
      }
    },
    [user, adminToken, isFirestoreAdmin, showToast]
  );

  const handleOpenAuthor = useCallback(
    async (uid: string) => {
      const currentStudent = studentRef.current;
      if (currentStudent && uid === currentStudent.uid) {
        openProfilePage(currentStudent);
        return;
      }
      const existing = studentsByUidRef.current[uid];
      if (existing) {
        openProfilePage(existing);
        return;
      }
      const fetched = await fetchStudentProfile(uid);
      if (fetched) openProfilePage(fetched);
    },
    [openProfilePage]
  );

  const handleUpdateCaption = useCallback(
    async (postId: string, caption: string) => {
      await updatePostCaption(postId, caption);
      showToast('Post updated.');
    },
    [showToast]
  );

  const handleOpenGroupFromPost = useCallback((groupId: string) => {
    setSelectedGroupId(groupId);
    setActiveTab('groups');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLightboxImage = useCallback(
    (src: string, title: string, clickedPost?: CampusPost) => {
      setLightbox({ src, title, post: clickedPost });
    },
    []
  );

  const handleToggleFollowByProfile = useCallback(
    async (target: StudentProfile) => {
      const currentStudent = studentRef.current;
      if (!currentStudent || !user || target.uid === user.uid) return;
      const followId = getFollowId(user.uid, target.uid);
      const currentlyFollowing = followingUidsRef.current.has(target.uid);
      const prevFollows = followsRef.current;

      if (currentlyFollowing) {
        setFollows((prev) =>
          prev.filter((f) => !(f.followerUid === user.uid && f.targetUid === target.uid))
        );
      } else {
        const optimistic: FollowRecord = {
          id: followId,
          followerUid: user.uid,
          targetUid: target.uid,
          followerName: currentStudent.fullName,
          followerAvatarUrl: currentStudent.avatarUrl,
          targetName: target.fullName,
          targetAvatarUrl: target.avatarUrl,
          visibility: 'campus',
          createdAt: new Date().toISOString(),
        };
        setFollows((prev) => [
          optimistic,
          ...prev.filter((f) => !(f.followerUid === user.uid && f.targetUid === target.uid)),
        ]);
      }

      try {
        if (currentlyFollowing) {
          await unfollowStudent(user.uid, target.uid);
          showToast(`Unfollowed ${target.fullName}.`);
        } else {
          await followStudent(currentStudent, target);
          showToast(`Following ${target.fullName}!`);
        }
      } catch (err) {
        setFollows(prevFollows);
        showToast(getReadableErrorMessage(err, 'Unable to update follow status.'));
      }
    },
    [user, showToast]
  );

  const handleToggleFollowByUid = useCallback(
    async (targetUid: string) => {
      const target =
        studentsByUidRef.current[targetUid] || (await fetchStudentProfile(targetUid));
      if (!target) {
        showToast('Unable to find student profile to follow.');
        return;
      }
      await handleToggleFollowByProfile(target);
    },
    [handleToggleFollowByProfile, showToast]
  );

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
    if (notif.type === 'follow') {
      await handleOpenAuthor(notif.actorUid);
      return;
    }
    if (notif.postId) {
      const target = livePosts.find((p) => p.id === notif.postId);
      if (target) {
        if (target.kind === 'reel') setActiveTab('reels');
        else setCommentsPost(target);
      }
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const cleanQ = q.replace(/^@+/, '');
    return livePosts.filter((p) => {
      if (p.kind === 'story') return false;
      if (feedFilter !== 'all' && p.kind !== feedFilter) return false;
      if (!q) return true;
      const author = studentsByUid[p.authorUid];
      const handleMatch =
        Boolean(cleanQ) &&
        ((p.authorUsername || '').toLowerCase().includes(cleanQ) ||
          (author ? getStudentSearchHandle(author).includes(cleanQ) : false));
      return (
        handleMatch ||
        (p.authorName || '').toLowerCase().includes(q) ||
        (p.authorSchoolId || '').toLowerCase().includes(cleanQ || q) ||
        (p.caption || '').toLowerCase().includes(q)
      );
    });
  }, [livePosts, feedFilter, searchQuery, studentsByUid]);

  const matchingSearchStudents = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return studentsList.filter((s) => matchesStudentSearch(s, searchQuery)).slice(0, 6);
  }, [studentsList, searchQuery]);

  const savedPosts = useMemo(
    () => livePosts.filter((p) => savedPostIds.has(p.id)),
    [livePosts, savedPostIds]
  );

  const reelsOnly = useMemo(() => livePosts.filter((p) => p.kind === 'reel'), [livePosts]);

  const activeCommentsPost = useMemo(
    () =>
      commentsPost
        ? livePosts.find((p) => p.id === commentsPost.id) || commentsPost
        : null,
    [commentsPost, livePosts]
  );

  const activeReactionsPost = useMemo(
    () =>
      reactionsPost
        ? livePosts.find((p) => p.id === reactionsPost.id) || reactionsPost
        : null,
    [reactionsPost, livePosts]
  );

  const activeSharePost = useMemo(
    () =>
      sharePost ? livePosts.find((p) => p.id === sharePost.id) || sharePost : null,
    [sharePost, livePosts]
  );

  const activeLightbox = useMemo(() => {
    if (!lightbox) return null;
    if (!lightbox.post) return lightbox;
    const fresh = livePosts.find((p) => p.id === lightbox.post!.id);
    return fresh ? { ...lightbox, post: fresh } : lightbox;
  }, [lightbox, livePosts]);

  const activeStoryPosts = useMemo(() => {
    if (!storyViewer) return [];
    return storyViewer.stories.map(
      (s) => livePosts.find((p) => p.id === s.id) || s
    );
  }, [storyViewer, livePosts]);

  const activeProfile = profileTarget
    ? studentsByUid[profileTarget.uid] || profileTarget
    : student;

  const showIntroSplash = !introTimerDone || !authReady || profileLoading;

  return (
    <>
      <AnimatePresence>
        {showIntroSplash && (
          <IntroSplash
            key="mbook-intro-splash"
            isFinishing={introTimerDone && authReady && !profileLoading}
          />
        )}
      </AnimatePresence>

      {!authReady || profileLoading ? null : !user ? (
        <LandingView
          onGoogleSignIn={handleGoogleSignIn}
          signingIn={signingIn}
          authError={authError}
        />
      ) : !student ? (
        <OnboardingModal
          user={user}
          initialDraft={onboardingDraft}
          initialError={onboardingAutoError}
          onComplete={(createdProfile) => {
            setStudent(createdProfile);
            setOnboardingDraft(null);
            setOnboardingAutoError(null);
            showToast(`Welcome to MISC Students Book, ${createdProfile.fullName}!`);
          }}
          onSignOut={handleSignOut}
        />
      ) : (
        <div className="min-h-screen">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenCreate={() => handleOpenCreate('photo')}
        onOpenMyProfile={() => openProfilePage(student)}
        isAdmin={isFirestoreAdmin}
        onOpenAdmin={() => setAdminOpen(true)}
        student={student}
        students={studentsList}
        onSelectStudent={openProfilePage}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pendingRequestsCount={incomingRequests.length}
        unreadMessagesCount={unreadMessagesCount}
        friendships={friendships}
        onAcceptFriendRequest={async (f) => {
          try {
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
          } catch (err) {
            showToast(getReadableErrorMessage(err, 'Could not accept friend request.'));
          }
        }}
        onDeclineFriendRequest={async (pairId) => {
          try {
            await removeFriendship(pairId);
            showToast('Friend request removed.');
          } catch (err) {
            showToast(getReadableErrorMessage(err, 'Could not remove friend request.'));
          }
        }}
        notifications={liveNotifications}
        onNotificationClick={handleNotificationClick}
        onMarkAllRead={() => {
          const unreadIds = liveNotifications.filter((n) => !n.read).map((n) => n.id);
          void markAllNotificationsRead(user.uid, unreadIds);
        }}
        hideMobileBottomNav={activeTab === 'messages' && Boolean(selectedChatUid)}
      />

      <main
        className={`${
          activeTab === 'feed'
            ? 'w-full px-0 sm:px-3 lg:px-4 pt-2 sm:pt-4 pb-[76px] md:pb-10'
            : activeTab === 'messages' || activeTab === 'reels'
              ? 'max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pt-0 sm:pt-5 pb-0 md:pb-6'
              : 'max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-[76px] md:pb-10'
        }`}
      >
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div
              key="tab-feed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex items-start justify-between gap-4"
            >
              {/* Facebook Left Sidebar (Pinned Left Edge) */}
              <aside className="hidden lg:flex lg:flex-col w-[260px] xl:w-[300px] 2xl:w-[340px] shrink-0 sticky top-[68px] max-h-[calc(100vh-76px)] overflow-y-auto no-scrollbar pb-4 space-y-0.5">
                <button
                  type="button"
                  onClick={() => openProfilePage(student)}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 flex items-center gap-3 text-left transition-colors"
                >
                  <AssetImage
                    src={student.avatarUrl}
                    alt={student.fullName}
                    eager
                    className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] bg-white shrink-0"
                  />
                  <span className="font-medium text-[15px] text-[#050505] flex items-center gap-1 min-w-0">
                    <span className="truncate">{student.fullName}</span>
                    {student.isVerified && <VerifiedBadge size="xs" />}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('friends')}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 flex items-center justify-center text-[#1877F2]">
                      <FbFriendsIcon active className="w-7 h-7" />
                    </span>
                    <span>Friends</span>
                  </span>
                  {incomingRequests.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E41E3F] text-white text-xs font-mono-tabular font-semibold">
                      {incomingRequests.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('saved')}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 flex items-center justify-center text-[#9333EA]">
                      <FbSavedIcon active className="w-6 h-6" />
                    </span>
                    <span>Saved</span>
                  </span>
                  {savedPosts.length > 0 && (
                    <span className="text-xs font-mono-tabular text-[#65676B]">
                      {savedPosts.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('groups')}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center">
                      <FbGroupsIcon active className="w-5 h-5" />
                    </span>
                    <span>Groups</span>
                  </span>
                  {groups.length > 0 && (
                    <span className="text-xs font-mono-tabular text-[#65676B]">
                      {groups.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('reels')}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center gap-3 transition-colors"
                >
                  <span className="w-9 h-9 flex items-center justify-center">
                    <FbReelsColorIcon className="w-7 h-7" />
                  </span>
                  <span>Reels</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('feed')}
                  className="w-full px-2 py-2 rounded-lg bg-[#E4E6EB]/65 text-[#050505] font-semibold text-[15px] flex items-center gap-3 transition-colors"
                >
                  <span className="w-9 h-9 flex items-center justify-center text-[#1877F2]">
                    <FbHomeIcon active className="w-7 h-7" />
                  </span>
                  <span>Feeds</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('events')}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 flex items-center justify-center">
                      <FbEventsColorIcon className="w-7 h-7" />
                    </span>
                    <span>Events</span>
                  </span>
                  {events.length > 0 && (
                    <span className="text-xs font-mono-tabular text-[#65676B]">
                      {events.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('messages')}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-9 h-9 flex items-center justify-center">
                      <FbMessengerIcon color className="w-7 h-7" />
                    </span>
                    <span>Messenger</span>
                  </span>
                  {unreadMessagesCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E41E3F] text-white text-xs font-mono-tabular font-semibold">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openProfilePage(student)}
                  className="w-full px-2 py-2 rounded-lg hover:bg-[#E4E6EB]/75 text-[#050505] font-medium text-[15px] flex items-center gap-3 transition-colors"
                >
                  <span className="w-9 h-9 rounded-full bg-[#E4E6EB] text-[#050505] flex items-center justify-center">
                    <FbUserIcon active className="w-5 h-5" />
                  </span>
                  <span>Profile</span>
                </button>

                <div className="pt-3">
                  <PWAInstallButton variant="card" />
                </div>

                <p className="px-2 pt-3 text-[12px] text-[#65676B] leading-relaxed">
                  MISC Students Book · Campus Social · 2026
                </p>
              </aside>

              {/* Facebook Center Feed Stream (Mathematically Centered Under Nav Tabs) */}
              <section className="w-full max-w-[590px] xl:max-w-[620px] mx-auto min-w-0 space-y-2.5 sm:space-y-4">
                {unreadMessageThreads.length > 0 && (
                  <div className="lg:hidden px-2.5 sm:px-0">
                    {(() => {
                      const latestThread = unreadMessageThreads[0];
                      const sender = studentsByUid[latestThread.lastMessageSenderUid];
                      return (
                        <div className="bg-[#E7F3FF] border border-[#1877F2]/30 rounded-2xl p-3 shadow-xs flex items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChatUid(latestThread.lastMessageSenderUid);
                              setActiveTab('messages');
                            }}
                            className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                          >
                            <div className="relative shrink-0">
                              <AssetImage
                                src={sender?.avatarUrl || ''}
                                alt={sender?.fullName || 'Friend'}
                                className="w-10 h-10 rounded-full object-cover border border-[#1877F2]/30 bg-white"
                              />
                              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E41E3F] text-white text-[10px] font-bold font-mono-tabular flex items-center justify-center border-2 border-[#E7F3FF]">
                                {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#050505] flex items-center gap-1 min-w-0">
                                {sender ? (
                                  <>
                                    <span className="truncate">{sender.fullName}</span>
                                    {sender.isVerified && <VerifiedBadge size="xs" />}
                                    <span className="shrink-0">sent a message</span>
                                  </>
                                ) : (
                                  <span className="truncate">
                                    {unreadMessagesCount} new message
                                    {unreadMessagesCount === 1 ? '' : 's'}
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#1877F2] font-medium truncate">
                                <AppleEmojiText text={latestThread.lastMessageText} />
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChatUid(latestThread.lastMessageSenderUid);
                              setActiveTab('messages');
                            }}
                            className="min-h-[42px] px-3.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-semibold shrink-0 transition-colors"
                          >
                            Reply
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {announcements.length > 0 && (
                  <div className="lg:hidden">
                    <div className="fb-feed-card px-3.5 py-3 flex items-start gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center shrink-0">
                        <Megaphone className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#050505] truncate">
                          {announcements[0].title}
                        </p>
                        <p className="text-xs text-[#65676B] line-clamp-2 mt-0.5">
                          <AppleEmojiText text={announcements[0].message} />
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {incomingRequests.length > 0 && (
                  <div className="lg:hidden">
                    <div className="fb-feed-card p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                            <FbFriendsIcon active className="w-4 h-4" />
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
                              className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F0F2F5]/75"
                            >
                              <button
                                type="button"
                                onClick={() => openProfilePage(requester)}
                                className="flex items-center gap-2 min-w-0 text-left flex-1"
                              >
                                <AssetImage
                                  src={requester.avatarUrl}
                                  alt={requester.fullName}
                                  className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#050505] flex items-center gap-1 min-w-0">
                                    <span className="truncate">{requester.fullName}</span>
                                    {requester.isVerified && <VerifiedBadge size="xs" />}
                                  </p>
                                  <p className="text-[11px] text-[#65676B] truncate">
                                    {requester.gradeClass}
                                  </p>
                                </div>
                              </button>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await acceptFriendRequest(student, req);
                                      showToast(`You and ${requester.fullName} are now friends!`, {
                                        label: 'Message',
                                        onClick: () => openChatWithStudent(requester),
                                      });
                                    } catch (err) {
                                      showToast(getReadableErrorMessage(err, 'Could not accept friend request.'));
                                    }
                                  }}
                                  className="min-h-[40px] px-3 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] inline-flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await removeFriendship(req.id);
                                      showToast('Friend request removed.');
                                    } catch (err) {
                                      showToast(getReadableErrorMessage(err, 'Could not remove friend request.'));
                                    }
                                  }}
                                  aria-label="Decline friend request"
                                  className="min-h-[40px] px-3 rounded-lg bg-[#E4E6EB] text-[#050505] text-xs font-semibold hover:bg-[#D8DADF]"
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

                {/* Facebook "What's on your mind?" Composer Card (Above Stories like native Facebook) */}
                <div className="fb-feed-card p-3 sm:px-4 sm:py-3 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openProfilePage(student)}
                      className="shrink-0"
                    >
                      <AssetImage
                        src={student.avatarUrl}
                        alt={student.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB]"
                      />
                    </button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleOpenCreate('text')}
                      className="flex-1 text-left px-4 h-10 rounded-full bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[15px] text-[#65676B] transition-colors truncate"
                    >
                      What&apos;s on your mind, {student.fullName.split(' ')[0]}?
                    </motion.button>
                  </div>

                  <div className="border-t border-[#E4E6EB] pt-2 grid grid-cols-3 gap-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('photo')}
                      className="min-h-[44px] rounded-lg hover:bg-[#F0F2F5] text-[13px] sm:text-sm font-semibold text-[#65676B] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <FbPhotoColorIcon className="w-6 h-6 shrink-0" />
                      <span>Photo</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('reel')}
                      className="min-h-[44px] rounded-lg hover:bg-[#F0F2F5] text-[13px] sm:text-sm font-semibold text-[#65676B] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <FbReelsColorIcon className="w-6 h-6 shrink-0" />
                      <span className="sm:hidden">Reel</span>
                      <span className="hidden sm:inline">Reel / video</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('text', { openFeeling: true })}
                      className="min-h-[44px] rounded-lg hover:bg-[#F0F2F5] text-[13px] sm:text-sm font-semibold text-[#65676B] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <FbFeelingColorIcon className="w-6 h-6 shrink-0" />
                      <span className="sm:hidden">Feeling</span>
                      <span className="hidden sm:inline">Feeling/activity</span>
                    </motion.button>
                  </div>
                </div>

                <StoriesStrip
                  student={student}
                  posts={livePosts}
                  verifiedUids={verifiedUids}
                  onCreateStoryOrReel={() => handleOpenCreate('story')}
                  onSelectStoryIndex={(idx, items) =>
                    setStoryViewer({ stories: items, index: idx })
                  }
                />

                {/* Animated Feed Filter Switcher + Mobile Saved Shortcut */}
                <div className="flex items-center justify-between gap-2 px-2.5 sm:px-0 py-0.5">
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
                          className={`relative px-3 sm:px-3.5 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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
                      className="md:hidden inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-xl bg-white border border-[#E4E6EB] text-xs font-semibold text-[#050505] hover:bg-[#F0F2F5] shadow-2xs whitespace-nowrap"
                    >
                      <FbSavedIcon active className="w-4 h-4 text-[#9333EA]" />
                      <span>Saved</span>
                      {savedPosts.length > 0 && (
                        <span className="font-mono-tabular text-[#65676B]">
                          {savedPosts.length}
                        </span>
                      )}
                    </button>
                  </div>
                </div>

                <div className="lg:hidden px-2.5 sm:px-0 empty:hidden">
                  <PWAInstallButton variant="card" />
                </div>

                {searchQuery.trim().length > 0 && matchingSearchStudents.length > 0 && (
                  <div className="fb-feed-card p-3.5 sm:p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-sm font-bold text-[#050505]">
                        Matching Students ({matchingSearchStudents.length})
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('friends')}
                        className="text-xs font-semibold text-[#1877F2] hover:underline"
                      >
                        Browse Directory
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {matchingSearchStudents.map((s) => (
                        <button
                          key={s.uid}
                          type="button"
                          onClick={() => openProfilePage(s)}
                          className="p-2 rounded-xl bg-[#F0F2F5]/75 hover:bg-[#E7F3FF] flex items-center gap-2.5 text-left transition-colors"
                        >
                          <AssetImage
                            src={s.avatarUrl}
                            alt={s.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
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
                  </div>
                )}

                {/* Posts Feed */}
                {postsLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-64 rounded-2xl bg-white border border-[#E4E6EB] skeleton-shimmer"
                      />
                    ))}
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="fb-feed-card p-8 sm:p-10 text-center space-y-3">
                    <span className="w-12 h-12 rounded-2xl mx-auto overflow-hidden bg-[#003DFF] flex items-center justify-center shadow-sm">
                      <img
                        src={CAMPUS_LOGO_PATH}
                        alt="MISC Students Book"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover scale-[1.14]"
                      />
                    </span>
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
                      <FbPlusIcon className="w-4 h-4" />
                      Create Post
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2 sm:space-y-4">
                    {filteredPosts.map((post, idx) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        index={idx}
                        currentUid={user.uid}
                        isAdmin={isFirestoreAdmin}
                        authorVerified={verifiedUids.has(post.authorUid)}
                        userReaction={userReactions[post.id]}
                        isSaved={savedPostIds.has(post.id)}
                        isFollowing={followingUids.has(post.authorUid)}
                        onToggleFollow={handleToggleFollowByUid}
                        onReact={handleReact}
                        onToggleSave={handleToggleSave}
                        onOpenComments={setCommentsPost}
                        onOpenReactions={setReactionsPost}
                        onOpenShare={setSharePost}
                        onUpdateCaption={handleUpdateCaption}
                        onDeletePost={handleDeletePost}
                        onOpenAuthor={handleOpenAuthor}
                        onOpenGroup={handleOpenGroupFromPost}
                        onLightboxImage={handleLightboxImage}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Facebook Right Rail (Pinned Right Edge): Notices, Friend Requests & Contacts */}
              <aside className="hidden lg:flex lg:flex-col w-[260px] xl:w-[300px] 2xl:w-[340px] shrink-0 sticky top-[68px] max-h-[calc(100vh-76px)] overflow-y-auto no-scrollbar pb-4 space-y-4">
                {announcements.length > 0 && (
                  <div className="space-y-2.5 px-1">
                    <div className="flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#65676B]" />
                      <h2 className="font-display text-[15px] font-semibold text-[#65676B]">
                        Campus Notices
                      </h2>
                    </div>
                    <div className="space-y-2">
                      {announcements.slice(0, 3).map((a) => (
                        <div
                          key={a.id}
                          className="p-3 rounded-xl bg-white border border-[#E4E6EB] shadow-2xs space-y-1"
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
                  <div className={`space-y-2.5 px-1 ${announcements.length > 0 ? 'border-t border-[#CED0D4] pt-3' : ''}`}>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-[15px] font-semibold text-[#65676B]">
                        Friend requests
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('friends')}
                        className="text-xs font-medium text-[#1877F2] hover:bg-[#E7F3FF] px-2 py-1 rounded-md transition-colors"
                      >
                        See all
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {incomingRequests.slice(0, 3).map((req) => {
                        const requester = studentsByUid[req.requesterUid];
                        if (!requester) return null;
                        return (
                          <div key={req.id} className="p-2 rounded-xl hover:bg-[#E4E6EB]/55 transition-colors space-y-2">
                            <button
                              type="button"
                              onClick={() => openProfilePage(requester)}
                              className="flex items-center gap-2.5 text-left w-full"
                            >
                              <AssetImage
                                src={requester.avatarUrl}
                                alt={requester.fullName}
                                className="w-10 h-10 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-[13px] font-semibold text-[#050505] flex items-center gap-1 min-w-0">
                                  <span className="truncate">{requester.fullName}</span>
                                  {requester.isVerified && <VerifiedBadge size="xs" />}
                                </p>
                                <p className="text-[11px] text-[#65676B] truncate">
                                  {requester.gradeClass}
                                </p>
                              </div>
                            </button>
                            <div className="grid grid-cols-2 gap-1.5 pl-12">
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await acceptFriendRequest(student, req);
                                    showToast(`You and ${requester.fullName} are now friends!`, {
                                      label: 'Message',
                                      onClick: () => openChatWithStudent(requester),
                                    });
                                  } catch (err) {
                                    showToast(getReadableErrorMessage(err, 'Could not accept friend request.'));
                                  }
                                }}
                                className="h-8 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await removeFriendship(req.id);
                                    showToast('Friend request removed.');
                                  } catch (err) {
                                    showToast(getReadableErrorMessage(err, 'Could not remove friend request.'));
                                  }
                                }}
                                className="h-8 rounded-lg bg-[#E4E6EB] text-[#050505] text-xs font-semibold hover:bg-[#D8DADF] transition-colors"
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

                <div className={`space-y-1 ${announcements.length > 0 || incomingRequests.length > 0 ? 'border-t border-[#CED0D4] pt-3' : ''}`}>
                  <div className="flex items-center justify-between px-2 pb-1">
                    <h2 className="font-display text-[15px] font-semibold text-[#65676B]">Contacts</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('friends')}
                      className="text-xs font-medium text-[#1877F2] hover:bg-[#E7F3FF] px-2 py-1 rounded-md transition-colors"
                    >
                      See all
                    </button>
                  </div>
                  <div className="space-y-0.5">
                    {studentsList
                      .filter((s) => s.uid !== student.uid)
                      .slice(0, 12)
                      .map((s) => {
                        const isFriend = acceptedFriendUids.has(s.uid);
                        return (
                          <div
                            key={s.uid}
                            className="w-full flex items-center gap-1.5 hover:bg-[#E4E6EB]/75 px-2 py-1.5 rounded-lg transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => openProfilePage(s)}
                              className="flex items-center gap-3 text-left min-w-0 flex-1"
                            >
                              <div className="relative shrink-0">
                                <AssetImage
                                  src={s.avatarUrl}
                                  alt={s.fullName}
                                  className="w-9 h-9 rounded-full object-cover border border-[#E4E6EB]"
                                />
                                {onlineUids.has(s.uid) && (
                                  <span
                                    title="Online now"
                                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#31A24C] border-2 border-[#F0F2F5]"
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[14px] font-medium text-[#050505] flex items-center gap-1 min-w-0">
                                  <span className="truncate">{s.fullName}</span>
                                  {s.isVerified && <VerifiedBadge size="xs" />}
                                </p>
                              </div>
                            </button>
                            {isFriend && (
                              <button
                                type="button"
                                onClick={() => openChatWithStudent(s)}
                                aria-label={`Message ${s.fullName}`}
                                title={`Message ${s.fullName}`}
                                className="w-8 h-8 rounded-full hover:bg-white/90 flex items-center justify-center shrink-0 transition-colors"
                              >
                                <FbMessengerIcon color className="w-4 h-4" />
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
            >
              <Suspense fallback={<TabLoadingFallback />}>
                <ReelsStage
                  reels={reelsOnly}
                  currentUid={user.uid}
                  isAdmin={isFirestoreAdmin}
                  verifiedUids={verifiedUids}
                  userReactions={userReactions}
                  savedPostIds={savedPostIds}
                  friendships={friendships}
                  followingUids={followingUids}
                  onToggleFollow={handleToggleFollowByUid}
                  onReact={handleReact}
                  onToggleSave={handleToggleSave}
                  onOpenComments={setCommentsPost}
                  onOpenShare={setSharePost}
                  onAddFriend={async (targetUid) => {
                    try {
                      await sendFriendRequest(student, targetUid);
                      showToast('Friend request sent.');
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not send friend request.'));
                    }
                  }}
                  onAcceptFriend={async (friendship) => {
                    try {
                      await acceptFriendRequest(student, friendship);
                      const requester = studentsByUid[friendship.requesterUid];
                      showToast(
                        requester
                          ? `You and ${requester.fullName} are now friends!`
                          : 'Friend request accepted!'
                      );
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not accept friend request.'));
                    }
                  }}
                  onCopyLink={(reel) => {
                    const link = `${window.location.origin}/?reel=${encodeURIComponent(reel.id)}`;
                    if (navigator.clipboard?.writeText) {
                      void navigator.clipboard.writeText(link).then(
                        () => showToast('Reel link copied to clipboard.'),
                        () => showToast('Unable to copy link.')
                      );
                    } else {
                      showToast('Reel link ready to share.');
                    }
                  }}
                  onOpenCreateReel={() => handleOpenCreate('reel')}
                  onOpenAuthor={handleOpenAuthor}
                  onViewReel={handleRecordReelView}
                  onDeleteReel={handleDeletePost}
                />
              </Suspense>
            </motion.div>
          )}

          {activeTab === 'friends' && (
            <motion.div
              key="tab-friends"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense fallback={<TabLoadingFallback />}>
                <StudentDirectoryView
                  currentUid={user.uid}
                  students={studentsList}
                  friendships={friendships}
                  follows={follows}
                  onlineUids={onlineUids}
                  loading={studentsLoading}
                  onToggleFollow={handleToggleFollowByProfile}
                  onSelectStudent={openProfilePage}
                  onMessageStudent={openChatWithStudent}
                  onSendRequest={async (targetUid) => {
                    try {
                      await sendFriendRequest(student, targetUid);
                      showToast('Friend request sent.');
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not send friend request.'));
                    }
                  }}
                  onAcceptRequest={async (friendship) => {
                    try {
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
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not accept friend request.'));
                    }
                  }}
                  onRemoveFriendship={async (pairId) => {
                    try {
                      await removeFriendship(pairId);
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not update friendship.'));
                    }
                  }}
                />
              </Suspense>
            </motion.div>
          )}

          {activeTab === 'messages' && (
            <motion.div
              key="tab-messages"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense fallback={<TabLoadingFallback />}>
                <MessagesView
                  currentStudent={student}
                  students={studentsList}
                  friendships={friendships}
                  threads={chatThreads}
                  threadsLoaded={chatsSnapshotReady}
                  onlineUids={onlineUids}
                  selectedFriendUid={selectedChatUid}
                  onSelectFriendUid={setSelectedChatUid}
                  onOpenStudentProfile={openProfilePage}
                  onOpenFriendsTab={() => setActiveTab('friends')}
                  onAcceptRequestAndChat={async (f, requester) => {
                    try {
                      await acceptFriendRequest(student, f);
                      setSelectedChatUid(requester.uid);
                      showToast(`You can now message ${requester.fullName}!`);
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not accept friend request.'));
                    }
                  }}
                  onDeclineRequest={async (pairId) => {
                    try {
                      await removeFriendship(pairId);
                      showToast('Friend request removed.');
                    } catch (err) {
                      showToast(getReadableErrorMessage(err, 'Could not remove friend request.'));
                    }
                  }}
                  onLightboxImage={(src, title) => setLightbox({ src, title })}
                  onToast={showToast}
                />
              </Suspense>
            </motion.div>
          )}

          {activeTab === 'saved' && (
            <motion.div
              key="tab-saved"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl mx-auto space-y-3 sm:space-y-4"
            >
              <div className="fb-feed-card p-4 sm:p-5 flex items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#050505]">Saved Posts</h1>
                  <p className="text-xs text-[#65676B] mt-0.5">
                    Posts and reels you bookmarked for later
                  </p>
                </div>
                <span className="text-xs font-mono-tabular font-semibold text-[#65676B] shrink-0">
                  {savedPosts.length} saved
                </span>
              </div>

              {savedPosts.length === 0 ? (
                <div className="fb-feed-card p-10 text-center space-y-2">
                  <FbSavedIcon active className="w-8 h-8 text-[#9333EA] mx-auto" />
                  <p className="text-sm font-semibold text-[#050505]">No saved posts yet</p>
                  <p className="text-xs text-[#65676B]">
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
                      authorVerified={verifiedUids.has(post.authorUid)}
                      userReaction={userReactions[post.id]}
                      isSaved={true}
                      isFollowing={followingUids.has(post.authorUid)}
                      onToggleFollow={handleToggleFollowByUid}
                      onReact={handleReact}
                      onToggleSave={handleToggleSave}
                      onOpenComments={setCommentsPost}
                      onOpenReactions={setReactionsPost}
                      onOpenShare={setSharePost}
                      onUpdateCaption={handleUpdateCaption}
                      onDeletePost={handleDeletePost}
                      onOpenAuthor={handleOpenAuthor}
                      onOpenGroup={handleOpenGroupFromPost}
                      onLightboxImage={handleLightboxImage}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'groups' && (
            <motion.div
              key="tab-groups"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense fallback={<TabLoadingFallback />}>
                <CampusGroupsView
                  student={student}
                  isAdmin={isFirestoreAdmin}
                  groups={groups}
                  joinedGroupIds={joinedGroupIds}
                  posts={livePosts}
                  studentsByUid={studentsByUid}
                  verifiedUids={verifiedUids}
                  userReactions={userReactions}
                  savedPostIds={savedPostIds}
                  followingUids={followingUids}
                  onToggleFollow={handleToggleFollowByUid}
                  selectedGroupId={selectedGroupId}
                  onSelectGroupId={setSelectedGroupId}
                  onJoinGroup={async (groupId) => {
                    await joinCampusGroup(groupId, student);
                    setJoinedGroupIds((prev) => new Set(prev).add(groupId));
                  }}
                  onLeaveGroup={async (groupId) => {
                    await leaveCampusGroup(groupId, student.uid);
                    setJoinedGroupIds((prev) => {
                      const next = new Set(prev);
                      next.delete(groupId);
                      return next;
                    });
                  }}
                  onCreateGroup={async (payload) => {
                    const id = await createCampusGroup(student, payload);
                    setJoinedGroupIds((prev) => new Set(prev).add(id));
                    return id;
                  }}
                  onDeleteGroup={deleteCampusGroup}
                  onCreatePostInGroup={(grp) =>
                    handleOpenCreate('text', { groupContext: grp })
                  }
                  onReact={handleReact}
                  onToggleSave={handleToggleSave}
                  onOpenComments={setCommentsPost}
                  onOpenReactions={setReactionsPost}
                  onOpenShare={setSharePost}
                  onUpdateCaption={handleUpdateCaption}
                  onDeletePost={handleDeletePost}
                  onOpenAuthor={handleOpenAuthor}
                  onLightboxImage={handleLightboxImage}
                  onToast={showToast}
                />
              </Suspense>
            </motion.div>
          )}

          {activeTab === 'events' && (
            <motion.div
              key="tab-events"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <Suspense fallback={<TabLoadingFallback />}>
                <CampusEventsView
                  student={student}
                  isAdmin={isFirestoreAdmin}
                  events={events}
                  rsvpsByEvent={rsvpsByEvent}
                  studentsByUid={studentsByUid}
                  onCreateEvent={async (payload) => {
                    const id = await createCampusEvent(student, payload);
                    setRsvpsByEvent((prev) => ({ ...prev, [id]: 'going' }));
                    return id;
                  }}
                  onRsvpEvent={async (ev, nextStatus) => {
                    const currentStatus = rsvpsByEvent[ev.id];
                    setRsvpsByEvent((prev) => {
                      const next = { ...prev };
                      if (nextStatus) next[ev.id] = nextStatus;
                      else delete next[ev.id];
                      return next;
                    });
                    try {
                      await rsvpCampusEvent(ev.id, student.uid, currentStatus, nextStatus);
                    } catch (err) {
                      setRsvpsByEvent((prev) => {
                        const next = { ...prev };
                        if (currentStatus) next[ev.id] = currentStatus;
                        else delete next[ev.id];
                        return next;
                      });
                      throw err;
                    }
                  }}
                  onDeleteEvent={deleteCampusEvent}
                  onOpenAuthor={handleOpenAuthor}
                  onToast={showToast}
                />
              </Suspense>
            </motion.div>
          )}

          {activeTab === 'profile' && activeProfile && (
            <Suspense fallback={<TabLoadingFallback />}>
              <StudentProfilePage
                key={`profile-${activeProfile.uid}`}
                profile={activeProfile}
                currentUid={user.uid}
                isAdmin={isFirestoreAdmin}
                isOnline={onlineUids.has(activeProfile.uid)}
                studentPosts={livePosts.filter(
                  (p) => p.authorUid === activeProfile.uid && p.kind !== 'story'
                )}
                allStudents={studentsList}
                friendships={friendships}
                follows={follows}
                followingUids={followingUids}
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
                onOpenGroup={handleOpenGroupFromPost}
                onReact={handleReact}
                onToggleSave={handleToggleSave}
                onOpenComments={setCommentsPost}
                onOpenReactions={setReactionsPost}
                onOpenShare={setSharePost}
                onUpdateCaption={handleUpdateCaption}
                onDeletePost={handleDeletePost}
                onLightboxImage={handleLightboxImage}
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
                onToggleFollow={handleToggleFollowByProfile}
                onMessageStudent={openChatWithStudent}
              />
            </Suspense>
          )}
        </AnimatePresence>
      </main>

      <Suspense fallback={null}>
        {createOpen && (
          <CreatePostModal
            open={createOpen}
            initialKind={createInitialKind}
            initialOpenFeeling={createOpenFeeling}
            student={student}
            allStudents={studentsList}
            groupContext={createGroupContext}
            onClose={() => {
              setCreateOpen(false);
              setCreateOpenFeeling(false);
              setCreateGroupContext(null);
            }}
            onPublished={(msg) => {
              setStudent((prev) => (prev ? { ...prev, postsCount: prev.postsCount + 1 } : prev));
              showToast(msg);
            }}
          />
        )}

        {activeCommentsPost && (
          <CommentsDrawer
            post={activeCommentsPost}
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
        )}

        {activeReactionsPost && (
          <ReactionsModal
            post={activeReactionsPost}
            studentsByUid={studentsByUid}
            onClose={() => setReactionsPost(null)}
            onOpenProfile={handleOpenAuthor}
          />
        )}

        {activeSharePost && (
          <ShareModal
            post={activeSharePost}
            student={student}
            friends={acceptedFriendsList}
            threads={chatThreads}
            threadsLoaded={chatsSnapshotReady}
            onClose={() => setSharePost(null)}
            onShareSuccess={(msg) => showToast(msg)}
          />
        )}

        {storyViewer && (
          <StoryViewerModal
            stories={activeStoryPosts}
            initialIndex={storyViewer.index}
            currentUid={user.uid}
            isAdmin={isFirestoreAdmin}
            verifiedUids={verifiedUids}
            onClose={() => setStoryViewer(null)}
            onOpenAuthor={handleOpenAuthor}
            onOpenComments={setCommentsPost}
            onReactStory={async (story, reaction) => {
              await handleReact(story, reaction);
            }}
            onReplyStory={async (story, replyText) => {
              if (acceptedFriendUids.has(story.authorUid)) {
                const existingThread = chatThreads.find((t) =>
                  t.users.includes(story.authorUid)
                );
                const threadKnownMissing =
                  !existingThread && chatsSnapshotReady && chatThreads.length < 40;
                await sendDirectMessage(
                  student,
                  story.authorUid,
                  `Replied to your story: ${replyText}`,
                  '',
                  null,
                  existingThread,
                  { threadKnownMissing }
                );
                showToast('Reply sent to Messenger!');
              } else {
                await addPostComment(story, student, replyText);
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === story.id ? { ...p, commentsCount: p.commentsCount + 1 } : p
                  )
                );
                showToast('Story reply posted.');
              }
            }}
            onDeleteStory={handleDeletePost}
          />
        )}

        {adminOpen && (
          <AdminPanelModal
            open={adminOpen}
            user={user}
            currentStudent={student}
            isFirestoreAdmin={isFirestoreAdmin}
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            posts={livePosts}
            students={studentsList}
            announcements={announcements}
            onClose={() => setAdminOpen(false)}
            onOpenStudentProfile={openProfilePage}
            onToast={showToast}
          />
        )}

        {activeLightbox && (
          <PhotoTheaterModal
            lightbox={activeLightbox}
            student={student}
            studentsByUid={studentsByUid}
            reactionsByPost={userReactions}
            onClose={() => setLightbox(null)}
            onReact={handleReact}
            onOpenShare={setSharePost}
            onOpenAuthor={handleOpenAuthor}
            onCommentAdded={(postId) => {
              setPosts((prev) =>
                prev.map((p) =>
                  p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
                )
              );
            }}
          />
        )}
      </Suspense>

      <ScrollToTopButton />

      <OfflineIndicator />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className="fixed top-[calc(54px+env(safe-area-inset-top,0px))] md:top-auto md:bottom-6 inset-x-2.5 sm:inset-x-auto sm:right-6 z-50 bg-[#050505]/95 backdrop-blur-md text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center justify-between gap-3 text-xs sm:text-sm font-medium max-w-md sm:max-w-sm"
          >
            <span className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-[#45BD62] shrink-0" />
              <span className="truncate">
                <AppleEmojiText text={toast.message} />
              </span>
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
      )}
    </>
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
