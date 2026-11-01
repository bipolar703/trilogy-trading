import { useTranslation } from 'react-i18next'
import { m } from 'framer-motion'
import { Mail, Phone, MapPin, CheckCircle2 } from 'lucide-react'
import { SITE } from '@/data/siteData'

export default function ContactSidebar() {
  const { t } = useTranslation()

  return (
    <m.aside
      initial={{ y: 16 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      // flex+gap rather than space-y-6: Tailwind 4's space-y spaces every child
      // but the last, so the display:none <address> at the end would leave a
      // trailing 24px gap; gap skips display:none items.
      className="flex flex-col gap-6"
    >
      {/* Contact info card */}
      <div className="relative bg-navy-900 rounded-3xl border border-white/5 overflow-hidden">
        {/* Corner brackets */}
        {['top-3 left-3 border-t border-l', 'top-3 right-3 border-t border-r', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-b border-r'].map((cls, i) => (
          <div key={i} className={`absolute w-3 h-3 ${cls}`} style={{ borderColor: 'var(--gold-15)' }} />
        ))}
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-gold-400/4 blur-2xl rounded-full pointer-events-none" />

        <div className="relative p-7 space-y-5">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_var(--emerald-glow)]" />
              <span className="text-xs font-black uppercase tracking-[0.45em] text-gold-400/70">{t('contact.console_badge')}</span>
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
          <div className="h-px bg-linear-to-r from-transparent via-white/6 to-transparent" />

          {/* Contact rows */}
          <div className="space-y-3">
            {[
              { icon: <Mail size={13} />, label: t('contact.commercial_enquiries'), value: SITE.email, href: `mailto:${SITE.email}` },
              ...SITE.phones.map((p, i) => ({ icon: <Phone size={13} />, label: i === 0 ? t('contact.trade_ops') : `${t('contact.trade_ops')} ${i + 1}`, value: p, href: `tel:${p}` })),
              { icon: <MapPin size={13} />, label: t('contact.headquarters'), value: SITE.address, href: undefined },
            ].map((item) => (
              <div key={item.label} className="group flex items-start gap-3 p-3 rounded-xl border border-transparent hover:border-white/6 hover:bg-white/2 transition duration-200">
                <div className="mt-0.5 w-7 h-7 rounded-lg border border-gold-400/15 flex items-center justify-center shrink-0 group-hover:border-gold-400/25 transition-colors">
                  <span className="text-gold-400/70">{item.icon}</span>
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-white/50 mb-0.5">{item.label}</p>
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
          <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/2 border border-white/4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-white/50">{t('contact.office_hours')}</p>
              <p className="text-white/60 text-xs mt-0.5">{t('contact.office_hours_schedule')}</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400/60" />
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
          <div key={marker.id} className="flex items-center gap-2 p-2.5 rounded-lg bg-navy-900/60 border border-white/5">
            <CheckCircle2 size={10} className="text-gold-400/60 shrink-0" />
            <span className="text-xs font-bold text-white/55 uppercase tracking-widest">{marker.label}</span>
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
    </m.aside>
  )
}
