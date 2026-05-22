/**
 * Middleware helpers for Firebase onRequest Cloud Functions.
 *
 * Provides three independent guards that each return `true` to continue or
 * `false` (having already written the error response) to abort:
 *
 *   1. cors()          – Sets CORS headers and short-circuits OPTIONS pre-flights.
 *   2. rateLimit()     – Per-IP sliding-window limiter (in-memory, per function instance).
 *   3. verifyAppCheck() – Verifies the X-Firebase-AppCheck JWT via the Admin SDK.
 *
 * Call order in handlers:
 *
 *   if (!cors(req, res))             return;
 *   if (!rateLimit(req, res))        return;
 *   if (!(await verifyAppCheck(req, res))) return;
 */

import { Request, Response } from 'firebase-functions/v2/https';
import { initializeApp, getApps }  from 'firebase-admin/app';
import { getAppCheck } from 'firebase-admin/app-check';

// ─── Firebase Admin (initialised once per cold start) ─────────────────────────
if (getApps().length === 0) {
  initializeApp();
}

// ─── Allowed origins ──────────────────────────────────────────────────────────
// Keep in sync with Firebase Hosting domains. Add custom domain when live.
// Localhost patterns cover the Vite dev server and Firebase emulator UI.
const ALLOWED_ORIGINS = new Set([
  'https://trilogy-trading.web.app',
  'https://trilogy-trading.firebaseapp.com',
  'https://onyx-park-464719-g2.web.app',
  'https://onyx-park-464719-g2.firebaseapp.com',
  'https://www.trilogytradingllc.com',
  'https://trilogytradingllc.com',
]);

const LOCALHOST_PATTERN = /^https?:\/\/localhost(:\d+)?$/;
const VERCEL_PATTERN    = /^https:\/\/[a-z0-9-]+(\.vercel\.app)$/;

function isAllowedOrigin(origin: string): boolean {
  return ALLOWED_ORIGINS.has(origin)
    || LOCALHOST_PATTERN.test(origin)
    || VERCEL_PATTERN.test(origin);
}

// ─── CORS ─────────────────────────────────────────────────────────────────────
/**
 * Sets CORS headers and handles OPTIONS pre-flights.
 * Returns `false` (already responded) when the request was a pre-flight.
 */
export function cors(req: Request, res: Response): boolean {
  const origin = req.headers.origin ?? '';
  const allowedOrigin = isAllowedOrigin(origin) ? origin : ALLOWED_ORIGINS.values().next().value ?? '';

  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Firebase-AppCheck');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return false;
  }
  return true;
}

// ─── In-memory rate limiter ───────────────────────────────────────────────────
// Resets on cold start. Sufficient for low-traffic endpoints; replace with
// a Redis-backed counter if you need cross-instance consistency at scale.
interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_MAX = 10;    // requests per window per IP
const RATE_WINDOW_MS = 60_000; // 1 minute sliding window

/** Returns `false` (having sent 429) when the IP is over the limit. */
export function rateLimit(req: Request, res: Response): boolean {
  // X-Forwarded-For is set by Cloud Run / Cloud Functions load balancers.
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0]?.trim())
    ?? req.ip
    ?? 'unknown';

  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now >= entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    res.status(429).json({ error: 'Too many requests — please wait before trying again.' });
    return false;
  }

  entry.count++;
  return true;
}

// ─── App Check ────────────────────────────────────────────────────────────────
const IS_EMULATOR = process.env.FUNCTIONS_EMULATOR === 'true';

/**
 * Verifies the `X-Firebase-AppCheck` JWT.
 * Skipped automatically when running in the Firebase emulator.
 * Returns `false` (having sent 401) when verification fails.
 */
export async function verifyAppCheck(req: Request, res: Response): Promise<boolean> {
  if (IS_EMULATOR) return true;

  const token = req.headers['x-firebase-appcheck'];
  if (!token || typeof token !== 'string') {
    res.status(401).json({ error: 'Missing App Check token.' });
    return false;
  }

  try {
    await getAppCheck().verifyToken(token);
    return true;
  } catch {
    res.status(401).json({ error: 'Invalid App Check token.' });
    return false;
  }
}
