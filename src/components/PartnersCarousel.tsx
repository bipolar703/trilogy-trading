import { useTranslation } from 'react-i18next'
import { m } from 'framer-motion'
import { ShieldCheck, Globe2, FileCheck, Clock } from 'lucide-react'

const CREDENTIALS = [
  { icon: ShieldCheck, labelKey: 'home.cred_sgs',   valueKey: 'home.cred_sgs_val' },
  { icon: FileCheck,   labelKey: 'home.cred_iso',   valueKey: 'home.cred_iso_val' },
  { icon: Globe2,      labelKey: 'home.cred_geo',   valueKey: 'home.cred_geo_val' },
  { icon: Clock,       labelKey: 'home.cred_speed', valueKey: 'home.cred_speed_val' },
]

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] as const },
})

export default function PartnersCarousel() {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'

  return (
    <section className="relative py-32 bg-navy-950 border-y border-white/[0.04] overflow-hidden">
      {/* Ambient background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 0%, var(--gold-04) 0%, transparent 60%), radial-gradient(ellipse at 20% 100%, rgba(96,165,250,0.03) 0%, transparent 50%)',
        }}
      />
      {/* Subtle grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-0"
        style={{
          backgroundImage:
            'linear-gradient(var(--gold-80) 1px, transparent 1px), linear-gradient(90deg, var(--gold-80) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6">

        {/* ── Header ─────────────────────────────────────────── */}
        <m.div {...fadeUp(0)} className={`text-center mb-20 ${isAr ? 'rtl' : ''}`}>
          <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04] mb-8 ${isAr ? 'flex-row-reverse' : ''}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
            <span className="text-xs font-black uppercase tracking-[0.45em] text-gold-400/80 rtl:tracking-normal">
              {t('home.verified_network_title')}
            </span>
          </div>
          <h2
            className={`font-black text-white tracking-tight leading-[0.9] mb-6 ${isAr ? 'leading-[1.1]' : ''}`}
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4.5rem)' }}
          >
            {t('home.verified_network_heading_1')}{' '}
            <span className="italic text-gold-400 font-serif">{t('home.verified_network_heading_2')}</span>
          </h2>
          <p className={`text-white/55 text-lg font-light leading-relaxed max-w-2xl mx-auto ${isAr ? 'rtl:text-center' : ''}`}>
            {t('home.verified_network_desc')}
          </p>
        </m.div>

        {/* ── Credential cards ───────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {CREDENTIALS.map(({ icon: Icon, labelKey, valueKey }, i) => (
            <m.div
              key={labelKey}
              {...fadeUp(0.06 + i * 0.07)}
              className={`group relative flex flex-col gap-4 p-7 border border-white/[0.06] bg-navy-900/40 hover:border-gold-500/20 hover:bg-navy-900/70 transition-all duration-500 cursor-default ${isAr ? 'items-end text-right' : ''}`}
            >
              {/* Corner accent */}
              <div className={`absolute top-0 ${isAr ? 'right-0' : 'left-0'} w-8 h-[2px] bg-gold-500/30 group-hover:w-16 transition-all duration-500`} />
              <div className="w-10 h-10 rounded-lg bg-gold-500/[0.07] border border-gold-500/[0.14] flex items-center justify-center">
                <Icon size={18} className="text-gold-400/60 group-hover:text-gold-400 transition-colors duration-300" />
              </div>
              <div>
                <p className="text-2xl font-black text-white tracking-tight tabular-nums mb-1">
                  {t(valueKey)}
                </p>
                <p className="text-xs font-black uppercase tracking-[0.25em] text-white/45 rtl:tracking-normal">
                  {t(labelKey)}
                </p>
              </div>
            </m.div>
          ))}
        </div>

        {/* ── Certification strip ────────────────────────────── */}
        <m.div
          {...fadeUp(0.35)}
          className={`flex flex-wrap items-center justify-center gap-3 pt-10 border-t border-white/[0.05] ${isAr ? 'flex-row-reverse' : ''}`}
        >
          {['SGS', 'ISO 9001:2015', 'Intertek', 'UCP 600', 'Incoterms 2020'].map(cert => (
            <span
              key={cert}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/[0.07] bg-white/[0.02] text-xs font-black uppercase tracking-[0.2em] text-white/45 hover:border-gold-500/20 hover:text-white/60 transition-colors duration-300 rtl:tracking-normal rtl:flex-row-reverse"
            >
              <ShieldCheck size={9} className="text-gold-500/40" />
              {cert}
            </span>
          ))}
        </m.div>
      </div>
    </section>
  )
}
