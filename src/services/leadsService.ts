import emailjs from '@emailjs/browser';

// ─── Client-side save cooldown ────────────────────────────────────────────────
// Prevents accidental duplicate saves within a single page session.
// Server-side protection: App Check + Firestore schema rules.
const SAVE_COOLDOWN_MS = 30_000; // 30 seconds between saves per source
const lastSaveTimestamps: Record<string, number> = {};

function isOnCooldown(source: string): boolean {
  const last = lastSaveTimestamps[source] ?? 0;
  return Date.now() - last < SAVE_COOLDOWN_MS;
}

function recordSave(source: string): void {
  lastSaveTimestamps[source] = Date.now();
}

export interface LeadRecord {
  source: 'chat' | 'voice' | 'contact_form';
  full_name: string | null;
  company_name: string | null;
  country: string | null;
  phone_whatsapp: string | null;
  email: string | null;
  buy_or_sell: string | null;
  product: string | null;
  specs: string | null;
  quantity: string | null;
  incoterms: string | null;
  origin: string | null;
  destination: string | null;
  timeline: string | null;
  payment_notes: string | null;
  meeting_requested: string | null;
  intent_summary: string | null;
  raw_transcript: string;
  transcript_length: number;
  saved_at: unknown;
}

// ── EmailJS notification ──────────────────────────────────────────────────────
async function sendEmailNotification(lead: LeadRecord): Promise<void> {
  const serviceId  = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
  const publicKey  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) return; // not configured — skip silently

  const params = {
    source:       lead.source === 'voice'
      ? '🎙️ Voice Call'
      : lead.source === 'contact_form'
      ? '📋 Contact Form'
      : '💬 Chat',
    full_name:    lead.full_name    ?? '—',
    company_name: lead.company_name ?? '—',
    country:      lead.country      ?? '—',
    phone:        lead.phone_whatsapp ?? '—',
    email:        lead.email        ?? '—',
    buy_or_sell:  lead.buy_or_sell  ?? '—',
    product:      lead.product      ?? '—',
    quantity:     lead.quantity     ?? '—',
    incoterms:    lead.incoterms    ?? '—',
    origin:       lead.origin       ?? '—',
    destination:  lead.destination  ?? '—',
    timeline:     lead.timeline     ?? '—',
    intent:       lead.intent_summary ?? '—',
    transcript:   lead.raw_transcript.slice(0, 1500),
  };

  await emailjs.send(serviceId, templateId, params, { publicKey });
}

/**
 * Save a conversation to Firestore `leads` collection.
 * Always saves as long as there is at least one user message.
 * After saving, sends an email notification via EmailJS (if configured).
 */
export async function saveLeadToFirestore(
  messages: { role: 'user' | 'agent'; text: string }[],
  source: 'chat' | 'voice'
): Promise<string | null> {
  const userMessages = messages.filter((m) => m.role === 'user');
  if (userMessages.length === 0) return null;

  if (isOnCooldown(source)) {
    if (import.meta.env.DEV) console.warn(`[leadsService] Save skipped — cooldown active for source "${source}"`);
    return null;
  }

  const raw_transcript = messages
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Agent'}: ${m.text}`)
    .join('\n')
    .slice(0, 10_000);

  let rfq: Record<string, string | null> = {};
  try {
    const { extractRFQ } = await import('@/services/tradeDeskAgent');
    rfq = await extractRFQ(messages);
  } catch (err) {
    if (import.meta.env.DEV) console.warn('[leadsService] RFQ extraction failed, saving raw transcript only:', err);
  }

  const [{ getFirestore, collection, addDoc, serverTimestamp }, { app, initAppCheck }] = await Promise.all([
    import('firebase/firestore/lite'),
    import('@/lib/firebase'),
  ]);

  const lead: LeadRecord = {
    source,
    full_name:        rfq.full_name        ?? null,
    company_name:     rfq.company_name     ?? null,
    country:          rfq.country          ?? null,
    phone_whatsapp:   rfq.phone_whatsapp   ?? null,
    email:            rfq.email            ?? null,
    buy_or_sell:      rfq.buy_or_sell      ?? null,
    product:          rfq.product          ?? null,
    specs:            rfq.specs            ?? null,
    quantity:         rfq.quantity         ?? null,
    incoterms:        rfq.incoterms        ?? null,
    origin:           rfq.origin           ?? null,
    destination:      rfq.destination      ?? null,
    timeline:         rfq.timeline         ?? null,
    payment_notes:    rfq.payment_notes    ?? null,
    meeting_requested: rfq.meeting_requested ?? null,
    intent_summary:   rfq.intent_summary   ?? null,
    raw_transcript,
    transcript_length: messages.length,
    saved_at: serverTimestamp(),
  };

  try {
    initAppCheck();
    const docRef = await addDoc(collection(getFirestore(app), 'leads'), lead);
    recordSave(source);
    if (import.meta.env.DEV) console.log('%c[Trilogy] Lead saved to Firestore ✓', 'color: #c9a84c; font-weight: bold', docRef.id);

    // Send email notification (best-effort, non-blocking)
    sendEmailNotification(lead).catch((err) => {
      if (import.meta.env.DEV) console.warn('[leadsService] Email notification failed:', err);
    });

    return docRef.id;
  } catch (err) {
    if (import.meta.env.DEV) console.error('%c[Trilogy] Firestore write FAILED', 'color: red; font-weight: bold', err);
    return null;
  }
}

// ─── Contact form field mapping ───────────────────────────────────────────────
// Contact.tsx WizardData → LeadRecord
//   product      → product
//   volume       → quantity
//   destination  → destination
//   incoterm     → incoterms
//   timeline     → timeline
//   payment      → payment_notes
//   name         → full_name
//   company      → company_name
//   email        → email
//   phone        → phone_whatsapp
//   message      → intent_summary
//   (no form field) → country, origin, specs, buy_or_sell  → null / defaults
//   source                                                 → 'contact_form'
export interface ContactFormData {
  product: string;
  volume: string;
  destination: string;
  incoterm: string;
  timeline: string;
  payment: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
}

/**
 * Save a Contact-page RFQ wizard submission directly to Firestore.
 *
 * Unlike saveLeadToFirestore(), this path skips AI transcript extraction
 * because the form data is already fully structured. Email notification
 * is still fired (best-effort) so the team is alerted immediately.
 */
export async function saveContactLead(form: ContactFormData): Promise<string | null> {
  if (isOnCooldown('contact_form')) {
    if (import.meta.env.DEV) console.warn('[leadsService] Save skipped — cooldown active for contact_form');
    return null;
  }

  const [{ getFirestore, collection, addDoc, serverTimestamp }, { app, initAppCheck }] = await Promise.all([
    import('firebase/firestore/lite'),
    import('@/lib/firebase'),
  ]);

  const lead: LeadRecord = {
    source: 'contact_form',
    full_name:        form.name      || null,
    company_name:     form.company   || null,
    country:          null,
    phone_whatsapp:   form.phone     || null,
    email:            form.email     || null,
    buy_or_sell:      'buy',
    product:          form.product   || null,
    specs:            null,
    quantity:         form.volume    || null,
    incoterms:        form.incoterm  || null,
    origin:           null,
    destination:      form.destination || null,
    timeline:         form.timeline  || null,
    payment_notes:    form.payment   || null,
    meeting_requested: null,
    intent_summary:   form.message   || null,
    raw_transcript: [
      'Contact form submission',
      `Name: ${form.name}`,
      `Company: ${form.company}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
      `Product: ${form.product}`,
      `Volume: ${form.volume}`,
      `Destination: ${form.destination}`,
      `Incoterm: ${form.incoterm}`,
      `Timeline: ${form.timeline}`,
      `Payment: ${form.payment}`,
      `Message: ${form.message}`,
    ].join('\n').slice(0, 10_000),
    transcript_length: 1,
    saved_at: serverTimestamp(),
  };

  try {
    initAppCheck();
    const docRef = await addDoc(collection(getFirestore(app), 'leads'), lead);
    recordSave('contact_form');
    if (import.meta.env.DEV) console.log('%c[Trilogy] Contact lead saved ✓', 'color: #c9a84c; font-weight: bold', docRef.id);

    // Best-effort email notification — same path as chat/voice leads.
    sendEmailNotification(lead).catch((err) => {
      if (import.meta.env.DEV) console.warn('[leadsService] Contact email notification failed:', err);
    });

    return docRef.id;
  } catch (err) {
    if (import.meta.env.DEV) console.error('[Contact] Firestore write failed:', err);
    return null;
  }
}
