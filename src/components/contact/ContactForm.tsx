import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  Sprout, Cog, HardHat, Zap, Flame, FlaskConical,
  Check, ChevronRight, ChevronLeft,
  Globe2, CreditCard, CalendarClock, User, Package, X,
  Building2,
} from 'lucide-react'
import { SITE, PRODUCT_CATEGORIES } from '@/data/siteData'
import MagneticButton from '@/components/MagneticButton'

// ─── Icon map ────────────────────────────────────────────────────
const PRODUCT_ICON_MAP: Record<string, React.ReactNode> = {
  fertilizers:  <Sprout size={20} />,
  metals:       <Cog size={20} />,
  construction: <HardHat size={20} />,
  energy:       <Zap size={20} />,
  srf:          <Flame size={20} />,
  sulphur:      <FlaskConical size={20} />,
  epcf:         <Building2 size={20} />,
}

// ─── Product icon color map ───────────────────────────────────────
const PRODUCT_COLOR_MAP: Record<string, string> = {
  fertilizers:  'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  metals:       'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  construction: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
  energy:       'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  srf:          'bg-green-500/10 text-green-400 border border-green-500/20',
  sulphur:      'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  epcf:         'bg-gold-400/10 text-gold-400 border border-gold-400/25',
}

// ─── EPC+F synthetic product entry ───────────────────────────────
const EPCF_ENTRY = {
  id: 'epcf',
  title: 'EPC+F / EBC / BOT',
  subtitle: 'Infrastructure · Engineering · Finance',
}

const INCOTERMS = ['EXW', 'FOB', 'CIF', 'CFR', 'DAP', 'DDP']

const TIMELINES = [
  { id: 'urgent',   label: 'Urgent',   sub: 'Within 2 weeks' },
  { id: 'standard', label: 'Standard', sub: '1–2 months' },
  { id: 'planned',  label: 'Planned',  sub: '3–6 months' },
  { id: 'flexible', label: 'Flexible', sub: 'Open timeline' },
]

const PAYMENTS = [
  { id: 'lc',           label: 'LC',           sub: 'Letter of Credit' },
  { id: 'sblc',         label: 'SBLC',         sub: 'Standby LC' },
  { id: 'tt',           label: 'TT',            sub: 'Telegraphic Transfer' },
  { id: 'open_account', label: 'Open Account', sub: 'For established partners' },
]

const STEP_LABEL_KEYS = ['contact.step1', 'contact.step2', 'contact.step3', 'contact.step4']
const STEP_ICONS = [Package, Globe2, CalendarClock, User]

// ─── Shared input class ───────────────────────────────────────────
const inputCls = (hasError?: boolean) =>
  `w-full bg-navy-950 border ${hasError ? 'border-red-500/50' : 'border-white/[0.08]'} focus:border-gold-400/40 focus:ring-1 focus:ring-gold-500/40 rounded-xl px-5 py-3.5 text-white/80 placeholder-white/15 outline-none transition text-sm`

// ─── Step indicator ───────────────────────────────────────────────
function StepIndicator({ step }: { step: number }) {
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === 'ar'
  const stepLabels = STEP_LABEL_KEYS.map(k => t(k))
  return (
    <div className="flex items-center w-full mb-10 relative px-2">
      <span className="sr-only" aria-live="polite">Step {step} of 4: {stepLabels[step - 1]}</span>
      {/* Background track */}
      <div className="absolute top-[22px] left-[8%] right-[8%] h-[1px] bg-white/[0.05] z-0" />
      {/* Gold progress track */}
      <div className="absolute top-[22px] left-[8%] right-[8%] h-[1px] z-0">
        <motion.div
          className={`h-full ${isRTL ? 'origin-right' : 'origin-left'}`}
          style={{
            background: isRTL
              ? 'linear-gradient(270deg, var(--gold-80), var(--gold-20))'
              : 'linear-gradient(90deg, var(--gold-80), var(--gold-20))',
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: (step - 1) / 3 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {stepLabels.map((label, i) => {
        const num = i + 1
        const done = num < step
        const active = num === step
        const StepIcon = STEP_ICONS[i]
        return (
          <div key={label} className="flex flex-col items-center flex-1 relative z-10">
            <motion.div
              initial={false}
              animate={{
                scale: active ? 1.1 : 1,
                backgroundColor: done ? '#d4af37' : active ? 'var(--gold-10)' : 'var(--color-navy-950)',
                borderColor: done ? 'var(--gold-80)' : active ? 'var(--gold-50)' : 'rgba(255,255,255,0.07)',
                boxShadow: active ? '0 0 20px var(--gold-30), 0 0 40px var(--gold-10)' : 'none',
              }}
              className="w-11 h-11 rounded-2xl flex items-center justify-center border-2 transition duration-500"
            >
              {done ? (
                <Check size={15} className="text-black" strokeWidth={3} />
              ) : (
                <StepIcon size={15} className={`transition-colors duration-500 ${active ? 'text-gold-400' : 'text-white/40'}`} />
              )}
            </motion.div>
            <span className={`mt-2 text-[0.6875rem] font-black uppercase tracking-[0.22em] transition duration-500 text-center leading-tight max-w-[64px] ${done || active ? 'text-gold-400/70' : 'text-white/40'}`}>
              {label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Form data type ───────────────────────────────────────────────
export interface WizardData {
  product: string
  volume: string
  destination: string
  incoterm: string
  timeline: string
  payment: string
  name: string
  company: string
  email: string
  phone: string
  message: string
}

// ─── Props ────────────────────────────────────────────────────────
interface ContactFormProps {
  step: number
  direction: number
  formData: WizardData
  errors: Partial<Record<keyof WizardData, string>>
  submitted: boolean
  isSubmitting: boolean
  error: boolean
  shaking: boolean
  set: (field: keyof WizardData, value: string) => void
  goNext: () => void
  goBack: () => void
  handleSubmit: () => void
  onDismissError: () => void
  onNewRfq: () => void
}

export default function ContactForm({
  step,
  direction,
  formData,
  errors,
  submitted,
  isSubmitting,
  error,
  shaking,
  set,
  goNext,
  goBack,
  handleSubmit,
  onDismissError,
  onNewRfq,
}: ContactFormProps) {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'
  const prefersReducedMotion = useReducedMotion()

  // Gold particle positions — 8 dots at 45° intervals
  const PARTICLES = [0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
    const rad = (deg * Math.PI) / 180
    const dist = 56 + (i % 2) * 16
    return { x: Math.cos(rad) * dist, y: Math.sin(rad) * dist, size: i % 3 === 0 ? 5 : 3 }
  })

  // ── Slide variants ──
  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  }

  return (
    <div>
      <AnimatePresence mode="wait">
        {submitted ? (
          /* ── Success state ── */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center text-center bg-navy-900 rounded-2xl border border-white/[0.06] p-16 gap-8 min-h-[400px] md:min-h-[500px]"
          >
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
              className="relative"
            >
              <div className="w-24 h-24 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center shadow-[0_0_60px_var(--gold-20)]">
                <Check size={40} className="text-gold-400" strokeWidth={2.5} />
              </div>
              <div className="absolute inset-0 rounded-full bg-gold-400/5 motion-safe:animate-ping" style={{ animationDuration: '2s' }} />

              {/* Gold particle burst */}
              {!prefersReducedMotion && PARTICLES.map((p, i) => (
                <motion.div
                  key={i}
                  className="absolute top-1/2 left-1/2 rounded-full bg-gold-400"
                  style={{ width: p.size, height: p.size, marginLeft: -p.size / 2, marginTop: -p.size / 2 }}
                  initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
                  animate={{ x: p.x, y: p.y, opacity: [0, 0.9, 0], scale: [0, 1, 0.6] }}
                  transition={{ duration: 0.9, delay: 0.25 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}
            </motion.div>

            <div>
              <p className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/70 mb-3">
                Trilogy Trading LLC
              </p>
              <h3 className="font-black text-3xl text-white mb-3">{t('contact.rfq_success_title')}</h3>
              <p className="text-white/55 text-base leading-relaxed max-w-sm">
                {t('contact.rfq_success_desc')}
              </p>
            </div>

            <MagneticButton>
              <button
                className="px-10 py-3.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-black font-black uppercase tracking-[0.2em] text-[0.6875rem] hover:opacity-90 transition active:scale-95"
                onClick={onNewRfq}
              >
                {t('contact.new_rfq')}
              </button>
            </MagneticButton>
          </motion.div>
        ) : (
          /* ── Wizard shell ── */
          <motion.div
            key="wizard"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            dir={isAr ? 'rtl' : 'ltr'}
            className={`bg-navy-900 rounded-2xl border border-white/[0.06] overflow-hidden${shaking ? ' animate-shake' : ''}`}
          >
            {/* Terminal header bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.05] bg-navy-950/60">
              <div aria-hidden="true" className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/70" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <span className="w-3 h-3 rounded-full bg-green-500/70" />
              </div>
              <p className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-white/50">
                {formData.product === 'epcf' ? 'PROJECT INQUIRY' : `RFQ WIZARD — STEP ${step}/4`}
              </p>
              <div className="w-16" />
            </div>

            <div className="p-8 lg:p-10">
              <StepIndicator step={step} />

              {/* Animated step panels */}
              <div className="overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: 'easeInOut' }}
                    >
                      <div className="mb-6">
                        <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-1">{t('contact.step1')}</span>
                        <h3 className="text-white font-black text-xl uppercase tracking-tight">{t('contact.sourcing_q')}</h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {[...PRODUCT_CATEGORIES, EPCF_ENTRY].map(cat => {
                          const selected = formData.product === cat.id
                          const iconColorCls = PRODUCT_COLOR_MAP[cat.id] ?? 'bg-white/10 text-white/40 border border-white/10'
                          const isEpcf = cat.id === 'epcf'
                          return (
                            <motion.button
                              key={cat.id}
                              type="button"
                              onClick={() => set('product', cat.id)}
                              aria-label={`Select ${isEpcf ? cat.title : t(`products.${cat.id}.title`, cat.title)}`}
                              aria-pressed={selected}
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.97 }}
                              className={`relative flex flex-col gap-3 p-4 rounded-2xl border transition duration-200 text-left group ${
                                isEpcf
                                  ? selected
                                    ? 'border-gold-400/50 bg-gold-400/[0.08] shadow-[0_0_32px_var(--gold-10)] col-span-2 sm:col-span-1'
                                    : 'border-gold-400/20 bg-gold-400/[0.03] hover:border-gold-400/35 hover:bg-gold-400/[0.06] col-span-2 sm:col-span-1'
                                  : selected
                                    ? 'border-gold-400/40 bg-gold-400/[0.06] shadow-[0_0_24px_var(--gold-08)]'
                                    : 'border-white/[0.06] bg-navy-950 hover:border-white/[0.12] hover:bg-white/[0.02]'
                              }`}
                            >
                              {selected && (
                                <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-gold-500 flex items-center justify-center shadow-[0_0_12px_var(--gold-40)]">
                                  <Check size={10} className="text-black" strokeWidth={3} />
                                </span>
                              )}
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColorCls}`}>
                                {PRODUCT_ICON_MAP[cat.id] ?? <Package size={20} className="text-white/55" />}
                              </div>
                              <div className="min-w-0">
                                <p className={`text-[0.6875rem] font-black uppercase tracking-[0.15em] leading-tight ${selected ? 'text-gold-300' : isEpcf ? 'text-gold-400/70 group-hover:text-gold-400' : 'text-white/60 group-hover:text-white/80'} transition-colors`}>
                                  {isEpcf ? cat.title : t(`products.${cat.id}.title`, cat.title)}
                                </p>
                                <p className="text-[0.6875rem] text-white/50 mt-1 leading-tight">{cat.subtitle}</p>
                              </div>
                            </motion.button>
                          )
                        })}
                      </div>
                      {errors.product && (
                        <p role="alert" className="text-xs text-red-400 font-black uppercase mt-3 tracking-widest">{errors.product}</p>
                      )}
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: 'easeInOut' }}
                      className="space-y-5"
                    >
                      <div className="mb-6">
                        <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-1">{t('contact.step2')}</span>
                        <h3 className="text-white font-black text-xl uppercase tracking-tight flex items-center gap-3"><Globe2 size={18} className="text-gold-400/50" />{t('contact.step2')}</h3>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="rfq-volume" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.volume_label')}</label>
                        <input
                          id="rfq-volume"
                          value={formData.volume}
                          onChange={e => set('volume', e.target.value)}
                          className={inputCls(!!errors.volume)}
                          placeholder="e.g. 500 MT, 12 × 20ft"
                          aria-invalid={!!errors.volume}
                          aria-describedby={errors.volume ? 'rfq-volume-error' : undefined}
                        />
                        {errors.volume && <p id="rfq-volume-error" className="text-xs text-red-400 font-bold uppercase ml-1 rtl:ml-0 rtl:mr-1">{errors.volume}</p>}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="rfq-destination" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.destination_label')}</label>
                        <input
                          id="rfq-destination"
                          value={formData.destination}
                          onChange={e => set('destination', e.target.value)}
                          className={inputCls(!!errors.destination)}
                          placeholder="e.g. Aqaba, Jordan"
                          aria-invalid={!!errors.destination}
                          aria-describedby={errors.destination ? 'rfq-destination-error' : undefined}
                        />
                        {errors.destination && <p id="rfq-destination-error" className="text-xs text-red-400 font-bold uppercase ml-1 rtl:ml-0 rtl:mr-1">{errors.destination}</p>}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="rfq-incoterm" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.incoterm_label')}</label>
                        <select
                          id="rfq-incoterm"
                          value={formData.incoterm}
                          onChange={e => set('incoterm', e.target.value)}
                          className="w-full bg-navy-950 border border-white/[0.08] focus:border-gold-400/40 rounded-xl px-5 py-3.5 text-white/80 outline-none transition appearance-none cursor-pointer text-sm"
                        >
                          <option value="" className="bg-navy-950">{t('contact.select_incoterm')}</option>
                          {INCOTERMS.map(inc => (
                            <option key={inc} value={inc} className="bg-navy-950">{inc}</option>
                          ))}
                        </select>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step3"
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: 'easeInOut' }}
                      className="space-y-8"
                    >
                      <div className="mb-6">
                        <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-1">{t('contact.step3')}</span>
                        <h3 className="text-white font-black text-xl uppercase tracking-tight flex items-center gap-3"><CalendarClock size={18} className="text-gold-400/50" />{t('contact.step3')}</h3>
                      </div>

                      {/* Delivery timeline */}
                      <fieldset className="space-y-3 border-0 p-0 m-0">
                        <legend className="text-[0.6875rem] font-black text-white/65 uppercase tracking-[0.25em]">{t('contact.timeline_label')}</legend>
                        <div className="grid grid-cols-2 gap-2.5">
                          {TIMELINES.map(tl => {
                            const sel = formData.timeline === tl.id
                            return (
                              <button
                                key={tl.id}
                                type="button"
                                onClick={() => set('timeline', tl.id)}
                                aria-pressed={sel}
                                className={`flex flex-col gap-1 px-4 py-2.5 rounded-lg border transition duration-200 text-left ${
                                  sel
                                    ? 'border-gold-400/35 bg-gold-400/[0.07]'
                                    : 'border-white/[0.06] bg-navy-950 hover:border-gold-400/20'
                                }`}
                              >
                                <span className={`text-xs font-black uppercase tracking-widest ${sel ? 'text-gold-300' : 'text-white/65'}`}>
                                  {t(`contact.timelines.${tl.id}.label`, tl.label)}
                                </span>
                                <span className="text-xs text-white/65">{t(`contact.timelines.${tl.id}.sub`, tl.sub)}</span>
                              </button>
                            )
                          })}
                        </div>
                        {errors.timeline && <p role="alert" className="text-xs text-red-400 font-bold uppercase">{errors.timeline}</p>}
                      </fieldset>

                      {/* Payment method */}
                      <fieldset className="space-y-3 border-0 p-0 m-0">
                        <legend className="text-[0.6875rem] font-black text-white/65 uppercase tracking-[0.25em] flex items-center gap-2"><CreditCard size={11} className="text-gold-400/40" aria-hidden="true" />{t('contact.payment_label')}</legend>
                        <div className="grid grid-cols-2 gap-2.5">
                          {PAYMENTS.map(pm => {
                            const sel = formData.payment === pm.id
                            return (
                              <button
                                key={pm.id}
                                type="button"
                                onClick={() => set('payment', pm.id)}
                                aria-pressed={sel}
                                className={`flex flex-col gap-1 px-4 py-3 rounded-xl border transition duration-200 text-left ${
                                  sel
                                    ? 'border-gold-400/35 bg-gold-400/[0.07] shadow-[0_0_16px_rgba(212,175,55,0.06)]'
                                    : 'border-white/[0.06] bg-navy-950 hover:border-white/[0.12]'
                                }`}
                              >
                                {sel && <span className="w-1.5 h-1.5 rounded-full bg-gold-400 mb-0.5" />}
                                <span className={`text-xs font-black uppercase tracking-widest ${sel ? 'text-gold-300' : 'text-white/65'}`}>
                                  {t(`contact.payments.${pm.id}.label`, pm.label)}
                                </span>
                                <span className="text-[0.6875rem] text-white/65 leading-tight">{t(`contact.payments.${pm.id}.sub`, pm.sub)}</span>
                              </button>
                            )
                          })}
                        </div>
                        {errors.payment && <p role="alert" className="text-xs text-red-400 font-bold uppercase">{errors.payment}</p>}
                      </fieldset>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="step4"
                      custom={direction}
                      variants={variants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ duration: 0.28, ease: 'easeInOut' }}
                      className="space-y-5"
                    >
                      <div className="mb-6">
                        <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/40 block mb-1">{t('contact.step4')}</span>
                        <h3 className="text-white font-black text-xl uppercase tracking-tight flex items-center gap-3"><User size={18} className="text-gold-400/50" />{t('contact.step4')}</h3>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label htmlFor="rfq-name" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.name_label')}</label>
                          <input
                            id="rfq-name"
                            value={formData.name}
                            onChange={e => set('name', e.target.value)}
                            className={inputCls(!!errors.name)}
                            placeholder="Ahmed Al-Rashidi"
                            required
                            aria-required="true"
                            aria-invalid={!!errors.name}
                            aria-describedby={errors.name ? 'rfq-name-error' : undefined}
                          />
                          {errors.name && <p id="rfq-name-error" className="text-xs text-red-400 font-bold uppercase ml-1 rtl:ml-0 rtl:mr-1">{errors.name}</p>}
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="rfq-company" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.company_label')}</label>
                          <input
                            id="rfq-company"
                            value={formData.company}
                            onChange={e => set('company', e.target.value)}
                            className={inputCls()}
                            placeholder="Al-Rashidi Trading Co."
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label htmlFor="rfq-email" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.email_label')}</label>
                          <input
                            id="rfq-email"
                            type="email"
                            value={formData.email}
                            onChange={e => set('email', e.target.value)}
                            className={inputCls(!!errors.email)}
                            placeholder="ahmed@company.com"
                            required
                            aria-required="true"
                            aria-invalid={!!errors.email}
                            aria-describedby={errors.email ? 'rfq-email-error' : undefined}
                          />
                          {errors.email && <p id="rfq-email-error" className="text-xs text-red-400 font-bold uppercase ml-1 rtl:ml-0 rtl:mr-1">{errors.email}</p>}
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="rfq-phone" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.phone_label')}</label>
                          <input
                            id="rfq-phone"
                            type="tel"
                            value={formData.phone}
                            onChange={e => set('phone', e.target.value)}
                            className={inputCls(!!errors.phone)}
                            placeholder="+962 7XXXXXXXX"
                            required
                            aria-required="true"
                            aria-invalid={!!errors.phone}
                            aria-describedby={errors.phone ? 'rfq-phone-error' : undefined}
                          />
                          {errors.phone && <p id="rfq-phone-error" className="text-xs text-red-400 font-bold uppercase ml-1 rtl:ml-0 rtl:mr-1">{errors.phone}</p>}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="rfq-message" className="text-[0.6875rem] font-black text-white/55 uppercase tracking-[0.25em] ml-1 rtl:ml-0 rtl:mr-1 block">{t('contact.additional_label')}</label>
                        <textarea
                          id="rfq-message"
                          value={formData.message}
                          onChange={e => set('message', e.target.value)}
                          rows={4}
                          className="w-full bg-navy-950 border border-white/[0.08] focus:border-gold-400/40 rounded-xl px-5 py-3.5 text-white/80 placeholder-white/15 outline-none transition resize-none text-sm"
                          placeholder={formData.product === 'epcf'
                            ? 'Describe your project — sector, location, scale, EPC+F / EBC / BOT structure, and timeline…'
                            : 'Grade, specs, certifications needed…'}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/[0.05]">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    aria-label={t('contact.back')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.08] text-white/55 hover:text-white/60 hover:border-white/[0.15] transition font-black text-xs uppercase tracking-[0.2em] rtl:flex-row-reverse"
                  >
                    <ChevronLeft size={14} className="rtl-flip" /> {t('contact.back')}
                  </button>
                ) : (
                  <div />
                )}

                {step < 4 ? (
                  <MagneticButton>
                    <button
                      type="button"
                      onClick={goNext}
                      className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-black font-black uppercase tracking-[0.2em] text-xs hover:opacity-90 transition active:scale-95 rtl:flex-row-reverse"
                    >
                      {t('contact.next')} <ChevronRight size={14} className="rtl-flip" />
                    </button>
                  </MagneticButton>
                ) : (
                  <MagneticButton>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 text-black font-black uppercase tracking-[0.2em] text-xs hover:opacity-90 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                      ) : (
                        <>{t('contact.submit_rfq')} <ChevronRight size={14} /></>
                      )}
                    </button>
                  </MagneticButton>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && !submitted && (
          <motion.div
            key="error-banner"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start justify-between gap-3"
            role="alert"
            aria-live="polite"
          >
            <p className="text-red-400 text-[0.6875rem] font-black uppercase tracking-widest">
              Submission failed — please try again or email{' '}
              <a href={`mailto:${SITE.email}`} className="underline hover:text-red-300">
                {SITE.email}
              </a>
            </p>
            <button
              onClick={onDismissError}
              aria-label="Dismiss error"
              className="text-red-400/60 hover:text-red-400 shrink-0 transition-colors"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
