'use client';

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';

const cleanEnv = (value?: string) => (value || '').replace(/[\uFEFF\r\n]/g, '').trim();

const firebaseConfig = {
  apiKey: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_API_KEY),
  authDomain: cleanEnv(process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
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
    cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  return cachedAuth;
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function syncFirebaseSession(
  user: User,
  opts?: { fullName?: string; isNew?: boolean }
): Promise<string> {
  const token = await user.getIdToken();
  try {
    await fetch('/api/auth/sync', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        fullName: opts?.fullName || user.displayName || undefined,
        isNew: Boolean(opts?.isNew),
      }),
    });
  } catch {
    // Non-blocking sync; API routes still verify Firebase token directly
  }
  return token;
}

export async function signInWithGoogle() {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  const cred = await signInWithPopup(auth, googleProvider);
  const createdTime = cred.user.metadata.creationTime ? new Date(cred.user.metadata.creationTime).getTime() : 0;
  const lastSignIn = cred.user.metadata.lastSignInTime ? new Date(cred.user.metadata.lastSignInTime).getTime() : 0;
  const isNew = Boolean(createdTime && lastSignIn && Math.abs(lastSignIn - createdTime) < 10_000);
  await syncFirebaseSession(cred.user, { fullName: cred.user.displayName || undefined, isNew });
  return cred.user;
}

export async function signInWithEmail(email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await syncFirebaseSession(cred.user);
  return cred.user;
}

export async function signUpWithEmail(name: string, email: string, password: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim() });
  }
  await syncFirebaseSession(cred.user, { fullName: name.trim(), isNew: true });
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // non-critical if verification email fails
  }
  return cred.user;
}

export async function sendFirebasePasswordReset(email: string) {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error('Firebase Auth is not configured.');
  await sendPasswordResetEmail(auth, email);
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
  return onAuthStateChanged(auth, callback);
}
