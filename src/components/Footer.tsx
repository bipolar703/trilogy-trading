import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { m } from 'framer-motion'
import {
  Mail, Phone, MapPin, Linkedin, MessageCircle,
  ArrowUpRight, Globe2, CheckCircle2,
  ChevronRight, Zap,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SITE, NAV_LINKS } from '@/data/siteData'
import { localeFromPath, localizedPath } from '@/utils/localePath'
import Logo from '@/components/Logo'
import MagneticButton from '@/components/MagneticButton'

const CURRENT_YEAR = new Date().getFullYear()

const NAV_KEYS: Record<string, string> = {
  '/':          'nav.home',
  '/products':  'nav.products',
  '/services':  'nav.services',
  '/projects':  'nav.projects',
  '/markets':   'nav.markets',
  '/prices':    'nav.prices',
  '/blog':      'nav.blog',
  '/about':     'nav.about',
  '/contact':   'nav.contact',
}

// Must stay in step with the /products/* routes in scripts/prerender.ts — a
// commodity missing here is a page with no internal link pointing at it.
const PRODUCT_KEYS = [
  'fertilizers', 'metals', 'pozzolana', 'rock-phosphate',
  'silica', 'energy', 'srf', 'sulphur',
]
const SERVICE_KEYS = ['sourcing', 'logistics', 'finance', 'quality', 'intelligence', 'agency']

// The commercial landing pages. Same rule as PRODUCT_KEYS above, and until now
// nothing in the site linked to any of them — they existed only as routes in
// App.tsx and rows in the sitemap, which is the weakest possible signal for the
// pages carrying the highest purchase intent.
const SOURCING_LINKS = [
  ['/buy-urea-jordan',           'footer.sourcing.urea'],
  ['/dap-fertilizer-supplier',   'footer.sourcing.dap'],
  ['/steel-rebar-supplier-mena', 'footer.sourcing.rebar'],
  ['/hdpe-supplier-mena',        'footer.sourcing.hdpe'],
  ['/jordan-pozzolana-egypt',    'footer.sourcing.pozzolana'],
  ['/commodity-broker-jordan',   'footer.sourcing.broker'],
] as const


export default function Footer() {
  const { t } = useTranslation()
  // Every href below used to be a hardcoded English path, so the footer on an
  // Arabic page linked straight out of the Arabic site. Locale comes from the
  // URL, not i18n.language, so the prerendered /ar/* pages get it right.
  const { pathname } = useLocation()
  const locale = localeFromPath(pathname)
  const lp = (p: string) => localizedPath(p, locale)
  const complianceRaw = t('footer.compliance', { returnObjects: true })
  const compliance = Array.isArray(complianceRaw) ? complianceRaw : []
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState('')

  useEffect(() => {
    try {
      if (localStorage.getItem('trilogy_newsletter_email')) setSubscribed(true)
    } catch {
      // Private windows and blocked site data make this throw rather than
      // return null. Not remembering the visitor is harmless; crashing is not.
    }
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
      const [{ getFirestore, collection, addDoc, serverTimestamp }, { app, initAppCheck }] = await Promise.all([
        import('firebase/firestore/lite'),
        import('@/lib/firebase'),
      ])
      initAppCheck()
      await addDoc(collection(getFirestore(app), 'newsletter'), {
        email: email.toLowerCase().trim(),
        subscribedAt: serverTimestamp(),
      })
      try {
        localStorage.setItem('trilogy_newsletter_email', email)
      } catch {
        // Remembering the address is a convenience, not the subscription.
      }
      setSubscribed(true)
    } catch (err) {
      console.error('[Footer] newsletter subscribe failed', err)
      setEmailError(t('footer.newsletter_error'))
    } finally {
      setSubmitting(false)
    }
  }

  // Below-the-fold content must NEVER depend on a scroll-trigger to become
  // visible. Previously `initial: { opacity: 0 }` meant that if whileInView
  // didn't fire (slow/blocked LazyMotion feature chunk, IntersectionObserver
  // edge cases on some mobile browsers), the entire footer stayed invisible —
  // the "long empty area below the contact information" users reported.
  // Content is now visible by default; the slide-up is a pure enhancement that
  // degrades to a harmless 16px offset if the animation never runs.
  const fadeUp = (delay = 0) => ({
    initial: { y: 16 },
    whileInView: { y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
  })

  return (
    <footer
      className="relative overflow-hidden bg-navy-950 border-t border-white/[0.05]"
      aria-label={t('footer.nav_site')}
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
            <Link to={lp('/')} className="inline-block mb-4" aria-label="Trilogy Trading Home">
              <Logo height={52} />
            </Link>
            <p className="text-xs text-white/50 font-light tracking-[0.15em] uppercase max-w-[380px] leading-relaxed rtl:text-right rtl:tracking-normal">
              {t('footer.description')}
            </p>
            {/* Live status dot */}
            <div className="flex items-center gap-2 mt-4">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_var(--emerald-glow)]" />
              <span className="text-xs font-black uppercase tracking-[0.4em] text-emerald-400/70 rtl:tracking-normal">{t('footer.trade_desk_online')}</span>
            </div>
          </div>

          {/* Right — CTA block */}
          <div className="flex flex-col items-center lg:items-end gap-4">
            <p className="text-xs font-black uppercase tracking-[0.4em] text-white/50 rtl:tracking-normal">{t('footer.response')}</p>
            <MagneticButton>
              <Link
                to={lp('/contact')}
                className="group relative inline-flex items-center gap-3 px-10 py-5 rounded-full overflow-hidden text-black text-xs font-black uppercase tracking-[0.35em] transition duration-500 hover:scale-[1.05] active:scale-[0.97] whitespace-nowrap rtl:tracking-normal"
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
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {compliance.map(c => (
                <div key={c} className="flex items-center gap-1">
                  <CheckCircle2 size={9} className="text-gold-400/40 shrink-0" />
                  <span className="text-xs font-black uppercase tracking-[0.15em] text-white/50 rtl:tracking-normal whitespace-nowrap">{c}</span>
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
            <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.contact_title', 'Contact')}
            </span>

            <div className="space-y-3">
              {[
                { Icon: Mail,  value: SITE.email,   href: `mailto:${SITE.email}` },
                ...SITE.phones.map(p => ({ Icon: Phone, value: p, href: `tel:${p}` })),
                { Icon: MapPin,value: SITE.address,  href: undefined },
              ].map(item => (
                <div key={item.value} className="group flex items-start gap-3">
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
          </m.div>

          {/* Column 2 — Commodities */}
          <m.div {...fadeUp(0.14)} className="space-y-4">
            <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.commodities_title')}
            </span>
            <nav aria-label={t('footer.nav_products')}>
              <ul className="space-y-2.5">
                {PRODUCT_KEYS.map(key => (
                  <li key={key}>
                    <Link
                      to={lp(`/products/${key}`)}
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors flex-shrink-0 rtl:hidden" />
                      {t(`products.${key}.title`, key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Sourcing desks — the commercial landing pages. Kept in the
                commodities column rather than given their own, so the 4-column
                grid is unchanged. */}
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-white/35 pt-4 block rtl:tracking-normal">
              {t('footer.sourcing_title')}
            </span>
            <nav aria-label={t('footer.sourcing_title')}>
              <ul className="space-y-2.5">
                {SOURCING_LINKS.map(([href, key]) => (
                  <li key={href}>
                    <Link
                      to={lp(href)}
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors flex-shrink-0 rtl:hidden" />
                      {t(key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </m.div>

          {/* Column 3 — Services */}
          <m.div {...fadeUp(0.18)} className="space-y-4">
            <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.services_title')}
            </span>
            <nav aria-label={t('footer.nav_services')}>
              <ul className="space-y-2.5">
                {SERVICE_KEYS.map(key => (
                  <li key={key}>
                    <Link
                      to={lp('/services')}
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors flex-shrink-0 rtl:hidden" />
                      {t(`services.${key}.title`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </m.div>

          {/* Column 4 — Quick links + mini newsletter */}
          <m.div {...fadeUp(0.22)} className="space-y-4">
            <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/70 mb-5 block rtl:tracking-normal">
              {t('footer.nav_title')}
            </span>
            <nav aria-label={t('footer.nav_site')}>
              <ul className="space-y-2.5">
                {NAV_LINKS.map(link => (
                  <li key={link.href}>
                    <Link
                      to={lp(link.href)}
                      className="group flex items-center gap-2 text-sm text-white/55 hover:text-white/70 transition-colors duration-300"
                    >
                      <ChevronRight size={10} aria-hidden="true" className="text-gold-400/0 group-hover:text-gold-400/50 transition-colors flex-shrink-0 rtl:hidden" />
                      {t(NAV_KEYS[link.href] ?? link.href, link.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Newsletter form */}
            <div className="mt-6 pt-5 border-t border-white/[0.05]">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={10} className="text-gold-400/50 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-gold-400/70 rtl:tracking-normal whitespace-nowrap">
                  {t('footer.newsletter_title')}
                </span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed mb-4 rtl:text-right">
                {t('footer.newsletter_subtitle')}
              </p>
              <p className="text-[0.6875rem] text-white/40 leading-relaxed mb-3">
                {t('footer.privacy_note')}
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400/80 rtl:tracking-normal">{t('footer.subscribed')}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate>
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label htmlFor="footer-newsletter-email" className="sr-only">Email address</label>
                      <input
                        id="footer-newsletter-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={e => { setEmail(e.target.value); setEmailError('') }}
                        placeholder={t('footer.email_placeholder')}
                        aria-label="Email address for market intelligence updates"
                        aria-describedby={emailError ? 'footer-email-error' : undefined}
                        className={`w-full bg-white/[0.03] border ${emailError ? 'border-red-500/40' : 'border-white/[0.08]'} focus:border-gold-400/40 rounded-lg px-3 py-2.5 text-white/70 placeholder-white/20 outline-none transition text-xs font-mono`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      aria-label="Subscribe to market intelligence updates"
                      className="px-4 py-2.5 rounded-lg bg-gold-500 text-black text-xs font-black uppercase tracking-[0.2em] rtl:tracking-normal hover:bg-gold-400 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {t('footer.subscribe')}
                    </button>
                  </div>
                  {emailError && (
                    <p id="footer-email-error" className="text-xs text-red-400 font-black uppercase mt-1.5 tracking-widest rtl:text-right rtl:tracking-normal">{emailError}</p>
                  )}
                </form>
              )}
            </div>
          </m.div>
        </div>
      </div>

      {/* ── Bottom bar ────────────────────────────────────────── */}
      <div className="border-t border-white/[0.05]">
        {/* Grid, not flex-row: globals.css forces `flex-direction: row-reverse`
            on .md\:flex-row under [dir=rtl], which double-flips a row that RTL
            had already mirrored and put the copyright on the wrong side. Grid
            tracks follow the document direction natively and no rule overrides
            them. Remove this note if that CSS block is ever corrected. */}
        <div className="max-w-7xl mx-auto px-6 py-5 grid gap-4 items-center text-center md:grid-cols-[1fr_auto_1fr]">

          {/* Copyright */}
          <p className="text-xs font-black uppercase tracking-wide text-white/60 ltr-keep md:justify-self-start md:text-start leading-relaxed" dir="ltr">
            © {CURRENT_YEAR} Trilogy Supplies Commercial Agencies Trading LLC
          </p>

          {/* Center */}
          <div className="flex items-center justify-center gap-3 text-xs font-black uppercase text-white/55 ltr-keep md:justify-self-center" dir="ltr">
            <Globe2 size={10} className="text-white/55" />
            <span>{t('footer.indicative')}</span>
          </div>

          {/* Social */}
          {/* Brand hex below are the canonical values from @/constants/brandColors
              (linkedin / whatsapp). They must stay as literal Tailwind arbitrary
              classes here so the JIT compiler emits them — keep in sync with that file. */}
          <div className="flex items-center justify-center gap-2 md:justify-self-end" role="list" aria-label={t('footer.social')}>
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
