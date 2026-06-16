import { useTranslation } from 'react-i18next'
import { Clock, Shield, FileCheck } from 'lucide-react'

export default function ContactHero() {
  const { t } = useTranslation()

  return (
    <div
      className="relative pt-24 pb-16 px-6 overflow-hidden"
      style={{
        background: `
          radial-gradient(ellipse 80% 50% at 50% -10%, var(--gold-06) 0%, transparent 60%),
          var(--color-navy-deep)
        `,
      }}
    >
      {/* Dot grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.18] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
        <div>
          <p className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/70 mb-5">
            {t('contact.badge')}
          </p>
          <h1 className="font-black text-4xl lg:text-6xl text-white leading-[1.0] tracking-tight mb-4">
            {t('contact.title1')}{' '}
            <em className="not-italic text-gold-400">{t('contact.title2')}</em>
          </h1>
          <p className="text-white/55 text-base max-w-md leading-relaxed">
            {t('contact.subtitle')}
          </p>
        </div>

        {/* Trust chips */}
        <div className="flex flex-wrap gap-3 lg:flex-col lg:items-end">
          {[
            { id: 'resp', icon: <Clock size={13} />,     label: <>24h Response</> },
            { id: 'sgs',  icon: <Shield size={13} />,    label: <><abbr title="Société Générale de Surveillance">SGS</abbr> Verified</> },
            { id: 'lc',   icon: <FileCheck size={13} />, label: <><abbr title="Letter of Credit">LC</abbr> Accepted</> },
          ].map(chip => (
            <div
              key={chip.id}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.07]"
            >
              <span className="text-gold-400/70">{chip.icon}</span>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-white/55">{chip.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
