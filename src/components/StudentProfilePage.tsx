import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  GraduationCap,
  IdCard,
  Info,
  Link2,
  Loader2,
  LogOut,
  Pencil,
  Trash2,
  UserMinus,
  X,
} from 'lucide-react';
import {
  CampusPost,
  FollowRecord,
  Friendship,
  PostKind,
  ReactionType,
  SCHEMA_LIMITS,
  StudentProfile,
} from '../types/campus';
import { getTimestampMillis, updateStudentProfile } from '../lib/campusService';
import { getReadableErrorMessage } from '../lib/firebase';
import { loadMediaAssetUrl, uploadImageAsset } from '../lib/mediaPipeline';
import { AssetImage } from './AssetImage';
import { PostCard } from './PostCard';
import { MediaRenderer } from './MediaRenderer';
import { PWAInstallButton } from './PWAInstallButton';
import { CropMode, ImageCropModal } from './ImageCropModal';
import { VerifiedBadge } from './VerifiedBadge';
import { AppleEmojiText } from './AppleEmoji';
import {
  FbAddFriendIcon,
  FbFollowIcon,
  FbFollowingIcon,
  FbFriendsCheckIcon,
  FbFriendsIcon,
  FbMessengerIcon,
  FbReelsIcon,
} from './FacebookIcons';

type ProfileSubTab = 'posts' | 'about' | 'photos' | 'reels' | 'friends' | 'followers';

interface StudentProfilePageProps {
  profile: StudentProfile;
  currentUid: string;
  isAdmin?: boolean;
  isOnline?: boolean;
  studentPosts: CampusPost[];
  allStudents: StudentProfile[];
  friendships: Friendship[];
  follows?: FollowRecord[];
  followingUids?: Set<string>;
  userReactions: Record<string, ReactionType>;
  savedPostIds: Set<string>;
  onBack: () => void;
  onProfileUpdated: (updated: StudentProfile) => void;
  onSignOut: () => Promise<void>;
  onOpenCreate: (kind: PostKind) => void;
  onOpenAuthor: (uid: string) => void;
  onOpenGroup?: (groupId: string) => void;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onToggleSave: (postId: string) => Promise<void>;
  onOpenComments: (post: CampusPost) => void;
  onOpenReactions?: (post: CampusPost) => void;
  onOpenShare: (post: CampusPost) => void;
  onUpdateCaption: (postId: string, caption: string) => Promise<void>;
  onDeletePost: (post: CampusPost) => Promise<void>;
  onLightboxImage: (src: string, title: string, post?: CampusPost) => void;
  onSendFriendRequest: (targetUid: string) => Promise<void>;
  onAcceptFriendRequest: (friendship: Friendship) => Promise<void>;
  onRemoveFriendship: (pairId: string) => Promise<void>;
  onToggleFollow?: (target: StudentProfile) => Promise<void>;
  onMessageStudent?: (student: StudentProfile) => void;
}

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({
  profile,
  currentUid,
  isAdmin = false,
  isOnline = false,
  studentPosts,
  allStudents,
  friendships,
  follows = [],
  followingUids,
  userReactions,
  savedPostIds,
  onBack,
  onProfileUpdated,
  onSignOut,
  onOpenCreate,
  onOpenAuthor,
  onOpenGroup,
  onReact,
  onToggleSave,
  onOpenComments,
  onOpenReactions,
  onOpenShare,
  onUpdateCaption,
  onDeletePost,
  onLightboxImage,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRemoveFriendship,
  onToggleFollow,
  onMessageStudent,
}) => {
  const isOwnProfile = profile.uid === currentUid;
  const [subTab, setSubTab] = useState<ProfileSubTab>('posts');
  const [followViewMode, setFollowViewMode] = useState<'followers' | 'following'>('followers');
  const [editOpen, setEditOpen] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [inlineBio, setInlineBio] = useState(profile.bio);
  const [savingBio, setSavingBio] = useState(false);
  const [copiedProfileLink, setCopiedProfileLink] = useState(false);

  const [fullName, setFullName] = useState(profile.fullName);
  const [username, setUsername] = useState(profile.username || '');
  const [schoolId, setSchoolId] = useState(profile.schoolId);
  const [gradeClass, setGradeClass] = useState(profile.gradeClass);
  const [section, setSection] = useState(profile.section);
  const [bio, setBio] = useState(profile.bio);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState<'avatar' | 'cover' | null>(null);
  const [cropRequest, setCropRequest] = useState<{ target: CropMode; file: File } | null>(null);
  const [friendBusy, setFriendBusy] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [busyFollowUid, setBusyFollowUid] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const studentsByUid = useMemo(() => {
    const map: Record<string, StudentProfile> = {};
    allStudents.forEach((s) => {
      map[s.uid] = s;
    });
    return map;
  }, [allStudents]);

  const friendship = useMemo(() => {
    if (isOwnProfile) return undefined;
    return friendships.find((f) => f.users.includes(profile.uid) && f.users.includes(currentUid));
  }, [friendships, profile.uid, currentUid, isOwnProfile]);

  const acceptedFriends = useMemo(() => {
    const uids = new Set(
      friendships
        .filter((f) => f.status === 'accepted')
        .map((f) => f.users.find((u) => u !== currentUid))
        .filter((u): u is string => Boolean(u))
    );
    return allStudents.filter((s) => uids.has(s.uid));
  }, [friendships, allStudents, currentUid]);

  const isFollowingProfile = Boolean(followingUids?.has(profile.uid));

  const profileFollowers = useMemo(
    () => follows.filter((f) => f.targetUid === profile.uid),
    [follows, profile.uid]
  );

  const profileFollowing = useMemo(
    () => follows.filter((f) => f.followerUid === profile.uid),
    [follows, profile.uid]
  );

  const photoPosts = useMemo(
    () => studentPosts.filter((p) => p.kind === 'photo'),
    [studentPosts]
  );

  const reelPosts = useMemo(
    () => studentPosts.filter((p) => p.kind === 'reel'),
    [studentPosts]
  );

  const joinedLabel = useMemo(() => {
    const ms = getTimestampMillis(profile.createdAt);
    if (!ms) return 'Campus Member';
    return new Date(ms).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [profile.createdAt]);

  const openEditModal = () => {
    setFullName(profile.fullName);
    setUsername(profile.username || '');
    setSchoolId(profile.schoolId);
    setGradeClass(profile.gradeClass);
    setSection(profile.section);
    setBio(profile.bio);
    setError(null);
    setEditOpen(true);
  };

  const handleSaveInlineBio = async () => {
    setSavingBio(true);
    setError(null);
    try {
      const updated = await updateStudentProfile(profile, {
        fullName: profile.fullName,
        username: profile.username || '',
        schoolId: profile.schoolId,
        gradeClass: profile.gradeClass,
        section: profile.section,
        bio: inlineBio,
        avatarUrl: profile.avatarUrl,
        coverUrl: profile.coverUrl,
      });
      onProfileUpdated(updated);
      setEditingBio(false);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to update bio.'));
    } finally {
      setSavingBio(false);
    }
  };

  const handleShareProfileLink = async () => {
    const url = `${window.location.origin}/?student=${encodeURIComponent(profile.uid)}`;
    try {
      await navigator.clipboard?.writeText(url);
      setCopiedProfileLink(true);
      window.setTimeout(() => setCopiedProfileLink(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleOpenAssetLightbox = async (token: string | undefined, label: string) => {
    if (!token) return;
    if (token.startsWith('asset:')) {
      const url = await loadMediaAssetUrl(token.slice(6));
      if (url) onLightboxImage(url, label);
    } else {
      onLightboxImage(token, label);
    }
  };

  const handlePhotoSelect = (
    target: CropMode,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwnProfile) return;
    setError(null);
    setCropRequest({ target, file });
  };

  const handleConfirmCroppedPhoto = async (compressed: { dataUrl: string; mimeType: string }) => {
    if (!cropRequest || !isOwnProfile) return;
    const target = cropRequest.target;
    setUploadingPhoto(target);
    setError(null);
    try {
      const assetId = await uploadImageAsset(profile.uid, 'photo', compressed);
      const token = `asset:${assetId}`;
      const updated = await updateStudentProfile(profile, {
        fullName: profile.fullName,
        username: profile.username || '',
        schoolId: profile.schoolId,
        gradeClass: profile.gradeClass,
        section: profile.section,
        bio: profile.bio,
        avatarUrl: target === 'avatar' ? token : profile.avatarUrl,
        coverUrl: target === 'cover' ? token : profile.coverUrl,
      });
      onProfileUpdated(updated);
      setCropRequest(null);
    } catch (err) {
      const msg = getReadableErrorMessage(err, 'Unable to upload image.');
      setError(msg);
      throw new Error(msg);
    } finally {
      setUploadingPhoto(null);
    }
  };

  const handleRemoveCover = async () => {
    if (!isOwnProfile || !profile.coverUrl || uploadingPhoto) return;
    setUploadingPhoto('cover');
    setError(null);
    try {
      const updated = await updateStudentProfile(profile, {
        fullName: profile.fullName,
        username: profile.username || '',
        schoolId: profile.schoolId,
        gradeClass: profile.gradeClass,
        section: profile.section,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        coverUrl: '',
      });
      onProfileUpdated(updated);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to remove cover photo.'));
    } finally {
      setUploadingPhoto(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await updateStudentProfile(profile, {
        fullName,
        username,
        schoolId,
        gradeClass,
        section,
        bio,
        avatarUrl: profile.avatarUrl,
        coverUrl: profile.coverUrl,
      });
      onProfileUpdated(updated);
      setEditOpen(false);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Unable to save profile updates.'));
    } finally {
      setSaving(false);
    }
  };

  const runFriendAction = async (fn: () => Promise<void>) => {
    setFriendBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not complete friend action.'));
    } finally {
      setFriendBusy(false);
    }
  };

  const runProfileFollow = async (target: StudentProfile) => {
    if (!onToggleFollow || followBusy) return;
    setFollowBusy(true);
    setError(null);
    try {
      await onToggleFollow(target);
    } catch (err) {
      setError(getReadableErrorMessage(err, 'Could not update follow status.'));
    } finally {
      setFollowBusy(false);
    }
  };

  const tabs: { id: ProfileSubTab; label: string }[] = isOwnProfile
    ? [
        { id: 'posts', label: 'Posts' },
        { id: 'about', label: 'About' },
        { id: 'followers', label: `Followers (${profileFollowers.length})` },
        { id: 'friends', label: 'Friends' },
        { id: 'photos', label: 'Photos' },
        { id: 'reels', label: 'Reels' },
      ]
    : [
        { id: 'posts', label: 'Posts' },
        { id: 'about', label: 'About' },
        { id: 'followers', label: `Followers (${profileFollowers.length})` },
        { id: 'photos', label: 'Photos' },
        { id: 'reels', label: 'Reels' },
      ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-5xl mx-auto space-y-2.5 sm:space-y-5"
    >
      {/* Facebook Profile Header Card */}
      <div className="fb-feed-card overflow-hidden">
        {/* Back Breadcrumb Bar */}
        <div className="px-3 sm:px-4 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 min-h-[44px] sm:min-h-[38px] rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Feed
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleShareProfileLink()}
              className="inline-flex items-center gap-1 px-3 min-h-[40px] sm:min-h-[32px] rounded-lg bg-[#F0F2F5] hover:bg-[#E4E6EB] text-[11px] font-semibold text-[#050505] transition-colors"
            >
              {copiedProfileLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#31A24C]" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Copy Profile Link</span>
                  <span className="sm:hidden">Share</span>
                </>
              )}
            </button>
            <span className="text-xs font-mono-tabular text-slate-400 hidden xs:inline">{profile.schoolId}</span>
            {isOwnProfile && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="sm:hidden inline-flex items-center gap-1 px-3 min-h-[40px] rounded-lg border border-rose-200 text-[11px] font-semibold text-[#E41E3F] hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>

        {/* Cover Photo */}
        <div
          onClick={() => {
            if (profile.coverUrl) {
              void handleOpenAssetLightbox(profile.coverUrl, `${profile.fullName} · Cover Photo`);
            }
          }}
          className={`relative h-44 sm:h-72 bg-gradient-to-r from-[#1877F2] via-[#155CC2] to-[#0E3F8A] ${
            profile.coverUrl ? 'cursor-pointer' : ''
          }`}
        >
          {profile.coverUrl && (
            <AssetImage
              src={profile.coverUrl}
              alt={`${profile.fullName} cover`}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

          {isOwnProfile && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-2"
            >
              {profile.coverUrl && (
                <button
                  type="button"
                  disabled={uploadingPhoto === 'cover'}
                  onClick={() => void handleRemoveCover()}
                  aria-label="Remove cover photo"
                  title="Remove cover photo"
                  className="w-10 h-10 sm:w-auto sm:px-3 sm:h-9 rounded-lg bg-black/60 hover:bg-[#E41E3F] text-white text-xs font-semibold backdrop-blur-xs inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Remove</span>
                </button>
              )}
              <label className="px-3.5 min-h-[38px] sm:min-h-[36px] rounded-lg bg-white hover:bg-[#F0F2F5] text-[#050505] text-[13px] font-semibold shadow-md cursor-pointer inline-flex items-center gap-1.5 transition-transform active:scale-95">
                {uploadingPhoto === 'cover' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1877F2]" />
                ) : (
                  <Camera className="w-4 h-4 text-[#050505]" />
                )}
                <span>{profile.coverUrl ? 'Edit cover photo' : 'Add cover photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handlePhotoSelect('cover', e)}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Avatar + Name + Action Row */}
        <div className="px-4 sm:px-8 pb-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-5">
              <div className="relative w-28 h-28 sm:w-40 sm:h-40 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void handleOpenAssetLightbox(profile.avatarUrl, `${profile.fullName} · Profile Photo`)
                  }
                  className="w-full h-full rounded-full overflow-hidden block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1877F2]"
                >
                  <AssetImage
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-28 h-28 sm:w-40 sm:h-40 rounded-full object-cover border-4 border-white bg-white shadow-md"
                  />
                </button>
                {isOnline && (
                  <span
                    title="Online now"
                    className="absolute bottom-2 left-2 w-4 h-4 rounded-full bg-[#31A24C] border-2 border-white shadow-xs"
                  />
                )}
                {isOwnProfile && (
                  <label
                    title="Upload and crop profile picture"
                    aria-label="Upload and crop profile picture"
                    className="absolute bottom-0 right-0 sm:bottom-2 sm:right-2 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#E4E6EB] hover:bg-[#D8DADF] border-2 border-white text-[#050505] flex items-center justify-center cursor-pointer shadow-sm transition-transform active:scale-95"
                  >
                    {uploadingPhoto === 'avatar' ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#1877F2]" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoSelect('avatar', e)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="pb-1.5">
                <h1 className="font-display text-2xl sm:text-[32px] font-bold text-[#050505] leading-tight flex items-center gap-1.5 flex-wrap">
                  <span>{profile.fullName}</span>
                  {profile.isVerified && <VerifiedBadge size="md" />}
                </h1>
                {profile.username && (
                  <p className="text-xs sm:text-sm font-mono-tabular font-semibold text-[#1877F2] mt-0.5">
                    @{profile.username}
                  </p>
                )}
                <div className="text-[13px] sm:text-[15px] text-[#65676B] font-medium mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  {isOwnProfile && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSubTab('friends')}
                        className="hover:underline"
                      >
                        <span className="font-semibold text-[#050505] font-mono-tabular">
                          {acceptedFriends.length}
                        </span>{' '}
                        {acceptedFriends.length === 1 ? 'friend' : 'friends'}
                      </button>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setFollowViewMode('followers');
                      setSubTab('followers');
                    }}
                    className="hover:underline"
                  >
                    <span className="font-semibold text-[#050505] font-mono-tabular">
                      {profileFollowers.length}
                    </span>{' '}
                    {profileFollowers.length === 1 ? 'follower' : 'followers'}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setFollowViewMode('following');
                      setSubTab('followers');
                    }}
                    className="hover:underline"
                  >
                    <span className="font-semibold text-[#050505] font-mono-tabular">
                      {profileFollowing.length}
                    </span>{' '}
                    following
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>
                    <span className="font-semibold text-[#65676B] font-mono-tabular">
                      {studentPosts.length}
                    </span>{' '}
                    {studentPosts.length === 1 ? 'post' : 'posts'}
                  </span>
                </div>
              </div>
            </div>

            {/* Profile Buttons */}
            <div className="w-full sm:w-auto pb-1.5">
              {isOwnProfile ? (
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onOpenCreate('story')}
                    className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] text-white text-[13.5px] font-semibold hover:bg-[#166FE5] shadow-xs transition-colors whitespace-nowrap"
                  >
                    <Camera className="w-4 h-4" />
                    Add to story
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={openEditModal}
                    className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] text-[13.5px] font-semibold text-[#050505] transition-colors whitespace-nowrap"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit profile
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => void onSignOut()}
                    className="hidden sm:inline-flex min-h-[38px] items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E4E6EB] hover:bg-rose-50 hover:text-[#E41E3F] text-[13.5px] font-semibold text-[#050505] transition-colors whitespace-nowrap"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </motion.button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  {onToggleFollow && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={followBusy}
                      onClick={() => void runProfileFollow(profile)}
                      className={`min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${
                        isFollowingProfile
                          ? 'bg-[#E7F3FF] text-[#1877F2] hover:bg-[#DBEAFE]'
                          : 'bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]'
                      }`}
                    >
                      {isFollowingProfile ? (
                        <FbFollowingIcon className="w-4 h-4" />
                      ) : (
                        <FbFollowIcon className="w-4 h-4" />
                      )}
                      <span>{isFollowingProfile ? 'Following' : 'Follow'}</span>
                    </motion.button>
                  )}

                  {!friendship ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={friendBusy}
                      onClick={() => void runFriendAction(() => onSendFriendRequest(profile.uid))}
                      className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-50 transition-colors"
                    >
                      <FbAddFriendIcon className="w-4 h-4" />
                      Add Friend
                    </motion.button>
                  ) : friendship.status === 'accepted' ? (
                    <>
                      {onMessageStudent && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => onMessageStudent(profile)}
                          className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold transition-colors shadow-xs"
                        >
                          <FbMessengerIcon className="w-4 h-4" cutoutColor="#1877F2" />
                          Message
                        </motion.button>
                      )}
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        disabled={friendBusy}
                        onClick={() => void runFriendAction(() => onRemoveFriendship(friendship.id))}
                        className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E4E6EB] text-[#050505] hover:bg-rose-50 hover:text-[#E41E3F] text-sm font-semibold transition-colors"
                      >
                        <FbFriendsCheckIcon className="w-4 h-4" />
                        Friends
                      </motion.button>
                    </>
                  ) : friendship.recipientUid === profile.uid ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      disabled={friendBusy}
                      onClick={() => void runFriendAction(() => onRemoveFriendship(friendship.id))}
                      className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF] text-sm font-semibold transition-colors"
                    >
                      <UserMinus className="w-4 h-4" />
                      Cancel Request
                    </motion.button>
                  ) : (
                    <>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        disabled={friendBusy}
                        onClick={() => void runFriendAction(() => onAcceptFriendRequest(friendship))}
                        className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        Confirm
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        disabled={friendBusy}
                        onClick={() => void runFriendAction(() => onRemoveFriendship(friendship.id))}
                        className="min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#E4E6EB] text-[#050505] text-sm font-semibold hover:bg-[#D8DADF] transition-colors"
                      >
                        Delete
                      </motion.button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
              {error}
            </div>
          )}

          {/* Facebook Profile Sub-Navigation */}
          <div className="mt-5 pt-1 border-t border-[#E4E6EB] flex items-center gap-1 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubTab(tab.id)}
                  className={`relative px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors rounded-lg ${
                    active
                      ? 'text-[#1877F2]'
                      : 'text-[#65676B] hover:bg-[#F0F2F5] hover:text-[#050505]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="profile-subtab-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute bottom-0 left-2 right-2 h-[3px] rounded-full bg-[#1877F2]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2-Column Facebook Profile Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Intro & Photos Column */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="fb-feed-card p-4 sm:p-5 space-y-3.5">
            <h2 className="font-display text-lg font-bold text-[#050505]">Intro</h2>

            {editingBio && isOwnProfile ? (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={inlineBio}
                  onChange={(e) => setInlineBio(e.target.value)}
                  maxLength={SCHEMA_LIMITS.bioMax}
                  placeholder="Describe who you are..."
                  className="w-full px-3 py-2 rounded-xl border border-[#1877F2] text-sm text-[#050505] resize-none focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] text-[#65676B]">
                  <span>
                    {inlineBio.length}/{SCHEMA_LIMITS.bioMax}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBio(false);
                        setInlineBio(profile.bio);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#E4E6EB] text-[#050505] font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={savingBio}
                      onClick={() => void handleSaveInlineBio()}
                      className="px-3 py-1.5 rounded-lg bg-[#1877F2] text-white font-semibold disabled:opacity-60"
                    >
                      {savingBio ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {profile.bio ? (
                  <p className="text-[15px] text-[#050505] leading-relaxed text-center py-1">
                    <AppleEmojiText text={profile.bio} />
                  </p>
                ) : (
                  <p className="text-xs text-[#65676B] text-center py-1">No bio added yet.</p>
                )}
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setInlineBio(profile.bio);
                      setEditingBio(true);
                    }}
                    className="w-full h-9 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] text-[13.5px] font-semibold text-[#050505] transition-colors"
                  >
                    {profile.bio ? 'Edit bio' : 'Add bio'}
                  </button>
                )}
              </>
            )}

            <div className="space-y-2.5 pt-2.5 border-t border-[#E4E6EB] text-[14px] text-[#050505]">
              {profile.username && (
                <div className="flex items-center gap-2.5">
                  <span className="w-4 text-center font-mono-tabular font-bold text-[#1877F2] shrink-0">
                    @
                  </span>
                  <span>
                    Username <strong className="font-mono-tabular">@{profile.username}</strong>
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <IdCard className="w-4 h-4 text-[#65676B] shrink-0" />
                <span>
                  School ID <strong className="font-mono-tabular">{profile.schoolId}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-[#65676B] shrink-0" />
                <span>
                  Studies in <strong>{profile.gradeClass}</strong>
                </span>
              </div>
              {profile.section && (
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#65676B] shrink-0" />
                  <span>
                    Section <strong>{profile.section}</strong>
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2.5">
                <CalendarDays className="w-4 h-4 text-[#65676B] shrink-0" />
                <span>
                  Joined <strong>{joinedLabel}</strong>
                </span>
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={openEditModal}
                className="w-full h-9 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] text-[13.5px] font-semibold text-[#050505] transition-colors"
              >
                Edit details
              </button>
            )}
          </div>

          {photoPosts.length > 0 && (
            <div className="fb-feed-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#050505]">Photos</h2>
                <button
                  type="button"
                  onClick={() => setSubTab('photos')}
                  className="text-[13px] font-semibold text-[#1877F2] hover:bg-[#E7F3FF] px-2 py-1 rounded-md transition-colors"
                >
                  See all photos
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
                {photoPosts.slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    className="aspect-square overflow-hidden bg-slate-100 rounded-lg group/tile"
                  >
                    <div className="w-full h-full group-hover/tile:scale-[1.04] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                      <MediaRenderer
                        kind="photo"
                        mediaAssetId={p.mediaAssetId}
                        alt={p.caption || 'Photo'}
                        compact
                        onImageClick={(src) =>
                          onLightboxImage(src, `${profile.fullName} · ${profile.schoolId}`, p)
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isOwnProfile && acceptedFriends.length > 0 && (
            <div className="fb-feed-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#050505]">Friends</h2>
                  <p className="text-xs text-[#65676B] font-mono-tabular">
                    {acceptedFriends.length}{' '}
                    {acceptedFriends.length === 1 ? 'friend' : 'friends'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubTab('friends')}
                  className="text-xs font-semibold text-[#1877F2] hover:underline"
                >
                  See All Friends
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {acceptedFriends.slice(0, 6).map((f) => (
                  <button
                    key={f.uid}
                    type="button"
                    onClick={() => onOpenAuthor(f.uid)}
                    className="text-left group"
                  >
                    <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <AssetImage
                        src={f.avatarUrl}
                        alt={f.fullName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <p className="text-xs font-semibold text-slate-900 mt-1 flex items-center gap-1 min-w-0">
                      <span className="truncate">{f.fullName}</span>
                      {f.isVerified && <VerifiedBadge size="xs" />}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
          {isOwnProfile && (
            <div className="empty:hidden">
              <PWAInstallButton variant="card" />
            </div>
          )}
        </aside>

        {/* Right Timeline / Tab Content Column */}
        <section className="lg:col-span-7 space-y-4">
          {subTab === 'posts' && (
            <>
              {isOwnProfile && (
                <div className="fb-feed-card p-4 flex items-center gap-3">
                  <AssetImage
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenCreate('text')}
                    className="flex-1 text-left px-4 h-10 rounded-full bg-[#F0F2F5] hover:bg-slate-200/80 text-sm text-slate-500 transition-colors"
                  >
                    What&apos;s on your mind, {profile.fullName.split(' ')[0]}?
                  </button>
                </div>
              )}

              {studentPosts.length === 0 ? (
                <div className="fb-feed-card p-10 text-center text-sm text-slate-500">
                  No posts shared yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {studentPosts.map((post, idx) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      index={idx}
                      currentUid={currentUid}
                      isAdmin={isAdmin}
                      authorVerified={Boolean(profile.isVerified)}
                      userReaction={userReactions[post.id]}
                      isSaved={savedPostIds.has(post.id)}
                      isFollowing={Boolean(followingUids?.has(post.authorUid))}
                      onToggleFollow={
                        onToggleFollow
                          ? async (targetUid) => {
                              const target = studentsByUid[targetUid];
                              if (target) await onToggleFollow(target);
                            }
                          : undefined
                      }
                      onReact={onReact}
                      onToggleSave={onToggleSave}
                      onOpenComments={onOpenComments}
                      onOpenReactions={onOpenReactions}
                      onOpenShare={onOpenShare}
                      onUpdateCaption={onUpdateCaption}
                      onDeletePost={onDeletePost}
                      onOpenAuthor={onOpenAuthor}
                      onOpenGroup={onOpenGroup}
                      onLightboxImage={onLightboxImage}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {subTab === 'about' && (
            <div className="fb-feed-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E4E6EB] pb-3">
                <div className="flex items-center gap-2">
                  <Info className="w-5 h-5 text-[#1877F2]" />
                  <h2 className="font-display text-lg font-bold text-[#050505]">
                    About {profile.fullName.split(' ')[0]}
                  </h2>
                </div>
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="text-xs font-semibold text-[#1877F2] hover:underline"
                  >
                    Edit Info
                  </button>
                )}
              </div>

              <div className="space-y-3 text-sm text-[#050505]">
                <div className="p-3 rounded-xl bg-[#F0F2F5]/65">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#65676B] mb-1">
                    Bio
                  </p>
                  <p className="leading-relaxed">
                    {profile.bio ? (
                      <AppleEmojiText text={profile.bio} />
                    ) : (
                      <span className="text-[#65676B]">No bio added yet.</span>
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl border border-[#E4E6EB]">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#65676B]">
                      Class / Grade
                    </p>
                    <p className="font-semibold mt-0.5">{profile.gradeClass}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-[#E4E6EB]">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#65676B]">
                      Section
                    </p>
                    <p className="font-semibold mt-0.5">{profile.section || 'Not specified'}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-[#E4E6EB]">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#65676B]">
                      School ID
                    </p>
                    <p className="font-mono-tabular font-semibold mt-0.5">{profile.schoolId}</p>
                  </div>
                  <div className="p-3 rounded-xl border border-[#E4E6EB]">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#65676B]">
                      Joined MISC Book
                    </p>
                    <p className="font-semibold mt-0.5">{joinedLabel}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {subTab === 'photos' && (
            <div className="fb-feed-card p-4 sm:p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Photos ({photoPosts.length})
              </h2>
              {photoPosts.length === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No photos posted yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {photoPosts.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl overflow-hidden border border-slate-200 group/tile"
                    >
                      <div className="w-full h-full group-hover/tile:scale-[1.04] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
                        <MediaRenderer
                          kind="photo"
                          mediaAssetId={p.mediaAssetId}
                          alt={p.caption || 'Photo'}
                          compact
                          onImageClick={(src) =>
                            onLightboxImage(src, `${profile.fullName} · ${profile.schoolId}`, p)
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {subTab === 'reels' && (
            <div className="space-y-4">
              {reelPosts.length === 0 ? (
                <div className="fb-feed-card p-10 text-center space-y-2">
                  <FbReelsIcon className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm text-slate-500">No reels uploaded yet.</p>
                </div>
              ) : (
                reelPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUid={currentUid}
                    isAdmin={isAdmin}
                    authorVerified={Boolean(profile.isVerified)}
                    userReaction={userReactions[post.id]}
                    isSaved={savedPostIds.has(post.id)}
                    isFollowing={Boolean(followingUids?.has(post.authorUid))}
                    onToggleFollow={
                      onToggleFollow
                        ? async (targetUid) => {
                            const target = studentsByUid[targetUid];
                            if (target) await onToggleFollow(target);
                          }
                        : undefined
                    }
                    onReact={onReact}
                    onToggleSave={onToggleSave}
                    onOpenComments={onOpenComments}
                    onOpenReactions={onOpenReactions}
                    onOpenShare={onOpenShare}
                    onUpdateCaption={onUpdateCaption}
                    onDeletePost={onDeletePost}
                    onOpenAuthor={onOpenAuthor}
                    onOpenGroup={onOpenGroup}
                    onLightboxImage={onLightboxImage}
                  />
                ))
              )}
            </div>
          )}

          {subTab === 'followers' && (
            <div className="fb-feed-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E6EB] pb-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFollowViewMode('followers')}
                    className={`px-3.5 min-h-[38px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                      followViewMode === 'followers'
                        ? 'bg-[#E7F3FF] text-[#1877F2]'
                        : 'text-[#65676B] hover:bg-[#F0F2F5]'
                    }`}
                  >
                    Followers ({profileFollowers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFollowViewMode('following')}
                    className={`px-3.5 min-h-[38px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                      followViewMode === 'following'
                        ? 'bg-[#E7F3FF] text-[#1877F2]'
                        : 'text-[#65676B] hover:bg-[#F0F2F5]'
                    }`}
                  >
                    Following ({profileFollowing.length})
                  </button>
                </div>
              </div>

              {(() => {
                const list = followViewMode === 'followers' ? profileFollowers : profileFollowing;
                if (list.length === 0) {
                  return (
                    <div className="py-10 text-center text-sm text-[#65676B] space-y-2">
                      <FbFollowIcon className="w-7 h-7 text-[#65676B] mx-auto" />
                      <p>
                        {followViewMode === 'followers'
                          ? 'No followers yet.'
                          : `${isOwnProfile ? 'You are' : `${profile.fullName.split(' ')[0]} is`} not following anyone yet.`}
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {list.map((rec) => {
                      const peerUid = followViewMode === 'followers' ? rec.followerUid : rec.targetUid;
                      const peer = studentsByUid[peerUid];
                      const peerName = peer?.fullName || (followViewMode === 'followers' ? rec.followerName : rec.targetName);
                      const peerAvatar = peer?.avatarUrl || (followViewMode === 'followers' ? rec.followerAvatarUrl : rec.targetAvatarUrl);
                      const isFollowingPeer = Boolean(followingUids?.has(peerUid));

                      return (
                        <div
                          key={rec.id}
                          className="p-3 rounded-xl border border-[#E4E6EB] hover:bg-[#F0F2F5]/60 flex items-center justify-between gap-2.5 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenAuthor(peerUid)}
                            className="flex items-center gap-3 min-w-0 text-left flex-1"
                          >
                            <AssetImage
                              src={peerAvatar}
                              alt={peerName}
                              className="w-12 h-12 rounded-full object-cover border border-[#E4E6EB] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-[#050505] flex items-center gap-1 min-w-0">
                                <span className="truncate">{peerName}</span>
                                {peer?.isVerified && <VerifiedBadge size="xs" />}
                              </p>
                              {peer && (
                                <p className="text-xs text-[#65676B] truncate">
                                  {peer.username ? `@${peer.username}` : peer.schoolId} · {peer.gradeClass}
                                </p>
                              )}
                            </div>
                          </button>

                          {peerUid !== currentUid && onToggleFollow && peer && (
                            <button
                              type="button"
                              disabled={busyFollowUid === peerUid}
                              onClick={async () => {
                                setBusyFollowUid(peerUid);
                                try {
                                  await onToggleFollow(peer);
                                } finally {
                                  setBusyFollowUid(null);
                                }
                              }}
                              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors ${
                                isFollowingPeer
                                  ? 'bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF]'
                                  : 'bg-[#1877F2] text-white hover:bg-[#166FE5]'
                              }`}
                            >
                              {isFollowingPeer ? (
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
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {subTab === 'friends' && isOwnProfile && (
            <div className="fb-feed-card p-4 sm:p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Friends ({acceptedFriends.length})
              </h2>
              {acceptedFriends.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 space-y-2">
                  <FbFriendsIcon active className="w-7 h-7 text-slate-400 mx-auto" />
                  <p>You haven&apos;t added any friends yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {acceptedFriends.map((f) => (
                    <div
                      key={f.uid}
                      className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-between gap-2.5 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenAuthor(f.uid)}
                        className="flex items-center gap-3 min-w-0 text-left flex-1"
                      >
                        <AssetImage
                          src={f.avatarUrl}
                          alt={f.fullName}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 flex items-center gap-1 min-w-0">
                            <span className="truncate">{f.fullName}</span>
                            {f.isVerified && <VerifiedBadge size="xs" />}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            <span className="font-mono-tabular">{f.schoolId}</span> · {f.gradeClass}
                          </p>
                        </div>
                      </button>
                      {onMessageStudent && (
                        <button
                          type="button"
                          onClick={() => onMessageStudent(f)}
                          aria-label={`Message ${f.fullName}`}
                          className="h-9 px-3 rounded-lg bg-[#E7F3FF] text-[#1877F2] hover:bg-[#1877F2] hover:text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
                        >
                          <FbMessengerIcon className="w-3.5 h-3.5" cutoutColor="#E7F3FF" />
                          <span>Message</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {editOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
            onClick={() => setEditOpen(false)}
          >
            <motion.div
              initial={{ y: 32, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col"
            >
              <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 sm:hidden shrink-0" />
              <div className="px-5 py-3.5 sm:py-4 border-b border-slate-200/80 flex items-center justify-between shrink-0">
                <h2 className="font-display text-lg font-bold text-slate-900">Edit Profile</h2>
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  aria-label="Close edit profile"
                  className="w-10 h-10 sm:w-9 sm:h-9 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="p-4 sm:p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 space-y-4 overflow-y-auto overscroll-contain">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2 border-b border-[#E4E6EB]">
                  <div className="p-3 rounded-xl bg-[#F0F2F5]/75 border border-[#E4E6EB] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AssetImage
                        src={profile.avatarUrl}
                        alt={profile.fullName}
                        className="w-11 h-11 rounded-full object-cover border border-white shadow-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#050505]">Profile Photo</p>
                        <p className="text-[11px] text-[#65676B] truncate">Crop &amp; upload PFP</p>
                      </div>
                    </div>
                    <label className="px-3 min-h-[36px] rounded-lg bg-[#E7F3FF] hover:bg-[#1877F2] text-[#1877F2] hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors shrink-0">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoSelect('avatar', e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F0F2F5]/75 border border-[#E4E6EB] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-14 h-11 rounded-lg overflow-hidden bg-gradient-to-r from-[#1877F2] to-[#0E3F8A] shrink-0 border border-white shadow-xs">
                        {profile.coverUrl && (
                          <AssetImage
                            src={profile.coverUrl}
                            alt="Cover preview"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#050505]">Cover Photo</p>
                        <p className="text-[11px] text-[#65676B] truncate">Banner &amp; crop</p>
                      </div>
                    </div>
                    <label className="px-3 min-h-[36px] rounded-lg bg-[#E7F3FF] hover:bg-[#1877F2] text-[#1877F2] hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors shrink-0">
                      <Camera className="w-3.5 h-3.5" />
                      <span>{profile.coverUrl ? 'Change' : 'Add'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoSelect('cover', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={SCHEMA_LIMITS.fullNameMin}
                      maxLength={SCHEMA_LIMITS.fullNameMax}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E4E6EB] text-sm focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono-tabular text-slate-400 pointer-events-none">
                        @
                      </span>
                      <input
                        type="text"
                        maxLength={SCHEMA_LIMITS.usernameMax}
                        value={username}
                        onChange={(e) =>
                          setUsername(
                            e.target.value
                              .replace(/^@+/, '')
                              .toLowerCase()
                              .replace(/\s+/g, '_')
                              .replace(/[^a-z0-9_.]/g, '')
                          )
                        }
                        placeholder="arian_rahman"
                        className="w-full h-10 pl-7 pr-3 rounded-xl border border-[#E4E6EB] text-sm font-mono-tabular focus:outline-none focus:border-[#1877F2]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      School ID
                    </label>
                    <input
                      type="text"
                      required
                      minLength={SCHEMA_LIMITS.schoolIdMin}
                      maxLength={SCHEMA_LIMITS.schoolIdMax}
                      value={schoolId}
                      onChange={(e) => setSchoolId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E4E6EB] text-sm font-mono-tabular focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Class / Grade
                    </label>
                    <input
                      type="text"
                      required
                      minLength={SCHEMA_LIMITS.gradeClassMin}
                      maxLength={SCHEMA_LIMITS.gradeClassMax}
                      value={gradeClass}
                      onChange={(e) => setGradeClass(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E4E6EB] text-sm focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Section
                    </label>
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.sectionMax}
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E4E6EB] text-sm focus:outline-none focus:border-[#1877F2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bio</label>
                  <textarea
                    rows={3}
                    maxLength={SCHEMA_LIMITS.bioMax}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4E6EB] text-sm resize-none focus:outline-none focus:border-[#1877F2]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#E4E6EB] text-sm font-medium text-[#050505] hover:bg-[#F0F2F5]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-60 transition-colors"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ImageCropModal
        open={Boolean(cropRequest)}
        mode={cropRequest?.target || 'avatar'}
        file={cropRequest?.file || null}
        saving={uploadingPhoto !== null}
        onCancel={() => {
          if (!uploadingPhoto) setCropRequest(null);
        }}
        onConfirm={handleConfirmCroppedPhoto}
      />
    </motion.div>
  );
};
