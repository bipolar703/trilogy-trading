import { GoogleGenAI } from '@google/genai';
import { SYSTEM_PROMPT } from '../src/config/systemPrompt';

const CHAT_MODEL = 'gemini-2.0-flash';

interface ChatContent {
  role: string;
  parts: [{ text: string }];
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const { history, message } = req.body as { history: ChatContent[]; message: string };

  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'message is required' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
    return;
  }

  try {
    const genAI = new GoogleGenAI({ apiKey });
    const contents = [
      ...(history ?? []),
      { role: 'user', parts: [{ text: message }] },
    ];
    const response = await genAI.models.generateContent({
      model: CHAT_MODEL,
      contents,
      config: { systemInstruction: SYSTEM_PROMPT, temperature: 0.4, maxOutputTokens: 1024 },
    });
    res.status(200).json({ text: response.text ?? '' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[geminiChat]', msg);
    res.status(500).json({ error: msg });
  }
}
