import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import {
  Mail, Phone, MapPin, Linkedin, MessageCircle,
  CheckCircle2, ArrowUpRight, Globe2, ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SITE, NAV_LINKS } from '@/data/siteData'
import Logo from '@/components/Logo'
import MagneticButton from '@/components/MagneticButton'
import TextReveal from '@/components/TextReveal'

const NAV_KEYS: Record<string, string> = {
  '/':         'nav.home',
  '/products': 'nav.products',
  '/services': 'nav.services',
  '/markets':  'nav.markets',
  '/about':    'nav.about',
  '/contact':  'nav.contact',
}

const PRODUCT_KEYS = ['fertilizers', 'metals', 'construction', 'energy', 'petrochemicals']
const SERVICE_KEYS = ['sourcing', 'logistics', 'finance', 'quality', 'intelligence', 'agency']

// ─── Vertical rule ────────────────────────────────────────
const VRule = () => (
  <div className="hidden lg:block w-px self-stretch bg-gradient-to-b from-transparent via-white/[0.07] to-transparent" />
)

// ─── Animated counter label ───────────────────────────────
function StatPill({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6 }}
      className="flex flex-col items-center gap-1"
    >
      <span className="font-display font-black text-2xl text-white/80 tracking-tight tabular-nums">
        {value}
      </span>
      <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/20">
        {label}
      </span>
    </motion.div>
  )
}

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false)
  const [email, setEmail] = useState('')
  const year = new Date().getFullYear()
  const { t } = useTranslation()

  return (
    <footer
      className="relative overflow-hidden bg-[#04080f]"
      aria-label="Site footer"
      style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}
    >
      {/* ── Background wordmark ──────────────────────────── */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none select-none overflow-hidden w-full flex justify-center"
        aria-hidden="true"
      >
        <span
          className="font-display font-black whitespace-nowrap leading-none"
          style={{
            fontSize: 'clamp(120px, 20vw, 280px)',
            color: 'rgba(212,175,55,0.018)',
            letterSpacing: '-0.06em',
            userSelect: 'none',
          }}
        >
          TRILOGY
        </span>
      </div>

      {/* ── Top accent line ───────────────────────────────── */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />

      {/* ── Newsletter band ───────────────────────────────── */}
      <div className="relative border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 w-9 h-9 rounded-lg bg-gold-500/10 border border-gold-500/15 flex items-center justify-center shrink-0">
              <TrendingUp size={15} className="text-gold-500/70" />
            </div>
            <div>
              <p className="font-display font-bold text-white/80 text-base tracking-tight mb-0.5">
                <TextReveal>{t('footer.newsletter_title')}</TextReveal>
              </p>
              <p className="text-[11px] text-white/25 font-light tracking-wide">
                {t('footer.newsletter_subtitle')}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); if (email) setSubscribed(true) }}
            className="flex gap-2 w-full md:w-auto"
            aria-label="Newsletter subscription"
          >
            {subscribed ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2.5 px-5 py-3 rounded-xl bg-gold-500/10 border border-gold-500/20"
              >
                <CheckCircle2 size={14} className="text-gold-400" />
                <span className="text-gold-400 text-[11px] font-black uppercase tracking-widest">
                  {t('footer.subscribed')}
                </span>
              </motion.div>
            ) : (
              <>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trade@company.com"
                  className="px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.07] text-white text-[12px] placeholder-white/15 outline-none focus:border-gold-500/30 transition-all min-w-[210px] tracking-wide"
                  dir="ltr"
                />
                <MagneticButton>
                  <button
                    type="submit"
                    className="px-5 py-3 rounded-xl bg-gold-500 text-black text-[9px] font-black uppercase tracking-[0.25em] hover:bg-gold-400 transition-colors whitespace-nowrap shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                  >
                    {t('footer.subscribe')}
                  </button>
                </MagneticButton>
              </>
            )}
          </form>
        </div>
      </div>

      {/* ── Main grid ─────────────────────────────────────── */}
      <div className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_auto_1fr_auto_1fr_auto_1fr] gap-12 lg:gap-0">

          {/* ── Brand column ─────────────────────────────── */}
          <div className="space-y-8 lg:pr-12">
            <div>
              <Link to="/" className="inline-block">
                <Logo height={52} />
              </Link>
            </div>

            <p className="text-[12px] text-white/30 leading-relaxed font-light max-w-[260px] tracking-wide">
              {t('footer.description')}
            </p>

            {/* Contact block */}
            <div className="space-y-3">
              <a
                href={`mailto:${SITE.email}`}
                className="group flex items-center gap-3 text-[11px] text-white/30 hover:text-gold-400 transition-colors"
              >
                <Mail size={11} className="shrink-0" />
                <span className="font-mono tracking-wide" dir="ltr">{SITE.email}</span>
                <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <a
                href="https://wa.me/962796564791"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 text-[11px] text-white/30 hover:text-[#25D366] transition-colors"
              >
                <Phone size={11} className="shrink-0" />
                <span className="font-mono tracking-wide" dir="ltr">{SITE.phone}</span>
                <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <div className="flex items-center gap-3 text-[11px] text-white/20">
                <MapPin size={11} className="shrink-0" />
                <span className="font-mono tracking-wide">{SITE.address}</span>
              </div>
            </div>

            {/* Cert badges */}
            <div className="flex flex-wrap gap-1.5">
              {['SGS', 'ISO 9001', 'UCP 600', 'Incoterms 2020'].map(cert => (
                <span
                  key={cert}
                  className="flex items-center gap-1 px-2 py-1 rounded-md border border-white/[0.06] bg-white/[0.02] text-[8px] font-black uppercase tracking-[0.2em] text-white/20"
                >
                  <ShieldCheck size={8} className="text-gold-500/40" />
                  {cert}
                </span>
              ))}
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-2">
              {[
                { icon: <Linkedin size={13} />, href: SITE.linkedin, label: 'LinkedIn', color: 'hover:text-[#0A66C2] hover:border-[#0A66C2]/30' },
                { icon: <Mail size={13} />, href: `mailto:${SITE.email}`, label: 'Email', color: 'hover:text-gold-400 hover:border-gold-500/30' },
                { icon: <MessageCircle size={13} />, href: 'https://wa.me/962796564791', label: 'WhatsApp', color: 'hover:text-[#25D366] hover:border-[#25D366]/30' },
              ].map((social) => (
                <MagneticButton key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-8 h-8 rounded-lg border border-white/[0.07] bg-white/[0.02] flex items-center justify-center text-white/25 transition-all ${social.color}`}
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                </MagneticButton>
              ))}
            </div>
          </div>

          <VRule />

          {/* ── Navigation ───────────────────────────────── */}
          <nav aria-label="Site navigation" className="space-y-5 lg:px-10">
            <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20 mb-7 flex items-center gap-2">
              <span className="w-4 h-px bg-gold-500/40" />
              <TextReveal>{t('footer.nav_title')}</TextReveal>
            </h3>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="group flex items-center gap-2 text-[12px] text-white/35 hover:text-white transition-colors font-medium tracking-wide"
              >
                <span className="w-0 h-px bg-gold-500/60 group-hover:w-3 transition-all duration-300" />
                {t(NAV_KEYS[link.href] ?? link.href, link.label)}
              </Link>
            ))}
          </nav>

          <VRule />

          {/* ── Products ─────────────────────────────────── */}
          <div className="space-y-5 lg:px-10">
            <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20 mb-7 flex items-center gap-2">
              <span className="w-4 h-px bg-gold-500/40" />
              <TextReveal>{t('footer.commodities_title')}</TextReveal>
            </h3>
            {PRODUCT_KEYS.map((key) => (
              <Link
                key={key}
                to={`/products/${key}`}
                className="group flex items-center gap-2 text-[12px] text-white/35 hover:text-white transition-colors font-medium tracking-wide"
              >
                <span className="w-0 h-px bg-gold-500/60 group-hover:w-3 transition-all duration-300" />
                {t(`products.${key}.title`)}
              </Link>
            ))}
          </div>

          <VRule />

          {/* ── Services + Legal ─────────────────────────── */}
          <div className="space-y-5 lg:px-10">
            <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/20 mb-7 flex items-center gap-2">
              <span className="w-4 h-px bg-gold-500/40" />
              <TextReveal>{t('footer.services_title')}</TextReveal>
            </h3>
            {SERVICE_KEYS.slice(0, 5).map((key) => (
              <Link
                key={key}
                to="/services"
                className="group flex items-center gap-2 text-[12px] text-white/35 hover:text-white transition-colors font-medium tracking-wide"
              >
                <span className="w-0 h-px bg-gold-500/60 group-hover:w-3 transition-all duration-300" />
                {t(`services.${key}.title`)}
              </Link>
            ))}

            <div className="pt-6 mt-4 border-t border-white/[0.05] space-y-4">
              <h3 className="text-[8px] font-black uppercase tracking-[0.4em] text-white/15 flex items-center gap-2">
                <span className="w-4 h-px bg-white/20" />
                {t('footer.legal_title')}
              </h3>
              {(t('footer.legal_items', { returnObjects: true }) as string[]).map((item) => (
                <span
                  key={item}
                  className="block text-[11px] text-white/15 cursor-default tracking-wide"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats band ────────────────────────────────────── */}
      <div className="border-t border-white/[0.04] bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <StatPill value="15+" label={t('footer.years_active')} />
            <StatPill value="40+" label={t('footer.source_countries')} />
            <StatPill value="500+" label={t('footer.contracts')} />
            <StatPill value="5" label={t('footer.verticals')} />
          </div>
        </div>
      </div>

      {/* ── Geographic coordinates band ───────────────────── */}
      <div className="border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <Globe2 size={13} className="text-white/15 shrink-0" />
            <div className="flex items-center gap-3" dir="ltr">
              <span className="text-[9px] font-mono text-white/20 tracking-wider">31.9539° N</span>
              <span className="text-white/10 text-xs">·</span>
              <span className="text-[9px] font-mono text-white/20 tracking-wider">35.9106° E</span>
              <span className="text-white/10 text-xs">·</span>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15">
                Amman, Hashemite Kingdom of Jordan
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2" dir="ltr">
            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white/10">Est.</span>
            <span className="font-display font-bold text-sm text-white/15 tracking-widest">MMIX</span>
            <span className="text-white/10 text-xs">—</span>
            <span className="font-display font-bold text-sm text-white/15 tracking-widest">{year}</span>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ────────────────────────────────────── */}
      <div className="border-t border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-white/15" dir="ltr">
            © {year} Trilogy Supplies Commercial Agencies Trading LLC
          </p>
          <div className="flex items-center gap-1 text-[9px] text-white/10 font-mono tracking-wide" dir="ltr">
            <span>TRL</span>
            <span className="mx-1.5 text-white/[0.06]">·</span>
            <span>{t('footer.indicative')}</span>
            <span className="mx-1.5 text-white/[0.06]">·</span>
            <span>{t('footer.not_advice')}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
