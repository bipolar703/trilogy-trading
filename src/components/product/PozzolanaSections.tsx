import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import {
  Factory, Building2, Landmark, Leaf, Percent, SlidersHorizontal,
  TrendingUp, Droplets, Waves, Thermometer, Gauge, ShieldCheck,
  Mail, Phone, MapPin, Check, Clock,
} from 'lucide-react';

/* Numbers, chemical formulae and standard codes are locale-independent and stay here.
   Every human-readable label lives in i18n under `pozzolana_page`. */
const OXIDE_VALUES = ['43.80%', '16.70%', '12.30%', '10.40%'];

const OVERVIEW_ICONS = [Leaf, Percent, SlidersHorizontal];
const BENEFIT_ICONS = [Percent, TrendingUp, Droplets, Waves, Thermometer, Gauge];
const APPLICATION_ICONS = [Factory, Building2, Landmark];

const COMPLIANCE_ROWS = [
  { param: 'SiO₂ + Al₂O₃ + Fe₂O₃', value: '72.80%', limit: '≥ 70.0%', pass: true },
  { param: 'SO₃', value: '0.066%', limit: '≤ 4.0%', pass: true },
  { param: 'LOI', value: '1.94%', limit: '≤ 10.0%', pass: true },
  { param: 'H₂O', value: '0.70%', limit: '≤ 3.0%', pass: true },
  { param: 'SAI 28d', value: null, limit: '≥ 75%', pass: false },
];

const GRADING_RANGES = [
  '0 – 4 mm', '4 – 8 mm', '8 – 16 mm', '16 – 20 mm', '20 – 30 mm', '30 – 50 mm', null,
];

function SectionHeading({ kicker, title, isAr }: { kicker: string; title: string; isAr: boolean }) {
  return (
    <div className={`space-y-3 mb-16 ${isAr ? 'text-right' : ''}`}>
      <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase font-display">{title}</h2>
      <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
        <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500">{kicker}</span>
        <div className="h-px w-20 bg-gold-500/30" />
      </div>
    </div>
  );
}

interface TitleDesc { title: string; desc: string }
interface Application { tag: string; title: string; desc: string; tags: string[] }

export default function PozzolanaSections() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const overviewFeatures = t('pozzolana_page.overview.features', { returnObjects: true }) as TitleDesc[];
  const oxideLabels = t('pozzolana_page.overview.oxides', { returnObjects: true }) as string[];
  const benefits = t('pozzolana_page.benefits.items', { returnObjects: true }) as TitleDesc[];
  const complianceLabels = t('pozzolana_page.compliance.labels', { returnObjects: true }) as string[];
  const grades = t('pozzolana_page.gradings.grades', { returnObjects: true }) as string[];
  const applications = t('pozzolana_page.applications.items', { returnObjects: true }) as Application[];
  const sustainabilityPoints = t('pozzolana_page.sustainability.points', { returnObjects: true }) as string[];

  return (
    <>
      {/* ─── What Is Natural Pozzolana ────────────────────────── */}
      <section aria-label={t('pozzolana_page.overview.aria')} className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16 items-start">
            <div className={`lg:col-span-7 ${isAr ? 'text-right' : ''}`}>
              <SectionHeading
                kicker={t('pozzolana_page.overview.kicker')}
                title={t('pozzolana_page.overview.title')}
                isAr={isAr}
              />
              <p className="text-[0.9375rem] text-white/55 font-light leading-relaxed max-w-2xl mb-10">
                {t('pozzolana_page.overview.body')}
                <Link to="/jordan-pozzolana-egypt" className="text-gold-400 hover:text-gold-300 underline underline-offset-4">
                  {t('pozzolana_page.overview.link_text')}
                </Link>.
              </p>
              <div className="space-y-px bg-white/[0.05] border border-white/[0.05]">
                {overviewFeatures.map(({ title, desc }, i) => {
                  const Icon = OVERVIEW_ICONS[i];
                  return (
                    <div key={title} className={`flex items-start gap-5 bg-navy-850 p-6 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'flex-row-reverse text-right' : ''}`}>
                      <span className="inline-flex w-11 h-11 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 shrink-0">
                        <Icon size={20} />
                      </span>
                      <div>
                        <h3 className="text-base font-black text-white uppercase tracking-tight mb-1">{title}</h3>
                        <p className="text-sm text-white/55 font-light leading-relaxed">{desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-px bg-white/[0.05] border border-white/[0.05] lg:mt-36">
              {oxideLabels.map((label, i) => (
                <m.div
                  key={label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 2) * 0.08, duration: 0.5 }}
                  className={`bg-navy-850 p-8 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
                >
                  <span dir="ltr" className={`block text-4xl font-black font-mono text-gold-400 tabular-nums tracking-tight mb-3 ${isAr ? 'text-right' : ''}`}>
                    {OXIDE_VALUES[i]}
                  </span>
                  <span className="text-xs font-mono text-white/55 uppercase tracking-wide">{label}</span>
                </m.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Why Plants Choose It ─────────────────────────────── */}
      <section aria-label={t('pozzolana_page.benefits.aria')} className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading
            kicker={t('pozzolana_page.benefits.kicker')}
            title={t('pozzolana_page.benefits.title')}
            isAr={isAr}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.05] border border-white/[0.05]">
            {benefits.map(({ title, desc }, i) => {
              const Icon = BENEFIT_ICONS[i];
              return (
                <m.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 3) * 0.08, duration: 0.5 }}
                  className={`group bg-navy-850 p-8 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
                >
                  <span className={`inline-flex w-12 h-12 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 mb-6 group-hover:bg-gold-500/15 transition-colors duration-500 ${isAr ? 'ml-auto' : ''}`}>
                    <Icon size={22} />
                  </span>
                  <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2 group-hover:text-gold-400 transition-colors">{title}</h3>
                  <p className="text-sm text-white/55 font-light leading-relaxed">{desc}</p>
                </m.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── ASTM C618 Compliance ─────────────────────────────── */}
      <section aria-label={t('pozzolana_page.compliance.aria')} className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading
            kicker={t('pozzolana_page.compliance.kicker')}
            title={t('pozzolana_page.compliance.title')}
            isAr={isAr}
          />

          <div className="overflow-x-auto border border-white/[0.06]" data-lenis-prevent>
            <table className={`w-full min-w-[680px] border-collapse ${isAr ? 'text-right' : 'text-left'}`}>
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.015]">
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.35em] text-white/55">{t('pozzolana_page.compliance.th_parameter')}</th>
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-gold-500">{t('pozzolana_page.compliance.th_result')}</th>
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-white/70">{t('pozzolana_page.compliance.th_limit')}</th>
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-white/70">{t('pozzolana_page.compliance.th_status')}</th>
                </tr>
              </thead>
              <tbody>
                {COMPLIANCE_ROWS.map((row, i) => (
                  <tr key={row.param} className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.015] transition-colors">
                    <td className="px-6 py-5">
                      <span dir="ltr" className={`text-sm font-black text-white font-mono ${isAr ? 'block text-right' : ''}`}>{row.param}</span>
                      <span className="block text-xs text-white/55 font-light uppercase tracking-wide">{complianceLabels[i]}</span>
                    </td>
                    <td dir={row.value ? 'ltr' : undefined} className={`px-6 py-5 text-sm font-mono tabular-nums text-gold-400 font-bold ${isAr && row.value ? 'text-right' : ''}`}>
                      {row.value ?? t('pozzolana_page.compliance.testing')}
                    </td>
                    <td dir="ltr" className={`px-6 py-5 text-sm font-mono tabular-nums text-white/65 ${isAr ? 'text-right' : ''}`}>{row.limit}</td>
                    <td className="px-6 py-5">
                      {row.pass ? (
                        <span className={`inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-emerald-400 ${isAr ? 'flex-row-reverse' : ''}`}>
                          <Check size={14} /> {t('pozzolana_page.compliance.status_pass')}
                        </span>
                      ) : (
                        <span className={`inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-400/80 ${isAr ? 'flex-row-reverse' : ''}`}>
                          <Clock size={14} /> {t('pozzolana_page.compliance.status_progress')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={`text-xs font-mono text-white/35 mt-5 uppercase tracking-widest ${isAr ? 'text-right' : ''}`}>
            {t('pozzolana_page.compliance.footnote')}
          </p>
        </div>
      </section>

      {/* ─── Grading Options ──────────────────────────────────── */}
      <section aria-label={t('pozzolana_page.gradings.aria')} className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading
            kicker={t('pozzolana_page.gradings.kicker')}
            title={t('pozzolana_page.gradings.title')}
            isAr={isAr}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-px bg-white/[0.05] border border-white/[0.05]">
            {grades.map((grade, i) => {
              const range = GRADING_RANGES[i];
              return (
                <m.div
                  key={grade}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 7) * 0.05, duration: 0.5 }}
                  className={`bg-navy-850 p-6 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
                >
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-gold-500/70 block mb-3">{grade}</span>
                  <span dir={range ? 'ltr' : undefined} className={`block text-lg font-black font-mono text-white tabular-nums tracking-tight ${isAr && range ? 'text-right' : ''}`}>
                    {range ?? t('pozzolana_page.gradings.custom_range')}
                  </span>
                </m.div>
              );
            })}
          </div>
          <p className={`text-xs font-mono text-white/35 mt-5 uppercase tracking-widest ${isAr ? 'text-right' : ''}`}>
            {t('pozzolana_page.gradings.footnote')}
          </p>
        </div>
      </section>

      {/* ─── Applications ─────────────────────────────────────── */}
      <section aria-label={t('pozzolana_page.applications.aria')} className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading
            kicker={t('pozzolana_page.applications.kicker')}
            title={t('pozzolana_page.applications.title')}
            isAr={isAr}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-white/[0.05] border border-white/[0.05]">
            {applications.map(({ tag, title, desc, tags }, i) => {
              const Icon = APPLICATION_ICONS[i];
              return (
                <m.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className={`group bg-navy-850 p-9 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
                >
                  <span className={`inline-flex w-12 h-12 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 mb-6 group-hover:bg-gold-500/15 transition-colors duration-500 ${isAr ? 'ml-auto' : ''}`}>
                    <Icon size={22} />
                  </span>
                  <span className="block text-xs font-black uppercase tracking-[0.3em] text-gold-500/70 mb-3">{tag}</span>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight mb-3 group-hover:text-gold-400 transition-colors">{title}</h3>
                  <p className="text-sm text-white/55 font-light leading-relaxed mb-6">{desc}</p>
                  <div className={`flex flex-wrap gap-2 ${isAr ? 'justify-end' : ''}`}>
                    {tags.map((tagLabel) => (
                      <span key={tagLabel} className="text-[0.6875rem] font-mono uppercase tracking-wide text-white/55 border border-white/[0.08] px-3 py-1">
                        {tagLabel}
                      </span>
                    ))}
                  </div>
                </m.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Sustainability ───────────────────────────────────── */}
      <section aria-label={t('pozzolana_page.sustainability.aria')} className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading
            kicker={t('pozzolana_page.sustainability.kicker')}
            title={t('pozzolana_page.sustainability.title')}
            isAr={isAr}
          />

          <div className="grid lg:grid-cols-12 gap-px bg-white/[0.05] border border-white/[0.05]">
            <div className={`lg:col-span-4 bg-navy-850 p-10 flex flex-col justify-center ${isAr ? 'text-right' : ''}`}>
              <span dir="ltr" className={`block text-7xl font-black font-mono text-emerald-400 tabular-nums tracking-tighter leading-none mb-4 ${isAr ? 'text-right' : ''}`}>−40%</span>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-white/55">{t('pozzolana_page.sustainability.stat_label')}</span>
            </div>
            <div className="lg:col-span-8 bg-navy-850 divide-y divide-white/[0.05]">
              {sustainabilityPoints.map((point) => (
                <div key={point} className={`flex items-start gap-4 px-10 py-7 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'flex-row-reverse text-right' : ''}`}>
                  <span className="inline-flex w-6 h-6 rounded-full bg-emerald-400/10 border border-emerald-400/20 items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                    <Leaf size={13} />
                  </span>
                  <p className="text-sm text-white/65 font-light leading-relaxed">{point}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Request a Sample ─────────────────────────────────── */}
      <section aria-label={t('pozzolana_page.sample.aria')} className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16 items-center">
            <div className={`lg:col-span-5 ${isAr ? 'text-right' : ''}`}>
              <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500 block mb-4">{t('pozzolana_page.sample.kicker')}</span>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase font-display leading-[0.95] mb-5">
                {t('pozzolana_page.sample.title')}
              </h2>
              <p className="text-[0.9375rem] text-white/55 font-light leading-relaxed mb-4">
                {t('pozzolana_page.sample.body')}
              </p>
              <p className={`text-[0.9375rem] text-white/55 font-light leading-relaxed inline-flex items-center gap-3 ${isAr ? 'flex-row-reverse' : ''}`}>
                <ShieldCheck size={18} className="text-gold-500 shrink-0" />
                {t('pozzolana_page.sample.assurance')}
              </p>
            </div>

            <div className="lg:col-span-7 border border-white/[0.06] divide-y divide-white/[0.05]">
              {[
                { icon: <Mail size={20} />, label: t('pozzolana_page.sample.label_email'), value: 'info@trilogytradingllc.com', href: 'mailto:info@trilogytradingllc.com?subject=Pozzolana%20Sample%20Request' },
                { icon: <Phone size={20} />, label: t('pozzolana_page.sample.label_phone'), value: '+962 79 656 4791', href: 'tel:+962796564791' },
                { icon: <MapPin size={20} />, label: t('pozzolana_page.sample.label_address'), value: t('pozzolana_page.sample.address_value'), href: undefined },
              ].map(({ icon, label, value, href }) => (
                <div key={label} className={`flex items-center gap-6 px-8 py-7 hover:bg-white/[0.012] transition-colors group ${isAr ? 'flex-row-reverse text-right' : ''}`}>
                  <span className="w-12 h-12 bg-gold-500/8 border border-gold-500/15 flex items-center justify-center text-gold-500 shrink-0 group-hover:bg-gold-500/15 transition-colors">
                    {icon}
                  </span>
                  <div className={`flex-1 ${isAr ? 'text-right' : ''}`}>
                    <span className="text-xs font-black uppercase tracking-[0.4em] text-white/35 block mb-1.5">{label}</span>
                    {href ? (
                      <a href={href} dir="ltr" className={`text-base font-bold text-white/75 hover:text-gold-400 transition-colors ${isAr ? 'block text-right' : ''}`}>{value}</a>
                    ) : (
                      <span className="text-base font-bold text-white/75">{value}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
