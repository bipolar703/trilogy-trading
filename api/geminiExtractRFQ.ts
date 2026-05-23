import { GoogleGenAI } from '@google/genai';

const CHAT_MODEL = 'gemini-2.0-flash';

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

  const { transcript } = req.body as { transcript: string };

  if (!transcript || typeof transcript !== 'string') {
    res.status(200).json({});
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(200).json({});
    return;
  }

  try {
    const genAI = new GoogleGenAI({ apiKey });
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
      res.status(200).json(JSON.parse(match?.[0] ?? '{}'));
    } catch {
      res.status(200).json({});
    }
  } catch (err) {
    console.error('[geminiExtractRFQ]', err instanceof Error ? err.message : String(err));
    res.status(200).json({});
  }
}
