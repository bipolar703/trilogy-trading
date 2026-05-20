import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react'
import { SITE } from '@/data/siteData'

export default function ContactSidebar() {
  const { t } = useTranslation()

  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Contact info card */}
      <div className="relative bg-navy-900 rounded-3xl border border-white/[0.05] overflow-hidden">
        {/* Corner brackets */}
        {['top-3 left-3 border-t border-l', 'top-3 right-3 border-t border-r', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-b border-r'].map((cls, i) => (
          <div key={i} className={`absolute w-3 h-3 ${cls}`} style={{ borderColor: 'var(--gold-15)' }} />
        ))}
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-gold-400/[0.04] blur-[40px] rounded-full pointer-events-none" />

        <div className="relative p-7 space-y-5">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.45em] text-gold-400/50">{t('contact.console_badge')}</span>
            </div>
            <h2 className="font-black text-2xl text-white leading-[1.1] tracking-tight">
              {t('contact.establish')}{' '}
              <span className="text-gold-400 italic">{t('contact.connection')}</span>
            </h2>
            <p className="text-white/50 text-[0.8125rem] leading-relaxed mt-2">
              {t('contact.desk_desc')}
            </p>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />

          {/* Contact rows */}
          <div className="space-y-3">
            {[
              { icon: <Mail size={13} />, label: t('contact.commercial_enquiries'), value: SITE.email, href: `mailto:${SITE.email}` },
              ...SITE.phones.map((p, i) => ({ icon: <Phone size={13} />, label: i === 0 ? t('contact.trade_ops') : `${t('contact.trade_ops')} ${i + 1}`, value: p, href: `tel:${p}` })),
              { icon: <MapPin size={13} />, label: t('contact.headquarters'), value: SITE.address, href: undefined },
            ].map((item) => (
              <div key={item.label} className="group flex items-start gap-3 p-3 rounded-xl border border-transparent hover:border-white/[0.06] hover:bg-white/[0.02] transition duration-200">
                <div className="mt-0.5 w-7 h-7 rounded-lg bg-gold-400/8 border border-gold-400/15 flex items-center justify-center flex-shrink-0 group-hover:border-gold-400/25 transition-colors">
                  <span className="text-gold-400/70">{item.icon}</span>
                </div>
                <div>
                  <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50 mb-0.5">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} className="text-white/50 text-[0.8125rem] hover:text-gold-400 transition-colors font-medium">
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-white/50 text-[0.8125rem]">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Office hours */}
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div>
              <p className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/50">{t('contact.office_hours')}</p>
              <p className="text-white/40 text-xs mt-0.5">{t('contact.office_hours_schedule')}</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400/60 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Compliance markers */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { id: 'sgs', label: <><abbr title="Société Générale de Surveillance">SGS</abbr> Protocols</> },
          { id: 'iso', label: <><abbr title="International Organization for Standardization">ISO</abbr> 9001:2015</> },
          { id: 'inc', label: <>Incoterms 2020</> },
          { id: 'ucp', label: <><abbr title="Uniform Customs and Practice for Documentary Credits">UCP</abbr> 600</> },
        ].map(marker => (
          <div key={marker.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-navy-900/60 border border-white/[0.05]">
            <CheckCircle2 size={10} className="text-gold-400/60 flex-shrink-0" />
            <span className="text-[0.6875rem] font-bold text-white/45 uppercase tracking-widest">{marker.label}</span>
          </div>
        ))}
      </div>

      {/* Machine-readable address for AI/structured data */}
      <address className="not-italic hidden">
        <span>Trilogy Supplies Commercial Agencies Trading LLC</span>
        <span>Wasfi Al Tal Street, Amman, Jordan</span>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        {SITE.phones.map(p => <a key={p} href={`tel:${p}`}>{p}</a>)}
      </address>
    </motion.aside>
  )
}
