import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import {
  Factory, Building2, Landmark, Leaf, Percent, SlidersHorizontal,
  TrendingUp, Droplets, Waves, Thermometer, Gauge, ShieldCheck,
  Mail, Phone, MapPin, Check, Clock,
} from 'lucide-react';

/* ─── Headline oxide chemistry (SGS XRF · BS EN 15309:2007) ── */
const OXIDES = [
  { value: '43.80%', label: 'SiO₂ — Silicon Dioxide' },
  { value: '16.70%', label: 'Al₂O₃ — Aluminium Oxide' },
  { value: '12.30%', label: 'Fe₂O₃ — Iron Oxide' },
  { value: '10.40%', label: 'CaO — Calcium Oxide' },
];

/* ─── Why cement plants choose it ──────────────────────────── */
const BENEFITS = [
  { icon: Percent,     title: 'Replace up to 40% Clinker', desc: 'A direct drop-in substitute for the costliest component of cement — no capital expenditure, no production-line changes.' },
  { icon: TrendingUp,  title: 'Higher Late Strength', desc: 'The pozzolanic reaction continues adding compressive strength well beyond 28 days.' },
  { icon: Droplets,    title: 'Lower Permeability', desc: 'A denser microstructure blocks chloride ingress, protecting reinforcement steel from corrosion.' },
  { icon: Waves,       title: 'Sulfate Resistance', desc: 'Ideal for marine works and chemically aggressive environments where OPC alone degrades.' },
  { icon: Thermometer, title: 'Low Heat of Hydration', desc: 'Reduced thermal cracking risk makes it the right choice for mass concrete pours and dams.' },
  { icon: Gauge,       title: 'Batch Consistency', desc: 'Low loss on ignition (1.94%) means a predictable, stable mix design shipment after shipment.' },
];

/* ─── ASTM C618 Class N compliance (accredited XRF) ────────── */
const COMPLIANCE: { param: string; label: string; value: string; limit: string; pass: boolean }[] = [
  { param: 'SiO₂ + Al₂O₃ + Fe₂O₃', label: 'Active Oxides',        value: '72.80%', limit: '≥ 70.0%', pass: true },
  { param: 'SO₃',                  label: 'Sulfur Trioxide',      value: '0.066%', limit: '≤ 4.0%',  pass: true },
  { param: 'LOI',                  label: 'Loss on Ignition',     value: '1.94%',  limit: '≤ 10.0%', pass: true },
  { param: 'H₂O',                  label: 'Moisture Content',     value: '0.70%',  limit: '≤ 3.0%',  pass: true },
  { param: 'SAI 28d',              label: 'Strength Activity Index', value: 'Under testing', limit: '≥ 75%', pass: false },
];

/* ─── Grading options (mm) — grinding & screening per client ─ */
const GRADINGS = [
  { range: '0 – 4 mm',   grade: 'Fine' },
  { range: '4 – 8 mm',   grade: 'Small' },
  { range: '8 – 16 mm',  grade: 'Medium' },
  { range: '16 – 20 mm', grade: 'Med-Large' },
  { range: '20 – 30 mm', grade: 'Large' },
  { range: '30 – 50 mm', grade: 'Very Large' },
  { range: 'Custom',     grade: 'To Spec' },
];

/* ─── Applications ─────────────────────────────────────────── */
const APPLICATIONS = [
  {
    icon: Factory,
    tag: '01 — Cement',
    title: 'Cement Plants',
    desc: 'Pozzolanic cement production (CEM II/A-P, CEM II/B-P) with 15–40% clinker reduction, plus sulfate-resisting and low-heat cement formulations.',
    tags: ['CEM II/A-P', 'CEM II/B-P', 'Low-Heat'],
  },
  {
    icon: Building2,
    tag: '02 — Concrete',
    title: 'Ready-Mix Concrete',
    desc: 'High-performance and marine concrete resisting chloride and sulfate attack, mass concrete pours, and self-levelling repair mortars.',
    tags: ['Marine', 'Mass Concrete', 'HPC'],
  },
  {
    icon: Landmark,
    tag: '03 — Infrastructure',
    title: 'Infrastructure',
    desc: 'Bridges, tunnels and pavements, dam construction, soil stabilization, oil-well cementing, and refractory material production.',
    tags: ['Bridges', 'Dams', 'Oil-Well'],
  },
];

/* ─── Sustainability points ────────────────────────────────── */
const SUSTAINABILITY = [
  'Replaces clinker with a natural material requiring no calcination — directly cutting CO₂ per tonne of cement.',
  'Aligns with green-building standards, LEED credit requirements, and corporate ESG targets.',
  'Every percentage point of clinker reduction translates to direct savings in both carbon and cost.',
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

export default function PozzolanaSections() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  return (
    <>
      {/* ─── What Is Natural Pozzolana ────────────────────────── */}
      <section aria-label="What is natural pozzolana" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16 items-start">
            <div className={`lg:col-span-7 ${isAr ? 'text-right' : ''}`}>
              <SectionHeading kicker="Overview · ASTM C618 Class N" title="Natural Pozzolana" isAr={isAr} />
              <p className="text-[0.9375rem] text-white/55 font-light leading-relaxed max-w-2xl mb-10">
                A natural volcanic material that reacts with calcium hydroxide in the presence of water,
                forming additional cementitious compounds. Classified under ASTM C618 as a Class N
                supplementary cementitious material (SCM), it is used to produce pozzolanic cement and
                high-durability concrete — lowering clinker content and emissions while raising durability.
                Bulk export coordination is available to regional cement producers, including{' '}
                <Link to="/jordan-pozzolana-egypt" className="text-gold-400 hover:text-gold-300 underline underline-offset-4">
                  natural pozzolana supply to Egypt
                </Link>.
              </p>
              <div className="space-y-px bg-white/[0.05] border border-white/[0.05]">
                {[
                  { icon: Leaf,               title: '100% Natural', desc: 'Extracted and processed with low energy — no calcination or thermal treatment required.' },
                  { icon: Percent,            title: 'Replaces 15–40% of Clinker', desc: 'Direct savings on cost and carbon footprint per tonne of cement produced.' },
                  { icon: SlidersHorizontal,  title: '7 Gradings + Custom', desc: 'Flexible grinding and screening to match exact client specifications.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className={`flex items-start gap-5 bg-navy-850 p-6 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'flex-row-reverse text-right' : ''}`}>
                    <span className="inline-flex w-11 h-11 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 shrink-0">
                      <Icon size={20} />
                    </span>
                    <div>
                      <h3 className="text-base font-black text-white uppercase tracking-tight mb-1">{title}</h3>
                      <p className="text-sm text-white/55 font-light leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-px bg-white/[0.05] border border-white/[0.05] lg:mt-36">
              {OXIDES.map(({ value, label }, i) => (
                <m.div
                  key={label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 2) * 0.08, duration: 0.5 }}
                  className={`bg-navy-850 p-8 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
                >
                  <span className="block text-4xl font-black font-mono text-gold-400 tabular-nums tracking-tight mb-3">{value}</span>
                  <span className="text-xs font-mono text-white/55 uppercase tracking-wide">{label}</span>
                </m.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Why Plants Choose It ─────────────────────────────── */}
      <section aria-label="Benefits of natural pozzolana for cement plants" className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Benefits · Performance & Cost" title="Why Plants Choose It" isAr={isAr} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.05] border border-white/[0.05]">
            {BENEFITS.map(({ icon: Icon, title, desc }, i) => (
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
            ))}
          </div>
        </div>
      </section>

      {/* ─── ASTM C618 Compliance ─────────────────────────────── */}
      <section aria-label="ASTM C618 Class N compliance results" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Laboratory · Accredited XRF Analysis" title="ASTM C618 Compliance" isAr={isAr} />

          <div className="overflow-x-auto border border-white/[0.06]">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.015]">
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.35em] text-white/55">Parameter</th>
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-gold-500">Sample Result</th>
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-white/70">C618 Class N Limit</th>
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-white/70">Status</th>
                </tr>
              </thead>
              <tbody>
                {COMPLIANCE.map((row) => (
                  <tr key={row.param} className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.015] transition-colors">
                    <td className="px-6 py-5">
                      <span className="text-sm font-black text-white font-mono">{row.param}</span>
                      <span className="block text-xs text-white/55 font-light uppercase tracking-wide">{row.label}</span>
                    </td>
                    <td className="px-6 py-5 text-sm font-mono tabular-nums text-gold-400 font-bold">{row.value}</td>
                    <td className="px-6 py-5 text-sm font-mono tabular-nums text-white/65">{row.limit}</td>
                    <td className="px-6 py-5">
                      {row.pass ? (
                        <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-emerald-400">
                          <Check size={14} /> Compliant
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-amber-400/80">
                          <Clock size={14} /> In Progress
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={`text-xs font-mono text-white/35 mt-5 uppercase tracking-widest ${isAr ? 'text-right' : ''}`}>
            SGS X-Ray Spectrometric analysis · BS EN 15309:2007 · Ministry of Energy &amp; Mineral Resources, Jordan (ISO/IEC 17025)
          </p>
        </div>
      </section>

      {/* ─── Grading Options ──────────────────────────────────── */}
      <section aria-label="Pozzolana particle grading options" className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Granulometry · Ground & Screened to Spec" title="Grading Options" isAr={isAr} />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-px bg-white/[0.05] border border-white/[0.05]">
            {GRADINGS.map(({ range, grade }, i) => (
              <m.div
                key={range}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 7) * 0.05, duration: 0.5 }}
                className={`bg-navy-850 p-6 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
              >
                <span className="text-xs font-black uppercase tracking-[0.3em] text-gold-500/70 block mb-3">{grade}</span>
                <span className="block text-lg font-black font-mono text-white tabular-nums tracking-tight">{range}</span>
              </m.div>
            ))}
          </div>
          <p className={`text-xs font-mono text-white/35 mt-5 uppercase tracking-widest ${isAr ? 'text-right' : ''}`}>
            Grinding and screening tailored per client specification · Custom gradings on request
          </p>
        </div>
      </section>

      {/* ─── Applications ─────────────────────────────────────── */}
      <section aria-label="Applications of natural pozzolana" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Applications · 3 Markets" title="Where It's Used" isAr={isAr} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-white/[0.05] border border-white/[0.05]">
            {APPLICATIONS.map(({ icon: Icon, tag, title, desc, tags }, i) => (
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
                  {tags.map((t) => (
                    <span key={t} className="text-[0.6875rem] font-mono uppercase tracking-wide text-white/55 border border-white/[0.08] px-3 py-1">
                      {t}
                    </span>
                  ))}
                </div>
              </m.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Sustainability ───────────────────────────────────── */}
      <section aria-label="Sustainability benefits of natural pozzolana" className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Sustainability · ESG & LEED Aligned" title="Greener by Nature" isAr={isAr} />

          <div className="grid lg:grid-cols-12 gap-px bg-white/[0.05] border border-white/[0.05]">
            <div className={`lg:col-span-4 bg-navy-850 p-10 flex flex-col justify-center ${isAr ? 'text-right' : ''}`}>
              <span className="block text-7xl font-black font-mono text-emerald-400 tabular-nums tracking-tighter leading-none mb-4">−40%</span>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-white/55">Potential Clinker Replacement</span>
            </div>
            <div className="lg:col-span-8 bg-navy-850 divide-y divide-white/[0.05]">
              {SUSTAINABILITY.map((point) => (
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
      <section aria-label="Pozzolana sample request contact" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16 items-center">
            <div className={`lg:col-span-5 ${isAr ? 'text-right' : ''}`}>
              <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500 block mb-4">Next Step</span>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase font-display leading-[0.95] mb-5">
                Request a Sample
              </h2>
              <p className="text-[0.9375rem] text-white/55 font-light leading-relaxed mb-4">
                We support your technical evaluation program with samples for industrial testing,
                accredited analysis certificates, and full trial documentation.
              </p>
              <p className="text-[0.9375rem] text-white/55 font-light leading-relaxed inline-flex items-center gap-3">
                <ShieldCheck size={18} className="text-gold-500 shrink-0" />
                SGS-certified · ISO/IEC 17025 laboratory analysis · LC / SBLC secured
              </p>
            </div>

            <div className="lg:col-span-7 border border-white/[0.06] divide-y divide-white/[0.05]">
              {[
                { icon: <Mail size={20} />,   label: 'Email',   value: 'info@trilogytradingllc.com', href: 'mailto:info@trilogytradingllc.com?subject=Pozzolana%20Sample%20Request' },
                { icon: <Phone size={20} />,  label: 'Phone',   value: '+962 79 656 4791',           href: 'tel:+962796564791' },
                { icon: <MapPin size={20} />, label: 'Address', value: 'Amman — Jordan',             href: undefined },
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
