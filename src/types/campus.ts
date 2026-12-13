export type PostKind = 'photo' | 'reel' | 'icon' | 'text';
export type VideoSourceType = 'upload' | 'youtube' | 'link' | 'none';
export type ActiveTab = 'feed' | 'reels' | 'friends' | 'saved' | 'profile';
export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'clap';
export type AnnouncementPriority = 'info' | 'event' | 'urgent';

export const CAMPUS_LOGO_PATH = '/assets/aistudio/Red_Green_Graduation_Sprout_Icon_131106a8.png';

export const SHOWCASE_IMAGES = {
  robotics: '/src/assets/images/campus_robotics_showcase_1797162252756.jpg',
  art: '/src/assets/images/campus_art_studio_1797162253429.jpg',
  sports: '/src/assets/images/campus_sports_highlight_1797162254675.jpg',
} as const;

export const REACTION_OPTIONS: {
  id: ReactionType;
  label: string;
  emoji: string;
  colorClass: string;
}[] = [
  { id: 'like', label: 'Like', emoji: '👍', colorClass: 'text-[#D91E2A]' },
  { id: 'love', label: 'Love', emoji: '❤️', colorClass: 'text-[#D91E2A]' },
  { id: 'haha', label: 'Haha', emoji: '😂', colorClass: 'text-amber-600' },
  { id: 'wow', label: 'Wow', emoji: '😮', colorClass: 'text-amber-600' },
  { id: 'clap', label: 'Proud', emoji: '👏', colorClass: 'text-[#0B7A2C]' },
];

export const FEELING_OPTIONS: string[] = [
  'Feeling Happy',
  'Studying Hard',
  'In Lab',
  'At Sports Ground',
  'Celebrating',
  'Working on a Project',
  'Listening to Music',
  'Feeling Motivated',
];

export const SCHEMA_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 80,
  schoolIdMin: 2,
  schoolIdMax: 40,
  schoolIdPattern: /^[a-zA-Z0-9_\-#]+$/,
  gradeClassMin: 1,
  gradeClassMax: 40,
  sectionMax: 30,
  bioMax: 280,
  captionMax: 1000,
  feelingMax: 60,
  commentMin: 1,
  commentMax: 400,
  externalUrlMax: 600,
  maxInlineDataUrlLength: 550000,
  announcementTitleMax: 100,
  announcementMessageMax: 600,
} as const;

export interface StudentProfile {
  uid: string;
  fullName: string;
  schoolId: string;
  gradeClass: string;
  section: string;
  bio: string;
  avatarUrl: string;
  coverUrl?: string;
  badgeIconId: string;
  badgeIconUrl: string;
  visibility: 'campus';
  postsCount: number;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface CampusPost {
  id: string;
  authorUid: string;
  authorName: string;
  authorSchoolId: string;
  authorGrade: string;
  authorAvatarUrl: string;
  authorBadgeUrl: string;
  kind: PostKind;
  caption: string;
  feeling?: string;
  mediaAssetId: string;
  externalVideoUrl: string;
  videoSourceType: VideoSourceType;
  attachedIconUrl: string;
  visibility: 'campus';
  likesCount: number;
  viewsCount?: number;
  commentsCount: number;
  sharesCount: number;
  isBoosted?: boolean;
  boostedAt?: unknown;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface PostComment {
  id: string;
  postId: string;
  authorUid: string;
  authorName: string;
  authorSchoolId: string;
  authorBadgeUrl: string;
  text: string;
  createdAt: unknown;
}

export interface Friendship {
  id: string;
  users: [string, string];
  requesterUid: string;
  recipientUid: string;
  status: 'pending' | 'accepted';
  createdAt: unknown;
  updatedAt: unknown;
}

export interface StudentNotification {
  id: string;
  recipientUid: string;
  actorUid: string;
  actorName: string;
  actorAvatarUrl: string;
  type: 'like' | 'comment' | 'share' | 'friend_request' | 'friend_accept';
  postId: string;
  previewText: string;
  read: boolean;
  createdAt: unknown;
}

export interface CampusAnnouncement {
  id: string;
  title: string;
  message: string;
  priority: AnnouncementPriority;
  authorUid: string;
  authorName: string;
  visibility: 'campus';
  createdAt: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  grantedByUid: string;
  createdAt: unknown;
}

export interface ServerVideoMeta {
  id: string;
  ownerUid: string;
  mimeType: string;
  size: number;
  status: 'uploading' | 'ready';
  createdAt: string;
}
