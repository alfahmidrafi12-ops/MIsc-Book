import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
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
    if (path.startsWith('posts')) {
      return 'Could not publish this post. Make sure your student profile is complete and all fields are within limits.';
    }
    if (path.startsWith('students')) {
      return 'Could not save profile changes. Check that Name, School ID, and Class/Grade are filled in properly.';
    }
    return 'Permission denied for this action. Please sign out and sign back in if the problem continues.';
  }
  if (
    lower.includes('unavailable') ||
    lower.includes('client is offline') ||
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
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
