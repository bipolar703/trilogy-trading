import { m } from 'framer-motion'
import { useTranslation } from 'react-i18next'

export interface ProcessStepData {
  step: string
  kpi: string
}

interface ProcessStepProps {
  step: ProcessStepData
  index: number
  isLast: boolean
}

export default function ProcessStep({ step, index, isLast }: ProcessStepProps) {
  const { t } = useTranslation()
  const isRight = index % 2 !== 0

  return (
    <m.div
      initial={{ opacity: 0, x: isRight ? 30 : -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className={`grid md:grid-cols-[1fr_80px_1fr] gap-0 items-start ${isRight ? 'md:[&>:first-child]:order-3 md:[&>:last-child]:order-1' : ''}`}
    >
      {/* Text side */}
      <div className={`pb-12 ${isRight ? 'md:text-right md:pl-10 rtl:md:text-left rtl:md:pl-0 rtl:md:pr-10' : 'md:pr-10 rtl:md:pr-0 rtl:md:pl-10'}`}>
        <span className="text-[0.6875rem] font-black font-mono uppercase tracking-[0.35em] text-gold-400/70 block mb-2">{t(`services_page.steps.${step.step}.sub`)}</span>
        <h4 className="text-2xl font-black text-white/90 mb-3 tracking-tight leading-tight">{t(`services_page.steps.${step.step}.title`)}</h4>
        <p className="text-sm text-white/65 leading-[1.75] font-light max-w-xs">{t(`services_page.steps.${step.step}.desc`)}</p>
      </div>

      {/* Center column — node + connector */}
      <div className="hidden md:flex flex-col items-center">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 z-10 relative"
          style={{ background: '#060b14', border: '1px solid var(--gold-30)', boxShadow: '0 0 30px var(--gold-10)' }}
        >
          <span className="text-[0.6875rem] font-black font-mono text-gold-400">{step.step}</span>
        </div>
        {!isLast && (
          <m.div
            className="w-px flex-1 min-h-[60px] origin-top"
            style={{ background: 'linear-gradient(to bottom, var(--gold-20), var(--gold-04))' }}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </div>

      {/* KPI side */}
      <div className={`pb-12 flex ${isRight ? 'md:justify-end md:pr-10 rtl:md:justify-start rtl:md:pr-0 rtl:md:pl-10' : 'md:justify-start md:pl-10 rtl:md:pl-0 rtl:md:pr-10'}`}>
        <div className="flex flex-col items-center justify-center w-24 h-24 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
          <span className="text-2xl font-black font-mono text-gold-400 leading-none">{step.kpi}</span>
          <span className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/50 mt-1">{t(`services_page.steps.${step.step}.kpiLabel`)}</span>
        </div>
      </div>
    </m.div>
  )
}
