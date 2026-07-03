/**
 * Local rule-based Trade Desk agent — ZERO API calls, zero billing.
 *
 * Replaces the previous Gemini-backed agent with a deterministic
 * slot-filling state machine. Business facts and the question flow
 * mirror the old system prompt (functions/src/config/systemPrompt.ts).
 *
 * Bilingual EN/AR — language detected per message from Arabic script.
 * Leads still flow to Firestore via leadsService (extractRFQ below).
 */
import { readSession, writeSession, clearSession } from '@/lib/sessionStorageUtils';

// ─── Types ────────────────────────────────────────────────────────────────────
type Lang = 'en' | 'ar';
type Intent = 'rfq' | 'meeting' | 'status';
export type Slots = Record<string, string | null>;

interface AgentState {
  lang: Lang;
  intent: Intent | null;
  clarified: boolean; // already asked the "quote / status / meeting?" question
  fieldIdx: number;
  retried: boolean;   // one validation retry per field, then accept as-is
  done: boolean;
  slots: Slots;
}

export interface TradeDeskAgent {
  sendMessage(text: string): Promise<string>;
  resetChat(): void;
}

// ponytail: single fixed key — fine while there is one widget per tab.
const RFQ_SLOTS_KEY = 'tradedesk_rfq_slots';

// ─── Company facts (the only facts the bot may state) ─────────────────────────
const CONTACT_EN =
  'You can reach us on WhatsApp / phone: +962 79 656 4791, +962 79 687 2273, +962 79 900 3707 — or email info@trilogytradingllc.com. Office: Wasfi Al Tal Street, Amman, Jordan.';
const CONTACT_AR =
  'تواصل معنا عبر واتساب / هاتف: +962 79 656 4791، +962 79 687 2273، +962 79 900 3707 — أو البريد info@trilogytradingllc.com. المكتب: شارع وصفي التل، عمّان، الأردن.';

const PRODUCTS_EN = `We source and supply (available on request — no stock or price promises):
1. Fertilizers & Agri-Inputs: Urea 46%N, DAP, MAP, NPK Blends, Ammonium Sulphate
2. Metals & Steel: HR Coil/Plate, CR Coil, Galvanized, PPGI/PPGL, Wire Rod, Rebar, H-Beam
3. Energy: Gas Oil EN590, Diesel, Fuel Oil, LPG, Bitumen 60/70
4. SRF/RDF: EN 15359 certified, NCV ~17 MJ/kg
5. Sulphur: 99.5%+ purity, Iraqi origin, FOB Basrah
6. Natural Pozzolana: Jordanian volcanic tuff, XRF-certified
7. Minerals: Rock Phosphate, Silica Sand`;
const PRODUCTS_AR = `نقوم بتوريد (حسب الطلب — دون وعود بالمخزون أو السعر):
1. الأسمدة: يوريا 46%، DAP، MAP، خلطات NPK، سلفات الأمونيوم
2. المعادن والحديد: لفائف ومسطحات، مجلفن، PPGI/PPGL، حديد تسليح، جسور H
3. الطاقة: غاز أويل EN590، ديزل، وقود ثقيل، غاز مسال، بيتومين 60/70
4. وقود مسترجع SRF/RDF معتمد EN 15359
5. الكبريت: نقاوة +99.5%، منشأ عراقي، FOB البصرة
6. البوزولانا الطبيعية: تف بركاني أردني بشهادة XRF
7. المعادن الخام: فوسفات صخري، رمل السيليكا`;

const PRICING_EN =
  "Pricing depends on specs, quantity, origin, and shipping terms. I'll capture your details for a formal offer from our team.";
const PRICING_AR =
  'السعر يعتمد على المواصفات والكمية والمنشأ وشروط الشحن. سأسجّل التفاصيل لتقديم عرض رسمي.';

const ABOUT_EN =
  'Trilogy Trading LLC, Amman, Jordan — your trusted partner in global trade and supply chain solutions: commodity sourcing, procurement support, logistics, trade finance (LC/SBLC), SGS/Intertek quality inspection, and MENA market representation.';
const ABOUT_AR =
  'ترايلوجي تريدينغ ذ.م.م، عمّان، الأردن — شريكك الموثوق في التجارة العالمية وسلاسل التوريد: توريد سلع، دعم مشتريات، لوجستيات، تمويل تجاري (LC/SBLC)، فحص جودة SGS/Intertek، وتمثيل تجاري في أسواق الشرق الأوسط.';

// ─── Field definitions (slot-filling) ─────────────────────────────────────────
interface FieldDef {
  slot: string;
  en: string;
  ar: string;
  hintEn?: string;
  hintAr?: string;
  validate?: (v: string) => boolean;
  normalize?: (v: string) => string;
}

const isEmail = (v: string) => /\S+@\S+\.\S+/.test(v);
const isPhone = (v: string) => (v.match(/\d/g) ?? []).length >= 7;

const FIELDS: Record<string, FieldDef> = {
  full_name:    { slot: 'full_name',    en: 'May I have your full name?', ar: 'ما اسمك الكامل؟' },
  company_name: { slot: 'company_name', en: 'What is your company name?', ar: 'ما اسم شركتك؟' },
  country:      { slot: 'country',      en: 'Which country are you based in?', ar: 'في أي دولة مقرّكم؟' },
  phone_whatsapp: {
    slot: 'phone_whatsapp',
    en: 'What is your phone / WhatsApp number (with country code)?',
    ar: 'ما رقم الهاتف / واتساب (مع رمز الدولة)؟',
    validate: isPhone,
    hintEn: "That doesn't look like a phone number — please include the country code, e.g. +962 79 123 4567.",
    hintAr: 'الرقم غير واضح — الرجاء إضافة رمز الدولة، مثال: ‎+962 79 123 4567.',
  },
  email: {
    slot: 'email',
    en: 'What is your email address?',
    ar: 'ما بريدك الإلكتروني؟',
    validate: isEmail,
    hintEn: "That doesn't look like an email — please retype it (e.g. name@company.com).",
    hintAr: 'البريد غير صحيح — الرجاء إعادة كتابته (مثال: name@company.com).',
  },
  buy_or_sell: {
    slot: 'buy_or_sell',
    en: 'Are you looking to buy or to sell?',
    ar: 'هل ترغب بالشراء أم البيع؟',
    normalize: (v) => (/sell|بيع/i.test(v) && !/buy|شراء/i.test(v) ? 'sell' : /buy|شراء/i.test(v) && !/sell|بيع/i.test(v) ? 'buy' : v),
  },
  product:  { slot: 'product',  en: 'Which product are you interested in? (e.g. Urea, Rebar, Cement, Diesel, Sulphur…)', ar: 'ما المنتج المطلوب؟ (مثل: يوريا، حديد تسليح، إسمنت، ديزل، كبريت…)' },
  specs:    { slot: 'specs',    en: 'Any specs? (grade / standard / packaging / certificates — or say "skip")', ar: 'ما المواصفات؟ (الدرجة / المعيار / التعبئة / الشهادات — أو قل "تخطي")' },
  quantity: { slot: 'quantity', en: 'What quantity and how often? (e.g. 5,000 MT monthly)', ar: 'ما الكمية وتكرار التوريد؟ (مثال: 5,000 طن شهرياً)' },
  incoterms: { slot: 'incoterms', en: 'Preferred Incoterms? (FOB / CFR / CIF — or "skip" if unsure)', ar: 'ما شروط الشحن المفضلة؟ (FOB / CFR / CIF — أو "تخطي" إذا غير متأكد)' },
  origin:      { slot: 'origin',      en: 'Any origin preference? (or "skip")', ar: 'هل لديك تفضيل للمنشأ؟ (أو "تخطي")' },
  destination: { slot: 'destination', en: 'What is the destination? (country + port / city)', ar: 'ما وجهة الشحن؟ (الدولة + الميناء / المدينة)' },
  timeline:    { slot: 'timeline',    en: 'What is your timeline / shipping window?', ar: 'ما الإطار الزمني المطلوب للشحن؟' },
  meeting_time: { slot: 'timeline', en: 'What day and time suit you for the call, and in which time zone?', ar: 'ما اليوم والوقت المناسبان للمكالمة، وبأي توقيت؟' },
  reference: { slot: 'specs', en: 'What is your reference number? (PO / BL / Invoice)', ar: 'ما الرقم المرجعي؟ (أمر شراء / بوليصة / فاتورة)' },
};

const FLOWS: Record<Intent, string[]> = {
  rfq:     ['full_name', 'company_name', 'country', 'phone_whatsapp', 'email', 'buy_or_sell', 'product', 'specs', 'quantity', 'incoterms', 'origin', 'destination', 'timeline'],
  meeting: ['full_name', 'company_name', 'phone_whatsapp', 'email', 'meeting_time'],
  status:  ['full_name', 'company_name', 'reference', 'product', 'destination', 'phone_whatsapp'],
};

// ─── Language + text helpers ──────────────────────────────────────────────────
const hasArabic = (s: string) => /[؀-ۿ]/.test(s);
const L = (lang: Lang, en: string, ar: string) => (lang === 'ar' ? ar : en);

const SKIP_RE = /^(skip|none|no|n\/a|-|لا|تخطي|لا يوجد)[.!؟?]*$/i;

// FAQ only fires on question-shaped messages so field answers
// (e.g. an email containing "mail") don't get hijacked mid-flow.
const QUESTION_RE = /[?؟]|^(what|how|who|where|which|do you|can you|tell me|ما|ماذا|كيف|هل|شو|وين|مين)\b/i;

function faqAnswer(text: string, lang: Lang): string | null {
  if (!QUESTION_RE.test(text)) return null;
  if (/price|pricing|cost|how much|سعر|أسعار|كم|بكم/i.test(text)) return L(lang, PRICING_EN, PRICING_AR);
  if (/products?|sell|supply|offer|catalog|منتج|تبيع|توفر|تورد/i.test(text)) return L(lang, PRODUCTS_EN, PRODUCTS_AR);
  if (/contact|whatsapp|phone|number|email|address|office|تواصل|واتساب|رقم|بريد|هاتف|عنوان|مكتب/i.test(text)) return L(lang, CONTACT_EN, CONTACT_AR);
  if (/who are you|about|company|trilogy|services?|من أنت|من انتم|عن الشركة|خدمات/i.test(text)) return L(lang, ABOUT_EN, ABOUT_AR);
  return null;
}

function detectIntent(text: string): Intent | null {
  if (/shipment|status|track|where.*(order|cargo)|شحنة|شحنتي|تتبع|وين.*طلب/i.test(text)) return 'status';
  if (/meeting|schedule|appointment|call me|اجتماع|موعد|مكالمة|اتصلوا/i.test(text)) return 'meeting';
  if (/buy|sell|price|quote|rfq|offer|need|want|supply|import|export|interested|urea|dap|npk|cement|steel|rebar|diesel|fuel|sulph|phosphate|bitumen|شراء|بيع|سعر|عرض|أريد|اريد|احتاج|أحتاج|توريد|استيراد|كمية|مهتم/i.test(text)) return 'rfq';
  return null;
}

function composeSummary(state: AgentState): string {
  const s = state.slots;
  const rows = Object.entries(s).filter(([, v]) => v);
  const list = rows.map(([k, v]) => `• ${k.replace(/_/g, ' ')}: ${v}`).join('\n');
  return L(
    state.lang,
    `Thank you${s.full_name ? `, ${s.full_name}` : ''}! Here is what I captured:\n${list}\n\nOur team will contact you shortly with a formal response. You can also send this instantly via the WhatsApp button above. ${CONTACT_EN}`,
    `شكراً${s.full_name ? ` ${s.full_name}` : ''}! هذا ما تم تسجيله:\n${list}\n\nسيتواصل معك فريقنا قريباً برد رسمي. يمكنك أيضاً الإرسال فوراً عبر زر واتساب في الأعلى. ${CONTACT_AR}`
  );
}

function intentAck(intent: Intent, lang: Lang): string {
  switch (intent) {
    case 'rfq':     return L(lang, "Great — I'll take your request details so our team can prepare a formal offer. A few quick questions, one at a time.", 'ممتاز — سأسجّل تفاصيل طلبك ليجهّز فريقنا عرضاً رسمياً. بعض الأسئلة السريعة، واحداً تلو الآخر.');
    case 'meeting': return L(lang, "Happy to arrange a call with our team. A few quick details first.", 'يسعدنا ترتيب مكالمة مع فريقنا. بعض التفاصيل السريعة أولاً.');
    case 'status':  return L(lang, "I'll log your shipment inquiry so the team can check and call you back. A few details please.", 'سأسجّل استفسارك عن الشحنة ليتحقق الفريق ويعاود الاتصال بك. بعض التفاصيل من فضلك.');
  }
}

// ─── State persistence ────────────────────────────────────────────────────────
function freshState(): AgentState {
  return { lang: 'en', intent: null, clarified: false, fieldIdx: 0, retried: false, done: false, slots: {} };
}

// ─── Agent factory ────────────────────────────────────────────────────────────
export function createTradeDeskAgent(instanceId = 'default'): TradeDeskAgent {
  const storageKey = `tradedesk_local_state_${instanceId}`;
  let state: AgentState = readSession<AgentState>(storageKey, freshState());

  function persist(): void {
    writeSession(storageKey, state);
    // Copy slots to the fixed key so the stateless extractRFQ() can read them.
    writeSession(RFQ_SLOTS_KEY, {
      ...state.slots,
      meeting_requested: state.intent === 'meeting' ? 'yes' : null,
      intent_summary: state.intent
        ? state.intent === 'status'
          ? `Shipment status inquiry${state.slots.specs ? ` — ref: ${state.slots.specs}` : ''}`
          : state.intent === 'meeting'
          ? `Meeting requested${state.slots.timeline ? ` — ${state.slots.timeline}` : ''}`
          : ['RFQ', state.slots.buy_or_sell, state.slots.product, state.slots.quantity].filter(Boolean).join(' — ')
        : null,
    });
  }

  function currentField(): FieldDef | null {
    if (!state.intent) return null;
    const key = FLOWS[state.intent][state.fieldIdx];
    return key ? FIELDS[key] : null;
  }

  function ask(field: FieldDef): string {
    return L(state.lang, field.en, field.ar);
  }

  return {
    async sendMessage(text: string): Promise<string> {
      const msg = text.trim();
      // Latch language per message: Arabic script wins, Latin resets to English.
      if (hasArabic(msg)) state.lang = 'ar';
      else if (/[a-z]/i.test(msg)) state.lang = 'en';

      let reply: string;

      const faq = faqAnswer(msg, state.lang);
      const field = currentField();

      if (state.done) {
        reply = faq ?? L(state.lang,
          `Your request is already recorded — our team will be in touch. ${CONTACT_EN}`,
          `طلبك مسجّل — سيتواصل معك فريقنا. ${CONTACT_AR}`);
      } else if (faq) {
        // Answer the question, then re-ask the pending field (if any).
        reply = field ? `${faq}\n\n${ask(field)}` : faq;
        if (!field && !state.intent) {
          reply += `\n\n${L(state.lang,
            'Is this about a quote, a shipment status, or scheduling a call?',
            'هل استفسارك عن عرض سعر، أو حالة شحنة، أو ترتيب مكالمة؟')}`;
          state.clarified = true;
        }
      } else if (!state.intent) {
        const intent = detectIntent(msg) ?? (state.clarified ? 'rfq' : null);
        if (!intent) {
          state.clarified = true;
          reply = L(state.lang,
            "I'm Trilogy's virtual assistant. Is this about a quote (buy/sell), a shipment status, or scheduling a call?",
            'أنا المساعد الافتراضي لشركة ترايلوجي. هل استفسارك عن عرض سعر (شراء/بيع)، أو حالة شحنة، أو ترتيب مكالمة؟');
        } else {
          state.intent = intent;
          state.fieldIdx = 0;
          const first = currentField();
          reply = `${intentAck(intent, state.lang)}\n\n${first ? ask(first) : ''}`;
        }
      } else if (field) {
        if (SKIP_RE.test(msg)) {
          state.slots[field.slot] = null;
        } else if (field.validate && !field.validate(msg) && !state.retried) {
          state.retried = true;
          persist();
          return L(state.lang, field.hintEn ?? field.en, field.hintAr ?? field.ar);
        } else {
          const value = (field.normalize ? field.normalize(msg) : msg).slice(0, 500);
          state.slots[field.slot] = value;
        }
        state.retried = false;
        state.fieldIdx += 1;
        const next = currentField();
        if (next) {
          reply = ask(next);
        } else {
          state.done = true;
          reply = composeSummary(state);
        }
      } else {
        state.done = true;
        reply = composeSummary(state);
      }

      persist();
      return reply;
    },

    resetChat(): void {
      state = freshState();
      clearSession(storageKey);
      clearSession(RFQ_SLOTS_KEY);
    },
  };
}

// ─── RFQ extraction (local — no API) ─────────────────────────────────────────
/**
 * Build the RFQ field object from the slots the agent collected, with a
 * regex fallback over the raw transcript for email/phone (covers the case
 * where the user volunteered contact info outside the guided flow).
 */
export async function extractRFQ(
  messages: { role: 'user' | 'agent'; text: string }[]
): Promise<Record<string, string | null>> {
  const slots = readSession<Slots>(RFQ_SLOTS_KEY, {});
  const userText = messages.filter((m) => m.role === 'user').map((m) => m.text).join('\n');

  const email = slots.email ?? userText.match(/[^\s@]+@[^\s@]+\.[^\s@,;]+/)?.[0] ?? null;
  const phone = slots.phone_whatsapp ?? userText.match(/\+?\d[\d\s().-]{6,}\d/)?.[0] ?? null;

  return {
    full_name: slots.full_name ?? null,
    company_name: slots.company_name ?? null,
    country: slots.country ?? null,
    phone_whatsapp: phone,
    email,
    buy_or_sell: slots.buy_or_sell ?? null,
    product: slots.product ?? null,
    specs: slots.specs ?? null,
    quantity: slots.quantity ?? null,
    incoterms: slots.incoterms ?? null,
    origin: slots.origin ?? null,
    destination: slots.destination ?? null,
    timeline: slots.timeline ?? null,
    payment_notes: slots.payment_notes ?? null,
    meeting_requested: slots.meeting_requested ?? null,
    intent_summary: slots.intent_summary ?? (userText.slice(0, 200) || null),
  };
}
