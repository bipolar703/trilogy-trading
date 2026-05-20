import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT } from './config/systemPrompt';
import { cors, rateLimit, verifyAppCheck } from './corsMiddleware';

export { fredProxy } from './fredProxy';
export { alphaVantageProxy } from './alphaVantageProxy';
export { geminiTokenExchange } from './geminiTokenExchange';

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

const CHAT_MODEL = 'gemini-2.5-flash';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ChatContent {
  role: string;
  parts: [{ text: string }];
}

// ─── /api/geminiChat ──────────────────────────────────────────────────────────
// Accepts: { history: ChatContent[], message: string }
// Returns: { text: string }
export const geminiChat = onRequest(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30 },
  async (req, res) => {
    if (!cors(req, res))                    return;
    if (!rateLimit(req, res))               return;
    if (!(await verifyAppCheck(req, res)))  return;

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method Not Allowed' });
      return;
    }

    const { history, message } = req.body as {
      history: ChatContent[];
      message: string;
    };

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'message is required' });
      return;
    }

    try {
      const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
      const chat = genAI.chats.create({
        model: CHAT_MODEL,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
        history: history ?? [],
      });

      const response = await chat.sendMessage({ message });
      res.json({ text: response.text ?? '' });
    } catch (err) {
      console.error('[geminiChat] error:', err);
      res.status(500).json({ error: 'Gemini request failed' });
    }
  }
);

// ─── /api/geminiExtractRFQ ────────────────────────────────────────────────────
// Accepts: { transcript: string }
// Returns: Record<string, string | null>
export const geminiExtractRFQ = onRequest(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30 },
  async (req, res) => {
    if (!cors(req, res))                    return;
    if (!rateLimit(req, res))               return;
    if (!(await verifyAppCheck(req, res)))  return;

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method Not Allowed' });
      return;
    }

    const { transcript } = req.body as { transcript: string };

    if (!transcript || typeof transcript !== 'string') {
      res.json({});
      return;
    }

    try {
      const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
      const response = await genAI.models.generateContent({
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
        res.json(JSON.parse(match?.[0] ?? '{}'));
      } catch {
        res.json({});
      }
    } catch (err) {
      console.error('[geminiExtractRFQ] error:', err);
      res.json({});
    }
  }
);
