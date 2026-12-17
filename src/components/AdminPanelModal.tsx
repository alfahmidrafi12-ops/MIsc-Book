import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { User } from 'firebase/auth';
import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  BarChart3,
  Clapperboard,
  Eye,
  FileText,
  HardDrive,
  Heart,
  KeyRound,
  Loader2,
  Lock,
  Megaphone,
  Plus,
  Rocket,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  AdminUserRecord,
  AnnouncementPriority,
  CAMPUS_LOGO_PATH,
  CampusAnnouncement,
  CampusPost,
  SCHEMA_LIMITS,
  ServerVideoMeta,
  StudentProfile,
} from '../types/campus';
import {
  adminAddEngagement,
  adminSetPostBoost,
  adminSetStudentVerified,
  createAnnouncement,
  deleteAnnouncement,
  deleteCampusPost,
  fetchAdminUsers,
  formatRelativeTime,
  grantAdminRole,
  matchesStudentSearch,
  revokeAdminRole,
} from '../lib/campusService';
import { AssetImage } from './AssetImage';
import { VerifiedBadge } from './VerifiedBadge';

type AdminSection = 'overview' | 'posts' | 'students' | 'announcements' | 'videos';
type AuthStatusMode = 'env' | 'claimed' | 'needs_setup';

async function safeReadJson<T>(res: Response): Promise<{
  isJson: boolean;
  data: T | null;
}> {
  const raw = await res.text();
  if (!raw) return { isJson: false, data: null };
  try {
    return { isJson: true, data: JSON.parse(raw) as T };
  } catch {
    return { isJson: false, data: null };
  }
}

interface AdminPanelModalProps {
  open: boolean;
  user: User;
  currentStudent: StudentProfile;
  isFirestoreAdmin: boolean;
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  posts: CampusPost[];
  students: StudentProfile[];
  announcements: CampusAnnouncement[];
  onClose: () => void;
  onOpenStudentProfile: (student: StudentProfile) => void;
  onToast: (message: string) => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  open,
  user,
  currentStudent,
  isFirestoreAdmin,
  adminToken,
  onAdminTokenChange,
  posts,
  students,
  announcements,
  onClose,
  onOpenStudentProfile,
  onToast,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusMode, setStatusMode] = useState<AuthStatusMode>('claimed');
  const [serverApiAvailable, setServerApiAvailable] = useState(true);
  const [firestoreUnlocked, setFirestoreUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const isUnlocked = Boolean(adminToken || firestoreUnlocked);

  const [postQuery, setPostQuery] = useState('');
  const [postKindFilter, setPostKindFilter] = useState<'all' | 'photo' | 'reel' | 'text'>('all');
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [boostingPostId, setBoostingPostId] = useState<string | null>(null);
  const [engagementPostId, setEngagementPostId] = useState<string | null>(null);
  const [addLikesInput, setAddLikesInput] = useState('50');
  const [addViewsInput, setAddViewsInput] = useState('250');
  const [engagementBusy, setEngagementBusy] = useState(false);

  const [studentQuery, setStudentQuery] = useState('');
  const [adminRecords, setAdminRecords] = useState<AdminUserRecord[]>([]);
  const [promotingUid, setPromotingUid] = useState<string | null>(null);
  const [promoteEmail, setPromoteEmail] = useState('');
  const [roleBusyUid, setRoleBusyUid] = useState<string | null>(null);
  const [verifyBusyUid, setVerifyBusyUid] = useState<string | null>(null);

  const [annTitle, setAnnTitle] = useState('');
  const [annPriority, setAnnPriority] = useState<AnnouncementPriority>('info');
  const [annMessage, setAnnMessage] = useState('');
  const [annSubmitting, setAnnSubmitting] = useState(false);

  const [videos, setVideos] = useState<ServerVideoMeta[]>([]);
  const [totalVideoBytes, setTotalVideoBytes] = useState(0);
  const [videosLoading, setVideosLoading] = useState(false);
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || isUnlocked) return;
    let active = true;
    setStatusLoading(true);
    setAuthError(null);
    user
      .getIdToken()
      .then((idToken) =>
        fetch('/api/admin/status', {
          headers: { Authorization: `Bearer ${idToken}` },
        })
      )
      .then(async (res) => {
        const parsed = await safeReadJson<{ mode?: AuthStatusMode; error?: string }>(res);
        if (!parsed.isJson) {
          if (active) {
            setServerApiAvailable(false);
            if (isFirestoreAdmin) {
              setFirestoreUnlocked(true);
            } else {
              setAuthError(
                'Admin backend API is not available on static hosting. Sign in with a Campus Admin Google account to use Firestore moderation.'
              );
            }
          }
          return;
        }
        if (!res.ok || !parsed.data?.mode) {
          throw new Error(parsed.data?.error || 'Unable to check admin status.');
        }
        if (active) {
          setServerApiAvailable(true);
          setStatusMode(parsed.data.mode);
        }
      })
      .catch((err) => {
        if (active) {
          setAuthError(err instanceof Error ? err.message : 'Status check failed.');
        }
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, isUnlocked, isFirestoreAdmin, user]);

  const loadServerVideos = async (token: string) => {
    setVideosLoading(true);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/videos', {
        headers: {
          Authorization: `Bearer ${idToken}`,
          'x-admin-token': token,
        },
      });
      const parsed = await safeReadJson<{
        videos?: ServerVideoMeta[];
        totalBytes?: number;
        error?: string;
      }>(res);
      if (!parsed.isJson) {
        setServerApiAvailable(false);
        setVideos([]);
        setTotalVideoBytes(0);
        return;
      }
      if (res.status === 403) {
        onAdminTokenChange(null);
        return;
      }
      if (!res.ok) {
        throw new Error(parsed.data?.error || 'Failed to load server video storage.');
      }
      setVideos(parsed.data?.videos || []);
      setTotalVideoBytes(parsed.data?.totalBytes || 0);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to fetch server videos.');
    } finally {
      setVideosLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !isUnlocked) return;
    setActionError(null);
    if (adminToken && serverApiAvailable) {
      void loadServerVideos(adminToken);
    }
    if (isFirestoreAdmin) {
      fetchAdminUsers().then(setAdminRecords).catch(() => {});
    }
  }, [open, isUnlocked, adminToken, serverApiAvailable, isFirestoreAdmin]);

  const handleUnlockOrBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    setUnlocking(true);
    setAuthError(null);
    try {
      const idToken = await user.getIdToken();
      const endpoint =
        statusMode === 'needs_setup' ? '/api/admin/bootstrap' : '/api/admin/unlock';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const parsed = await safeReadJson<{ adminToken?: string; error?: string }>(res);
      if (!parsed.isJson) {
        setServerApiAvailable(false);
        if (isFirestoreAdmin) {
          setPasscode('');
          setFirestoreUnlocked(true);
          onToast('Firestore Admin Console unlocked.');
          return;
        }
        throw new Error(
          'Admin server endpoint is not available on static hosting. Sign in with an authorized Firestore Admin account.'
        );
      }
      if (!res.ok || !parsed.data?.adminToken) {
        throw new Error(parsed.data?.error || 'Authentication failed.');
      }
      setPasscode('');
      setServerApiAvailable(true);
      onAdminTokenChange(parsed.data.adminToken);
      onToast(
        statusMode === 'needs_setup'
          ? 'Admin passcode initialized and panel unlocked.'
          : 'Admin Panel unlocked.'
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to verify passcode.');
    } finally {
      setUnlocking(false);
    }
  };

  const handleDeletePostAdmin = async (post: CampusPost) => {
    if (!isFirestoreAdmin) {
      setActionError('Your Google account does not have Firestore Admin permission.');
      return;
    }
    setDeletingPostId(post.id);
    setActionError(null);
    try {
      const author = students.find((s) => s.uid === post.authorUid);
      await deleteCampusPost(
        post.id,
        post.authorUid,
        author?.postsCount ?? 0,
        post.externalVideoUrl
      );
      if (post.externalVideoUrl?.startsWith('/api/videos/') && adminToken && serverApiAvailable) {
        try {
          const videoId = post.externalVideoUrl.replace('/api/videos/', '');
          const idToken = await user.getIdToken();
          await fetch(`/api/admin/videos/${encodeURIComponent(videoId)}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${idToken}`,
              'x-admin-token': adminToken,
            },
          });
          setVideos((prev) => prev.filter((v) => v.id !== videoId));
        } catch {
          // Optional local server video cleanup should not block Firestore post deletion
        }
      }
      onToast('Post removed by Admin.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete post.');
    } finally {
      setDeletingPostId(null);
    }
  };

  const handleToggleBoostAdmin = async (post: CampusPost) => {
    if (!isFirestoreAdmin) {
      setActionError('Your Google account does not have Firestore Admin permission.');
      return;
    }
    const nextBoost = !post.isBoosted;
    setBoostingPostId(post.id);
    setActionError(null);
    try {
      await adminSetPostBoost(post.id, nextBoost);
      onToast(
        nextBoost
          ? 'Boosted! This post now appears at the top for everyone.'
          : 'Boost removed from post.'
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update boost status.');
    } finally {
      setBoostingPostId(null);
    }
  };

  const handleApplyEngagementAdmin = async (
    postId: string,
    likesToAdd: number,
    viewsToAdd: number
  ) => {
    if (!isFirestoreAdmin) {
      setActionError('Your Google account does not have Firestore Admin permission.');
      return;
    }
    setEngagementBusy(true);
    setActionError(null);
    try {
      await adminAddEngagement(postId, likesToAdd, viewsToAdd);
      onToast(
        `Added ${likesToAdd > 0 ? `+${likesToAdd} likes` : ''}${
          likesToAdd > 0 && viewsToAdd > 0 ? ' and ' : ''
        }${viewsToAdd > 0 ? `+${viewsToAdd} views` : ''}.`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update post stats.');
    } finally {
      setEngagementBusy(false);
    }
  };

  const handleDeleteVideoAdmin = async (videoId: string) => {
    if (!adminToken) return;
    setDeletingVideoId(videoId);
    setActionError(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`/api/admin/videos/${encodeURIComponent(videoId)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${idToken}`,
          'x-admin-token': adminToken,
        },
      });
      if (!res.ok) throw new Error('Unable to delete server video.');
      setVideos((prev) => {
        const target = prev.find((v) => v.id === videoId);
        if (target) setTotalVideoBytes((b) => Math.max(0, b - (target.size || 0)));
        return prev.filter((v) => v.id !== videoId);
      });
      onToast('Video file deleted from storage.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete video.');
    } finally {
      setDeletingVideoId(null);
    }
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirestoreAdmin) {
      setActionError('Firestore Admin role is required to publish campus notices.');
      return;
    }
    setAnnSubmitting(true);
    setActionError(null);
    try {
      await createAnnouncement(currentStudent, {
        title: annTitle,
        message: annMessage,
        priority: annPriority,
      });
      setAnnTitle('');
      setAnnMessage('');
      setAnnPriority('info');
      onToast('Campus announcement published.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to publish announcement.');
    } finally {
      setAnnSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!isFirestoreAdmin) return;
    setActionError(null);
    try {
      await deleteAnnouncement(id);
      onToast('Announcement deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete announcement.');
    }
  };

  const handleGrantAdmin = async (target: StudentProfile) => {
    if (!isFirestoreAdmin || !promoteEmail.trim()) return;
    setRoleBusyUid(target.uid);
    setActionError(null);
    try {
      await grantAdminRole(user.uid, target.uid, promoteEmail.trim());
      const fresh = await fetchAdminUsers();
      setAdminRecords(fresh);
      setPromotingUid(null);
      setPromoteEmail('');
      onToast(`${target.fullName} granted Admin access.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to grant admin role.');
    } finally {
      setRoleBusyUid(null);
    }
  };

  const handleRevokeAdmin = async (targetUid: string, name: string) => {
    if (!isFirestoreAdmin) return;
    setRoleBusyUid(targetUid);
    setActionError(null);
    try {
      await revokeAdminRole(targetUid);
      setAdminRecords((prev) => prev.filter((r) => r.uid !== targetUid));
      onToast(`Admin access revoked for ${name}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to revoke admin role.');
    } finally {
      setRoleBusyUid(null);
    }
  };

  const handleToggleVerified = async (target: StudentProfile) => {
    if (!isFirestoreAdmin) {
      setActionError('Firestore Admin role is required to manage verified badges.');
      return;
    }
    const nextVerified = !target.isVerified;
    setVerifyBusyUid(target.uid);
    setActionError(null);
    try {
      await adminSetStudentVerified(target.uid, nextVerified);
      onToast(
        nextVerified
          ? `Added verified badge to ${target.fullName}.`
          : `Removed verified badge from ${target.fullName}.`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update verified badge.');
    } finally {
      setVerifyBusyUid(null);
    }
  };

  const totalEngagements = useMemo(
    () =>
      posts.reduce(
        (sum, p) =>
          sum +
          (p.likesCount || 0) +
          (p.viewsCount || 0) +
          (p.commentsCount || 0) +
          (p.sharesCount || 0),
        0
      ),
    [posts]
  );

  const totalViewsCount = useMemo(
    () => posts.reduce((sum, p) => sum + (p.viewsCount || 0), 0),
    [posts]
  );

  const boostedCount = useMemo(
    () => posts.filter((p) => Boolean(p.isBoosted)).length,
    [posts]
  );

  const gradeDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    students.forEach((s) => {
      const key = s.gradeClass || 'Unspecified';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [students]);

  const filteredPosts = useMemo(() => {
    const q = postQuery.trim().toLowerCase();
    const cleanQ = q.replace(/^@+/, '');
    return posts.filter((p) => {
      if (postKindFilter !== 'all' && p.kind !== postKindFilter) return false;
      if (!q) return true;
      return (
        (p.authorName || '').toLowerCase().includes(q) ||
        (Boolean(cleanQ) && (p.authorUsername || '').toLowerCase().includes(cleanQ)) ||
        (p.authorSchoolId || '').toLowerCase().includes(cleanQ || q) ||
        (p.caption || '').toLowerCase().includes(q)
      );
    });
  }, [posts, postQuery, postKindFilter]);

  const filteredStudents = useMemo(() => {
    if (!studentQuery.trim()) return students;
    return students.filter((s) => matchesStudentSearch(s, studentQuery));
  }, [students, studentQuery]);

  const adminUidSet = useMemo(() => new Set(adminRecords.map((a) => a.uid)), [adminRecords]);
  const verifiedCount = useMemo(
    () => students.filter((s) => Boolean(s.isVerified)).length,
    [students]
  );

  const navTabs: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'posts', label: 'Posts & Reels', icon: <FileText className="w-4 h-4" /> },
    { id: 'students', label: 'Students & Roles', icon: <Users className="w-4 h-4" /> },
    { id: 'announcements', label: 'Notices', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'videos', label: 'Video Storage', icon: <HardDrive className="w-4 h-4" /> },
  ];

  const renderEngagementDrawer = (p: CampusPost) => (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-800">Quick Add:</span>
        <button
          type="button"
          disabled={engagementBusy}
          onClick={() => void handleApplyEngagementAdmin(p.id, 25, 0)}
          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E6EB] hover:border-[#1877F2] hover:text-[#1877F2] text-xs font-semibold text-[#050505] transition-colors"
        >
          +25 Likes
        </button>
        <button
          type="button"
          disabled={engagementBusy}
          onClick={() => void handleApplyEngagementAdmin(p.id, 100, 0)}
          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E6EB] hover:border-[#1877F2] hover:text-[#1877F2] text-xs font-semibold text-[#050505] transition-colors"
        >
          +100 Likes
        </button>
        <button
          type="button"
          disabled={engagementBusy}
          onClick={() => void handleApplyEngagementAdmin(p.id, 0, 500)}
          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E6EB] hover:border-[#31A24C] hover:text-[#31A24C] text-xs font-semibold text-[#050505] transition-colors"
        >
          +500 Views
        </button>
        <button
          type="button"
          disabled={engagementBusy}
          onClick={() => void handleApplyEngagementAdmin(p.id, 0, 2000)}
          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E6EB] hover:border-[#31A24C] hover:text-[#31A24C] text-xs font-semibold text-[#050505] transition-colors"
        >
          +2K Views
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="text-[11px] font-semibold text-[#65676B]">
          Likes:
          <input
            type="number"
            min={0}
            max={100000}
            value={addLikesInput}
            onChange={(e) => setAddLikesInput(e.target.value)}
            className="ml-1.5 w-20 h-8 px-2 rounded-lg border border-[#E4E6EB] bg-white text-xs font-mono-tabular focus:outline-none focus:border-[#1877F2]"
          />
        </label>
        <label className="text-[11px] font-semibold text-[#65676B]">
          Views:
          <input
            type="number"
            min={0}
            max={1000000}
            value={addViewsInput}
            onChange={(e) => setAddViewsInput(e.target.value)}
            className="ml-1.5 w-24 h-8 px-2 rounded-lg border border-[#E4E6EB] bg-white text-xs font-mono-tabular focus:outline-none focus:border-[#1877F2]"
          />
        </label>
        <button
          type="button"
          disabled={engagementBusy}
          onClick={() =>
            void handleApplyEngagementAdmin(
              p.id,
              Number(addLikesInput) || 0,
              Number(addViewsInput) || 0
            )
          }
          className="h-8 px-3.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] disabled:opacity-50 inline-flex items-center gap-1 transition-colors"
        >
          {engagementBusy && <Loader2 className="w-3 h-3 animate-spin" />}
          Apply
        </button>
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6"
          onClick={onClose}
        >
          {!isUnlocked ? (
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50/70">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E7F3FF] text-[#1877F2] flex items-center justify-center shrink-0">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#050505]">
                      Campus Admin Console
                    </h2>
                    <p className="text-xs text-[#65676B]">
                      <span className="font-mono-tabular">Alt + Shift + A</span> ·{' '}
                      <span className="font-mono-tabular">Ctrl + Alt + A</span> · Tap Logo 3x
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin unlock"
                  className="w-9 h-9 rounded-xl text-[#65676B] hover:bg-[#E4E6EB]/70 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6">
                {statusLoading ? (
                  <div className="py-8 flex items-center justify-center gap-2 text-sm text-[#65676B]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                    Checking security configuration...
                  </div>
                ) : !serverApiAvailable ? (
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                      This static deployment does not run the local Node admin server, so Admin
                      access is verified automatically via your Campus Admin Google account (no
                      passcode needed).
                    </div>
                    <div className="p-3 rounded-xl bg-[#F0F2F5] border border-[#E4E6EB] text-xs text-[#65676B]">
                      Signed in as <span className="font-semibold text-[#050505]">{user.email}</span>.
                      Ask an existing Campus Admin to grant your account admin access, or sign in
                      with the primary admin Google account.
                    </div>
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleUnlockOrBootstrap} className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-[#F0F2F5]/80 border border-[#E4E6EB] text-xs text-[#65676B] leading-relaxed">
                      {statusMode === 'needs_setup'
                        ? 'First-time setup: enter your desired admin passcode below to save it securely on the server and unlock the console.'
                        : 'Enter your campus admin passcode to unlock moderation, boosting, likes/views controls, announcements, and storage tools.'}
                    </div>

                    {authError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                        {authError}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="admin-passcode-input"
                        className="block text-xs font-semibold text-[#050505] mb-1.5"
                      >
                        {statusMode === 'needs_setup'
                          ? 'Set Admin Passcode'
                          : 'Admin Passcode'}
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#65676B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="admin-passcode-input"
                          type="password"
                          autoFocus
                          required
                          minLength={3}
                          value={passcode}
                          onChange={(e) => setPasscode(e.target.value)}
                          placeholder="Enter passcode..."
                          className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E4E6EB] text-sm text-[#050505] focus:outline-none focus:border-[#1877F2]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 rounded-xl border border-[#E4E6EB] text-sm font-medium text-[#050505] hover:bg-[#F0F2F5]"
                      >
                        Cancel
                      </button>
                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.96 }}
                        disabled={unlocking}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold disabled:opacity-60 transition-colors"
                      >
                        {unlocking ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-white" />
                        )}
                        {statusMode === 'needs_setup' ? 'Save & Unlock' : 'Unlock Console'}
                      </motion.button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-6xl h-[88vh] bg-[#F0F2F5] border border-[#E4E6EB] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Admin Top Header */}
              <header className="px-5 py-3.5 bg-white border-b border-[#E4E6EB] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl overflow-hidden bg-[#003DFF] shrink-0 flex items-center justify-center shadow-xs">
                    <img
                      src={CAMPUS_LOGO_PATH}
                      alt="MISC Students Book"
                      className="w-full h-full object-cover scale-[1.14]"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#050505] truncate">
                        MISC Admin Console
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#31A24C] text-[11px] font-semibold border border-emerald-200 whitespace-nowrap">
                        Unlocked
                      </span>
                    </div>
                    <p className="text-xs text-[#65676B] truncate">
                      Signed in as {currentStudent.fullName} ({user.email})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onAdminTokenChange(null);
                      setFirestoreUnlocked(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Lock
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close admin panel"
                    className="w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </header>

              {!isFirestoreAdmin && (
                <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 flex items-center gap-2 shrink-0">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Read-only Firestore mode: your Google account ({user.email}) is not registered
                    in Firestore Admins yet. Server video storage controls remain active.
                  </span>
                </div>
              )}

              {actionError && (
                <div className="mx-5 mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F] flex items-center justify-between gap-2 shrink-0">
                  <span>{actionError}</span>
                  <button
                    type="button"
                    onClick={() => setActionError(null)}
                    className="font-semibold underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Body: Left Rail + Main Workspace */}
              <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
                <aside className="md:w-56 bg-white border-b md:border-b-0 md:border-r border-[#E4E6EB] p-2 md:p-3 flex md:flex-col gap-1 overflow-x-auto no-scrollbar shrink-0">
                  {navTabs.map((tab) => {
                    const active = section === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSection(tab.id)}
                        className={`relative px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2.5 whitespace-nowrap transition-colors ${
                          active
                            ? 'text-[#1877F2]'
                            : 'text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="admin-nav-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#E7F3FF]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-2.5">
                          {tab.icon}
                          <span>{tab.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </aside>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
                  <AnimatePresence mode="wait">
                    {section === 'overview' && (
                      <motion.div
                        key="overview"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-5"
                      >
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                          {[
                            {
                              label: 'Total Students',
                              value: students.length,
                              sub: `${gradeDistribution.length} grade groups`,
                              icon: <Users className="w-4 h-4 text-[#1877F2]" />,
                            },
                            {
                              label: 'Posts & Photos',
                              value: posts.filter((p) => p.kind !== 'reel').length,
                              sub: `${boostedCount} boosted to top`,
                              icon: <FileText className="w-4 h-4 text-[#1877F2]" />,
                            },
                            {
                              label: 'Video Reels',
                              value: posts.filter((p) => p.kind === 'reel').length,
                              sub: `${(totalVideoBytes / (1024 * 1024)).toFixed(1)} MB stored`,
                              icon: <Clapperboard className="w-4 h-4 text-[#31A24C]" />,
                            },
                            {
                              label: 'Views & Reach',
                              value: totalViewsCount,
                              sub: `${totalEngagements} total engagements`,
                              icon: <Activity className="w-4 h-4 text-[#1877F2]" />,
                            },
                          ].map((kpi) => (
                            <div
                              key={kpi.label}
                              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 shadow-xs"
                            >
                              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                                <span>{kpi.label}</span>
                                {kpi.icon}
                              </div>
                              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 font-mono-tabular">
                                {kpi.value}
                              </p>
                              <p className="text-[11px] text-slate-500 font-mono-tabular">
                                {kpi.sub}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                            <h3 className="font-display text-base font-bold text-slate-900">
                              Students by Class / Grade
                            </h3>
                            {gradeDistribution.length === 0 ? (
                              <p className="text-xs text-slate-500">No student profiles yet.</p>
                            ) : (
                              <div className="space-y-3">
                                {gradeDistribution.map(([grade, count]) => {
                                  const pct = Math.round(
                                    (count / Math.max(students.length, 1)) * 100
                                  );
                                  return (
                                    <div key={grade} className="space-y-1">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-slate-800">
                                          {grade}
                                        </span>
                                        <span className="font-mono-tabular text-slate-500">
                                          {count} ({pct}%)
                                        </span>
                                      </div>
                                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                        <motion.div
                                          initial={{ width: 0 }}
                                          animate={{ width: `${pct}%` }}
                                          transition={{ duration: 0.45, ease: 'easeOut' }}
                                          className="h-full rounded-full bg-gradient-to-r from-[#1877F2] to-[#4599FF]"
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          <div className="bg-white border border-[#E4E6EB] rounded-2xl p-5 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-base font-bold text-[#050505]">
                                Latest Campus Posts
                              </h3>
                              <button
                                type="button"
                                onClick={() => setSection('posts')}
                                className="text-xs font-semibold text-[#1877F2] hover:underline whitespace-nowrap"
                              >
                                Manage Boost &amp; Likes
                              </button>
                            </div>
                            <div className="divide-y divide-slate-100">
                              {posts.slice(0, 5).map((p) => (
                                <div
                                  key={p.id}
                                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <p className="text-xs font-semibold text-[#050505] truncate">
                                        {p.authorName}{' '}
                                        <span className="font-normal text-[#65676B]">
                                          ({p.kind})
                                        </span>
                                      </p>
                                      {p.isBoosted && (
                                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                          <Zap className="w-2.5 h-2.5 fill-amber-600" />
                                          Boosted
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-[#65676B] truncate">
                                      {p.caption || 'Media upload'} ·{' '}
                                      <span className="font-mono-tabular text-[#65676B]">
                                        {p.likesCount} likes · {p.viewsCount || 0} views
                                      </span>
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      disabled={!isFirestoreAdmin || boostingPostId === p.id}
                                      onClick={() => void handleToggleBoostAdmin(p)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                                        p.isBoosted
                                          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                                          : 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white'
                                      }`}
                                    >
                                      <Rocket className="w-3 h-3" />
                                      {p.isBoosted ? 'Unboost' : 'Boost'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!isFirestoreAdmin}
                                      onClick={() => {
                                        setSection('posts');
                                        setEngagementPostId(p.id);
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[#050505] text-[11px] font-semibold disabled:opacity-40"
                                    >
                                      <Plus className="w-3 h-3" />
                                      Likes/Views
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!isFirestoreAdmin || deletingPostId === p.id}
                                      onClick={() => void handleDeletePostAdmin(p)}
                                      aria-label="Delete post"
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E41E3F] text-[11px] font-semibold transition-colors disabled:opacity-40"
                                    >
                                      {deletingPostId === p.id ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Trash2 className="w-3 h-3" />
                                      )}
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {section === 'posts' && (
                      <motion.div
                        key="posts"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="bg-white border border-[#E4E6EB] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="relative flex-1">
                            <Search className="w-4 h-4 text-[#65676B] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="search"
                              value={postQuery}
                              onChange={(e) => setPostQuery(e.target.value)}
                              placeholder="Filter posts by author, School ID, or caption..."
                              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E4E6EB] text-sm focus:outline-none focus:border-[#1877F2]"
                            />
                          </div>
                          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 shrink-0">
                            {(['all', 'photo', 'reel', 'text'] as const).map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setPostKindFilter(k)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                                  postKindFilter === k
                                    ? 'bg-white text-slate-900 shadow-xs'
                                    : 'text-slate-600'
                                }`}
                              >
                                {k}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                          {filteredPosts.length === 0 ? (
                            <div className="p-10 text-center text-xs text-slate-500">
                              No posts match your filter yet. Create a photo or reel first, or clear the search filter.
                            </div>
                          ) : (
                            <>
                              {/* Mobile Responsive Cards */}
                              <div className="md:hidden divide-y divide-slate-100">
                            {filteredPosts.map((p) => {
                              const isEditingStats = engagementPostId === p.id;
                              return (
                                <div
                                  key={p.id}
                                  className={`p-4 space-y-3 ${
                                    p.isBoosted ? 'bg-amber-50/40' : ''
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-slate-900 truncate">
                                        {p.authorName}
                                      </p>
                                      <p className="text-[11px] font-mono-tabular text-slate-500">
                                        {p.authorSchoolId} · {formatRelativeTime(p.createdAt)}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold capitalize">
                                        {p.kind}
                                      </span>
                                      {p.isBoosted && (
                                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                                          <Zap className="w-3 h-3 fill-amber-600" />
                                          Boosted
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <p className="text-xs text-slate-700 line-clamp-2">
                                    {p.caption || 'No caption'}
                                  </p>

                                  <div className="flex items-center gap-3 text-xs font-mono-tabular text-[#65676B]">
                                    <span className="inline-flex items-center gap-1 text-[#1877F2] font-semibold">
                                      <Heart className="w-3.5 h-3.5" />
                                      {p.likesCount}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[#050505] font-semibold">
                                      <Eye className="w-3.5 h-3.5" />
                                      {p.viewsCount || 0}
                                    </span>
                                    <span className="text-[#65676B]">
                                      {p.commentsCount}C · {p.sharesCount}S
                                    </span>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      disabled={!isFirestoreAdmin || boostingPostId === p.id}
                                      onClick={() => void handleToggleBoostAdmin(p)}
                                      className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 ${
                                        p.isBoosted
                                          ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                                          : 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white'
                                      }`}
                                    >
                                      {boostingPostId === p.id ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <Rocket className="w-3.5 h-3.5" />
                                      )}
                                      {p.isBoosted ? 'Unboost' : 'Boost'}
                                    </button>

                                    <button
                                      type="button"
                                      disabled={!isFirestoreAdmin}
                                      onClick={() =>
                                        setEngagementPostId(isEditingStats ? null : p.id)
                                      }
                                      className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 ${
                                        isEditingStats
                                          ? 'bg-[#1877F2] text-white'
                                          : 'bg-[#F0F2F5] text-[#050505] hover:bg-[#E4E6EB]'
                                      }`}
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      Likes / Views
                                    </button>

                                    <button
                                      type="button"
                                      disabled={!isFirestoreAdmin || deletingPostId === p.id}
                                      onClick={() => void handleDeletePostAdmin(p)}
                                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs text-[#E41E3F] hover:bg-rose-50 font-semibold disabled:opacity-40 ml-auto"
                                    >
                                      {deletingPostId === p.id ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <Trash2 className="w-3.5 h-3.5" />
                                      )}
                                      Delete
                                    </button>
                                  </div>

                                  {isEditingStats && (
                                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                      {renderEngagementDrawer(p)}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Desktop Table */}
                          <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                  <th className="py-3 px-4">Author</th>
                                  <th className="py-3 px-4">Type</th>
                                  <th className="py-3 px-4">Content</th>
                                  <th className="py-3 px-4">Stats</th>
                                  <th className="py-3 px-4 text-right">Boost &amp; Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredPosts.map((p) => {
                                  const isEditingStats = engagementPostId === p.id;
                                  return (
                                    <React.Fragment key={p.id}>
                                      <tr
                                        className={`hover:bg-slate-50/70 ${
                                          p.isBoosted ? 'bg-amber-50/35' : ''
                                        }`}
                                      >
                                        <td className="py-3 px-4 whitespace-nowrap">
                                          <p className="font-semibold text-slate-900">
                                            {p.authorName}
                                          </p>
                                          <p className="text-[11px] font-mono-tabular text-slate-500">
                                            {p.authorSchoolId}
                                          </p>
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap">
                                          <div className="flex items-center gap-1.5">
                                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold capitalize">
                                              {p.kind}
                                            </span>
                                            {p.isBoosted && (
                                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold">
                                                <Zap className="w-3 h-3 fill-amber-600" />
                                                Boosted
                                              </span>
                                            )}
                                          </div>
                                        </td>
                                        <td className="py-3 px-4 max-w-xs">
                                          <p className="text-slate-700 truncate">
                                            {p.caption || 'No caption'}
                                          </p>
                                          <p className="text-[11px] text-slate-400 font-mono-tabular">
                                            {formatRelativeTime(p.createdAt)}
                                          </p>
                                        </td>
                                        <td className="py-3 px-4 whitespace-nowrap font-mono-tabular text-[#65676B]">
                                          <div className="flex items-center gap-2.5">
                                            <span className="inline-flex items-center gap-1 text-[#1877F2] font-semibold">
                                              <Heart className="w-3 h-3" />
                                              {p.likesCount}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[#050505] font-semibold">
                                              <Eye className="w-3 h-3" />
                                              {p.viewsCount || 0}
                                            </span>
                                            <span className="text-[#65676B]">
                                              {p.commentsCount}C · {p.sharesCount}S
                                            </span>
                                          </div>
                                        </td>
                                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                                          <button
                                            type="button"
                                            disabled={!isFirestoreAdmin || boostingPostId === p.id}
                                            onClick={() => void handleToggleBoostAdmin(p)}
                                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-40 ${
                                              p.isBoosted
                                                ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                                                : 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white'
                                            }`}
                                          >
                                            {boostingPostId === p.id ? (
                                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                              <Rocket className="w-3.5 h-3.5" />
                                            )}
                                            {p.isBoosted ? 'Unboost' : 'Boost'}
                                          </button>

                                          <button
                                            type="button"
                                            disabled={!isFirestoreAdmin}
                                            onClick={() =>
                                              setEngagementPostId(isEditingStats ? null : p.id)
                                            }
                                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-40 ${
                                              isEditingStats
                                                ? 'bg-[#1877F2] text-white'
                                                : 'bg-[#F0F2F5] text-[#050505] hover:bg-[#E4E6EB]'
                                            }`}
                                          >
                                            <Plus className="w-3.5 h-3.5" />
                                            Likes / Views
                                          </button>

                                          <button
                                            type="button"
                                            disabled={!isFirestoreAdmin || deletingPostId === p.id}
                                            onClick={() => void handleDeletePostAdmin(p)}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#E41E3F] hover:bg-rose-50 font-semibold disabled:opacity-40"
                                          >
                                            {deletingPostId === p.id ? (
                                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                            ) : (
                                              <Trash2 className="w-3.5 h-3.5" />
                                            )}
                                            Delete
                                          </button>
                                        </td>
                                      </tr>

                                      {isEditingStats && (
                                        <tr className="bg-slate-50">
                                          <td colSpan={5} className="px-4 py-3.5">
                                            {renderEngagementDrawer(p)}
                                          </td>
                                        </tr>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {section === 'students' && (
                      <motion.div
                        key="students"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="search"
                              value={studentQuery}
                              onChange={(e) => setStudentQuery(e.target.value)}
                              placeholder="Search students by name, @username, School ID, or class..."
                              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E4E6EB] text-sm focus:outline-none focus:border-[#1877F2]"
                            />
                          </div>
                          <div className="flex items-center gap-3 text-xs font-mono-tabular text-[#65676B] shrink-0">
                            <span className="inline-flex items-center gap-1 text-[#1877F2] font-semibold">
                              <VerifiedBadge size="xs" />
                              {verifiedCount} verified
                            </span>
                            <span>·</span>
                            <span>{filteredStudents.length} students</span>
                          </div>
                        </div>

                        <div className="bg-white border border-[#E4E6EB] rounded-2xl overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-[#E4E6EB] bg-[#F0F2F5]/70 text-[11px] font-semibold uppercase tracking-wider text-[#65676B]">
                                  <th className="py-3 px-4">Student</th>
                                  <th className="py-3 px-4">School ID</th>
                                  <th className="py-3 px-4">Class</th>
                                  <th className="py-3 px-4">Posts</th>
                                  <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 text-xs">
                                {filteredStudents.map((s) => {
                                  const isAdmin =
                                    adminUidSet.has(s.uid) ||
                                    (s.uid === user.uid && user.email === 'alfahmid49@gmail.com');
                                  const isPromoting = promotingUid === s.uid;
                                  const isVerifyBusy = verifyBusyUid === s.uid;
                                  return (
                                    <React.Fragment key={s.uid}>
                                      <tr className="hover:bg-[#F0F2F5]/50">
                                        <td className="py-3 px-4 whitespace-nowrap">
                                          <div className="flex items-center gap-2.5">
                                            <AssetImage
                                              src={s.avatarUrl}
                                              alt={s.fullName}
                                              className="w-8 h-8 rounded-full object-cover border border-[#E4E6EB]"
                                            />
                                            <div>
                                              <p className="font-semibold text-[#050505] inline-flex items-center gap-1">
                                                <span>{s.fullName}</span>
                                                {s.isVerified && <VerifiedBadge size="xs" />}
                                              </p>
                                              <div className="flex items-center gap-1.5">
                                                {s.username && (
                                                  <span className="text-[10px] font-mono-tabular text-[#65676B]">
                                                    @{s.username}
                                                  </span>
                                                )}
                                                {isAdmin && (
                                                  <span className="text-[10px] font-semibold text-[#1877F2]">
                                                    Campus Admin
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-3 px-4 font-mono-tabular text-[#65676B] whitespace-nowrap">
                                          {s.schoolId}
                                        </td>
                                        <td className="py-3 px-4 text-[#65676B] whitespace-nowrap">
                                          {s.gradeClass}
                                          {s.section ? ` · ${s.section}` : ''}
                                        </td>
                                        <td className="py-3 px-4 font-mono-tabular text-[#050505] whitespace-nowrap">
                                          {s.postsCount}
                                        </td>
                                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                                          {isFirestoreAdmin && (
                                            <button
                                              type="button"
                                              disabled={isVerifyBusy}
                                              onClick={() => void handleToggleVerified(s)}
                                              title={
                                                s.isVerified
                                                  ? 'Remove verified badge'
                                                  : 'Add verified badge'
                                              }
                                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-50 ${
                                                s.isVerified
                                                  ? 'bg-[#1877F2] text-white hover:bg-[#166FE5]'
                                                  : 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white'
                                              }`}
                                            >
                                              {isVerifyBusy ? (
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                              ) : (
                                                <BadgeCheck className="w-3.5 h-3.5" />
                                              )}
                                              <span>
                                                {s.isVerified ? 'Verified' : 'Verify'}
                                              </span>
                                            </button>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => {
                                              onOpenStudentProfile(s);
                                              onClose();
                                            }}
                                            className="px-2.5 py-1.5 rounded-lg border border-[#E4E6EB] text-[#050505] font-semibold hover:bg-[#F0F2F5]"
                                          >
                                            Profile
                                          </button>
                                          {isFirestoreAdmin &&
                                            s.uid !== user.uid &&
                                            (adminUidSet.has(s.uid) ? (
                                              <button
                                                type="button"
                                                disabled={roleBusyUid === s.uid}
                                                onClick={() =>
                                                  void handleRevokeAdmin(s.uid, s.fullName)
                                                }
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-[#E41E3F] font-semibold hover:bg-rose-100"
                                              >
                                                <ShieldOff className="w-3.5 h-3.5" />
                                                Revoke
                                              </button>
                                            ) : (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setPromotingUid(isPromoting ? null : s.uid);
                                                  setPromoteEmail('');
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E7F3FF] text-[#1877F2] font-semibold hover:bg-[#1877F2] hover:text-white transition-colors"
                                              >
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                                Make Admin
                                              </button>
                                            ))}
                                        </td>
                                      </tr>
                                      {isPromoting && (
                                        <tr className="bg-[#E7F3FF]/50">
                                          <td colSpan={5} className="px-4 py-3">
                                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                              <input
                                                type="email"
                                                value={promoteEmail}
                                                onChange={(e) => setPromoteEmail(e.target.value)}
                                                placeholder={`Enter ${s.fullName}'s Google email...`}
                                                className="flex-1 h-9 px-3 rounded-lg border border-[#E4E6EB] bg-white text-xs focus:outline-none focus:border-[#1877F2]"
                                              />
                                              <button
                                                type="button"
                                                disabled={
                                                  !promoteEmail.trim() || roleBusyUid === s.uid
                                                }
                                                onClick={() => void handleGrantAdmin(s)}
                                                className="h-9 px-3.5 rounded-lg bg-[#1877F2] text-white text-xs font-semibold hover:bg-[#166FE5] disabled:opacity-50 transition-colors"
                                              >
                                                Confirm Admin
                                              </button>
                                            </div>
                                          </td>
                                        </tr>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {section === 'announcements' && (
                      <motion.div
                        key="announcements"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
                      >
                        <form
                          onSubmit={handlePublishAnnouncement}
                          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
                        >
                          <h3 className="font-display text-base font-bold text-slate-900">
                            Publish Campus Notice
                          </h3>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Notice Title
                            </label>
                            <input
                              type="text"
                              required
                              maxLength={SCHEMA_LIMITS.announcementTitleMax}
                              value={annTitle}
                              onChange={(e) => setAnnTitle(e.target.value)}
                              placeholder="e.g., Science Fair Registration"
                              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Priority
                            </label>
                            <select
                              value={annPriority}
                              onChange={(e) =>
                                setAnnPriority(e.target.value as AnnouncementPriority)
                              }
                              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                            >
                              <option value="info">Campus Info</option>
                              <option value="event">Upcoming Event</option>
                              <option value="urgent">Urgent Notice</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Message
                            </label>
                            <textarea
                              rows={4}
                              required
                              maxLength={SCHEMA_LIMITS.announcementMessageMax}
                              value={annMessage}
                              onChange={(e) => setAnnMessage(e.target.value)}
                              placeholder="Write the official message shown on the student feed..."
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={!isFirestoreAdmin || annSubmitting}
                            className="w-full h-10 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors"
                          >
                            {annSubmitting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Plus className="w-4 h-4" />
                            )}
                            Publish Notice
                          </button>
                        </form>

                        <div className="lg:col-span-7 bg-white border border-[#E4E6EB] rounded-2xl p-5 space-y-3">
                          <h3 className="font-display text-base font-bold text-[#050505]">
                            Active Notices ({announcements.length})
                          </h3>
                          {announcements.length === 0 ? (
                            <p className="text-xs text-[#65676B] py-8 text-center">
                              No announcements posted yet.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {announcements.map((a) => (
                                <div
                                  key={a.id}
                                  className="p-4 rounded-xl border border-[#E4E6EB] bg-[#F0F2F5]/60 flex items-start justify-between gap-3"
                                >
                                  <div className="min-w-0 space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                                          a.priority === 'urgent'
                                            ? 'bg-rose-100 text-[#E41E3F]'
                                            : a.priority === 'event'
                                              ? 'bg-emerald-100 text-[#31A24C]'
                                              : 'bg-[#E7F3FF] text-[#1877F2]'
                                        }`}
                                      >
                                        {a.priority}
                                      </span>
                                      <h4 className="text-sm font-bold text-[#050505] truncate">
                                        {a.title}
                                      </h4>
                                    </div>
                                    <p className="text-xs text-[#65676B] leading-relaxed">
                                      {a.message}
                                    </p>
                                    <p className="text-[11px] text-[#65676B]">
                                      By {a.authorName} · {formatRelativeTime(a.createdAt)}
                                    </p>
                                  </div>
                                  {isFirestoreAdmin && (
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteAnnouncement(a.id)}
                                      aria-label="Delete announcement"
                                      className="p-2 rounded-lg text-[#65676B] hover:text-[#E41E3F] hover:bg-rose-50 shrink-0"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {section === 'videos' && (
                      <motion.div
                        key="videos"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-4"
                      >
                        <div className="bg-white border border-[#E4E6EB] rounded-2xl p-4 flex items-center justify-between gap-3">
                          <div>
                            <h3 className="font-display text-base font-bold text-[#050505]">
                              Uploaded Reel Storage
                            </h3>
                            <p className="text-xs text-[#65676B] font-mono-tabular">
                              {videos.length} files ·{' '}
                              {(totalVideoBytes / (1024 * 1024)).toFixed(2)} MB total
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => adminToken && void loadServerVideos(adminToken)}
                            className="px-3.5 py-2 rounded-xl border border-[#E4E6EB] text-xs font-semibold text-[#050505] hover:bg-[#F0F2F5]"
                          >
                            Refresh
                          </button>
                        </div>

                        <div className="bg-white border border-[#E4E6EB] rounded-2xl overflow-hidden">
                          {!serverApiAvailable || !adminToken ? (
                            <div className="py-12 px-6 text-center text-xs text-[#65676B] max-w-md mx-auto leading-relaxed">
                              Direct server video storage is only available when the Express server
                              backend is running. All Firestore moderation tools (Post Boost, Likes
                              &amp; Views, Notices, and Student Roles) work normally here.
                            </div>
                          ) : videosLoading ? (
                            <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#65676B]">
                              <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                              Loading video storage...
                            </div>
                          ) : videos.length === 0 ? (
                            <div className="py-12 text-center text-xs text-[#65676B]">
                              No direct video uploads stored on server yet.
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-[#E4E6EB] bg-[#F0F2F5]/70 text-[11px] font-semibold uppercase tracking-wider text-[#65676B]">
                                    <th className="py-3 px-4">Video ID</th>
                                    <th className="py-3 px-4">MIME Type</th>
                                    <th className="py-3 px-4">Size</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Uploaded</th>
                                    <th className="py-3 px-4 text-right">Action</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                  {videos.map((v) => (
                                    <tr key={v.id} className="hover:bg-[#F0F2F5]/50">
                                      <td className="py-3 px-4 font-mono-tabular text-[#050505]">
                                        {v.id}
                                      </td>
                                      <td className="py-3 px-4 font-mono-tabular text-[#65676B]">
                                        {v.mimeType}
                                      </td>
                                      <td className="py-3 px-4 font-mono-tabular text-[#050505]">
                                        {((v.size || 0) / (1024 * 1024)).toFixed(2)} MB
                                      </td>
                                      <td className="py-3 px-4">
                                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#31A24C] font-semibold capitalize">
                                          {v.status}
                                        </span>
                                      </td>
                                      <td className="py-3 px-4 font-mono-tabular text-[#65676B]">
                                        {formatRelativeTime(v.createdAt)}
                                      </td>
                                      <td className="py-3 px-4 text-right">
                                        <button
                                          type="button"
                                          disabled={deletingVideoId === v.id}
                                          onClick={() => void handleDeleteVideoAdmin(v.id)}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[#E41E3F] hover:bg-rose-50 font-semibold disabled:opacity-40"
                                        >
                                          {deletingVideoId === v.id ? (
                                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                          ) : (
                                            <Trash2 className="w-3.5 h-3.5" />
                                          )}
                                          Delete File
                                        </button>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
