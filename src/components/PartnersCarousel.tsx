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
    <section className="relative py-32 bg-navy-950 border-y border-white/4 overflow-hidden">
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
          <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/4 mb-8 ${isAr ? 'flex-row-reverse' : ''}`}>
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

        {/* ── Credential ledger ──────────────────────────────── */}
        <m.div
          {...fadeUp(0.1)}
          className="relative mb-14 border border-white/8 bg-navy-900/30"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-gold-400/50 to-transparent" />
          {/* v3's divide-x/y bordered the top/left of every cell but the first.
              v4's divide-* borders the bottom/end of every cell but the last,
              which in this 2x2 (mobile) grid moves two hairlines and adds 1px of
              height, so the v3 rule is spelled out explicitly. */}
          <div className="grid grid-cols-2 lg:grid-cols-4 [&>*+*]:border-t [&>*+*]:border-l [&>*+*]:border-white/7 lg:[&>*+*]:border-t-0">
            {CREDENTIALS.map(({ icon: Icon, labelKey, valueKey }) => (
              <div
                key={labelKey}
                className={`group flex items-center gap-4 px-6 py-8 sm:px-8 hover:bg-gold-400/3 transition-colors duration-500 cursor-default ${isAr ? 'flex-row-reverse text-right' : ''}`}
              >
                <Icon
                  size={16}
                  strokeWidth={1.75}
                  className="shrink-0 text-gold-400/45 group-hover:text-gold-400/80 transition-colors duration-500"
                />
                <div className="min-w-0">
                  <p className="font-display text-3xl lg:text-4xl/10 font-semibold text-white leading-none tracking-[-0.02em] tabular-nums truncate">
                    {t(valueKey)}
                  </p>
                  <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40 rtl:tracking-normal">
                    {t(labelKey)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </m.div>

        {/* ── Certification line ─────────────────────────────── */}
        <m.p
          {...fadeUp(0.3)}
          className={`flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/35 rtl:tracking-normal ${isAr ? 'flex-row-reverse' : ''}`}
        >
          <ShieldCheck size={12} className="text-gold-500/50 shrink-0" />
          {['SGS', 'ISO 9001:2015', 'Intertek', 'UCP 600', 'Incoterms 2020'].map((cert, i, arr) => (
            <span key={cert} className="flex items-center gap-2.5">
              <span className="hover:text-white/60 transition-colors duration-300">{cert}</span>
              {i < arr.length - 1 && <span className="text-gold-500/30">·</span>}
            </span>
          ))}
        </m.p>
      </div>
    </section>
  )
}
