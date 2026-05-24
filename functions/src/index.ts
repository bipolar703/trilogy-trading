import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT } from './config/systemPrompt';

export { fredProxy } from './fredProxy';
export { alphaVantageProxy } from './alphaVantageProxy';
export { geminiTokenExchange } from './geminiTokenExchange';

const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

const CHAT_MODEL = 'gemini-2.0-flash';

interface ChatContent {
  role: string;
  parts: [{ text: string }];
}

export const geminiChat = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30, enforceAppCheck: false },
  async (request) => {
    const { history, message } = request.data as { history: ChatContent[]; message: string };

    if (!message || typeof message !== 'string') {
      throw new HttpsError('invalid-argument', 'message is required');
    }

    try {
      const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY.value() });
      const contents = [
        ...(history ?? []),
        { role: 'user', parts: [{ text: message }] },
      ];
      const response = await genAI.models.generateContent({
        model: CHAT_MODEL,
        contents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
      });
      return { text: response.text ?? '' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[geminiChat] error:', msg);
      throw new HttpsError('internal', msg);
    }
  }
);

export const geminiExtractRFQ = onCall(
  { secrets: [GEMINI_API_KEY], timeoutSeconds: 30, enforceAppCheck: false },
  async (request) => {
    const { transcript } = request.data as { transcript: string };

    if (!transcript || typeof transcript !== 'string') {
      return {};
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
        return JSON.parse(match?.[0] ?? '{}');
      } catch {
        return {};
      }
    } catch (err) {
      console.error('[geminiExtractRFQ] error:', err);
      return {};
    }
  }
);
