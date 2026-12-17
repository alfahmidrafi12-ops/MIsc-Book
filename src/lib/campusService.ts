import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  withTimeout,
} from './firebase';
import {
  AdminUserRecord,
  AnnouncementPriority,
  CAMPUS_LOGO_PATH,
  CampusAnnouncement,
  CampusEvent,
  CampusGroup,
  CampusGroupMember,
  CampusPost,
  ChatMessage,
  ChatReplyRef,
  ChatThread,
  FollowRecord,
  Friendship,
  PollVoteRecord,
  PostComment,
  PostKind,
  PostReactionRecord,
  ReactionType,
  SCHEMA_LIMITS,
  SharedPostSnapshot,
  StudentNotification,
  StudentPresence,
  StudentProfile,
  VideoSourceType,
} from '../types/campus';
import { deleteServerVideo, generateSafeId, setCachedMedia } from './mediaPipeline';

export async function signInWithGoogle(loginHint?: string): Promise<User> {
  const trimmedHint = loginHint?.trim();
  googleProvider.setCustomParameters(
    trimmedHint && trimmedHint.includes('@')
      ? { prompt: 'select_account', login_hint: trimmedHint }
      : { prompt: 'select_account' }
  );
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutStudent(): Promise<void> {
  await signOut(auth);
}

export function getTimestampMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (typeof ts === 'string') {
    const ms = Date.parse(ts);
    return Number.isNaN(ms) ? 0 : ms;
  }
  return 0;
}

export function formatRelativeTime(ts: unknown): string {
  const ms = getTimestampMillis(ts);
  if (!ms) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d`;
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export async function fetchStudentProfile(uid: string): Promise<StudentProfile | null> {
  const path = `students/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'students', uid));
    if (!snap.exists()) return null;
    return snap.data() as StudentProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_.]/g, '')
    .replace(/_+/g, '_')
    .replace(/^[_.]+|[_.]+$/g, '')
    .slice(0, SCHEMA_LIMITS.usernameMax);
}

export function getStudentSearchHandle(
  student: Pick<StudentProfile, 'username' | 'fullName' | 'schoolId'>
): string {
  if (student.username && student.username.trim()) {
    return student.username.trim().toLowerCase();
  }
  const fromName = normalizeUsername(student.fullName || '');
  if (fromName.length >= SCHEMA_LIMITS.usernameMin) return fromName;
  return normalizeUsername(student.schoolId || '');
}

export function matchesStudentSearch(
  student: Pick<StudentProfile, 'username' | 'fullName' | 'schoolId' | 'gradeClass' | 'section'>,
  rawQuery: string
): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const handleQuery = q.replace(/^@+/, '');
  const savedUsername = (student.username || '').toLowerCase();
  const fallbackHandle = getStudentSearchHandle(student);
  return (
    (Boolean(handleQuery) && savedUsername.includes(handleQuery)) ||
    (Boolean(handleQuery) && fallbackHandle.includes(handleQuery)) ||
    (student.fullName || '').toLowerCase().includes(q) ||
    (student.schoolId || '').toLowerCase().includes(handleQuery || q) ||
    (student.gradeClass || '').toLowerCase().includes(q) ||
    (student.section || '').toLowerCase().includes(q)
  );
}

async function isUsernameTaken(username: string, excludeUid?: string): Promise<boolean> {
  if (!username) return false;
  try {
    const q = query(
      collection(db, 'students'),
      where('visibility', '==', 'campus'),
      where('username', '==', username),
      limit(3)
    );
    const snap = await withTimeout(getDocs(q), 5_000, 'Username check timed out.');
    return snap.docs.some((d) => d.id !== excludeUid);
  } catch {
    return false;
  }
}

export async function createStudentOnboarding(
  user: User,
  input: {
    fullName: string;
    username?: string;
    schoolId: string;
    gradeClass: string;
    section: string;
    bio: string;
  }
): Promise<StudentProfile> {
  const fullName = input.fullName.trim().slice(0, SCHEMA_LIMITS.fullNameMax);
  const schoolId = input.schoolId.trim().slice(0, SCHEMA_LIMITS.schoolIdMax);
  const gradeClass = input.gradeClass.trim().slice(0, SCHEMA_LIMITS.gradeClassMax);
  const section = input.section.trim().slice(0, SCHEMA_LIMITS.sectionMax);
  const bio = input.bio.trim().slice(0, SCHEMA_LIMITS.bioMax);

  if (fullName.length < SCHEMA_LIMITS.fullNameMin) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!SCHEMA_LIMITS.schoolIdPattern.test(schoolId) || schoolId.length < SCHEMA_LIMITS.schoolIdMin) {
    throw new Error('School ID can only use letters, numbers, hyphens, underscores, or #.');
  }
  if (gradeClass.length < SCHEMA_LIMITS.gradeClassMin) {
    throw new Error('Please enter your Class or Grade.');
  }

  let username = normalizeUsername(input.username || '');
  if (input.username && input.username.trim().length > 0) {
    if (
      username.length < SCHEMA_LIMITS.usernameMin ||
      !SCHEMA_LIMITS.usernamePattern.test(username)
    ) {
      throw new Error(
        'Username must be 3–30 characters using lowercase letters, numbers, dots, or underscores.'
      );
    }
    if (await isUsernameTaken(username, user.uid)) {
      throw new Error('That username is already taken. Please pick another one.');
    }
  } else {
    const base = normalizeUsername(fullName) || `student_${user.uid.slice(0, 6).toLowerCase()}`;
    let candidate = base.length >= SCHEMA_LIMITS.usernameMin ? base : `${base}_${user.uid.slice(0, 4).toLowerCase()}`;
    candidate = candidate.slice(0, SCHEMA_LIMITS.usernameMax);
    if (await isUsernameTaken(candidate, user.uid)) {
      const suffix = `_${Math.floor(10 + Math.random() * 89)}`;
      candidate = `${candidate.slice(0, SCHEMA_LIMITS.usernameMax - suffix.length)}${suffix}`;
    }
    username = candidate;
  }

  const avatarUrl = (user.photoURL || CAMPUS_LOGO_PATH).slice(0, 500);

  const path = `students/${user.uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', user.uid), {
      uid: user.uid,
      fullName,
      username,
      schoolId,
      gradeClass,
      section,
      bio,
      avatarUrl,
      coverUrl: '',
      badgeIconId: 'student',
      badgeIconUrl: '',
      visibility: 'campus',
      postsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'studentPrivate', user.uid), {
      uid: user.uid,
      email: (user.email || 'student@campus.edu').slice(0, 200),
      createdAt: serverTimestamp(),
    });

    await withTimeout(batch.commit(), 15_000, 'Creating profile timed out. Please try again.');

    const created = await fetchStudentProfile(user.uid);
    if (!created) throw new Error('Unable to load created student profile.');
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudentProfile(
  current: StudentProfile,
  updates: {
    fullName: string;
    username?: string;
    schoolId: string;
    gradeClass: string;
    section: string;
    bio: string;
    avatarUrl: string;
    coverUrl?: string;
  }
): Promise<StudentProfile> {
  const fullName = updates.fullName.trim().slice(0, SCHEMA_LIMITS.fullNameMax);
  const schoolId = updates.schoolId.trim().slice(0, SCHEMA_LIMITS.schoolIdMax);
  const gradeClass = updates.gradeClass.trim().slice(0, SCHEMA_LIMITS.gradeClassMax);
  const section = updates.section.trim().slice(0, SCHEMA_LIMITS.sectionMax);
  const bio = updates.bio.trim().slice(0, SCHEMA_LIMITS.bioMax);

  if (fullName.length < SCHEMA_LIMITS.fullNameMin) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!SCHEMA_LIMITS.schoolIdPattern.test(schoolId) || schoolId.length < SCHEMA_LIMITS.schoolIdMin) {
    throw new Error('School ID can only use letters, numbers, hyphens, underscores, or #.');
  }
  if (gradeClass.length < SCHEMA_LIMITS.gradeClassMin) {
    throw new Error('Please enter your Class or Grade.');
  }

  let nextUsername = current.username || '';
  if (updates.username !== undefined) {
    const rawTrimmed = updates.username.trim();
    if (rawTrimmed === '') {
      nextUsername = '';
    } else {
      const normalized = normalizeUsername(rawTrimmed);
      if (
        normalized.length < SCHEMA_LIMITS.usernameMin ||
        !SCHEMA_LIMITS.usernamePattern.test(normalized)
      ) {
        throw new Error(
          'Username must be 3–30 characters using lowercase letters, numbers, dots, or underscores.'
        );
      }
      if (normalized !== (current.username || '') && (await isUsernameTaken(normalized, current.uid))) {
        throw new Error('That username is already taken. Please pick another one.');
      }
      nextUsername = normalized;
    }
  }

  const safeAvatarUrl = (updates.avatarUrl || current.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500);
  const safeCoverUrl = (updates.coverUrl ?? current.coverUrl ?? '').slice(0, 500);

  const path = `students/${current.uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'students', current.uid), {
      fullName,
      username: nextUsername,
      schoolId,
      gradeClass,
      section,
      bio,
      avatarUrl: safeAvatarUrl,
      coverUrl: safeCoverUrl,
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 15_000, 'Saving profile timed out. Please try again.');

    return {
      ...current,
      fullName,
      username: nextUsername,
      schoolId,
      gradeClass,
      section,
      bio,
      avatarUrl: safeAvatarUrl,
      coverUrl: safeCoverUrl,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeCampusPosts(
  onData: (posts: CampusPost[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'posts';
  const q = query(collection(db, 'posts'), where('visibility', '==', 'campus'), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as CampusPost)
        .filter((p) => p.kind !== 'icon');
      items.sort((a, b) => {
        const aBoosted = Boolean(a.isBoosted);
        const bBoosted = Boolean(b.isBoosted);
        if (aBoosted !== bBoosted) return aBoosted ? -1 : 1;
        if (aBoosted && bBoosted) {
          const boostDiff = getTimestampMillis(b.boostedAt) - getTimestampMillis(a.boostedAt);
          if (boostDiff !== 0) return boostDiff;
        }
        return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function fetchStudentsDirectory(): Promise<StudentProfile[]> {
  const path = 'students';
  try {
    const q = query(collection(db, 'students'), where('visibility', '==', 'campus'), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as StudentProfile);
    list.sort((a, b) => a.fullName.localeCompare(b.fullName));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeStudentsDirectory(
  onData: (students: StudentProfile[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'students';
  const q = query(collection(db, 'students'), where('visibility', '==', 'campus'), limit(75));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as StudentProfile);
      list.sort((a, b) => a.fullName.localeCompare(b.fullName));
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createCampusPost(
  student: StudentProfile,
  payload: {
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
    mediaAssetId?: string;
    inlineImageAsset?: {
      kind: 'photo' | 'icon';
      dataUrl: string;
      mimeType: string;
    };
    externalVideoUrl?: string;
    videoSourceType?: VideoSourceType;
  }
): Promise<string> {
  const postId = generateSafeId('post');
  const caption = payload.caption.trim().slice(0, SCHEMA_LIMITS.captionMax);
  const feeling = (payload.feeling || '').trim().slice(0, SCHEMA_LIMITS.feelingMax);
  const bgStyle = (payload.bgStyle || '').trim().slice(0, 40);
  const location = (payload.location || '').trim().slice(0, SCHEMA_LIMITS.locationMax);
  const cleanTaggedUids = (payload.taggedUids || []).filter(Boolean).slice(0, 10);
  const cleanTaggedNames = (payload.taggedNames || [])
    .map((n) => n.trim().slice(0, SCHEMA_LIMITS.fullNameMax))
    .filter(Boolean)
    .slice(0, 10);
  const cleanPollOptions = (payload.pollOptions || [])
    .map((o) => o.trim().slice(0, SCHEMA_LIMITS.pollOptionMax))
    .filter(Boolean)
    .slice(0, 4);
  const cleanPollQuestion =
    cleanPollOptions.length >= 2
      ? (payload.pollQuestion || '').trim().slice(0, SCHEMA_LIMITS.pollQuestionMax)
      : '';
  const cleanGroupId = (payload.groupId || '').trim().slice(0, 128);
  const cleanGroupName = cleanGroupId
    ? (payload.groupName || '').trim().slice(0, 80)
    : '';
  const cleanSharedPostId = (payload.sharedPostId || '').trim().slice(0, 128);
  const cleanSharedSnapshot = payload.sharedPostSnapshot
    ? {
        authorUid: payload.sharedPostSnapshot.authorUid.slice(0, 128),
        authorName: (payload.sharedPostSnapshot.authorName || 'Student').slice(
          0,
          SCHEMA_LIMITS.fullNameMax
        ),
        authorUsername: (payload.sharedPostSnapshot.authorUsername || '').slice(
          0,
          SCHEMA_LIMITS.usernameMax
        ),
        authorAvatarUrl: (payload.sharedPostSnapshot.authorAvatarUrl || CAMPUS_LOGO_PATH).slice(
          0,
          500
        ),
        authorGrade: (payload.sharedPostSnapshot.authorGrade || '').slice(
          0,
          SCHEMA_LIMITS.gradeClassMax
        ),
        caption: (payload.sharedPostSnapshot.caption || '').slice(0, SCHEMA_LIMITS.captionMax),
        mediaAssetId: (payload.sharedPostSnapshot.mediaAssetId || '').slice(0, 128),
        externalVideoUrl: (payload.sharedPostSnapshot.externalVideoUrl || '').slice(
          0,
          SCHEMA_LIMITS.externalUrlMax
        ),
        videoSourceType: payload.sharedPostSnapshot.videoSourceType || 'none',
        ...(payload.sharedPostSnapshot.bgStyle
          ? { bgStyle: payload.sharedPostSnapshot.bgStyle.slice(0, 40) }
          : {}),
      }
    : undefined;
  const path = `posts/${postId}`;

  const safeAuthorName =
    (student.fullName || '').trim().length >= SCHEMA_LIMITS.fullNameMin
      ? student.fullName.trim().slice(0, SCHEMA_LIMITS.fullNameMax)
      : 'Student';
  const safeSchoolId =
    (student.schoolId || '').trim().length >= SCHEMA_LIMITS.schoolIdMin
      ? student.schoolId.trim().slice(0, SCHEMA_LIMITS.schoolIdMax)
      : 'MISC-ID';
  const safeGrade = (
    `${student.gradeClass || ''}${student.section ? ` · ${student.section}` : ''}`.trim() ||
    'Student'
  ).slice(0, SCHEMA_LIMITS.gradeClassMax);
  const safeAvatarUrl = (student.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500);

  let resolvedAssetId = (payload.mediaAssetId || '').slice(0, 128);
  if (payload.inlineImageAsset) {
    resolvedAssetId = generateSafeId(payload.inlineImageAsset.kind);
    // Warm memory + IndexedDB cache before snapshot updates so rendered post loads in 0ms
    setCachedMedia(resolvedAssetId, payload.inlineImageAsset.dataUrl);
  }

  try {
    const batch = writeBatch(db);

    if (payload.inlineImageAsset && resolvedAssetId) {
      batch.set(doc(db, 'mediaAssets', resolvedAssetId), {
        id: resolvedAssetId,
        ownerUid: student.uid,
        mimeType: payload.inlineImageAsset.mimeType,
        kind: payload.inlineImageAsset.kind,
        isChunked: false,
        chunkCount: 0,
        inlineDataUrl: payload.inlineImageAsset.dataUrl,
        createdAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'posts', postId), {
      id: postId,
      authorUid: student.uid,
      authorName: safeAuthorName,
      authorUsername: (student.username || '').slice(0, SCHEMA_LIMITS.usernameMax),
      authorSchoolId: safeSchoolId,
      authorGrade: safeGrade,
      authorAvatarUrl: safeAvatarUrl,
      authorBadgeUrl: '',
      kind: payload.kind,
      caption,
      feeling,
      ...(bgStyle ? { bgStyle } : {}),
      ...(location ? { location } : {}),
      ...(cleanTaggedUids.length > 0 ? { taggedUids: cleanTaggedUids } : {}),
      ...(cleanTaggedNames.length > 0 ? { taggedNames: cleanTaggedNames } : {}),
      ...(cleanSharedPostId ? { sharedPostId: cleanSharedPostId } : {}),
      ...(cleanSharedSnapshot ? { sharedPostSnapshot: cleanSharedSnapshot } : {}),
      ...(cleanPollOptions.length >= 2
        ? {
            pollQuestion: cleanPollQuestion,
            pollOptions: cleanPollOptions,
          }
        : {}),
      ...(cleanGroupId
        ? {
            groupId: cleanGroupId,
            groupName: cleanGroupName,
          }
        : {}),
      mediaAssetId: resolvedAssetId,
      externalVideoUrl: (payload.externalVideoUrl || '').slice(0, SCHEMA_LIMITS.externalUrlMax),
      videoSourceType: payload.videoSourceType || 'none',
      attachedIconUrl: '',
      visibility: 'campus',
      likesCount: 0,
      viewsCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      isBoosted: false,
      boostedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await withTimeout(
      batch.commit(),
      payload.inlineImageAsset ? 16_000 : 12_000,
      'Publishing timed out — please check your internet connection and try again.'
    );

    // Update profile postsCount asynchronously so profile counter quirks never block posting
    if (payload.kind !== 'story') {
      void (async () => {
        try {
          const countBatch = writeBatch(db);
          countBatch.update(doc(db, 'students', student.uid), {
            postsCount: increment(1),
            updatedAt: serverTimestamp(),
          });
          await countBatch.commit();
        } catch {
          // Non-blocking counter sync
        }
      })();
    }

    return postId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePostCaption(postId: string, caption: string): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'posts', postId), {
      caption: caption.trim().slice(0, SCHEMA_LIMITS.captionMax),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 15_000, 'Saving edit timed out. Please try again.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCampusPost(
  postId: string,
  authorUid: string,
  currentPostsCount: number,
  externalVideoUrl?: string
): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId));
    await withTimeout(batch.commit(), 15_000, 'Deleting post timed out. Please try again.');

    if (externalVideoUrl) {
      void deleteServerVideo(externalVideoUrl);
    }

    void (async () => {
      try {
        let livePostsCount = currentPostsCount;
        const authorSnap = await getDoc(doc(db, 'students', authorUid));
        livePostsCount = authorSnap.exists()
          ? Number((authorSnap.data() as { postsCount?: number }).postsCount || 0)
          : 0;
        if (livePostsCount > 0) {
          const countBatch = writeBatch(db);
          countBatch.update(doc(db, 'students', authorUid), {
            postsCount: increment(-1),
            updatedAt: serverTimestamp(),
          });
          await countBatch.commit();
        }
      } catch {
        // Non-blocking counter sync
      }
    })();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function createNotificationSafe(
  recipientUid: string,
  actor: StudentProfile,
  type: StudentNotification['type'],
  postId: string,
  previewText: string
): Promise<void> {
  if (!recipientUid || recipientUid === actor.uid) return;
  const notifId = generateSafeId('ntf');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'notifications', recipientUid, 'items', notifId), {
      id: notifId,
      recipientUid,
      actorUid: actor.uid,
      actorName: actor.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      actorAvatarUrl: actor.avatarUrl.slice(0, 500),
      type,
      postId: postId.slice(0, 128),
      previewText: previewText.slice(0, 140),
      read: false,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch {
    // Non-blocking
  }
}

export async function fetchUserReactionsForPosts(
  uid: string,
  postIds: string[]
): Promise<Record<string, ReactionType>> {
  const reactions: Record<string, ReactionType> = {};
  const slice = postIds.slice(0, 40);
  await Promise.all(
    slice.map(async (postId) => {
      try {
        const snap = await getDoc(doc(db, 'posts', postId, 'likes', uid));
        if (snap.exists()) {
          const data = snap.data() as { reaction?: ReactionType };
          reactions[postId] = data.reaction || 'like';
        }
      } catch {
        // Ignore single read error
      }
    })
  );
  return reactions;
}

export async function setPostReaction(
  post: CampusPost,
  student: StudentProfile,
  currentReaction: ReactionType | undefined,
  nextReaction: ReactionType | null
): Promise<void> {
  const path = `posts/${post.id}/likes/${student.uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'posts', post.id, 'likes', student.uid);
    const postRef = doc(db, 'posts', post.id);

    if (nextReaction === null) {
      if (!currentReaction) return;
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else if (!currentReaction) {
      batch.set(likeRef, {
        uid: student.uid,
        postId: post.id,
        reaction: nextReaction,
        reactorName: student.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
        reactorAvatarUrl: (student.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500),
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    } else if (currentReaction !== nextReaction) {
      batch.update(likeRef, { reaction: nextReaction });
    } else {
      return;
    }

    await withTimeout(batch.commit(), 10_000, 'Reaction timed out. Please try again.');

    if (nextReaction && !currentReaction) {
      void createNotificationSafe(
        post.authorUid,
        student,
        'like',
        post.id,
        post.caption ? post.caption.slice(0, 90) : 'Reacted to your post'
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPostReactions(postId: string): Promise<PostReactionRecord[]> {
  const path = `posts/${postId}/likes`;
  try {
    const q = query(
      collection(db, 'posts', postId, 'likes'),
      where('postId', '==', postId),
      limit(100)
    );
    const snap = await withTimeout(getDocs(q), 10_000, 'Loading reactions timed out.');
    const items = snap.docs.map((d) => {
      const raw = d.data() as PostReactionRecord;
      return {
        ...raw,
        reaction: raw.reaction || 'like',
      };
    });
    items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPollVotes(postId: string): Promise<PollVoteRecord[]> {
  const path = `posts/${postId}/votes`;
  try {
    const q = query(
      collection(db, 'posts', postId, 'votes'),
      where('postId', '==', postId),
      limit(200)
    );
    const snap = await withTimeout(getDocs(q), 10_000, 'Loading poll votes timed out.');
    return snap.docs.map((d) => d.data() as PollVoteRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function castPollVote(
  postId: string,
  uid: string,
  optionIndex: number,
  existingVote?: PollVoteRecord
): Promise<void> {
  const path = `posts/${postId}/votes/${uid}`;
  try {
    const batch = writeBatch(db);
    const voteRef = doc(db, 'posts', postId, 'votes', uid);
    if (!existingVote) {
      batch.set(voteRef, {
        uid,
        postId,
        optionIndex,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (existingVote.optionIndex === optionIndex) {
      batch.delete(voteRef);
    } else {
      batch.update(voteRef, {
        optionIndex,
        updatedAt: serverTimestamp(),
      });
    }
    await withTimeout(batch.commit(), 10_000, 'Voting timed out. Please try again.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPostComments(postId: string): Promise<PostComment[]> {
  const path = `posts/${postId}/comments`;
  try {
    const q = query(
      collection(db, 'posts', postId, 'comments'),
      where('postId', '==', postId),
      limit(60)
    );
    const snap = await withTimeout(getDocs(q), 12_000, 'Loading comments timed out.');
    const items = snap.docs.map((d) => d.data() as PostComment);
    items.sort((a, b) => getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addPostComment(
  post: CampusPost,
  student: StudentProfile,
  text: string,
  replyTo?: { parentCommentId: string; replyToName: string } | null
): Promise<PostComment> {
  const cleanText = text.trim().slice(0, SCHEMA_LIMITS.commentMax);
  if (cleanText.length < SCHEMA_LIMITS.commentMin) {
    throw new Error('Please write a comment before sending.');
  }

  const commentId = generateSafeId('cmt');
  const path = `posts/${post.id}/comments/${commentId}`;
  const cleanParentId = replyTo?.parentCommentId?.trim().slice(0, 128) || '';
  const cleanReplyName = replyTo?.replyToName?.trim().slice(0, SCHEMA_LIMITS.fullNameMax) || '';

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'posts', post.id, 'comments', commentId), {
      id: commentId,
      postId: post.id,
      authorUid: student.uid,
      authorName: student.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      authorSchoolId: student.schoolId.slice(0, SCHEMA_LIMITS.schoolIdMax),
      authorBadgeUrl: '',
      text: cleanText,
      ...(cleanParentId ? { parentCommentId: cleanParentId } : {}),
      ...(cleanReplyName ? { replyToName: cleanReplyName } : {}),
      likesCount: 0,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'posts', post.id), {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Sending comment timed out.');

    void createNotificationSafe(
      post.authorUid,
      student,
      'comment',
      post.id,
      cleanText.slice(0, 90)
    );

    return {
      id: commentId,
      postId: post.id,
      authorUid: student.uid,
      authorName: student.fullName,
      authorSchoolId: student.schoolId,
      authorBadgeUrl: '',
      text: cleanText,
      ...(cleanParentId ? { parentCommentId: cleanParentId } : {}),
      ...(cleanReplyName ? { replyToName: cleanReplyName } : {}),
      likesCount: 0,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserCommentLikes(
  postId: string,
  uid: string,
  commentIds: string[]
): Promise<Set<string>> {
  const liked = new Set<string>();
  await Promise.all(
    commentIds.slice(0, 50).map(async (commentId) => {
      try {
        const snap = await getDoc(
          doc(db, 'posts', postId, 'comments', commentId, 'likes', uid)
        );
        if (snap.exists()) liked.add(commentId);
      } catch {
        // Ignore single read error
      }
    })
  );
  return liked;
}

export async function toggleCommentLike(
  postId: string,
  commentId: string,
  uid: string,
  currentlyLiked: boolean
): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}/likes/${uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'posts', postId, 'comments', commentId, 'likes', uid);
    const commentRef = doc(db, 'posts', postId, 'comments', commentId);
    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(commentRef, { likesCount: increment(-1) });
    } else {
      batch.set(likeRef, {
        uid,
        commentId,
        createdAt: serverTimestamp(),
      });
      batch.update(commentRef, { likesCount: increment(1) });
    }
    await withTimeout(batch.commit(), 10_000, 'Comment reaction timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePostComment(postId: string, commentId: string): Promise<void> {
  const path = `posts/${postId}/comments/${commentId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'posts', postId, 'comments', commentId));
    await withTimeout(batch.commit(), 12_000, 'Deleting comment timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function recordPostShare(
  post: CampusPost,
  student: StudentProfile,
  channel: 'copy_link' | 'repost'
): Promise<void> {
  const shareId = generateSafeId('shr');
  const path = `posts/${post.id}/shares/${shareId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'posts', post.id, 'shares', shareId), {
      id: shareId,
      postId: post.id,
      sharedByUid: student.uid,
      channel,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'posts', post.id), {
      sharesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 10_000, 'Sharing timed out. Please try again.');

    void createNotificationSafe(
      post.authorUid,
      student,
      'share',
      post.id,
      channel === 'repost' ? 'Shared your post on their feed' : 'Copied your post link'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSavedPostIds(
  uid: string,
  onData: (savedIds: Set<string>) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `students/${uid}/saved`;
  const q = query(collection(db, 'students', uid, 'saved'), where('uid', '==', uid), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      onData(new Set(snap.docs.map((d) => d.id)));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function toggleSavePost(
  uid: string,
  postId: string,
  currentlySaved: boolean
): Promise<void> {
  const path = `students/${uid}/saved/${postId}`;
  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'students', uid, 'saved', postId);
    if (currentlySaved) {
      batch.delete(ref);
    } else {
      batch.set(ref, {
        uid,
        postId,
        createdAt: serverTimestamp(),
      });
    }
    await withTimeout(batch.commit(), 10_000, 'Saving post timed out. Please try again.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function getFriendshipPairId(uidA: string, uidB: string): string {
  return uidA < uidB ? `${uidA}_${uidB}` : `${uidB}_${uidA}`;
}

export function subscribeFriendships(
  uid: string,
  onData: (friendships: Friendship[]) => void
): () => void {
  const q = query(
    collection(db, 'friendships'),
    where('users', 'array-contains', uid),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as Friendship));
    },
    () => {}
  );
}

export async function sendFriendRequest(
  me: StudentProfile,
  targetUid: string
): Promise<void> {
  const pairId = getFriendshipPairId(me.uid, targetUid);
  const path = `friendships/${pairId}`;
  const users: [string, string] = me.uid < targetUid ? [me.uid, targetUid] : [targetUid, me.uid];
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'friendships', pairId), {
      id: pairId,
      users,
      requesterUid: me.uid,
      recipientUid: targetUid,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Friend request timed out. Please try again.');

    void createNotificationSafe(
      targetUid,
      me,
      'friend_request',
      '',
      'Sent you a friend request'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function acceptFriendRequest(
  me: StudentProfile,
  friendship: Friendship
): Promise<void> {
  const path = `friendships/${friendship.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'friendships', friendship.id), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Accepting request timed out. Please try again.');

    void createNotificationSafe(
      friendship.requesterUid,
      me,
      'friend_accept',
      '',
      'Accepted your friend request'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeFriendship(pairId: string): Promise<void> {
  const path = `friendships/${pairId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'friendships', pairId));
    await withTimeout(batch.commit(), 12_000, 'Updating friendship timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Facebook-Style Follow & Followers System
// ------------------------------------------------------------------
export function getFollowId(followerUid: string, targetUid: string): string {
  return `${followerUid}__${targetUid}`;
}

export function subscribeCampusFollows(
  onData: (follows: FollowRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'follows';
  const q = query(
    collection(db, 'follows'),
    where('visibility', '==', 'campus'),
    limit(500)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as FollowRecord);
      items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function followStudent(
  me: StudentProfile,
  target: StudentProfile
): Promise<void> {
  if (!me.uid || !target.uid || me.uid === target.uid) return;
  const followId = getFollowId(me.uid, target.uid);
  const path = `follows/${followId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'follows', followId), {
      id: followId,
      followerUid: me.uid,
      targetUid: target.uid,
      followerName: (me.fullName || 'Student').trim().slice(0, SCHEMA_LIMITS.fullNameMax) || 'Student',
      followerAvatarUrl: (me.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500),
      targetName: (target.fullName || 'Student').trim().slice(0, SCHEMA_LIMITS.fullNameMax) || 'Student',
      targetAvatarUrl: (target.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500),
      visibility: 'campus',
      createdAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 10_000, 'Follow action timed out. Please try again.');

    void createNotificationSafe(
      target.uid,
      me,
      'follow',
      '',
      'Started following you'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function unfollowStudent(
  followerUid: string,
  targetUid: string
): Promise<void> {
  if (!followerUid || !targetUid || followerUid === targetUid) return;
  const followId = getFollowId(followerUid, targetUid);
  const path = `follows/${followId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'follows', followId));
    await withTimeout(batch.commit(), 10_000, 'Unfollow action timed out. Please try again.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeNotifications(
  uid: string,
  onData: (items: StudentNotification[]) => void
): () => void {
  const q = query(
    collection(db, 'notifications', uid, 'items'),
    where('recipientUid', '==', uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as StudentNotification);
      list.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onData(list);
    },
    () => {}
  );
}

export async function markNotificationRead(uid: string, notifId: string): Promise<void> {
  const path = `notifications/${uid}/items/${notifId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'notifications', uid, 'items', notifId), { read: true });
    await withTimeout(batch.commit(), 12_000, 'Marking notification timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(
  uid: string,
  unreadIds: string[]
): Promise<void> {
  if (unreadIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    unreadIds.slice(0, 25).forEach((id) => {
      batch.update(doc(db, 'notifications', uid, 'items', id), { read: true });
    });
    await batch.commit();
  } catch {
    // Non-blocking
  }
}

// Announcements & Admin Actions
export function subscribeAnnouncements(
  onData: (items: CampusAnnouncement[]) => void
): () => void {
  const q = query(
    collection(db, 'announcements'),
    where('visibility', '==', 'campus'),
    limit(15)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as CampusAnnouncement);
      list.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onData(list);
    },
    () => {}
  );
}

export async function createAnnouncement(
  adminStudent: StudentProfile,
  payload: { title: string; message: string; priority: AnnouncementPriority }
): Promise<string> {
  const id = generateSafeId('ann');
  const title = payload.title.trim().slice(0, SCHEMA_LIMITS.announcementTitleMax);
  const message = payload.message.trim().slice(0, SCHEMA_LIMITS.announcementMessageMax);
  if (title.length < 2 || message.length < 2) {
    throw new Error('Title and message must be at least 2 characters.');
  }
  const path = `announcements/${id}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'announcements', id), {
      id,
      title,
      message,
      priority: payload.priority,
      authorUid: adminStudent.uid,
      authorName: adminStudent.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      visibility: 'campus',
      createdAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Publishing announcement timed out.');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAnnouncement(announcementId: string): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'announcements', announcementId));
    await withTimeout(batch.commit(), 12_000, 'Deleting announcement timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkIsFirestoreAdmin(uid: string, email?: string | null): Promise<boolean> {
  if ((email || '').trim().toLowerCase() === 'alfahmid49@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch {
    return [];
  }
}

export async function grantAdminRole(
  grantedByUid: string,
  targetUid: string,
  email: string
): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'admins', targetUid), {
      uid: targetUid,
      email: email.slice(0, 200),
      grantedByUid,
      createdAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Granting admin role timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminRole(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'admins', targetUid));
    await withTimeout(batch.commit(), 12_000, 'Revoking admin role timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminAddEngagement(
  postId: string,
  addLikes: number,
  addViews: number
): Promise<void> {
  const cleanLikes = Math.max(0, Math.min(100000, Math.floor(addLikes || 0)));
  const cleanViews = Math.max(0, Math.min(1000000, Math.floor(addViews || 0)));
  if (cleanLikes === 0 && cleanViews === 0) {
    throw new Error('Enter at least 1 like or view to add.');
  }
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    const updates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (cleanLikes > 0) updates.likesCount = increment(cleanLikes);
    if (cleanViews > 0) updates.viewsCount = increment(cleanViews);
    batch.update(doc(db, 'posts', postId), updates);
    await withTimeout(batch.commit(), 12_000, 'Updating engagement timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetPostBoost(postId: string, boosted: boolean): Promise<void> {
  const path = `posts/${postId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'posts', postId), {
      isBoosted: boosted,
      boostedAt: boosted ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Updating boost timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSetStudentVerified(
  targetUid: string,
  isVerified: boolean
): Promise<void> {
  const path = `students/${targetUid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'students', targetUid), {
      isVerified,
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Updating verification timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function incrementPostView(postId: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'posts', postId), {
      viewsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch {
    // Non-blocking organic view counter
  }
}

export function subscribeChatThreads(
  uid: string,
  onData: (threads: ChatThread[]) => void
): () => void {
  const q = query(
    collection(db, 'chats'),
    where('users', 'array-contains', uid),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as ChatThread);
      items.sort(
        (a, b) => getTimestampMillis(b.lastMessageAt) - getTimestampMillis(a.lastMessageAt)
      );
      onData(items);
    },
    () => {}
  );
}

export function subscribeChatMessages(
  pairId: string,
  currentUid: string,
  onData: (messages: ChatMessage[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `chats/${pairId}/messages`;
  const q = query(
    collection(db, 'chats', pairId, 'messages'),
    where('users', 'array-contains', currentUid),
    limit(60)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as ChatMessage);
      items.sort((a, b) => getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

function safeUnicodeSlice(value: string, maxUnits: number): string {
  if (!value || value.length <= maxUnits) return value;
  let end = maxUnits;
  if (end > 0) {
    const lastCode = value.charCodeAt(end - 1);
    if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
      end -= 1;
    }
  }
  return value.slice(0, Math.max(0, end));
}

function isValidSafeFirestoreId(value: string): boolean {
  return /^[a-zA-Z0-9_-]{1,260}$/.test(value);
}

export async function sendDirectMessage(
  me: StudentProfile,
  recipientUid: string,
  text: string,
  mediaAssetId?: string,
  replyTo?: ChatReplyRef | null,
  knownThread?: ChatThread,
  options?: {
    presetMessageId?: string;
    threadKnownMissing?: boolean;
  }
): Promise<string> {
  const cleanText = safeUnicodeSlice(text.trim(), SCHEMA_LIMITS.chatMessageMax).trim();
  const cleanMediaId = (mediaAssetId || '').trim().slice(0, 128);
  if (cleanText.length < SCHEMA_LIMITS.chatMessageMin && !cleanMediaId) {
    throw new Error('Please write a message or attach a photo first.');
  }
  const cleanReply: ChatReplyRef | undefined =
    replyTo &&
    replyTo.messageId &&
    replyTo.senderUid &&
    replyTo.senderName &&
    isValidSafeFirestoreId(replyTo.messageId) &&
    isValidSafeFirestoreId(replyTo.senderUid)
      ? {
          messageId: replyTo.messageId,
          senderUid: replyTo.senderUid,
          senderName: safeUnicodeSlice(replyTo.senderName.trim(), 80).trim() || 'Classmate',
          text: safeUnicodeSlice((replyTo.text || '').trim(), 300),
          ...(replyTo.hasPhoto ? { hasPhoto: true } : {}),
        }
      : undefined;
  const threadPreview = cleanText || '📷 Sent a photo';
  const pairId = getFriendshipPairId(me.uid, recipientUid);
  const users: [string, string] = me.uid < recipientUid ? [me.uid, recipientUid] : [recipientUid, me.uid];
  const messageId =
    options?.presetMessageId && isValidSafeFirestoreId(options.presetMessageId)
      ? options.presetMessageId
      : generateSafeId('msg');
  const path = `chats/${pairId}/messages/${messageId}`;
  const threadRef = doc(db, 'chats', pairId);
  const msgRef = doc(db, 'chats', pairId, 'messages', messageId);

  try {
    let existingData: ChatThread | null = knownThread || null;
    if (!existingData && !options?.threadKnownMissing) {
      try {
        const existingSnap = await withTimeout(getDoc(threadRef), 5_500, 'Chat lookup timed out.');
        existingData = existingSnap.exists() ? (existingSnap.data() as ChatThread) : null;
      } catch (lookupErr) {
        const lower = lookupErr instanceof Error ? lookupErr.message.toLowerCase() : '';
        if (lower.includes('offline')) {
          throw lookupErr;
        }
        // Proceed with write & let server/retry resolve existing thread state if needed
        existingData = null;
      }
    }

    const buildMessageAndThreadBatch = (threadDoc: ChatThread | null) => {
      const batch = writeBatch(db);
      batch.set(msgRef, {
        id: messageId,
        chatId: pairId,
        users,
        senderUid: me.uid,
        recipientUid,
        text: cleanText,
        ...(cleanMediaId ? { mediaAssetId: cleanMediaId } : {}),
        ...(cleanReply ? { replyTo: cleanReply } : {}),
        createdAt: serverTimestamp(),
      });

      if (!threadDoc) {
        batch.set(threadRef, {
          id: pairId,
          users,
          lastMessageId: messageId,
          lastMessageText: threadPreview,
          lastMessageSenderUid: me.uid,
          lastMessageAt: serverTimestamp(),
          unreadByUid: recipientUid,
          unreadCount: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const nextUnread =
          threadDoc.unreadByUid === recipientUid
            ? Math.min(9999, (threadDoc.unreadCount || 0) + 1)
            : 1;
        batch.update(threadRef, {
          lastMessageId: messageId,
          lastMessageText: threadPreview,
          lastMessageSenderUid: me.uid,
          lastMessageAt: serverTimestamp(),
          unreadByUid: recipientUid,
          unreadCount: nextUnread,
          updatedAt: serverTimestamp(),
        });
      }
      return batch;
    };

    const commitWithRecovery = async (threadDoc: ChatThread | null): Promise<void> => {
      try {
        await withTimeout(
          buildMessageAndThreadBatch(threadDoc).commit(),
          14_000,
          'Sending message timed out.'
        );
      } catch (commitErr) {
        const code = (commitErr as { code?: string } | null)?.code || '';
        const msg = commitErr instanceof Error ? commitErr.message.toLowerCase() : '';

        // If we thought the thread existed, but it didn't -> create it
        if (threadDoc && (code === 'not-found' || msg.includes('no document to update'))) {
          await withTimeout(
            buildMessageAndThreadBatch(null).commit(),
            14_000,
            'Sending message timed out.'
          );
          return;
        }

        // If we thought the thread didn't exist, check if server already has it (e.g. race or missing cache)
        if (
          !threadDoc &&
          (code === 'permission-denied' ||
            code === 'already-exists' ||
            msg.includes('permission') ||
            msg.includes('already exists'))
        ) {
          let serverThreadSnap = null;
          try {
            serverThreadSnap = await withTimeout(getDocFromServer(threadRef), 5_000);
          } catch {
            try {
              serverThreadSnap = await withTimeout(getDoc(threadRef), 5_000);
            } catch {
              serverThreadSnap = null;
            }
          }
          if (serverThreadSnap && serverThreadSnap.exists()) {
            await withTimeout(
              buildMessageAndThreadBatch(serverThreadSnap.data() as ChatThread).commit(),
              14_000,
              'Sending message timed out.'
            );
            return;
          }
        }

        // If commit timed out or hit a transient network error, first check if server actually persisted it
        if (
          msg.includes('timed out') ||
          msg.includes('unavailable') ||
          code === 'unavailable' ||
          code === 'deadline-exceeded'
        ) {
          try {
            const persistedSnap = await withTimeout(getDocFromServer(msgRef), 5_000);
            if (persistedSnap.exists()) {
              return;
            }
          } catch {
            // Fall through to one quick retry
          }
          await new Promise((r) => setTimeout(r, 450));
          await withTimeout(
            buildMessageAndThreadBatch(threadDoc).commit(),
            14_000,
            'Sending message timed out.'
          );
          return;
        }

        // If permission-denied persisted, verify friendship status for a clear message
        if (code === 'permission-denied' || msg.includes('permission')) {
          try {
            const fSnap = await withTimeout(getDoc(doc(db, 'friendships', pairId)), 4_000);
            const fStatus = fSnap.exists() ? (fSnap.data() as Friendship).status : null;
            if (fStatus !== 'accepted') {
              throw new Error(
                'You can only message accepted friends. Send or accept a friend request first.'
              );
            }
          } catch (fErr) {
            if (fErr instanceof Error && fErr.message.includes('accepted friends')) {
              throw fErr;
            }
          }
        }

        throw commitErr;
      }
    };

    await commitWithRecovery(existingData);

    void createNotificationSafe(
      recipientUid,
      me,
      'message',
      pairId,
      safeUnicodeSlice(threadPreview, 90)
    );

    return messageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function markChatThreadRead(
  uid: string,
  thread: ChatThread | undefined,
  unreadPartnerMessages: ChatMessage[] = []
): Promise<void> {
  const needsThreadClear =
    Boolean(thread) && thread!.unreadByUid === uid && (thread!.unreadCount || 0) > 0;
  const toMarkSeen = unreadPartnerMessages
    .filter((m) => m.recipientUid === uid && !m.seenAt)
    .slice(-30);
  if (!needsThreadClear && toMarkSeen.length === 0) return;
  try {
    const batch = writeBatch(db);
    if (needsThreadClear && thread) {
      batch.update(doc(db, 'chats', thread.id), {
        unreadByUid: '',
        unreadCount: 0,
        updatedAt: serverTimestamp(),
      });
    }
    const pairId = thread?.id || toMarkSeen[0]?.chatId;
    if (pairId) {
      for (const msg of toMarkSeen) {
        batch.update(doc(db, 'chats', pairId, 'messages', msg.id), {
          seenAt: serverTimestamp(),
        });
      }
    }
    await withTimeout(batch.commit(), 8_000, 'Read receipt timed out.');
  } catch {
    // Non-blocking read receipt
  }
}

export async function deleteMessageForMe(
  chatId: string,
  messageId: string,
  uid: string
): Promise<void> {
  const path = `chats/${chatId}/messages/${messageId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'chats', chatId, 'messages', messageId), {
      deletedForUids: arrayUnion(uid),
    });
    await withTimeout(batch.commit(), 12_000, 'Deleting message timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessageForEveryone(
  chatId: string,
  messageId: string,
  thread?: ChatThread
): Promise<void> {
  const path = `chats/${chatId}/messages/${messageId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'chats', chatId, 'messages', messageId), {
      deletedForEveryone: true,
      text: '',
      mediaAssetId: '',
    });
    if (thread && thread.lastMessageId === messageId) {
      batch.update(doc(db, 'chats', chatId), {
        lastMessageText: 'Message unsent',
        updatedAt: serverTimestamp(),
      });
    }
    await withTimeout(batch.commit(), 12_000, 'Unsending message timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMyPresence(uid: string, online: boolean): Promise<void> {
  if (!uid) return;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'presence', uid), {
      uid,
      online,
      lastSeenAt: serverTimestamp(),
    });
    await batch.commit();
  } catch {
    // Non-blocking presence update
  }
}

export function subscribeOnlinePresence(
  onData: (records: StudentPresence[]) => void
): () => void {
  const q = query(collection(db, 'presence'), where('online', '==', true), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as StudentPresence));
    },
    () => {}
  );
}

export async function toggleChatMessageReaction(
  chatId: string,
  messageId: string,
  currentReactions: Record<string, string> | undefined,
  uid: string,
  emoji: string
): Promise<void> {
  const path = `chats/${chatId}/messages/${messageId}`;
  const nextReactions: Record<string, string> = { ...(currentReactions || {}) };
  if (nextReactions[uid] === emoji) {
    delete nextReactions[uid];
  } else {
    nextReactions[uid] = emoji;
  }
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'chats', chatId, 'messages', messageId), {
      reactions: nextReactions,
    });
    await withTimeout(batch.commit(), 10_000, 'Reacting to message timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setChatThreadTheme(chatId: string, themeId: string): Promise<void> {
  const path = `chats/${chatId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'chats', chatId), {
      themeId: themeId.slice(0, 30),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 10_000, 'Updating chat theme timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ------------------------------------------------------------------
// Campus Groups & Study Clubs
// ------------------------------------------------------------------
export function subscribeCampusGroups(
  onData: (groups: CampusGroup[]) => void
): () => void {
  const q = query(
    collection(db, 'groups'),
    where('visibility', '==', 'campus'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as CampusGroup);
      items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onData(items);
    },
    () => {}
  );
}

export async function fetchUserGroupIds(
  uid: string,
  groupIds: string[]
): Promise<Set<string>> {
  const joined = new Set<string>();
  await Promise.all(
    groupIds.slice(0, 40).map(async (gid) => {
      try {
        const snap = await getDoc(doc(db, 'groups', gid, 'members', uid));
        if (snap.exists()) joined.add(gid);
      } catch {
        // Ignore single read failure
      }
    })
  );
  return joined;
}

export async function fetchGroupMembers(groupId: string): Promise<CampusGroupMember[]> {
  const path = `groups/${groupId}/members`;
  try {
    const q = query(
      collection(db, 'groups', groupId, 'members'),
      where('groupId', '==', groupId),
      limit(60)
    );
    const snap = await withTimeout(getDocs(q), 10_000, 'Loading group members timed out.');
    return snap.docs.map((d) => d.data() as CampusGroupMember);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCampusGroup(
  student: StudentProfile,
  payload: {
    name: string;
    description: string;
    category: string;
    coverColor: string;
  }
): Promise<string> {
  const name = payload.name.trim().slice(0, SCHEMA_LIMITS.groupNameMax);
  const description = payload.description.trim().slice(0, SCHEMA_LIMITS.groupDescriptionMax);
  if (name.length < 2 || description.length < 2) {
    throw new Error('Group name and description must be at least 2 characters.');
  }
  const groupId = generateSafeId('grp');
  const path = `groups/${groupId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'groups', groupId), {
      id: groupId,
      name,
      description,
      category: (payload.category || 'Study Group').trim().slice(0, 40),
      coverColor: (payload.coverColor || 'from-[#1877F2] to-[#0E3F8A]').trim().slice(0, 40),
      creatorUid: student.uid,
      creatorName: student.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      membersCount: 1,
      visibility: 'campus',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'groups', groupId, 'members', student.uid), {
      uid: student.uid,
      groupId,
      name: student.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      avatarUrl: (student.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500),
      role: 'admin',
      joinedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Creating group timed out.');
    return groupId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function joinCampusGroup(
  groupId: string,
  student: StudentProfile
): Promise<void> {
  const path = `groups/${groupId}/members/${student.uid}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'groups', groupId, 'members', student.uid), {
      uid: student.uid,
      groupId,
      name: student.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      avatarUrl: (student.avatarUrl || CAMPUS_LOGO_PATH).slice(0, 500),
      role: 'member',
      joinedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'groups', groupId), {
      membersCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 10_000, 'Joining group timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function leaveCampusGroup(
  groupId: string,
  uid: string
): Promise<void> {
  const path = `groups/${groupId}/members/${uid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'groups', groupId, 'members', uid));
    batch.update(doc(db, 'groups', groupId), {
      membersCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 10_000, 'Leaving group timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteCampusGroup(groupId: string): Promise<void> {
  const path = `groups/${groupId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'groups', groupId));
    await withTimeout(batch.commit(), 10_000, 'Deleting group timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Campus Events & RSVPs
// ------------------------------------------------------------------
export function subscribeCampusEvents(
  onData: (events: CampusEvent[]) => void
): () => void {
  const q = query(
    collection(db, 'events'),
    where('visibility', '==', 'campus'),
    limit(40)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as CampusEvent);
      items.sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
      onData(items);
    },
    () => {}
  );
}

export async function fetchUserEventRsvps(
  uid: string,
  eventIds: string[]
): Promise<Record<string, 'going' | 'interested'>> {
  const rsvps: Record<string, 'going' | 'interested'> = {};
  await Promise.all(
    eventIds.slice(0, 40).map(async (eventId) => {
      try {
        const snap = await getDoc(doc(db, 'events', eventId, 'rsvps', uid));
        if (snap.exists()) {
          const data = snap.data() as { status?: 'going' | 'interested' };
          if (data.status) rsvps[eventId] = data.status;
        }
      } catch {
        // Ignore single read failure
      }
    })
  );
  return rsvps;
}

export async function createCampusEvent(
  student: StudentProfile,
  payload: {
    title: string;
    description: string;
    location: string;
    eventDate: string;
    category: string;
  }
): Promise<string> {
  const title = payload.title.trim().slice(0, SCHEMA_LIMITS.eventTitleMax);
  const description = payload.description.trim().slice(0, SCHEMA_LIMITS.eventDescriptionMax);
  const location = payload.location.trim().slice(0, SCHEMA_LIMITS.locationMax);
  const eventDate = payload.eventDate.trim().slice(0, 60);
  if (title.length < 2 || description.length < 2 || location.length < 2 || eventDate.length < 2) {
    throw new Error('Please fill in event title, date/time, location, and description.');
  }
  const eventId = generateSafeId('evt');
  const path = `events/${eventId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'events', eventId), {
      id: eventId,
      title,
      description,
      location,
      eventDate,
      category: (payload.category || 'Campus Event').trim().slice(0, 40),
      creatorUid: student.uid,
      creatorName: student.fullName.slice(0, SCHEMA_LIMITS.fullNameMax),
      goingCount: 1,
      interestedCount: 0,
      visibility: 'campus',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'events', eventId, 'rsvps', student.uid), {
      uid: student.uid,
      eventId,
      status: 'going',
      updatedAt: serverTimestamp(),
    });
    await withTimeout(batch.commit(), 12_000, 'Creating event timed out.');
    return eventId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function rsvpCampusEvent(
  eventId: string,
  uid: string,
  currentStatus: 'going' | 'interested' | undefined,
  nextStatus: 'going' | 'interested' | null
): Promise<void> {
  const path = `events/${eventId}/rsvps/${uid}`;
  try {
    const batch = writeBatch(db);
    const rsvpRef = doc(db, 'events', eventId, 'rsvps', uid);
    const eventRef = doc(db, 'events', eventId);

    const goingDelta =
      (nextStatus === 'going' ? 1 : 0) - (currentStatus === 'going' ? 1 : 0);
    const interestedDelta =
      (nextStatus === 'interested' ? 1 : 0) - (currentStatus === 'interested' ? 1 : 0);

    if (nextStatus === null) {
      if (!currentStatus) return;
      batch.delete(rsvpRef);
    } else if (!currentStatus) {
      batch.set(rsvpRef, {
        uid,
        eventId,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } else if (currentStatus !== nextStatus) {
      batch.update(rsvpRef, {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      return;
    }

    const updates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (goingDelta !== 0) updates.goingCount = increment(goingDelta);
    if (interestedDelta !== 0) updates.interestedCount = increment(interestedDelta);
    batch.update(eventRef, updates);

    await withTimeout(batch.commit(), 10_000, 'Updating RSVP timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCampusEvent(eventId: string): Promise<void> {
  const path = `events/${eventId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'events', eventId));
    await withTimeout(batch.commit(), 10_000, 'Deleting event timed out.');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}



