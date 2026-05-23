import { GoogleGenAI } from '@google/genai';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '@/lib/firebase';
import { SYSTEM_PROMPT } from '@/config/systemPrompt';
import { readSession, writeSession, clearSession } from '@/lib/sessionStorageUtils';

// Re-export for consumers that reference these directly (e.g. TradeDeskWidget voice path).
export { SYSTEM_PROMPT };

// ─── Model names ──────────────────────────────────────────────────────────────
export const CHAT_MODEL  = 'gemini-2.5-flash';
export const VOICE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';

// ─── Types ────────────────────────────────────────────────────────────────────
type ChatContent = { role: string; parts: [{ text: string }] };

interface TokenExchangeResponse {
  apiKey: string;
  expiresAt: number;
}

// ─── Lazy Functions instance ──────────────────────────────────────────────────
let _functions: ReturnType<typeof getFunctions> | null = null;
function getFirebaseFunctions() {
  if (!_functions) _functions = getFunctions(app);
  return _functions;
}


// ─── Client-side SDK client (dev + Vercel) ───────────────────────────────────
// Used when VITE_GEMINI_API_KEY is available (local dev and Vercel deployments).
// On Firebase Hosting, chat is proxied through the Cloud Function instead.
let clientGenAIInstance: GoogleGenAI | null = null;

function getClientSDK(): GoogleGenAI {
  if (!clientGenAIInstance) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error('VITE_GEMINI_API_KEY is not set.');
    clientGenAIInstance = new GoogleGenAI({ apiKey });
  }
  return clientGenAIInstance;
}

function hasClientKey(): boolean {
  return !!import.meta.env.VITE_GEMINI_API_KEY;
}

// ─── Voice API key (PROD: fetched from token exchange, DEV: from env) ─────────
// Cached in memory for TOKEN_TTL duration to avoid a round-trip on every
// voice session start.
let cachedVoiceKey: { apiKey: string; expiresAt: number } | null = null;

/**
 * Returns a GoogleGenAI client initialised with the Gemini API key.
 *
 * DEV  → uses VITE_GEMINI_API_KEY directly (local, never deployed).
 * PROD → fetches the key from the `geminiTokenExchange` Cloud Function
 *         (App Check enforced) and caches it for up to 1 hour.
 *
 * Exposed for the voice Live session (WebSocket — cannot be proxied).
 */
export async function getGenAIClient(): Promise<GoogleGenAI> {
  if (import.meta.env.DEV || hasClientKey()) {
    return getClientSDK();
  }

  // Use cached key if still valid (with 60s safety margin)
  if (cachedVoiceKey && Date.now() < cachedVoiceKey.expiresAt - 60_000) {
    return new GoogleGenAI({ apiKey: cachedVoiceKey.apiKey });
  }

  const exchange = httpsCallable<Record<string, never>, TokenExchangeResponse>(
    getFirebaseFunctions(),
    'geminiTokenExchange'
  );
  const result = await exchange({});
  cachedVoiceKey = result.data;
  return new GoogleGenAI({ apiKey: cachedVoiceKey.apiKey });
}

// ─── Agent factory ────────────────────────────────────────────────────────────
/**
 * Creates an isolated Trade Desk chat agent.
 *
 * Each call returns a new object with its own private `chatHistory` array,
 * eliminating the shared-state bug where multiple widget mounts or HMR
 * reloads could corrupt a single module-level history array.
 *
 * Persistence scope: sessionStorage — history survives page refreshes within
 * the same browser tab but is discarded when the tab closes.
 *
 * @param instanceId  Unique identifier for this widget mount. Used to namespace
 *                    the sessionStorage key so multiple simultaneous mounts
 *                    don't clobber each other.
 */
export interface TradeDeskAgent {
  sendMessage(text: string): Promise<string>;
  resetChat(): void;
  getApiHistory(): ChatContent[];
}

export function createTradeDeskAgent(instanceId = 'default'): TradeDeskAgent {
  const storageKey = `tradedesk_api_history_${instanceId}`;

  // Rehydrate API context from sessionStorage (private-browsing safe).
  let chatHistory: ChatContent[] = readSession<ChatContent[]>(storageKey, []);

  function persist(): void {
    writeSession(storageKey, chatHistory);
  }

  return {
    /**
     * Send a user message and return the agent reply.
     *
     * DEV  → calls Gemini SDK directly (key is local, safe for development).
     * PROD → proxies through /api/geminiChat (key stays server-side).
     */
    async sendMessage(text: string): Promise<string> {
      let reply: string;

      if (import.meta.env.DEV || hasClientKey()) {
        const client = getClientSDK();
        const chat = client.chats.create({
          model: CHAT_MODEL,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.4,
            maxOutputTokens: 1024,
          },
          history: chatHistory,
        });
        const response = await chat.sendMessage({ message: text });
        reply = response.text ?? '';
      } else {
        const response = await fetch('/api/geminiChat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ history: chatHistory, message: text }),
        });
        if (!response.ok) throw new Error(`Chat proxy error: ${response.status}`);
        const data = await response.json() as { text: string };
        reply = data.text ?? '';
      }

      // Append both turns so context is preserved across calls.
      chatHistory.push({ role: 'user',  parts: [{ text }] });
      chatHistory.push({ role: 'model', parts: [{ text: reply }] });
      persist();

      return reply;
    },

    /** Clear history and remove the sessionStorage entry. */
    resetChat(): void {
      chatHistory = [];
      clearSession(storageKey);
    },

    /** Expose raw API history (read-only intent — do not mutate the return value). */
    getApiHistory(): ChatContent[] {
      return chatHistory;
    },
  };
}

// ─── RFQ Extraction ───────────────────────────────────────────────────────────
/**
 * Extract RFQ fields from a conversation transcript.
 * Stateless — does not read or modify any agent's chatHistory.
 *
 * DEV  → calls Gemini SDK directly.
 * PROD → proxies through /api/geminiExtractRFQ.
 */
export async function extractRFQ(
  messages: { role: 'user' | 'agent'; text: string }[]
): Promise<Record<string, string | null>> {
  const transcript = messages
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Agent'}: ${m.text}`)
    .join('\n');

  if (import.meta.env.DEV) {
    const client = getClientSDK();
    const response = await client.models.generateContent({
      model: CHAT_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `You are a data extractor. From the conversation below, extract all available RFQ fields into a JSON object. Use null for any field not mentioned. Return ONLY valid JSON — no markdown, no explanation.

Fields: full_name, company_name, country, phone_whatsapp, email, buy_or_sell, product, specs, quantity, incoterms, origin, destination, timeline, payment_notes, meeting_requested, intent_summary.

Conversation:
${transcript}`,
            },
          ],
        },
      ],
      config: { temperature: 0, maxOutputTokens: 512 },
    });

    const raw = response.text ?? '{}';
    const match = raw.match(/\{[\s\S]*\}/);
    try {
      return JSON.parse(match?.[0] ?? '{}');
    } catch {
      return {};
    }
  }

  const response = await fetch('/api/geminiExtractRFQ', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript }),
  });
  if (!response.ok) return {};
  return response.json() as Promise<Record<string, string | null>>;
}
