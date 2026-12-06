import { initializeApp, getApps, deleteApp, FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, Auth, User } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getDatabase, Database } from 'firebase/database';
import { FirebaseCustomConfig } from '../types/game';

const STORAGE_KEY_FB = 'ourtown_firebase_config_v1';
const STORAGE_KEY_WS = 'ourtown_ws_relay_url_v1';

export interface FirebaseBundle {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  rtdb: Database;
  user: User;
}

export function getSavedFirebaseConfig(): FirebaseCustomConfig | null {
  const envApiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const envProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const envDbUrl = import.meta.env.VITE_FIREBASE_DATABASE_URL;

  if (envApiKey && envProjectId && envDbUrl) {
    return {
      apiKey: envApiKey,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${envProjectId}.firebaseapp.com`,
      databaseURL: envDbUrl,
      projectId: envProjectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${envProjectId}.appspot.com`,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY_FB);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FirebaseCustomConfig;
    if (parsed.apiKey && parsed.projectId && parsed.databaseURL) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

export function saveCustomFirebaseConfig(cfg: FirebaseCustomConfig | null): void {
  if (!cfg) {
    localStorage.removeItem(STORAGE_KEY_FB);
    return;
  }
  localStorage.setItem(STORAGE_KEY_FB, JSON.stringify(cfg));
}

export function getSavedWsRelayUrl(): string {
  const envUrl = import.meta.env.VITE_WS_RELAY_URL;
  if (envUrl) return envUrl;
  return localStorage.getItem(STORAGE_KEY_WS) || '';
}

export function saveWsRelayUrl(url: string): void {
  const trimmed = url.trim();
  if (!trimmed) {
    localStorage.removeItem(STORAGE_KEY_WS);
    return;
  }
  localStorage.setItem(STORAGE_KEY_WS, trimmed);
}

let cachedBundle: FirebaseBundle | null = null;

export async function resetFirebaseBundle(): Promise<void> {
  cachedBundle = null;
  for (const app of getApps()) {
    await deleteApp(app);
  }
}

export async function initFirebaseBundle(): Promise<FirebaseBundle | null> {
  const cfg = getSavedFirebaseConfig();
  if (!cfg) return null;

  if (cachedBundle) return cachedBundle;

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(cfg);
  const auth = getAuth(app);
  const firestore = getFirestore(app);
  const rtdb = getDatabase(app);

  const cred = await signInAnonymously(auth);
  cachedBundle = { app, auth, firestore, rtdb, user: cred.user };
  return cachedBundle;
}
