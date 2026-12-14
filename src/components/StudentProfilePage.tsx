import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  Clapperboard,
  GraduationCap,
  IdCard,
  Loader2,
  LogOut,
  MessageCircle,
  Pencil,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  CampusPost,
  Friendship,
  PostKind,
  ReactionType,
  SCHEMA_LIMITS,
  StudentProfile,
} from '../types/campus';
import { updateStudentProfile } from '../lib/campusService';
import { compressImageFile, uploadImageAsset } from '../lib/mediaPipeline';
import { AssetImage } from './AssetImage';
import { PostCard } from './PostCard';
import { MediaRenderer } from './MediaRenderer';
import { PWAInstallButton } from './PWAInstallButton';

type ProfileSubTab = 'posts' | 'photos' | 'reels' | 'friends';

interface StudentProfilePageProps {
  profile: StudentProfile;
  currentUid: string;
  isAdmin?: boolean;
  studentPosts: CampusPost[];
  allStudents: StudentProfile[];
  friendships: Friendship[];
  userReactions: Record<string, ReactionType>;
  savedPostIds: Set<string>;
  onBack: () => void;
  onProfileUpdated: (updated: StudentProfile) => void;
  onSignOut: () => Promise<void>;
  onOpenCreate: (kind: PostKind) => void;
  onOpenAuthor: (uid: string) => void;
  onReact: (post: CampusPost, nextReaction: ReactionType | null) => Promise<void>;
  onToggleSave: (postId: string) => Promise<void>;
  onOpenComments: (post: CampusPost) => void;
  onOpenShare: (post: CampusPost) => void;
  onUpdateCaption: (postId: string, caption: string) => Promise<void>;
  onDeletePost: (post: CampusPost) => Promise<void>;
  onLightboxImage: (src: string, title: string) => void;
  onSendFriendRequest: (targetUid: string) => Promise<void>;
  onAcceptFriendRequest: (friendship: Friendship) => Promise<void>;
  onRemoveFriendship: (pairId: string) => Promise<void>;
  onMessageStudent?: (student: StudentProfile) => void;
}

export const StudentProfilePage: React.FC<StudentProfilePageProps> = ({
  profile,
  currentUid,
  isAdmin = false,
  studentPosts,
  allStudents,
  friendships,
  userReactions,
  savedPostIds,
  onBack,
  onProfileUpdated,
  onSignOut,
  onOpenCreate,
  onOpenAuthor,
  onReact,
  onToggleSave,
  onOpenComments,
  onOpenShare,
  onUpdateCaption,
  onDeletePost,
  onLightboxImage,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onRemoveFriendship,
  onMessageStudent,
}) => {
  const isOwnProfile = profile.uid === currentUid;
  const [subTab, setSubTab] = useState<ProfileSubTab>('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(profile.fullName);
  const [schoolId, setSchoolId] = useState(profile.schoolId);
  const [gradeClass, setGradeClass] = useState(profile.gradeClass);
  const [section, setSection] = useState(profile.section);
  const [bio, setBio] = useState(profile.bio);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState<'avatar' | 'cover' | null>(null);
  const [friendBusy, setFriendBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const photoPosts = useMemo(
    () => studentPosts.filter((p) => p.kind === 'photo'),
    [studentPosts]
  );

  const reelPosts = useMemo(
    () => studentPosts.filter((p) => p.kind === 'reel'),
    [studentPosts]
  );

  const openEditModal = () => {
    setFullName(profile.fullName);
    setSchoolId(profile.schoolId);
    setGradeClass(profile.gradeClass);
    setSection(profile.section);
    setBio(profile.bio);
    setError(null);
    setEditOpen(true);
  };

  const handlePhotoUpload = async (
    target: 'avatar' | 'cover',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !isOwnProfile) return;
    setUploadingPhoto(target);
    setError(null);
    try {
      const compressed = await compressImageFile(file, {
        maxDim: target === 'cover' ? 1280 : 512,
        quality: 0.8,
      });
      const assetId = await uploadImageAsset(profile.uid, 'photo', compressed);
      const token = `asset:${assetId}`;
      const updated = await updateStudentProfile(profile, {
        fullName: profile.fullName,
        schoolId: profile.schoolId,
        gradeClass: profile.gradeClass,
        section: profile.section,
        bio: profile.bio,
        avatarUrl: target === 'avatar' ? token : profile.avatarUrl,
        coverUrl: target === 'cover' ? token : profile.coverUrl,
      });
      onProfileUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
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
      setError(err instanceof Error ? err.message : 'Unable to save profile updates.');
    } finally {
      setSaving(false);
    }
  };

  const runFriendAction = async (fn: () => Promise<void>) => {
    setFriendBusy(true);
    try {
      await fn();
    } finally {
      setFriendBusy(false);
    }
  };

  const tabs: { id: ProfileSubTab; label: string }[] = isOwnProfile
    ? [
        { id: 'posts', label: 'Posts' },
        { id: 'photos', label: 'Photos' },
        { id: 'reels', label: 'Reels' },
        { id: 'friends', label: 'Friends' },
      ]
    : [
        { id: 'posts', label: 'Posts' },
        { id: 'photos', label: 'Photos' },
        { id: 'reels', label: 'Reels' },
      ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="max-w-5xl mx-auto space-y-4 sm:space-y-5"
    >
      {/* Facebook Profile Header Card */}
      <div className="fb-feed-card overflow-hidden">
        {/* Back Breadcrumb Bar */}
        <div className="px-3 sm:px-4 py-2 border-b border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 min-h-[38px] rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Feed
          </button>
          <span className="text-xs font-mono-tabular text-slate-400">{profile.schoolId}</span>
        </div>

        {/* Cover Photo */}
        <div className="relative h-40 sm:h-64 bg-gradient-to-r from-[#1877F2] via-[#155CC2] to-[#0E3F8A]">
          {profile.coverUrl && (
            <AssetImage
              src={profile.coverUrl}
              alt={`${profile.fullName} cover`}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

          {isOwnProfile && (
            <label className="absolute bottom-3 right-3 px-3 sm:px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-900 text-[11px] sm:text-xs font-semibold shadow-md cursor-pointer inline-flex items-center gap-1.5 transition-transform active:scale-95 min-h-[36px]">
              {uploadingPhoto === 'cover' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              <span className="sm:hidden">Edit Cover</span>
              <span className="hidden sm:inline">Edit Cover Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoUpload('cover', e)}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Avatar + Name + Action Row */}
        <div className="px-4 sm:px-8 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-16 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
              <div className="relative w-24 h-24 sm:w-36 sm:h-36 shrink-0">
                <AssetImage
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="w-24 h-24 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-white bg-white shadow-lg"
                />
                {isOwnProfile && (
                  <label
                    title="Update profile picture"
                    className="absolute bottom-0 right-0 sm:bottom-1 sm:right-1 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 border-2 border-white text-slate-800 flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    {uploadingPhoto === 'avatar' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => void handlePhotoUpload('avatar', e)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="pb-1">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {profile.fullName}
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  {isOwnProfile && (
                    <>
                      <span className="font-semibold text-slate-800 font-mono-tabular">
                        {acceptedFriends.length}
                      </span>{' '}
                      {acceptedFriends.length === 1 ? 'friend' : 'friends'} ·{' '}
                    </>
                  )}
                  <span className="font-semibold text-slate-800 font-mono-tabular">
                    {studentPosts.length}
                  </span>{' '}
                  {studentPosts.length === 1 ? 'post' : 'posts'} · {profile.gradeClass}
                </p>
              </div>
            </div>

            {/* Profile Buttons */}
            <div className="flex flex-wrap items-center gap-2 pb-1">
              {isOwnProfile ? (
                <>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onOpenCreate('photo')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1877F2] text-white text-xs sm:text-sm font-semibold hover:bg-[#166FE5] shadow-xs transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    Add Post
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={openEditModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E4E6EB] hover:bg-[#D8DADF] text-xs sm:text-sm font-semibold text-[#050505] transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit Profile
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-rose-200 text-xs sm:text-sm font-semibold text-[#E41E3F] hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </motion.button>
                </>
              ) : !friendship ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={friendBusy}
                  onClick={() => void runFriendAction(() => onSendFriendRequest(profile.uid))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] disabled:opacity-50 transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Add Friend
                </motion.button>
              ) : friendship.status === 'accepted' ? (
                <>
                  {onMessageStudent && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onMessageStudent(profile)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1877F2] hover:bg-[#166FE5] text-white text-sm font-semibold transition-colors shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Message
                    </motion.button>
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={friendBusy}
                    onClick={() => void runFriendAction(() => onRemoveFriendship(friendship.id))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E7F3FF] text-[#1877F2] hover:bg-rose-50 hover:text-[#E41E3F] text-sm font-semibold transition-colors"
                  >
                    <UserCheck className="w-4 h-4" />
                    Friends
                  </motion.button>
                </>
              ) : friendship.recipientUid === profile.uid ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={friendBusy}
                  onClick={() => void runFriendAction(() => onRemoveFriendship(friendship.id))}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E4E6EB] text-[#050505] hover:bg-[#D8DADF] text-sm font-semibold transition-colors"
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
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1877F2] text-white text-sm font-semibold hover:bg-[#166FE5] transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    Confirm Request
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={friendBusy}
                    onClick={() => void runFriendAction(() => onRemoveFriendship(friendship.id))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E4E6EB] text-[#050505] text-sm font-semibold hover:bg-[#D8DADF] transition-colors"
                  >
                    Delete
                  </motion.button>
                </>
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
            <h2 className="font-display text-lg font-bold text-slate-900">Intro</h2>
            {profile.bio ? (
              <p className="text-sm text-slate-700 leading-relaxed text-center py-1">
                {profile.bio}
              </p>
            ) : (
              <p className="text-xs text-slate-400 text-center py-1">No bio added yet.</p>
            )}

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm text-slate-700">
              <div className="flex items-center gap-2.5">
                <IdCard className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  School ID <strong className="font-mono-tabular">{profile.schoolId}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  Studies in <strong>{profile.gradeClass}</strong>
                </span>
              </div>
              {profile.section && (
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>
                    Section <strong>{profile.section}</strong>
                  </span>
                </div>
              )}
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={openEditModal}
                className="w-full h-9 rounded-xl bg-[#F0F2F5] hover:bg-slate-200 text-xs font-semibold text-slate-800 transition-colors"
              >
                Edit Details
              </button>
            )}
          </div>

          {photoPosts.length > 0 && (
            <div className="fb-feed-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">Photos</h2>
                <button
                  type="button"
                  onClick={() => setSubTab('photos')}
                  className="text-xs font-semibold text-[#1877F2] hover:underline"
                >
                  See All Photos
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
                          onLightboxImage(src, `${profile.fullName} · ${profile.schoolId}`)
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
                    <p className="text-xs font-semibold text-slate-900 truncate mt-1">
                      {f.fullName}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
          {isOwnProfile && (
            <div className="px-3 sm:px-0 empty:hidden">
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
                <div className="bg-white sm:rounded-2xl border-y sm:border border-slate-200 p-10 text-center text-sm text-slate-500">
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
                      userReaction={userReactions[post.id]}
                      isSaved={savedPostIds.has(post.id)}
                      onReact={onReact}
                      onToggleSave={onToggleSave}
                      onOpenComments={onOpenComments}
                      onOpenShare={onOpenShare}
                      onUpdateCaption={onUpdateCaption}
                      onDeletePost={onDeletePost}
                      onOpenAuthor={onOpenAuthor}
                      onLightboxImage={onLightboxImage}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {subTab === 'photos' && (
            <div className="fb-card p-5 space-y-4">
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
                            onLightboxImage(src, `${profile.fullName} · ${profile.schoolId}`)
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
                <div className="bg-white sm:rounded-2xl border-y sm:border border-slate-200 p-10 text-center space-y-2">
                  <Clapperboard className="w-7 h-7 text-slate-400 mx-auto" />
                  <p className="text-sm text-slate-500">No reels uploaded yet.</p>
                </div>
              ) : (
                reelPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUid={currentUid}
                    isAdmin={isAdmin}
                    userReaction={userReactions[post.id]}
                    isSaved={savedPostIds.has(post.id)}
                    onReact={onReact}
                    onToggleSave={onToggleSave}
                    onOpenComments={onOpenComments}
                    onOpenShare={onOpenShare}
                    onUpdateCaption={onUpdateCaption}
                    onDeletePost={onDeletePost}
                    onOpenAuthor={onOpenAuthor}
                    onLightboxImage={onLightboxImage}
                  />
                ))
              )}
            </div>
          )}

          {subTab === 'friends' && isOwnProfile && (
            <div className="bg-white sm:rounded-2xl border-y sm:border border-slate-200/90 p-5 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Friends ({acceptedFriends.length})
              </h2>
              {acceptedFriends.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 space-y-2">
                  <Users className="w-7 h-7 text-slate-400 mx-auto" />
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
                          <p className="text-sm font-bold text-slate-900 truncate">{f.fullName}</p>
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
                          <MessageCircle className="w-3.5 h-3.5" />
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
                  className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:pb-5 space-y-4 overflow-y-auto">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#E41E3F]">
                    {error}
                  </div>
                )}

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
    </motion.div>
  );
};
