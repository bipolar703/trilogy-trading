const CHAT_MODEL = 'gemini-2.5-flash-preview-05-20';

const EXTRACT_PROMPT = `You are a data extractor. From the conversation below, extract all available RFQ fields into a JSON object. Use null for any field not mentioned. Return ONLY valid JSON — no markdown, no explanation.

Fields: full_name, company_name, country, phone_whatsapp, email, buy_or_sell, product, specs, quantity, incoterms, origin, destination, timeline, payment_notes, meeting_requested, intent_summary.

Conversation:
`;

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method Not Allowed' }); return; }

  const { transcript } = req.body ?? {};
  if (!transcript) { res.status(200).json({}); return; }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) { res.status(200).json({}); return; }

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${CHAT_MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: EXTRACT_PROMPT + transcript }] }],
          generationConfig: { temperature: 0, maxOutputTokens: 512 },
        }),
      }
    );

    const data = await geminiRes.json() as any;
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const match = raw.match(/\{[\s\S]*\}/);
    try { res.status(200).json(JSON.parse(match?.[0] ?? '{}')); }
    catch { res.status(200).json({}); }
  } catch {
    res.status(200).json({});
  }
}
