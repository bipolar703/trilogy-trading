import { m } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import {
  Search, ShieldCheck, Truck, BarChart3, Scale,
  Globe2, FileText, TrendingUp, Handshake, Zap, ChevronRight,
} from 'lucide-react'

export interface ServiceItem {
  id: string
  title: string
  description: string
}

const SERVICE_ICONS: Record<string, React.ComponentType<{ size?: number | string; className?: string }>> = {
  'Global Sourcing':       Globe2,
  'Logistics & Shipping':  Truck,
  'Trade Finance':         Scale,
  'Quality Assurance':     ShieldCheck,
  'Market Intelligence':   BarChart3,
  'Agency Representation': Handshake,
  'Sourcing':              Search,
  'Logistics':             Truck,
  'Quality Control':       ShieldCheck,
  'Market Intelligence2':  TrendingUp,
  'Trade Inspection':      FileText,
}

interface ServiceCardProps {
  svc: ServiceItem
  index: number
  variant?: 'featured' | 'wide' | 'default'
}

export default function ServiceCard({ svc, index, variant = 'default' }: ServiceCardProps) {
  const { t } = useTranslation()
  const featuredMetricsRaw = t('services_page.featured_metrics', { returnObjects: true })
  const featuredMetrics: string[] = Array.isArray(featuredMetricsRaw) ? featuredMetricsRaw : []
  const Icon = (SERVICE_ICONS[svc.title] || Zap) as React.ComponentType<{ size?: number; className?: string }>

  if (variant === 'wide') {
    return (
      <m.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex items-center gap-8 p-8 rounded-[1.5rem] border border-white/[0.06] bg-navy-900/80 hover:border-gold-400/25 transition-[border-color] duration-500 overflow-hidden cursor-default"
      >
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-400/0 to-transparent group-hover:via-gold-400/30 transition duration-700" />
        <div className="w-14 h-14 rounded-xl bg-gold-400/[0.06] border border-gold-400/[0.12] flex items-center justify-center text-gold-400/70 group-hover:text-gold-400 group-hover:bg-gold-400/10 group-hover:border-gold-400/25 transition-[color,background-color,border-color] duration-500 shrink-0">
          <Icon size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-black text-white/85 mb-1.5 tracking-tight group-hover:text-white transition-colors duration-300">
            {t(`services.${svc.id}.title`, svc.title)}
          </h3>
          <p className="text-sm text-white/55 leading-relaxed font-light line-clamp-2">
            {t(`services.${svc.id}.desc`, svc.description)}
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 group-hover:text-gold-400/60 transition-colors duration-500">
          <span>{t('services_page.learn_more')}</span>
          <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform duration-300 rtl-flip" />
        </div>
        <div
          className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{ boxShadow: 'inset 0 0 60px var(--gold-04)' }}
        />
      </m.div>
    )
  }

  if (variant === 'featured') {
    return (
      <m.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.9, delay: 0, ease: [0.16, 1, 0.3, 1] }}
        className="group relative flex flex-col gap-0 p-10 rounded-[1.5rem] border border-white/[0.08] bg-navy-900/80 hover:border-gold-400/25 transition duration-500 overflow-hidden cursor-default h-full"
      >
        <div className="absolute top-0 left-10 right-10 h-px bg-gradient-to-r from-transparent via-gold-400/20 to-transparent group-hover:via-gold-400/40 transition duration-700" />
        <span className="absolute top-8 right-8 rtl:right-auto rtl:left-8 text-xs font-black font-mono text-gold-400/20 group-hover:text-gold-400/40 transition-colors duration-500 tabular-nums">01</span>
        <div className="w-16 h-16 rounded-2xl bg-gold-400/[0.07] border border-gold-400/[0.15] flex items-center justify-center text-gold-400/80 group-hover:text-gold-400 group-hover:bg-gold-400/[0.12] group-hover:border-gold-400/30 transition-[color,background-color,border-color] duration-500 mb-8">
          <Icon size={26} />
        </div>
        <h3 className="text-2xl font-black text-white/90 mb-4 leading-tight tracking-tight group-hover:text-white transition-colors duration-300">
          {t(`services.${svc.id}.title`, svc.title)}
        </h3>
        <p className="text-base text-white/65 leading-[1.75] font-light flex-1 mb-8 max-w-sm">
          {t(`services.${svc.id}.desc`, svc.description)}
        </p>
        <div className="flex flex-wrap gap-3 pt-6 border-t border-white/[0.05] mb-6">
          {featuredMetrics.map(m => (
            <span key={m} className="px-3 py-1 rounded-lg bg-gold-400/[0.06] border border-gold-400/[0.12] text-[0.6875rem] font-black uppercase tracking-[0.2em] text-gold-400/70">
              {m}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 group-hover:text-gold-400/60 transition-colors duration-500">
          <span>{t('services_page.learn_more')}</span>
          <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform duration-300 rtl-flip" />
        </div>
        <div
          className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{ boxShadow: 'inset 0 0 80px var(--gold-05)' }}
        />
      </m.div>
    )
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col gap-7 p-8 rounded-[1.5rem] border border-white/[0.06] bg-navy-900/80 hover:border-gold-400/25 transition-[border-color] duration-500 overflow-hidden cursor-default"
    >
      <span className="absolute top-7 right-7 rtl:right-auto rtl:left-7 text-xs font-black font-mono text-white/55 group-hover:text-gold-400/30 transition-colors duration-500 tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-400/0 to-transparent group-hover:via-gold-400/30 transition duration-700" />
      <div className="w-12 h-12 rounded-xl bg-gold-400/[0.06] border border-gold-400/[0.12] flex items-center justify-center text-gold-400/70 group-hover:text-gold-400 group-hover:bg-gold-400/10 group-hover:border-gold-400/25 transition duration-500">
        <Icon size={20} />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-black text-white/85 mb-3 leading-tight tracking-tight group-hover:text-white transition-colors duration-300">
          {t(`services.${svc.id}.title`, svc.title)}
        </h3>
        <p className="text-sm text-white/65 leading-[1.75] font-light group-hover:text-white/75 transition-colors duration-500">
          {t(`services.${svc.id}.desc`, svc.description)}
        </p>
      </div>
      <div className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 group-hover:text-gold-400/60 transition-colors duration-500">
        <span>{t('services_page.learn_more')}</span>
        <ChevronRight size={10} className="group-hover:translate-x-1 transition-transform duration-300 rtl-flip" />
      </div>
      <div
        className="absolute inset-0 rounded-[1.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{ boxShadow: 'inset 0 0 60px var(--gold-04)' }}
      />
    </m.div>
  )
}
