import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import type { Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId:     import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

// Avoid re-initializing on hot reload
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);

// Auth is only used by /login and /blog/admin (both lazy routes). Importing
// firebase/auth lazily keeps the ~auth SDK out of every other firebase.ts
// consumer — notably /track's read-only Firestore lookup, the contact form,
// and the blog list — which previously paid for it via the eager getAuth(app).
let authInstance: Auth | null = null;
export async function getAuthInstance(): Promise<Auth> {
  if (!authInstance) {
    const { getAuth } = await import('firebase/auth');
    authInstance = getAuth(app);
  }
  return authInstance;
}

// ─── App Check ────────────────────────────────────────────────────────────────
// Deferred: called from App.tsx after first paint so reCAPTCHA api.js does not
// block render. ReCaptchaV3Provider injects a <script> into <head> on init,
// which Lighthouse counts as a render-blocking resource when called synchronously.
let appCheckInitialized = false;
export function initAppCheck(): void {
  if (appCheckInitialized) return;
  const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string | undefined;
  if (!recaptchaSiteKey) return;
  appCheckInitialized = true;
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
