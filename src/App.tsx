import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import {
  ArrowUp,
  Bookmark,
  CalendarDays,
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
  UsersRound,
  X,
} from 'lucide-react';
import { auth, getReadableErrorMessage, withTimeout } from './lib/firebase';
import {
  acceptFriendRequest,
  addPostComment,
  checkIsFirestoreAdmin,
  createCampusEvent,
  createCampusGroup,
  deleteCampusEvent,
  deleteCampusGroup,
  deleteCampusPost,
  fetchStudentProfile,
  fetchUserEventRsvps,
  fetchUserGroupIds,
  fetchUserReactionsForPosts,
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
  subscribeCampusGroups,
  subscribeCampusPosts,
  subscribeChatThreads,
  subscribeFriendships,
  subscribeNotifications,
  subscribeOnlinePresence,
  subscribeSavedPostIds,
  subscribeStudentsDirectory,
  toggleSavePost,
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
  Friendship,
  PostKind,
  ReactionType,
  StudentNotification,
  StudentPresence,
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
import { ReactionsModal } from './components/ReactionsModal';
import { PhotoTheaterModal } from './components/PhotoTheaterModal';
import { CampusGroupsView } from './components/CampusGroupsView';
import { CampusEventsView } from './components/CampusEventsView';
import { AssetImage } from './components/AssetImage';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { VerifiedBadge } from './components/VerifiedBadge';
import { AppleEmojiText } from './components/AppleEmoji';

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
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [chatsSnapshotReady, setChatsSnapshotReady] = useState(false);
  const [presenceRecords, setPresenceRecords] = useState<StudentPresence[]>([]);
  const [presenceClock, setPresenceClock] = useState(() => Date.now());
  const viewedPostsRef = useRef<Set<string>>(new Set());
  const fetchedReactionPostIdsRef = useRef<Set<string>>(new Set());
  const seenThreadMsgIdsRef = useRef<Map<string, string> | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 480);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
          setStudent(prof);
          setIsFirestoreAdmin(adminFlag);
        } catch (err) {
          setAuthError(getReadableErrorMessage(err, 'Unable to load student profile.'));
        } finally {
          setProfileLoading(false);
          setAuthReady(true);
        }
      } else {
        setStudent(null);
        setIsFirestoreAdmin(false);
        setAdminOpen(false);
        setAdminToken(null);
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
  }, [user?.uid, groups]);

  useEffect(() => {
    if (!user?.uid || events.length === 0) {
      if (events.length === 0) setRsvpsByEvent({});
      return;
    }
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
  }, [user?.uid, events]);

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

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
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

  const handleOpenCreate = (
    kind: PostKind = 'photo',
    options?: { openFeeling?: boolean; groupContext?: { id: string; name: string } | null }
  ) => {
    setCreateInitialKind(kind);
    setCreateOpenFeeling(Boolean(options?.openFeeling));
    setCreateGroupContext(options?.groupContext || null);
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
      showToast(getReadableErrorMessage(err, 'Unable to update reaction.'));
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
      setSavedPostIds((prev) => {
        const next = new Set(prev);
        if (currentlySaved) next.add(postId);
        else next.delete(postId);
        return next;
      });
      showToast(getReadableErrorMessage(err, 'Unable to update saved posts.'));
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
      showToast(getReadableErrorMessage(err, 'Unable to delete post.'));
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
        className={`max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 ${
          activeTab === 'messages' || activeTab === 'reels'
            ? 'pt-0 sm:pt-5 pb-0 md:pb-6'
            : 'pt-2 sm:pt-5 pb-[76px] md:pb-10'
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
                    <span className="font-semibold text-sm text-slate-900 flex items-center gap-1 min-w-0">
                      <span className="truncate">{student.fullName}</span>
                      {student.isVerified && <VerifiedBadge size="xs" />}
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
                  onClick={() => setActiveTab('groups')}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center">
                      <UsersRound className="w-4 h-4" />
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
                  onClick={() => setActiveTab('events')}
                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#E4E6EB]/70 text-[#050505] font-semibold text-sm flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-rose-50 text-[#E41E3F] flex items-center justify-center">
                      <CalendarDays className="w-4 h-4" />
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

                <p className="px-3 pt-2 text-[11px] text-[#65676B] leading-relaxed">
                  MISC Students Book · Campus Social · 2026
                </p>
              </aside>

              {/* Facebook Center Feed Stream */}
              <section className="lg:col-span-6 w-full max-w-[640px] mx-auto space-y-2 sm:space-y-4">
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
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {announcements[0].title}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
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
                      <Camera className="w-5 h-5 text-[#45BD62] shrink-0" />
                      <span>Photo</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('reel')}
                      className="min-h-[44px] rounded-lg hover:bg-[#F0F2F5] text-[13px] sm:text-sm font-semibold text-[#65676B] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <Clapperboard className="w-5 h-5 text-[#F3425F] shrink-0" />
                      <span className="sm:hidden">Reel</span>
                      <span className="hidden sm:inline">Reel / video</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => handleOpenCreate('text', { openFeeling: true })}
                      className="min-h-[44px] rounded-lg hover:bg-[#F0F2F5] text-[13px] sm:text-sm font-semibold text-[#65676B] inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors whitespace-nowrap"
                    >
                      <Smile className="w-5 h-5 text-[#F7B928] shrink-0" />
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
                        onReact={handleReact}
                        onToggleSave={handleToggleSave}
                        onOpenComments={setCommentsPost}
                        onOpenReactions={setReactionsPost}
                        onOpenShare={setSharePost}
                        onUpdateCaption={async (postId, caption) => {
                          await updatePostCaption(postId, caption);
                          showToast('Post updated.');
                        }}
                        onDeletePost={handleDeletePost}
                        onOpenAuthor={handleOpenAuthor}
                        onOpenGroup={(groupId) => {
                          setSelectedGroupId(groupId);
                          setActiveTab('groups');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        onLightboxImage={(src, title, clickedPost) =>
                          setLightbox({ src, title, post: clickedPost })
                        }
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
                                <p className="text-xs font-semibold text-[#050505] flex items-center gap-1 min-w-0">
                                  <span className="truncate">{requester.fullName}</span>
                                  {requester.isVerified && <VerifiedBadge size="xs" />}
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
                                className="h-8 rounded-lg bg-[#1877F2] text-white text-[11px] font-semibold hover:bg-[#166FE5] inline-flex items-center justify-center gap-1 transition-colors"
                              >
                                <Check className="w-3 h-3" />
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

                <div className="fb-card p-3.5 space-y-2">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <h2 className="font-display text-[15px] font-semibold text-[#65676B]">Contacts</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('friends')}
                      className="text-xs font-semibold text-[#1877F2] hover:underline"
                    >
                      See all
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
                                {onlineUids.has(s.uid) && (
                                  <span
                                    title="Online now"
                                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#31A24C] border-2 border-white"
                                  />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900 flex items-center gap-1 min-w-0">
                                  <span className="truncate">{s.fullName}</span>
                                  {s.isVerified && <VerifiedBadge size="xs" />}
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
            >
              <ReelsStage
                reels={reelsOnly}
                currentUid={user.uid}
                isAdmin={isFirestoreAdmin}
                verifiedUids={verifiedUids}
                userReactions={userReactions}
                savedPostIds={savedPostIds}
                friendships={friendships}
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
              <StudentDirectoryView
                currentUid={user.uid}
                students={studentsList}
                friendships={friendships}
                onlineUids={onlineUids}
                loading={studentsLoading}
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
                      authorVerified={verifiedUids.has(post.authorUid)}
                      userReaction={userReactions[post.id]}
                      isSaved={true}
                      onReact={handleReact}
                      onToggleSave={handleToggleSave}
                      onOpenComments={setCommentsPost}
                      onOpenReactions={setReactionsPost}
                      onOpenShare={setSharePost}
                      onUpdateCaption={async (postId, caption) => {
                        await updatePostCaption(postId, caption);
                        showToast('Post updated.');
                      }}
                      onDeletePost={handleDeletePost}
                      onOpenAuthor={handleOpenAuthor}
                      onOpenGroup={(groupId) => {
                        setSelectedGroupId(groupId);
                        setActiveTab('groups');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onLightboxImage={(src, title, clickedPost) =>
                        setLightbox({ src, title, post: clickedPost })
                      }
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
                onUpdateCaption={async (postId, caption) => {
                  await updatePostCaption(postId, caption);
                  showToast('Post updated.');
                }}
                onDeletePost={handleDeletePost}
                onOpenAuthor={handleOpenAuthor}
                onLightboxImage={(src, title, clickedPost) =>
                  setLightbox({ src, title, post: clickedPost })
                }
                onToast={showToast}
              />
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
            </motion.div>
          )}

          {activeTab === 'profile' && activeProfile && (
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
              onOpenGroup={(groupId) => {
                setSelectedGroupId(groupId);
                setActiveTab('groups');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onReact={handleReact}
              onToggleSave={handleToggleSave}
              onOpenComments={setCommentsPost}
              onOpenReactions={setReactionsPost}
              onOpenShare={setSharePost}
              onUpdateCaption={async (postId, caption) => {
                await updatePostCaption(postId, caption);
                showToast('Post updated.');
              }}
              onDeletePost={handleDeletePost}
              onLightboxImage={(src, title, clickedPost) =>
                setLightbox({ src, title, post: clickedPost })
              }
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

      <ReactionsModal
        post={activeReactionsPost}
        studentsByUid={studentsByUid}
        onClose={() => setReactionsPost(null)}
        onOpenProfile={handleOpenAuthor}
      />

      <ShareModal
        post={activeSharePost}
        student={student}
        friends={acceptedFriendsList}
        threads={chatThreads}
        threadsLoaded={chatsSnapshotReady}
        onClose={() => setSharePost(null)}
        onShareSuccess={(msg) => showToast(msg)}
      />

      <StoryViewerModal
        stories={activeStoryPosts}
        initialIndex={storyViewer ? storyViewer.index : null}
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
            className="fixed bottom-[calc(68px+env(safe-area-inset-bottom,0px))] md:bottom-6 right-3 md:left-6 md:right-auto z-30 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#E4E6EB] text-[#050505] hover:text-[#1877F2] shadow-lg flex items-center justify-center transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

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
