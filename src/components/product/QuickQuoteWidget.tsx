import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import { Check, Loader2 } from 'lucide-react';
import { saveContactLead, type ContactFormData } from '@/services/leadsService';
import { trackEvent, EVENTS } from '@/lib/analytics';
import { SITE } from '@/data/siteData';

export interface QuickQuoteWidgetProps {
  productId: string;
  title: string;
  incoterms: string[];
}

type Status = 'idle' | 'submitting' | 'success' | 'error';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s()-]{4,}$/;

const inputCls = (hasError: boolean) =>
  `w-full bg-navy-950 border ${hasError ? 'border-red-500/50' : 'border-white/[0.08]'} focus:border-gold-400/40 focus:ring-1 focus:ring-gold-500/40 rounded-xl px-4 py-3 text-white/80 placeholder-white/25 outline-none transition text-sm`;

export default function QuickQuoteWidget({ productId, title, incoterms }: QuickQuoteWidgetProps) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState('');
  const [incoterm, setIncoterm] = useState('');
  const [contact, setContact] = useState('');
  const [errors, setErrors] = useState<{ quantity?: string; incoterm?: string; contact?: string }>({});
  const [status, setStatus] = useState<Status>('idle');

  const rawPhone = SITE.phone.replace(/[\s+\-()]/g, '');
  const waHref = `https://wa.me/${rawPhone}?text=${encodeURIComponent(
    `RFQ — ${title}${quantity ? `, ${quantity} MT` : ''}${incoterm ? `, ${incoterm}` : ''}`
  )}`;

  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!quantity.trim()) errs.quantity = t('product_detail.quick_quote.errors.quantity_required');
    if (!incoterm) errs.incoterm = t('product_detail.quick_quote.errors.incoterm_required');
    if (!contact.trim()) {
      errs.contact = t('product_detail.quick_quote.errors.contact_required');
    } else if (!EMAIL_RE.test(contact.trim()) && !PHONE_RE.test(contact.trim())) {
      errs.contact = t('product_detail.quick_quote.errors.contact_invalid');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setStatus('submitting');

    const isEmail = EMAIL_RE.test(contact.trim());
    const form: ContactFormData = {
      product: productId,
      volume: `${quantity.trim()} MT`,
      destination: '',
      incoterm,
      timeline: '',
      payment: '',
      name: '',
      company: '',
      email: isEmail ? contact.trim() : '',
      phone: isEmail ? '' : contact.trim(),
      message: 'Quick quote request',
    };

    try {
      trackEvent(EVENTS.FORM_SUBMIT, { form_id: 'quick_quote', product: productId });
      const id = await saveContactLead(form);
      if (id === null) throw new Error('saveContactLead returned null');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-gold-500/20 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center">
          <Check size={20} className="text-gold-400" />
        </div>
        <h3 className="text-lg font-black text-white uppercase tracking-tight">
          {t('product_detail.quick_quote.success_title')}
        </h3>
        <p className="text-sm text-white/55">{t('product_detail.quick_quote.success_desc')}</p>
      </div>
    );
  }

  return (
    <div className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/10 space-y-5">
      <div>
        <h3 className="text-lg font-black text-white uppercase tracking-tight">
          {t('product_detail.quick_quote.title')}
        </h3>
        <p className="text-sm text-white/55 mt-1">{t('product_detail.quick_quote.subtitle')}</p>
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="qq-quantity" className="block text-xs font-black uppercase tracking-widest text-white/55 mb-2">
            {t('product_detail.quick_quote.quantity_label')}
          </label>
          <input
            id="qq-quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder={t('product_detail.quick_quote.quantity_placeholder')}
            className={inputCls(!!errors.quantity)}
          />
          {errors.quantity && <p className="mt-1.5 text-xs text-red-400">{errors.quantity}</p>}
        </div>

        <div>
          <label htmlFor="qq-incoterm" className="block text-xs font-black uppercase tracking-widest text-white/55 mb-2">
            {t('product_detail.quick_quote.incoterm_label')}
          </label>
          <select
            id="qq-incoterm"
            value={incoterm}
            onChange={(e) => setIncoterm(e.target.value)}
            className={inputCls(!!errors.incoterm)}
          >
            <option value="">{t('product_detail.quick_quote.incoterm_placeholder')}</option>
            {incoterms.map((term) => (
              <option key={term} value={term}>{term}</option>
            ))}
          </select>
          {errors.incoterm && <p className="mt-1.5 text-xs text-red-400">{errors.incoterm}</p>}
        </div>

        <div>
          <label htmlFor="qq-contact" className="block text-xs font-black uppercase tracking-widest text-white/55 mb-2">
            {t('product_detail.quick_quote.contact_label')}
          </label>
          <input
            id="qq-contact"
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder={t('product_detail.quick_quote.contact_placeholder')}
            className={inputCls(!!errors.contact)}
          />
          {errors.contact && <p className="mt-1.5 text-xs text-red-400">{errors.contact}</p>}
        </div>
      </div>

      {status === 'error' && (
        <p className="text-sm text-red-400" role="alert">{t('product_detail.quick_quote.error_title')}</p>
      )}

      <m.button
        type="button"
        onClick={handleSubmit}
        disabled={status === 'submitting'}
        whileTap={{ scale: 0.97 }}
        className="w-full py-3.5 rounded-xl bg-gold-500 text-black font-black uppercase tracking-[0.25em] text-xs hover:bg-gold-400 transition disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            {t('product_detail.quick_quote.submitting')}
          </>
        ) : (
          t('product_detail.quick_quote.submit_button')
        )}
      </m.button>

      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="block text-center text-xs text-white/45 hover:text-white/70 transition"
      >
        {t('product_detail.quick_quote.whatsapp_fallback')}
      </a>
    </div>
  );
}
