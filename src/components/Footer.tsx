import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { m } from 'framer-motion'
import {
  Mail, Phone, MapPin, Linkedin, MessageCircle,
  ArrowUpRight, Globe2, ShieldCheck, CheckCircle2,
  ChevronRight, Zap,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SITE, NAV_LINKS } from '@/data/siteData'
import Logo from '@/components/Logo'
import MagneticButton from '@/components/MagneticButton'

const CURRENT_YEAR = new Date().getFullYear()

const NAV_KEYS: Record<string, string> = {
  '/':          'nav.home',
  '/products':  'nav.products',
  '/services':  'nav.services',
  '/projects':  'nav.projects',
  '/markets':   'nav.markets',
  '/about':     'nav.about',
  '/contact':   'nav.contact',
}

const PRODUCT_KEYS = ['fertilizers', 'metals', 'construction', 'energy', 'srf', 'sulphur']
const SERVICE_KEYS = ['sourcing', 'logistics', 'finance', 'quality', 'intelligence', 'agency']


export default function Footer() {
  const { t } = useTranslation()
  const complianceRaw = t('footer.compliance', { returnObjects: true })
  const compliance = Array.isArray(complianceRaw) ? complianceRaw : []
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('trilogy_newsletter_email')
    if (saved) setSubscribed(true)
  }, [])

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError(t('footer.email_error'))
      return
    }
    setEmailError('')
    setSubmitting(true)
    try {
      const [{ collection, addDoc, serverTimestamp }, { db }] = await Promise.all([
        import('firebase/firestore'),
        import('@/lib/firebase'),
      ])
      await addDoc(collection(db, 'newsletter'), {
        email: email.toLowerCase().trim(),
        subscribedAt: serverTimestamp(),
      })
      localStorage.setItem('trilogy_newsletter_email', email)
      setSubscribed(true)
    } catch (err) {
      console.error('[Footer] newsletter subscribe failed', err)
    } finally {
      setSubmitting(false)
    }
  }

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
  })

  return (
    <footer
      className="relative overflow-hidden bg-navy-950 border-t border-white/[0.05]"
      aria-label="Site footer"
    >
      {/* Dot grid background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: 'radial-gradient(circle, var(--gold-70) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Top gold separator */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />

      {/* ── CTA band ──────────────────────────────────────────── */}
      <m.div {...fadeUp(0)} className="relative border-b border-white/[0.04]">
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-gold-400/[0.03] blur-[80px] pointer-events-none rounded-full" />

        <div className="relative max-w-7xl mx-auto px-6 py-14 flex flex-col lg:flex-row items-center justify-between gap-10">
          {/* Left — logo + tagline */}
          <div>
            <Link to="/" className="inline-block mb-4" aria-label="Trilogy Trading Home">
              <Logo height={52} />
            </Link>
            <p className="text-[0.6875rem] text-white/50 font-light tracking-[0.15em] uppercase max-w-[380px] leading-relaxed rtl:text-right rtl:tracking-normal">
              {t('footer.description')}
            </p>
            {/* Live status dot */}
            <div className="flex items-center gap-2 mt-4 rtl:flex-row-reverse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_var(--emerald-glow)]" />
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-emerald-400/70 rtl:tracking-normal">{t('footer.trade_desk_online')}</span>
            </div>
          </div>

          {/* Right — CTA block */}
          <div className="flex flex-col items-center lg:items-end gap-4">
            <p className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-white/50 rtl:tracking-normal">{t('footer.response')}</p>
            <MagneticButton>
              <Link
                to="/contact"
                className="group relative inline-flex items-center gap-3 px-10 py-5 rounded-full overflow-hidden text-black text-xs font-black uppercase tracking-[0.35em] transition duration-500 hover:scale-[1.05] active:scale-[0.97] whitespace-nowrap rtl:flex-row-reverse rtl:tracking-normal"
                style={{
                  background: 'var(--gradient-gold-btn)',
                  boxShadow: '0 0 0 1px var(--gold-25), 0 8px 40px rgba(201,168,76,0.45), inset 0 1px 0 rgba(255,255,255,0.28)',
                }}
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                {t('nav.cta')}
                <ArrowUpRight size={14} className="rtl-flip transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </MagneticButton>
            <div className="flex items-center gap-3 rtl:flex-row-reverse">
              {compliance.map(c => (
                <div key={c} className="flex items-center gap-1 rtl:flex-row-reverse">
                  <CheckCircle2 size={9} className="text-gold-400/40" />
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.15em] text-white/50 rtl:tracking-normal">{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </m.div>

      {/* ── Main 4-column grid ────────────────────────────────── */}
      <div className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 rtl:text-right">

          {/* Column 1 — Contact */}
          <m.div {...fadeUp(0.1)} className="space-y-6">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.nav_title', 'Company')}
            </span>

            <div className="space-y-3">
              {[
                { Icon: Mail,  value: SITE.email,   href: `mailto:${SITE.email}` },
                ...SITE.phones.map(p => ({ Icon: Phone, value: p, href: `tel:${p}` })),
                { Icon: MapPin,value: SITE.address,  href: undefined },
              ].map(item => (
                <div key={item.value} className="group flex items-start gap-3 rtl:flex-row-reverse">
                  <div className="mt-0.5 w-6 h-6 rounded-md bg-gold-400/[0.06] border border-gold-400/[0.12] flex items-center justify-center flex-shrink-0 group-hover:border-gold-400/25 transition-colors">
                    <item.Icon size={10} className="text-gold-400/50" />
                  </div>
                  {item.href ? (
                    <a href={item.href} className="font-mono text-xs text-white/55 hover:text-gold-400 transition-colors leading-relaxed ltr-keep focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-400 focus-visible:rounded" dir="ltr">
                      {item.value}
                    </a>
                  ) : (
                    <span className="font-mono text-xs text-white/50 leading-relaxed ltr-keep" dir="ltr">{item.value}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Cert badges */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {['SGS', 'ISO 9001', 'UCP 600'].map(cert => (
                <span key={cert} className="flex items-center gap-1 px-2 py-1 rounded-md border border-white/[0.06] bg-white/[0.02] text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/50 rtl:tracking-normal">
                  <ShieldCheck size={8} className="text-gold-500/40" />
                  {cert}
                </span>
              ))}
            </div>
          </m.div>

          {/* Column 2 — Commodities */}
          <m.div {...fadeUp(0.14)} className="space-y-4">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.commodities_title')}
            </span>
            <nav aria-label="Products">
              <ul className="space-y-2.5">
                {PRODUCT_KEYS.map(key => (
                  <li key={key}>
                    <Link
                      to={`/products/${key}`}
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300 rtl:flex-row-reverse"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors rtl-flip flex-shrink-0" />
                      {t(`products.${key}.title`, key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </m.div>

          {/* Column 3 — Services */}
          <m.div {...fadeUp(0.18)} className="space-y-4">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.services_title')}
            </span>
            <nav aria-label="Services">
              <ul className="space-y-2.5">
                {SERVICE_KEYS.map(key => (
                  <li key={key}>
                    <Link
                      to="/services"
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300 rtl:flex-row-reverse"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors rtl-flip flex-shrink-0" />
                      {t(`services.${key}.title`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </m.div>

          {/* Column 4 — Quick links + mini newsletter */}
          <m.div {...fadeUp(0.22)} className="space-y-4">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.nav_title')}
            </span>
            <nav aria-label="Site navigation">
              <ul className="space-y-2.5">
                {NAV_LINKS.map(link => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300 rtl:flex-row-reverse"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors rtl-flip flex-shrink-0" />
                      {t(NAV_KEYS[link.href] ?? link.href, link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Newsletter form */}
            <div className="mt-6 pt-5 border-t border-white/[0.05]">
              <div className="flex items-center gap-2 mb-3 rtl:flex-row-reverse">
                <Zap size={10} className="text-gold-400/50" />
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-gold-400/70 rtl:tracking-normal">
                  {t('footer.newsletter_title')}
                </span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed mb-4">
                {t('footer.newsletter_subtitle')}
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400/80">{t('footer.subscribed')}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label htmlFor="footer-newsletter-email" className="sr-only">Email address</label>
                      <input
                        id="footer-newsletter-email"
                        type="email"
                        value={email}
                        onChange={e => { setEmail(e.target.value); setEmailError('') }}
                        placeholder={t('footer.email_placeholder')}
                        aria-label="Email address for market intelligence updates"
                        aria-describedby={emailError ? 'footer-email-error' : undefined}
                        className={`w-full bg-white/[0.03] border ${emailError ? 'border-red-500/40' : 'border-white/[0.08]'} focus:border-gold-400/40 rounded-lg px-3 py-2.5 text-white/70 placeholder-white/20 outline-none transition text-[0.6875rem] font-mono`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      aria-label="Subscribe to market intelligence updates"
                      className="px-4 py-2.5 rounded-lg bg-gold-500 text-black text-[0.6875rem] font-black uppercase tracking-[0.2em] hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {t('footer.subscribe')}
                    </button>
                  </div>
                  {emailError && (
                    <p id="footer-email-error" className="text-[0.6875rem] text-red-400 font-black uppercase mt-1.5 tracking-widest">{emailError}</p>
                  )}
                </form>
              )}
            </div>
          </m.div>
        </div>
      </div>

      {/* ── Bottom bar ────────────────────────────────────────── */}
      <div className="border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-4 rtl:flex-row-reverse">

          {/* Copyright */}
          <p className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/60 ltr-keep" dir="ltr">
            © {CURRENT_YEAR} Trilogy Supplies Commercial Agencies Trading LLC
          </p>

          {/* Center */}
          <div className="flex items-center gap-3 text-[0.6875rem] font-black uppercase text-white/55 ltr-keep" dir="ltr">
            <Globe2 size={10} className="text-white/45" />
            <span>{t('footer.indicative')}</span>
          </div>

          {/* Social */}
          <div className="flex items-center gap-2 rtl:flex-row-reverse">
            {[
              { icon: <Linkedin size={13} />,      href: SITE.linkedin,              label: 'LinkedIn',  color: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/30' },
              { icon: <Mail size={13} />,           href: `mailto:${SITE.email}`,     label: 'Email',     color: 'hover:text-gold-400 hover:border-gold-500/30' },
              { icon: <MessageCircle size={13} />,  href: `https://wa.me/${SITE.phone.replace(/\D/g, '')}`, label: 'WhatsApp', color: 'hover:text-[#25D366] hover:border-[#25D366]/30' },
            ].map(s => (
              <MagneticButton key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`min-w-[44px] min-h-[44px] rounded-lg border border-white/[0.07] bg-white/[0.02] flex items-center justify-center text-white/50 transition duration-300 ${s.color}`}
                  aria-label={s.label}
                >
                  {s.icon}
                </a>
              </MagneticButton>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
