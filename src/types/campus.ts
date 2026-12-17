export type PostKind = 'photo' | 'reel' | 'icon' | 'text' | 'story';
export type VideoSourceType = 'upload' | 'youtube' | 'link' | 'none';
export type ActiveTab =
  | 'feed'
  | 'reels'
  | 'friends'
  | 'messages'
  | 'saved'
  | 'groups'
  | 'events'
  | 'profile';
export type ReactionType =
  | 'like'
  | 'love'
  | 'care'
  | 'haha'
  | 'wow'
  | 'sad'
  | 'angry'
  | 'clap';
export type AnnouncementPriority = 'info' | 'event' | 'urgent';

export const CAMPUS_LOGO_PATH = '/assets/aistudio/Dynamic_Blue_M_App_Icon_fb01965c.png';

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
  badgeBgClass: string;
}[] = [
  {
    id: 'like',
    label: 'Like',
    emoji: '👍',
    colorClass: 'text-[#1877F2]',
    badgeBgClass: 'bg-[#1877F2]',
  },
  {
    id: 'love',
    label: 'Love',
    emoji: '❤️',
    colorClass: 'text-[#F33E58]',
    badgeBgClass: 'bg-[#F33E58]',
  },
  {
    id: 'care',
    label: 'Care',
    emoji: '🥰',
    colorClass: 'text-[#F7B125]',
    badgeBgClass: 'bg-[#F7B125]',
  },
  {
    id: 'haha',
    label: 'Haha',
    emoji: '😂',
    colorClass: 'text-[#F7B125]',
    badgeBgClass: 'bg-[#F7B125]',
  },
  {
    id: 'wow',
    label: 'Wow',
    emoji: '😮',
    colorClass: 'text-[#F7B125]',
    badgeBgClass: 'bg-[#F7B125]',
  },
  {
    id: 'sad',
    label: 'Sad',
    emoji: '😢',
    colorClass: 'text-[#F7B125]',
    badgeBgClass: 'bg-[#F7B125]',
  },
  {
    id: 'angry',
    label: 'Angry',
    emoji: '😡',
    colorClass: 'text-[#E9710F]',
    badgeBgClass: 'bg-[#E9710F]',
  },
];

export function getReactionMeta(reaction?: ReactionType | string | null) {
  if (!reaction) return undefined;
  if (reaction === 'clap') {
    return {
      id: 'clap' as ReactionType,
      label: 'Proud',
      emoji: '👏',
      colorClass: 'text-[#31A24C]',
      badgeBgClass: 'bg-[#31A24C]',
    };
  }
  return REACTION_OPTIONS.find((r) => r.id === reaction);
}

export const POST_BG_PRESETS: {
  id: string;
  label: string;
  className: string;
  swatchClass: string;
  textClass: string;
}[] = [
  {
    id: '',
    label: 'Plain',
    className: '',
    swatchClass: 'bg-white border-2 border-[#CED0D4]',
    textClass: 'text-[#050505]',
  },
  {
    id: 'fb-classic',
    label: 'Facebook Blue',
    className: 'bg-gradient-to-br from-[#1877F2] via-[#1B64D8] to-[#0E3F8A]',
    swatchClass: 'bg-gradient-to-br from-[#1877F2] to-[#0E3F8A]',
    textClass: 'text-white',
  },
  {
    id: 'fb-sunset',
    label: 'Sunset Glow',
    className: 'bg-gradient-to-br from-[#FF512F] via-[#F04868] to-[#DD2476]',
    swatchClass: 'bg-gradient-to-br from-[#FF512F] to-[#DD2476]',
    textClass: 'text-white',
  },
  {
    id: 'fb-berry',
    label: 'Royal Berry',
    className: 'bg-gradient-to-br from-[#7F00FF] via-[#9D24FF] to-[#E100FF]',
    swatchClass: 'bg-gradient-to-br from-[#7F00FF] to-[#E100FF]',
    textClass: 'text-white',
  },
  {
    id: 'fb-emerald',
    label: 'Campus Emerald',
    className: 'bg-gradient-to-br from-[#11998E] via-[#22B573] to-[#38EF7D]',
    swatchClass: 'bg-gradient-to-br from-[#11998E] to-[#38EF7D]',
    textClass: 'text-white',
  },
  {
    id: 'fb-amber',
    label: 'Golden Hour',
    className: 'bg-gradient-to-br from-[#F7971E] via-[#F9B208] to-[#FFD200]',
    swatchClass: 'bg-gradient-to-br from-[#F7971E] to-[#FFD200]',
    textClass: 'text-slate-950',
  },
  {
    id: 'fb-midnight',
    label: 'Midnight Slate',
    className: 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#020617]',
    swatchClass: 'bg-gradient-to-br from-[#1E293B] to-[#020617]',
    textClass: 'text-white',
  },
];

export const CHAT_THEME_OPTIONS: {
  id: string;
  label: string;
  bubbleClass: string;
  accentHex: string;
  tintClass: string;
  ringClass: string;
}[] = [
  {
    id: 'classic',
    label: 'Messenger Blue',
    bubbleClass: 'bg-[#1877F2] text-white',
    accentHex: '#1877F2',
    tintClass: 'bg-[#E7F3FF] text-[#1877F2]',
    ringClass: 'ring-[#1877F2]',
  },
  {
    id: 'love',
    label: 'Love Pink',
    bubbleClass: 'bg-gradient-to-tr from-[#FF3B6F] to-[#FF6B9C] text-white',
    accentHex: '#FF3B6F',
    tintClass: 'bg-rose-50 text-[#E11D48]',
    ringClass: 'ring-[#FF3B6F]',
  },
  {
    id: 'berry',
    label: 'Grape Violet',
    bubbleClass: 'bg-gradient-to-tr from-[#6D28D9] to-[#A855F7] text-white',
    accentHex: '#7C3AED',
    tintClass: 'bg-violet-50 text-[#7C3AED]',
    ringClass: 'ring-[#7C3AED]',
  },
  {
    id: 'sunset',
    label: 'Citrus Sunset',
    bubbleClass: 'bg-gradient-to-tr from-[#EA580C] to-[#F59E0B] text-white',
    accentHex: '#EA580C',
    tintClass: 'bg-orange-50 text-[#EA580C]',
    ringClass: 'ring-[#EA580C]',
  },
  {
    id: 'emerald',
    label: 'Fresh Mint',
    bubbleClass: 'bg-gradient-to-tr from-[#059669] to-[#10B981] text-white',
    accentHex: '#059669',
    tintClass: 'bg-emerald-50 text-[#059669]',
    ringClass: 'ring-[#059669]',
  },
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
  usernameMin: 3,
  usernameMax: 30,
  usernamePattern: /^[a-z0-9_.]+$/,
  schoolIdMin: 2,
  schoolIdMax: 40,
  schoolIdPattern: /^[a-zA-Z0-9_\-#]+$/,
  gradeClassMin: 1,
  gradeClassMax: 40,
  sectionMax: 30,
  bioMax: 280,
  captionMax: 1000,
  feelingMax: 60,
  locationMax: 80,
  pollQuestionMax: 200,
  pollOptionMax: 80,
  commentMin: 1,
  commentMax: 400,
  externalUrlMax: 600,
  maxInlineDataUrlLength: 550000,
  announcementTitleMax: 100,
  announcementMessageMax: 600,
  chatMessageMin: 1,
  chatMessageMax: 1000,
  groupNameMax: 60,
  groupDescriptionMax: 300,
  eventTitleMax: 80,
  eventDescriptionMax: 400,
} as const;

export interface StudentProfile {
  uid: string;
  fullName: string;
  username?: string;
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
  isVerified?: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface SharedPostSnapshot {
  authorUid: string;
  authorName: string;
  authorUsername?: string;
  authorAvatarUrl: string;
  authorGrade: string;
  caption: string;
  mediaAssetId: string;
  externalVideoUrl: string;
  videoSourceType: VideoSourceType;
  bgStyle?: string;
}

export interface CampusPost {
  id: string;
  authorUid: string;
  authorName: string;
  authorUsername?: string;
  authorSchoolId: string;
  authorGrade: string;
  authorAvatarUrl: string;
  authorBadgeUrl: string;
  kind: PostKind;
  caption: string;
  feeling?: string;
  bgStyle?: string;
  location?: string;
  taggedUids?: string[];
  taggedNames?: string[];
  sharedPostId?: string;
  sharedPostSnapshot?: SharedPostSnapshot;
  pollQuestion?: string;
  pollOptions?: string[];
  groupId?: string;
  groupName?: string;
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

export interface PostReactionRecord {
  uid: string;
  postId: string;
  reaction: ReactionType;
  reactorName?: string;
  reactorAvatarUrl?: string;
  createdAt: unknown;
}

export interface PollVoteRecord {
  uid: string;
  postId: string;
  optionIndex: number;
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
  parentCommentId?: string;
  replyToName?: string;
  likesCount?: number;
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

export interface FollowRecord {
  id: string;
  followerUid: string;
  targetUid: string;
  followerName: string;
  followerAvatarUrl: string;
  targetName: string;
  targetAvatarUrl: string;
  visibility: 'campus';
  createdAt: unknown;
}

export interface StudentNotification {
  id: string;
  recipientUid: string;
  actorUid: string;
  actorName: string;
  actorAvatarUrl: string;
  type: 'like' | 'comment' | 'share' | 'friend_request' | 'friend_accept' | 'follow' | 'message';
  postId: string;
  previewText: string;
  read: boolean;
  createdAt: unknown;
}

export interface ChatThread {
  id: string;
  users: [string, string];
  lastMessageId: string;
  lastMessageText: string;
  lastMessageSenderUid: string;
  lastMessageAt: unknown;
  unreadByUid: string;
  unreadCount: number;
  themeId?: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ChatReplyRef {
  messageId: string;
  senderUid: string;
  senderName: string;
  text: string;
  hasPhoto?: boolean;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  users: [string, string];
  senderUid: string;
  recipientUid: string;
  text: string;
  mediaAssetId?: string;
  replyTo?: ChatReplyRef;
  reactions?: Record<string, string>;
  seenAt?: unknown;
  deletedForUids?: string[];
  deletedForEveryone?: boolean;
  createdAt: unknown;
}

export interface CampusGroup {
  id: string;
  name: string;
  description: string;
  category: string;
  coverColor: string;
  creatorUid: string;
  creatorName: string;
  membersCount: number;
  visibility: 'campus';
  createdAt: unknown;
  updatedAt: unknown;
}

export interface CampusGroupMember {
  uid: string;
  groupId: string;
  name: string;
  avatarUrl: string;
  role: 'admin' | 'member';
  joinedAt: unknown;
}

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  category: string;
  creatorUid: string;
  creatorName: string;
  goingCount: number;
  interestedCount: number;
  visibility: 'campus';
  createdAt: unknown;
  updatedAt: unknown;
}

export interface CampusEventRsvp {
  uid: string;
  eventId: string;
  status: 'going' | 'interested';
  updatedAt: unknown;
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

export interface StudentPresence {
  uid: string;
  online: boolean;
  lastSeenAt: unknown;
}

export interface ServerVideoMeta {
  id: string;
  ownerUid: string;
  mimeType: string;
  size: number;
  status: 'uploading' | 'ready';
  createdAt: string;
}
