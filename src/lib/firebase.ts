import { initializeApp, getApps } from 'firebase/app';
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

// No Firestore instance here on purpose. Public paths (blog reads, newsletter,
// lead writes) call getFirestore(app) from 'firebase/firestore/lite'; only the
// admin RFQ realtime view (rfqService) uses the full 'firebase/firestore'.
// Importing either SDK in this shared module would ship it to every consumer,
// and a page that loads both SDKs pays for both.

// Auth is only used by /login and /blog/admin (both lazy routes). Importing
// firebase/auth lazily keeps the ~auth SDK out of every other firebase.ts
// consumer — notably the contact form and the blog list — which previously
// paid for it via the eager getAuth(app).
let authInstance: Auth | null = null;
export async function getAuthInstance(): Promise<Auth> {
  if (!authInstance) {
    const { getAuth } = await import('firebase/auth');
    authInstance = getAuth(app);
  }
  return authInstance;
}

// ─── App Check ────────────────────────────────────────────────────────────────
// NOT initialized globally — reCAPTCHA (recaptcha__en.js) is ~750 KB and ~1.7 s
// of mobile CPU, so pages that never touch Firestore must never load it.
// CONTRACT: call initAppCheck() at every Firestore entry point, immediately
// before the first read/write (see blog.ts, leadsService.ts, blogGenerator.ts).
// Idempotent — safe to call on every request.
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
