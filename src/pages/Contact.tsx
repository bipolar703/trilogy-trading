import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import SEO from '@/components/SEO'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import {
  Mail, Phone, MapPin, CheckCircle2,
  Sprout, Cog, HardHat, Zap, Droplets,
  Check, ChevronRight, ChevronLeft,
} from 'lucide-react'
import AnimatedHeader from '@/components/AnimatedHeader'
import { SITE, PRODUCT_CATEGORIES } from '@/data/siteData'
import MagneticButton from '@/components/MagneticButton'

// ─── Formspree Setup ──────────────────────────────────────
// 1. Sign up at https://formspree.io and create a new form
// 2. Copy your form ID (looks like "xpwzgkrv")
// 3. Add it to .env.local: VITE_FORMSPREE_ID=your_form_id
// 4. Restart the dev server

// ─── Icon map ────────────────────────────────────────────────────
const PRODUCT_ICON_MAP: Record<string, React.ReactNode> = {
  fertilizers:    <Sprout size={28} />,
  metals:         <Cog size={28} />,
  construction:   <HardHat size={28} />,
  energy:         <Zap size={28} />,
  petrochemicals: <Droplets size={28} />,
}

// ─── Form state type ──────────────────────────────────────────────
interface WizardData {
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

// ─── Shared input class ───────────────────────────────────────────
const inputCls = (hasError?: boolean) =>
  `w-full bg-black/40 border ${hasError ? 'border-red-500/50' : 'border-white/10'} focus:border-gold-500/50 rounded-2xl px-6 py-4 text-white placeholder-white/20 outline-none transition-all`

// ─── Step indicator ───────────────────────────────────────────────
function StepIndicator({ step }: { step: number }) {
  const { t } = useTranslation()
  const stepLabels = STEP_LABEL_KEYS.map(k => t(k))
  return (
    <div className="flex items-center w-full mb-12 relative px-2">
      {/* 🔮 Background track */}
      <div className="absolute top-4 left-0 right-0 h-[1px] bg-white/[0.04] z-0" />

      {stepLabels.map((label, i) => {
        const num = i + 1
        const done = num < step
        const active = num === step
        return (
          <div key={label} className="flex flex-col items-center flex-1 relative z-10 group">
            <motion.div
              initial={false}
              animate={{
                scale: active ? 1.2 : 1,
                backgroundColor: done ? 'rgba(212,175,55,1)' : 'transparent',
                borderColor: done || active ? 'rgba(212,175,55,0.5)' : 'rgba(255,255,255,0.1)',
                boxShadow: active ? '0 0 20px rgba(212,175,55,0.3)' : 'none'
              }}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-500`}
            >
              {done ? (
                <Check size={16} className="text-black font-black" />
              ) : (
                <span className={`text-[10px] font-black font-mono transition-colors duration-500 ${active ? 'text-gold-400' : 'text-white/20'}`}>
                  0{num}
                </span>
              )}
            </motion.div>
            
            <span className={`mt-3 text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-500 ${done || active ? 'text-gold-500' : 'text-white/10'}`}>
              {label}
            </span>

            {/* 📍 Active glow */}
            {active && (
              <motion.div 
                layoutId="active-glow"
                className="absolute -top-1 w-11 h-11 bg-gold-400/10 blur-md rounded-xl"
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────
export default function Contact() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const preselectedProduct = searchParams.get('product')

  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(false)
  const [step, setStep] = useState(preselectedProduct ? 2 : 1)
  const [direction, setDirection] = useState(1)
  const [errors, setErrors] = useState<Partial<Record<keyof WizardData, string>>>({})

  const [formData, setFormData] = useState<WizardData>({
    product: preselectedProduct || '',
    volume: '',
    destination: '',
    incoterm: '',
    timeline: '',
    payment: '',
    name: '',
    company: '',
    email: '',
    phone: '',
    message: '',
  })

  const set = (field: keyof WizardData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  // ── Validate each step ──
  const validate = (): boolean => {
    const errs: Partial<Record<keyof WizardData, string>> = {}
    if (step === 1) {
      if (!formData.product) errs.product = t('contact.errors.select_product')
    }
    if (step === 2) {
      if (!formData.volume) errs.volume = t('contact.errors.volume_required')
      if (!formData.destination) errs.destination = t('contact.errors.destination_required')
    }
    if (step === 3) {
      if (!formData.timeline) errs.timeline = t('contact.errors.timeline_required')
      if (!formData.payment) errs.payment = t('contact.errors.payment_required')
    }
    if (step === 4) {
      if (!formData.name || formData.name.length < 2) errs.name = t('contact.errors.name_required')
      if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        errs.email = t('contact.errors.email_invalid')
      if (!formData.phone || formData.phone.length < 5) errs.phone = t('contact.errors.phone_required')
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const goNext = () => {
    if (!validate()) return
    setDirection(1)
    setStep(s => s + 1)
  }

  const goBack = () => {
    setDirection(-1)
    setStep(s => s - 1)
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setIsSubmitting(true)
    setError(false)
    try {
      const res = await fetch(`https://formspree.io/f/${import.meta.env.VITE_FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: formData.product,
          volume: formData.volume,
          destination: formData.destination,
          incoterm: formData.incoterm,
          timeline: formData.timeline,
          payment: formData.payment,
          name: formData.name,
          company: formData.company,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
          _subject: `New RFQ: ${formData.product} — ${formData.volume} — ${formData.name}`,
          _replyto: formData.email,
        }),
      })
      if (!res.ok) throw new Error('Submission failed')
      setSubmitted(true)
    } catch {
      setError(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  // ── Slide variants ──
  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  }

  return (
    <PageTransition>
    <div>
      <SEO title="Request a Quote" description="Submit an RFQ to Trilogy Trading LLC. Our trade desk responds within 24 hours with competitive pricing and supply terms." path="/contact" />
      <AnimatedHeader
        badge={t('contact.badge')}
        title={
          <>
            <span className="text-white">{t('contact.title1')} </span>
            <span className="gradient-text-gold">{t('contact.title2')}</span>
          </>
        }
        subtitle={t('contact.subtitle')}
        minHeight="400px"
      />

      <section className="py-24 px-6 relative overflow-hidden">
        {/* Decorative backdrop */}
        <div className="absolute top-1/4 -right-1/4 w-[800px] h-[800px] bg-gold-500/[0.02] rounded-full blur-[150px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-5 gap-16 relative z-10">

          <motion.aside
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2 space-y-12"
          >
            <div>
              <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-gold-500/5 border border-gold-500/20 mb-8">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-500 shadow-[0_0_10px_rgba(212,175,55,0.5)] animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-[0.35em] text-gold-500/80">{t('contact.console_badge')}</span>
              </div>
              <h2 className="font-display font-bold text-4xl lg:text-5xl text-white mb-6 leading-[1.1] tracking-tight">
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  {t('contact.establish')}{' '}
                  <span className="gradient-text-gold">{t('contact.connection')}</span>
                </motion.span>
              </h2>
              <p className="text-white/40 text-lg leading-relaxed font-light">
                {t('contact.desk_desc')}
              </p>
            </div>

            <div className="space-y-4">
              {[
                { icon: <Mail size={20} />, label: t('contact.commercial_enquiries'), value: SITE.email, href: `mailto:${SITE.email}` },
                { icon: <Phone size={20} />, label: t('contact.trade_ops'), value: SITE.phone, href: `tel:${SITE.phone}` },
                { icon: <MapPin size={20} />, label: t('contact.headquarters'), value: SITE.address, href: undefined },
              ].map((item) => (
                <div
                  key={item.label}
                  onMouseMove={(e: React.MouseEvent<HTMLDivElement>) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    e.currentTarget.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
                    e.currentTarget.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
                  }}
                  className="group relative flex items-start gap-5 p-6 rounded-2xl bg-[#05070a]/60 border border-white/[0.05] hover:border-gold-500/30 transition-all duration-300 backdrop-blur-xl overflow-hidden shadow-xl"
                >
                  <div
                    className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-500 group-hover:opacity-100 z-0"
                    style={{ background: 'radial-gradient(300px circle at var(--mouse-x, 0) var(--mouse-y, 0), rgba(212,175,55,0.08), transparent 40%)' }}
                  />
                  <span className="relative z-10 mt-1 text-gold-400 group-hover:scale-110 transition-transform duration-300">{item.icon}</span>
                  <div className="relative z-10">
                    <p className="text-white/30 text-[10px] uppercase tracking-[0.2em] font-black mb-1">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="text-white/80 text-base font-medium group-hover:text-gold-400 transition-colors">
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-white/80 text-base font-medium">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Reassurance markers */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'SGS Protocols', color: 'text-gold-400' },
                { label: 'ISO 9001:2015', color: 'text-gold-400' },
                { label: 'Incoterms 2020', color: 'text-gold-400' },
                { label: 'UCP 600 Compliance', color: 'text-gold-400' },
              ].map((marker) => (
                <div key={marker.label} className="flex items-center gap-2 p-3 rounded-xl bg-white/[0.01] border border-white/5">
                  <CheckCircle2 size={12} className={marker.color} />
                  <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{marker.label}</span>
                </div>
              ))}
            </div>
          </motion.aside>

          {/* ── RFQ Wizard ── */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {submitted ? (
                /* ── Success state ── */
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center rounded-[40px] border border-gold-500/20 bg-gold-500/5 p-16 gap-8 backdrop-blur-md"
                >
                  <div className="w-20 h-20 rounded-full bg-gold-500 flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.3)]">
                    <CheckCircle2 size={40} className="text-black" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-3xl text-white mb-4">{t('contact.rfq_success_title')}</h3>
                    <p className="text-white/40 text-lg leading-relaxed max-w-sm">
                      {t('contact.rfq_success_desc')}
                    </p>
                  </div>
                  <MagneticButton>
                    <button
                      className="px-10 py-4 rounded-xl bg-white text-black font-black hover:bg-gold-400 transition-all"
                      onClick={() => { setSubmitted(false); setStep(1); setFormData({ product: '', volume: '', destination: '', incoterm: '', timeline: '', payment: '', name: '', company: '', email: '', phone: '', message: '' }) }}
                    >
                      {t('contact.new_rfq')}
                    </button>
                  </MagneticButton>
                </motion.div>
              ) : (
                /* ── Wizard shell ── */
                <motion.div
                  key="wizard"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[3rem] glass-premium overflow-hidden border border-white/[0.08] shadow-[0_40px_100px_rgba(0,0,0,0.6)] relative group"
                >
                  <div className="noise-overlay" />

                  {/* 🌊 Gradient accent */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-gold-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

                  <div className="relative z-10 p-12">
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
                            <h3 className="text-white font-display font-bold text-xl mb-6">{t('contact.sourcing_q')}</h3>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {PRODUCT_CATEGORIES.map(cat => {
                                const selected = formData.product === cat.id
                                return (
                                  <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => set('product', cat.id)}
                                    className={`relative flex flex-col items-center gap-3 p-5 rounded-3xl border transition-all duration-200 text-center ${
                                      selected
                                        ? 'border-gold-500/60 bg-gold-500/10 shadow-[0_0_20px_rgba(212,175,55,0.15)]'
                                        : 'border-white/[0.05] bg-[#05070a]/60 hover:border-gold-500/20'
                                    }`}
                                  >
                                    {selected && (
                                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-gold-500 flex items-center justify-center">
                                        <Check size={11} className="text-black" />
                                      </span>
                                    )}
                                    <span className={`transition-colors ${selected ? 'text-gold-400' : 'text-white/40'}`}>
                                      {PRODUCT_ICON_MAP[cat.id]}
                                    </span>
                                    <div>
                                      <p className={`text-[13px] font-bold leading-tight ${selected ? 'text-gold-300' : 'text-white/70'}`}>{t(`products.${cat.id}.title`, cat.title)}</p>
                                      <p className="text-[10px] text-white/30 mt-0.5">{t(`products.${cat.id}.subtitle`, cat.subtitle)}</p>
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                            {errors.product && (
                              <p className="text-[10px] text-red-400 font-bold uppercase mt-3">{errors.product}</p>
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
                            <h3 className="text-white font-display font-bold text-xl mb-6">{t('contact.step2')}</h3>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.volume_label')}</label>
                              <input
                                value={formData.volume}
                                onChange={e => set('volume', e.target.value)}
                                className={inputCls(!!errors.volume)}
                                placeholder="e.g. 500 MT, 12 × 20ft"
                              />
                              {errors.volume && <p className="text-[10px] text-red-400 font-bold uppercase ml-1">{errors.volume}</p>}
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.destination_label')}</label>
                              <input
                                value={formData.destination}
                                onChange={e => set('destination', e.target.value)}
                                className={inputCls(!!errors.destination)}
                                placeholder="e.g. Aqaba, Jordan"
                              />
                              {errors.destination && <p className="text-[10px] text-red-400 font-bold uppercase ml-1">{errors.destination}</p>}
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.incoterm_label')}</label>
                              <select
                                value={formData.incoterm}
                                onChange={e => set('incoterm', e.target.value)}
                                className="w-full bg-black/40 border border-white/10 focus:border-gold-500/50 rounded-2xl px-6 py-4 text-white outline-none transition-all appearance-none cursor-pointer"
                              >
                                <option value="" className="bg-[#05070a]">{t('contact.select_incoterm')}</option>
                                {INCOTERMS.map(t => (
                                  <option key={t} value={t} className="bg-[#05070a]">{t}</option>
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
                            <h3 className="text-white font-display font-bold text-xl">{t('contact.step3')}</h3>

                            {/* Delivery timeline */}
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{t('contact.timeline_label')}</label>
                              <div className="grid grid-cols-2 gap-3">
                                {TIMELINES.map(tl => {
                                  const sel = formData.timeline === tl.id
                                  return (
                                    <button
                                      key={tl.id}
                                      type="button"
                                      onClick={() => set('timeline', tl.id)}
                                      className={`flex flex-col gap-1 p-4 rounded-2xl border transition-all duration-200 text-left ${
                                        sel
                                          ? 'border-gold-500/60 bg-gold-500/10 shadow-[0_0_20px_rgba(212,175,55,0.15)]'
                                          : 'border-white/[0.05] bg-[#05070a]/60 hover:border-gold-500/20'
                                      }`}
                                    >
                                      <span className={`text-[13px] font-bold ${sel ? 'text-gold-300' : 'text-white/70'}`}>{t(`contact.timelines.${tl.id}.label`, tl.label)}</span>
                                      <span className="text-[11px] text-white/30">{t(`contact.timelines.${tl.id}.sub`, tl.sub)}</span>
                                    </button>
                                  )
                                })}
                              </div>
                              {errors.timeline && <p className="text-[10px] text-red-400 font-bold uppercase">{errors.timeline}</p>}
                            </div>

                            {/* Payment method */}
                            <div className="space-y-3">
                              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{t('contact.payment_label')}</label>
                              <div className="grid grid-cols-2 gap-3">
                                {PAYMENTS.map(pm => {
                                  const sel = formData.payment === pm.id
                                  return (
                                    <button
                                      key={pm.id}
                                      type="button"
                                      onClick={() => set('payment', pm.id)}
                                      className={`flex flex-col gap-1 p-4 rounded-2xl border transition-all duration-200 text-left ${
                                        sel
                                          ? 'border-gold-500/60 bg-gold-500/10 shadow-[0_0_20px_rgba(212,175,55,0.15)]'
                                          : 'border-white/[0.05] bg-[#05070a]/60 hover:border-gold-500/20'
                                      }`}
                                    >
                                      <span className={`text-[13px] font-bold ${sel ? 'text-gold-300' : 'text-white/70'}`}>{t(`contact.payments.${pm.id}.label`, pm.label)}</span>
                                      <span className="text-[11px] text-white/30">{t(`contact.payments.${pm.id}.sub`, pm.sub)}</span>
                                    </button>
                                  )
                                })}
                              </div>
                              {errors.payment && <p className="text-[10px] text-red-400 font-bold uppercase">{errors.payment}</p>}
                            </div>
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
                            <h3 className="text-white font-display font-bold text-xl mb-6">{t('contact.step4')}</h3>

                            <div className="grid sm:grid-cols-2 gap-5">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.name_label')}</label>
                                <input
                                  value={formData.name}
                                  onChange={e => set('name', e.target.value)}
                                  className={inputCls(!!errors.name)}
                                  placeholder="Ahmed Al-Rashidi"
                                />
                                {errors.name && <p className="text-[10px] text-red-400 font-bold uppercase ml-1">{errors.name}</p>}
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.company_label')}</label>
                                <input
                                  value={formData.company}
                                  onChange={e => set('company', e.target.value)}
                                  className={inputCls()}
                                  placeholder="Al-Rashidi Trading Co."
                                />
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-5">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.email_label')}</label>
                                <input
                                  type="email"
                                  value={formData.email}
                                  onChange={e => set('email', e.target.value)}
                                  className={inputCls(!!errors.email)}
                                  placeholder="ahmed@company.com"
                                />
                                {errors.email && <p className="text-[10px] text-red-400 font-bold uppercase ml-1">{errors.email}</p>}
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.phone_label')}</label>
                                <input
                                  value={formData.phone}
                                  onChange={e => set('phone', e.target.value)}
                                  className={inputCls(!!errors.phone)}
                                  placeholder="+962 7XXXXXXXX"
                                />
                                {errors.phone && <p className="text-[10px] text-red-400 font-bold uppercase ml-1">{errors.phone}</p>}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">{t('contact.additional_label')}</label>
                              <textarea
                                value={formData.message}
                                onChange={e => set('message', e.target.value)}
                                rows={4}
                                className="w-full bg-black/40 border border-white/10 focus:border-gold-500/50 rounded-2xl px-6 py-5 text-white placeholder-white/20 outline-none transition-all resize-none"
                                placeholder="Grade, specs, certifications needed…"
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
                          className="flex items-center gap-2 px-6 py-3 rounded-2xl border border-white/10 text-white/40 hover:text-white hover:border-white/20 transition-all font-bold text-[11px] uppercase tracking-[0.15em]"
                        >
                          <ChevronLeft size={15} /> {t('contact.back')}
                        </button>
                      ) : (
                        <div />
                      )}

                      {step < 4 ? (
                        <MagneticButton>
                          <button
                            type="button"
                            onClick={goNext}
                            className="flex flex-1 sm:flex-none justify-center items-center gap-2 px-8 py-3 rounded-2xl bg-white text-black font-black uppercase tracking-[0.2em] text-[11px] hover:bg-gold-400 transition-all active:scale-95"
                          >
                            {t('contact.next')} <ChevronRight size={15} />
                          </button>
                        </MagneticButton>
                      ) : (
                        <MagneticButton>
                          <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="flex flex-1 sm:flex-none justify-center items-center gap-2 px-8 py-3 rounded-2xl bg-white text-black font-black uppercase tracking-[0.2em] text-[11px] hover:bg-gold-400 transition-all active:scale-95 disabled:opacity-50"
                          >
                            {isSubmitting ? (
                              <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                            ) : (
                              <>{t('contact.submit_rfq')} <ChevronRight size={15} /></>
                            )}
                          </button>
                        </MagneticButton>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {error && !submitted && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center"
              >
                <p className="text-red-400 text-[11px] font-black uppercase tracking-widest">
                  Submission failed — please try again or email us directly at{' '}
                  <a href="mailto:info@trilogytradingllc.com" className="underline hover:text-red-300">
                    info@trilogytradingllc.com
                  </a>
                </p>
              </motion.div>
            )}
          </div>
        </div>
      </section>
    </div>
    </PageTransition>
  )
}
