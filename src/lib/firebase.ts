import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        localCache: memoryLocalCache(),
        experimentalForceLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 15_000,
  timeoutMessage = 'Request timed out — please check your connection and try again.'
): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('You appear to be offline. Reconnect to the internet and try again.');
  }
  let timer: number | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      window.clearTimeout(timer);
    }
  }
}

export function getReadableErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  if (!raw) return fallback;

  let detail = raw;
  let path = '';
  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (typeof parsed?.error === 'string' && parsed.error) {
      detail = parsed.error;
    }
    if (typeof parsed?.path === 'string') {
      path = parsed.path;
    }
  } catch {
    // Plain non-JSON error
  }

  const lower = detail.toLowerCase();
  if (lower.includes('resource-exhausted') || lower.includes('quota')) {
    return 'Daily database limit reached on Firebase Spark plan. Please try again later or upgrade in the Firebase Console.';
  }
  if (lower.includes('permission-denied') || lower.includes('insufficient permissions')) {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      return 'Please verify your Google account email and sign in again.';
    }
    if (path.includes('/saved/')) {
      return 'Could not save this post right now. Please refresh and try again.';
    }
    if (path.startsWith('chats/')) {
      if (lower.includes('accepted friends')) {
        return 'You can only message accepted friends. Send or accept a friend request first.';
      }
      return 'Could not deliver this message right now. Please make sure you are accepted friends and try again.';
    }
    if (path.startsWith('posts')) {
      return 'Could not publish this post. Make sure your student profile is complete and all fields are within limits.';
    }
    if (path.startsWith('students')) {
      return 'Could not save profile changes. Check that Name, School ID, and Class/Grade are filled in properly.';
    }
    return 'Permission denied for this action. Please sign out and sign back in if the problem continues.';
  }
  if (
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('unavailable') ||
    lower.includes('client is offline') ||
    lower.includes('appear to be offline') ||
    lower.includes('network') ||
    lower.includes('failed to get document')
  ) {
    return 'Connection issue — check your internet connection and try again.';
  }
  if (lower.includes('exceeds the maximum allowed size') || lower.includes('invalid-argument')) {
    return 'This photo or text is too large to save. Please try a smaller photo or shorter caption.';
  }

  return detail;
}

export async function testConnection(): Promise<void> {
  if (!auth.currentUser) return;
  try {
    await withTimeout(getDocFromServer(doc(db, 'test', 'connection')), 8_000);
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

