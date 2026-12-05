import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth, GoogleAuthProvider } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

function readEnv(key: string): string {
  if (typeof import.meta !== 'undefined' && import.meta.env && key in import.meta.env) {
    const val = (import.meta.env as Record<string, unknown>)[key];
    if (typeof val === 'string') return val;
  }
  if (typeof process !== 'undefined' && process.env && key in process.env) {
    return process.env[key] ?? '';
  }
  return '';
}

export const FIREBASE_PROJECT_ID =
  readEnv('VITE_FIREBASE_PROJECT_ID') || readEnv('FIREBASE_PROJECT_ID') || 'arnzo-movies';

export const ADMIN_UIDS: string[] = readEnv('VITE_ADMIN_UID')
  .split(',')
  .map((uid) => uid.trim())
  .filter(Boolean);

export const CLOUDFLARE_DEPLOY_HOOK_URL = readEnv('VITE_CLOUDFLARE_DEPLOY_HOOK_URL');

export const firebaseConfig = {
  apiKey: readEnv('VITE_FIREBASE_API_KEY'),
  authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN') || `${FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: FIREBASE_PROJECT_ID,
  storageBucket:
    readEnv('VITE_FIREBASE_STORAGE_BUCKET') || `${FIREBASE_PROJECT_ID}.firebasestorage.app`,
  messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnv('VITE_FIREBASE_APP_ID'),
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.projectId && firebaseConfig.apiKey);
}

export function isAuthorizedAdmin(uid?: string | null): boolean {
  if (!uid || ADMIN_UIDS.length === 0) return false;
  return ADMIN_UIDS.includes(uid.trim());
}

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) {
    return null;
  }
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

export function getFirestoreDb(): Firestore | null {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  return app ? getAuth(app) : null;
}

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
