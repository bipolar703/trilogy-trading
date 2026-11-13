import { trackEvent } from '@/lib/analytics';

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
  // Mirrored by the source enum in firestore.rules and SOURCES in
  // public/api/lead-alert.php — change all three together.
  source: 'chat' | 'voice' | 'contact_form' | 'datasheet';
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

// ── New-lead alert ────────────────────────────────────────────────────────────
// public/api/lead-alert.php sends the lead to the sales Telegram chat. keepalive
// lets the request finish even if the visitor closes the tab right after
// submitting. Failures surface in GA4 as `lead_alert_failed`; the lead itself
// is already safe in Firestore and visible in /admin/rfqs.
function sendLeadAlert(id: string, lead: LeadRecord): void {
  if (import.meta.env.DEV) return; // no PHP behind the Vite dev server

  fetch('/api/lead-alert.php', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    // saved_at is a serverTimestamp() sentinel, not data; undefined drops it.
    body: JSON.stringify({ ...lead, saved_at: undefined, id }),
  })
    .then((res) => { if (!res.ok) trackEvent('lead_alert_failed', { status: res.status }); })
    .catch(() => trackEvent('lead_alert_failed', { status: 0 }));
}

/**
 * Save a conversation to Firestore `leads` collection.
 * Always saves as long as there is at least one user message.
 * After saving, asks the server to send a Telegram alert for the lead.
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

    sendLeadAlert(docRef.id, lead);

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

export interface DatasheetRequestForm {
  name: string;
  company: string;
  email: string;
  phone: string;
}

/** The datasheet a request is for; the fields the lead and the alert name it by. */
export interface DatasheetRef {
  id: string;
  title: string;
  grade: string;
}

/**
 * Save a datasheet request (ADR-0001) as a lead with source "datasheet".
 * Same shape as a contact lead: the visitor identified themselves to download
 * `datasheet`'s PDF. Fire-and-forget alert after a successful save, like the
 * other paths. Returns the new document id, or null on cooldown or failure.
 */
export async function saveDatasheetRequest(form: DatasheetRequestForm, datasheet: DatasheetRef): Promise<string | null> {
  if (isOnCooldown('datasheet')) {
    if (import.meta.env.DEV) console.warn('[leadsService] Save skipped — cooldown active for datasheet');
    return null;
  }

  const [{ getFirestore, collection, addDoc, serverTimestamp }, { app, initAppCheck }] = await Promise.all([
    import('firebase/firestore/lite'),
    import('@/lib/firebase'),
  ]);

  const product = `${datasheet.title} ${datasheet.grade}`.trim();
  const lead: LeadRecord = {
    source: 'datasheet',
    full_name:        form.name    || null,
    company_name:     form.company || null,
    country:          null,
    phone_whatsapp:   form.phone   || null,
    email:            form.email   || null,
    buy_or_sell:      'buy',
    product,
    specs:            null,
    quantity:         null,
    incoterms:        null,
    origin:           null,
    destination:      null,
    timeline:         null,
    payment_notes:    null,
    meeting_requested: null,
    intent_summary:   `Datasheet request: ${datasheet.id}`,
    raw_transcript: [
      'Datasheet request',
      `Datasheet: ${datasheet.id}`,
      `Product: ${product}`,
      `Name: ${form.name}`,
      `Company: ${form.company}`,
      `Email: ${form.email}`,
      `Phone: ${form.phone}`,
    ].join('\n').slice(0, 10_000),
    transcript_length: 1,
    saved_at: serverTimestamp(),
  };

  try {
    initAppCheck();
    const docRef = await addDoc(collection(getFirestore(app), 'leads'), lead);
    recordSave('datasheet');
    sendLeadAlert(docRef.id, lead);
    return docRef.id;
  } catch (err) {
    if (import.meta.env.DEV) console.error('[leadsService] Datasheet request write failed:', err);
    return null;
  }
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

    sendLeadAlert(docRef.id, lead); // same path as chat/voice leads

    return docRef.id;
  } catch (err) {
    if (import.meta.env.DEV) console.error('[Contact] Firestore write failed:', err);
    return null;
  }
}
