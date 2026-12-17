'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';

const cleanEnv = (value?: string) => (value || '').replace(/[\uFEFF\r\n]/g, '').trim();

function resolveFirebaseAuthDomain(): string {
  const configured = cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN);
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    if (host === 'paperpe.in' || host === 'www.paperpe.in') {
      return 'paperpe.in';
    }
    if (host === 'localhost' || host.endsWith('.vercel.app')) {
      return 'paperpe-in.firebaseapp.com';
    }
  }
  return configured;
}

const firebaseConfig = {
  apiKey: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  authDomain: resolveFirebaseAuthDomain(),
  projectId: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
  storageBucket: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
  appId: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_APP_ID),
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId
);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  if (typeof window === 'undefined' || !isFirebaseConfigured) return null;
  if (!cachedApp) {
    const resolvedConfig = {
      ...firebaseConfig,
      authDomain: resolveFirebaseAuthDomain(),
    };
    cachedApp = getApps().length ? getApp() : initializeApp(resolvedConfig);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  return cachedAuth;
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const facebookProvider = new FacebookAuthProvider();
facebookProvider.addScope('email');
facebookProvider.setCustomParameters({ display: 'popup' });

export async function syncFirebaseSession(
  user: User,
  opts?: { fullName?: string; isNew?: boolean }
): Promise<string> {
  const body = JSON.stringify({
    fullName: opts?.fullName || user.displayName || undefined,
    isNew: Boolean(opts?.isNew),
  });
  let refresh = false;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const token = await user.getIdToken(refresh);
      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body,
        signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(12000) : undefined,
      });
      if (res.ok && (await res.json()).profile?.id) return token;
      refresh = res.status === 401;
      if (!refresh && res.status < 500) break;
    } catch {
      // A dropped response can leave a saved profile. Retry the sync only.
    }
    if (!attempt && !refresh) await new Promise(resolve => setTimeout(resolve, 400));
  }
  throw new AuthFlowError(
    'paperpe/profile-sync',
    'You’re signed in, but your PaperPe profile couldn’t load. Retry without creating another account.'
  );
}

async function signInWithOAuthProvider(provider: GoogleAuthProvider | FacebookAuthProvider) {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  const cred = await signInWithPopup(auth, provider);
  // PaperPe requires an email to resolve the profile and attach purchases.
  if (provider === facebookProvider && !cred.user.email?.trim()) {
    await signOutFirebase();
    throw new AuthFlowError(
      'paperpe/facebook-email-required',
      'Facebook didn’t share an email address. Allow email access in Facebook or continue with Google or email.'
    );
  }
  const createdTime = cred.user.metadata.creationTime ? new Date(cred.user.metadata.creationTime).getTime() : 0;
  const lastSignIn = cred.user.metadata.lastSignInTime ? new Date(cred.user.metadata.lastSignInTime).getTime() : 0;
  const isNew = Boolean(createdTime && lastSignIn && Math.abs(lastSignIn - createdTime) < 10_000);
  await syncFirebaseSession(cred.user, { fullName: cred.user.displayName || undefined, isNew });
  return cred.user;
}

export async function signInWithGoogle() {
  return signInWithOAuthProvider(googleProvider);
}

export async function signInWithFacebook() {
  try {
    return await signInWithOAuthProvider(facebookProvider);
  } catch (err: any) {
    if (['auth/operation-not-allowed', 'auth/invalid-credential', 'auth/unauthorized-domain', 'auth/invalid-oauth-client-id'].includes(err?.code)) {
      throw new AuthFlowError('paperpe/facebook-unavailable', 'Facebook sign-in is unavailable. Continue with Google or email.');
    }
    throw err;
  }
}

export class AuthFlowError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = 'AuthFlowError';
    this.code = code;
  }
}

export function formatFirebaseAuthError(err: any, fallback = 'Authentication failed. Please try again.'): string {
  const code = err?.code || '';
  switch (code) {
    case 'paperpe/user-not-found':
    case 'auth/user-not-found':
      return err?.message || 'No account found with this email. Please sign up first.';
    case 'auth/wrong-password':
      return err?.message || 'Incorrect password. Try again or reset your password.';
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Check your details and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email. Please log in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes or reset your password.';
    case 'auth/network-request-failed':
      return 'Network error while reaching Firebase Auth. Check your connection and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using another sign-in method (such as Google or Email). Please sign in using that method.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in window. Allow pop-ups for PaperPe and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in popup was closed before completing.';
    default:
      return err?.message || fallback;
  }
}

export async function checkAccountExists(email: string): Promise<boolean | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  try {
    const res = await fetch('/api/auth/check-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalized }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.exists === 'boolean' ? data.exists : null;
  } catch {
    return null;
  }
}

export async function signInWithEmail(email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new AuthFlowError('auth/not-configured', 'Firebase Auth is not configured.');
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    await syncFirebaseSession(cred.user);
    return cred.user;
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/user-not-found') {
      throw new AuthFlowError(
        'paperpe/user-not-found',
        `No account found for ${normalizedEmail}. Switching you to Sign up...`
      );
    }
    if (code === 'auth/invalid-credential') {
      const exists = await checkAccountExists(normalizedEmail);
      if (exists === false) {
        throw new AuthFlowError(
          'paperpe/user-not-found',
          `No account found for ${normalizedEmail}. Switching you to Sign up...`
        );
      }
      if (exists === true) {
        throw new AuthFlowError(
          'auth/wrong-password',
          'Incorrect password. If you signed up with Google, click Continue with Google — or reset your password below.'
        );
      }
    }
    throw new AuthFlowError(code || 'auth/error', formatFirebaseAuthError(err, 'Sign in failed.'));
  }
}

export async function signUpWithEmail(name: string, email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new AuthFlowError('auth/not-configured', 'Firebase Auth is not configured.');
  const normalizedEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
  if (cleanName) {
    await updateProfile(cred.user, { displayName: cleanName });
    try {
      await cred.user.getIdToken(true);
    } catch {
      // ignore force-refresh error; syncFirebaseSession passes fullName explicitly
    }
  }
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // non-critical if verification email fails
  }
  await syncFirebaseSession(cred.user, { fullName: cleanName, isNew: true });
  return cred.user;
}

export async function sendFirebasePasswordReset(email: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new AuthFlowError('auth/not-configured', 'Firebase Auth is not configured.');
  const normalizedEmail = email.trim().toLowerCase();
  const continueUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/login?email=${encodeURIComponent(normalizedEmail)}` : undefined;
  await sendPasswordResetEmail(
    auth,
    normalizedEmail,
    continueUrl ? { url: continueUrl, handleCodeInApp: false } : undefined
  );
}

export async function verifyFirebasePasswordResetCode(oobCode: string): Promise<string> {
  const auth = getFirebaseAuth();
  if (!auth) throw new AuthFlowError('auth/not-configured', 'Firebase Auth is not configured.');
  return verifyPasswordResetCode(auth, oobCode);
}

export async function confirmFirebasePasswordReset(oobCode: string, newPassword: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) throw new AuthFlowError('auth/not-configured', 'Firebase Auth is not configured.');
  await confirmPasswordReset(auth, oobCode, newPassword);
}

export async function signOutFirebase() {
  const auth = getFirebaseAuth();
  if (auth) {
    await signOut(auth);
  }
  try {
    await fetch('/api/auth/sync', { method: 'DELETE' });
  } catch {
    // ignore
  }
}

export function subscribeAuthState(callback: (user: User | null) => void) {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  // Firebase can notify listeners before the Facebook popup promise resolves.
  return onAuthStateChanged(auth, user => callback(user?.email?.trim() ? user : null));
}
