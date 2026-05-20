import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

// Short-lived token TTL communicated to the client so it can cache the key
// and avoid a round-trip on every voice session start.
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

interface TokenExchangeResponse {
  apiKey: string;
  expiresAt: number; // Unix ms — client should discard and re-fetch after this
}

/**
 * Returns the Gemini API key for the voice Live (WebSocket) session.
 *
 * The key is kept in Secret Manager and never shipped in the client bundle.
 * App Check (enforceAppCheck: true) ensures only verified app instances
 * can obtain it. The key itself should be domain-restricted in the Google
 * Cloud API Console to the production hosting domain(s) as an additional
 * defence-in-depth layer.
 *
 * Client usage (src/services/tradeDeskAgent.ts):
 *   const call = httpsCallable(getFunctions(app), 'geminiTokenExchange');
 *   const { apiKey } = (await call({})).data as TokenExchangeResponse;
 */
export const geminiTokenExchange = onCall(
  { secrets: [GEMINI_API_KEY], enforceAppCheck: true },
  async (): Promise<TokenExchangeResponse> => {
    const apiKey = GEMINI_API_KEY.value();
    if (!apiKey) {
      throw new HttpsError('failed-precondition', 'GEMINI_API_KEY secret is not set');
    }

    return {
      apiKey,
      expiresAt: Date.now() + TOKEN_TTL_MS,
    };
  }
);
