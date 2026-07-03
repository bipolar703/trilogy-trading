import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import {
  GlassWater, Flag, Blocks, Filter, Factory, Paintbrush, HardHat,
  Flame, Hammer, Layers, Fuel,
  ShieldCheck, FileCheck, SlidersHorizontal, Mail, Phone, MapPin,
} from 'lucide-react';

/* ─── 11 industries served ─────────────────────────────────── */
const INDUSTRIES = [
  { icon: GlassWater, title: 'Glass Manufacturing', desc: 'Primary raw material for flat, container, and specialty glass — low iron yields exceptional clarity.' },
  { icon: Flag,       title: 'Sports Fields & Golf Courses', desc: 'Rounded, free-draining sand for turf root zones, golf bunkers, and all-weather surfaces.' },
  { icon: Blocks,     title: 'Calcium Silicate Bricks', desc: 'High-purity silica reacts with lime to produce dense, dimensionally stable autoclaved bricks.' },
  { icon: Filter,     title: 'Water Filtration', desc: 'Graded filter media for municipal and industrial water treatment, removing suspended solids.' },
  { icon: Factory,    title: 'Metal Casting & Production', desc: 'Foundry-grade silica for moulds and cores — high refractoriness and consistent grain distribution.' },
  { icon: Paintbrush, title: 'Paints & Coatings', desc: 'Micronised silica as a functional filler improving durability, scrub resistance, and matting.' },
  { icon: HardHat,    title: 'Construction', desc: 'Mortars, screeds, self-levelling compounds, and engineered concrete requiring graded silica.' },
  { icon: Flame,      title: 'Ceramics & Refractories', desc: 'Core body and glaze ingredient for tiles, sanitaryware, and high-temperature refractory shapes.' },
  { icon: Hammer,     title: 'Industrial Abrasives', desc: 'Blasting and surface-preparation grades for cleaning, etching, and finishing of metal and stone.' },
  { icon: Layers,     title: 'Kaolin', desc: 'Companion mineral supply for ceramics, paper, and filler applications alongside our silica range.' },
  { icon: Fuel,       title: 'Oil & Gas (Frac Sand)', desc: 'High-crush-strength proppant for hydraulic fracturing, holding fractures open under pressure.' },
];

/* ─── Grade comparison (indicative — COA per shipment) ─────── */
const GRADE_COLUMNS = ['Special Grade', 'Grade-1', 'Grade-2', 'Grade-3'];
const GRADE_ROWS: { param: string; label: string; values: string[] }[] = [
  { param: 'SiO₂',  label: 'Silicon Dioxide',  values: ['≥ 99.5%', '≥ 99.0%', '≥ 98.5%', '≥ 97.5%'] },
  { param: 'Fe₂O₃', label: 'Iron Oxide',       values: ['≤ 0.05%', '≤ 0.08%', '≤ 0.12%', '≤ 0.20%'] },
  { param: 'Al₂O₃', label: 'Aluminium Oxide',  values: ['≤ 0.20%', '≤ 0.40%', '≤ 0.70%', '≤ 1.20%'] },
  { param: 'TiO₂',  label: 'Titanium Dioxide', values: ['≤ 0.02%', '≤ 0.04%', '≤ 0.06%', '≤ 0.10%'] },
  { param: 'LoI',   label: 'Loss on Ignition', values: ['≤ 0.20%', '≤ 0.30%', '≤ 0.40%', '≤ 0.60%'] },
];

/* ─── Particle sizes 30 µm → 12,000 µm ─────────────────────── */
const PARTICLE_BANDS = [
  { range: '30 – 106 µm',       grade: 'Ultra-fine',  use: 'Fillers · Paints · Micronised' },
  { range: '106 – 212 µm',      grade: 'Fine',        use: 'Glass · Foundry cores' },
  { range: '212 – 425 µm',      grade: 'Medium-fine', use: 'Filtration · Ceramics' },
  { range: '425 – 850 µm',      grade: 'Medium',      use: 'Sports turf · Water filters' },
  { range: '850 – 1,700 µm',    grade: 'Coarse',      use: 'Frac sand · Filtration' },
  { range: '1,700 – 3,350 µm',  grade: 'Very coarse', use: 'Frac sand · Golf bunkers' },
  { range: '3,350 – 6,000 µm',  grade: 'Granular',    use: 'Construction · Blasting' },
  { range: '6,000 – 12,000 µm', grade: 'Gravel',      use: 'Drainage · Civil works' },
];

/* ─── Why choose Trilogy ───────────────────────────────────── */
const TRUST = [
  { icon: ShieldCheck,       title: 'Quality Assurance', desc: 'Every shipment ships with a Certificate of Analysis. Independent SGS / Intertek inspection verifies chemistry and grading at source.' },
  { icon: HardHat,           title: 'Zero-Accident Safety', desc: 'Mining and processing operated to a zero-accident safety standard, protecting our people and guaranteeing supply continuity.' },
  { icon: FileCheck,         title: 'International Compliance', desc: 'Processed under ISO 9001:2015 quality management and supplied in line with international handling and export regulations.' },
  { icon: SlidersHorizontal, title: 'Flexible Grades & Sizes', desc: 'From Special Grade to Grade-3 and 30 µm to 12,000 µm — gradings tailored to your exact process requirements.' },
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

export default function SilicaSections() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  return (
    <>
      {/* ─── Industries We Serve ──────────────────────────────── */}
      <section aria-label="Industries that use silica sand" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Applications · 11 Markets" title="Industries We Serve" isAr={isAr} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/[0.05] border border-white/[0.05]">
            {INDUSTRIES.map(({ icon: Icon, title, desc }, i) => (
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

      {/* ─── Grades & Specifications ──────────────────────────── */}
      <section aria-label="Silica sand grades and specifications" className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Chemistry · Certified per Shipment" title="Grades & Specifications" isAr={isAr} />

          <div className="overflow-x-auto border border-white/[0.06]">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.015]">
                  <th className="px-6 py-5 text-xs font-black uppercase tracking-[0.35em] text-white/55">Parameter</th>
                  {GRADE_COLUMNS.map((col, i) => (
                    <th key={col} className={`px-6 py-5 text-xs font-black uppercase tracking-[0.2em] ${i === 0 ? 'text-gold-500' : 'text-white/70'}`}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GRADE_ROWS.map((row) => (
                  <tr key={row.param} className="border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.015] transition-colors">
                    <td className="px-6 py-5">
                      <span className="text-sm font-black text-white font-mono">{row.param}</span>
                      <span className="block text-xs text-white/55 font-light uppercase tracking-wide">{row.label}</span>
                    </td>
                    {row.values.map((v, vi) => (
                      <td key={vi} className={`px-6 py-5 text-sm font-mono tabular-nums ${vi === 0 ? 'text-gold-400 font-bold' : 'text-white/65'}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={`text-xs font-mono text-white/35 mt-5 uppercase tracking-widest ${isAr ? 'text-right' : ''}`}>
            Indicative values · Full Certificate of Analysis issued per shipment · Custom chemistry on request
          </p>
        </div>
      </section>

      {/* ─── Particle Sizes ───────────────────────────────────── */}
      <section aria-label="Silica sand particle sizes available" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Granulometry · 30 – 12,000 µm" title="Particle Sizes Available" isAr={isAr} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.05] border border-white/[0.05]">
            {PARTICLE_BANDS.map(({ range, grade, use }, i) => (
              <m.div
                key={range}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 4) * 0.07, duration: 0.5 }}
                className={`bg-navy-850 p-7 hover:bg-navy-800/60 transition-colors duration-500 ${isAr ? 'text-right' : ''}`}
              >
                <span className="text-xs font-black uppercase tracking-[0.3em] text-gold-500/70 block mb-3">{grade}</span>
                <span className="block text-2xl font-black font-mono text-white tabular-nums tracking-tight mb-4">{range}</span>
                <span className="text-xs font-mono text-white/55 uppercase tracking-wide">{use}</span>
              </m.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why Choose Trilogy ───────────────────────────────── */}
      <section aria-label="Why choose Trilogy Trading for silica sand" className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="The Trilogy Difference" title="Why Choose Trilogy" isAr={isAr} />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/[0.05] border border-white/[0.05]">
            {TRUST.map(({ icon: Icon, title, desc }, i) => (
              <m.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className={`group bg-navy-850 p-8 hover:bg-navy-800/60 transition-colors duration-500 relative overflow-hidden ${isAr ? 'text-right' : ''}`}
              >
                <div className={`absolute top-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition duration-1000 ${isAr ? 'left-0' : 'right-0'}`}>
                  <Icon size={120} />
                </div>
                <span className={`relative z-10 inline-flex w-12 h-12 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 mb-6 ${isAr ? 'ml-auto' : ''}`}>
                  <Icon size={22} />
                </span>
                <h3 className="relative z-10 text-base font-black text-white uppercase tracking-tight mb-2.5">{title}</h3>
                <p className="relative z-10 text-sm text-white/55 font-light leading-relaxed">{desc}</p>
              </m.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Contact / Quote ──────────────────────────────────── */}
      <section aria-label="Silica sand sales contact" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-16 items-center">
            <div className={`lg:col-span-5 ${isAr ? 'text-right' : ''}`}>
              <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500 block mb-4">Get in Touch</span>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase font-display leading-[0.95] mb-5">
                Request a Silica Quote
              </h2>
              <p className="text-[0.9375rem] text-white/55 font-light leading-relaxed">
                Tell us your target grade, particle size, and volume. Our team responds with pricing,
                availability, and shipping terms — FOB Aqaba, CIF, or CFR.
              </p>
            </div>

            <div className="lg:col-span-7 border border-white/[0.06] divide-y divide-white/[0.05]">
              {[
                { icon: <Mail size={20} />,  label: 'Email',   value: 'info@trilogytrading.com', href: 'mailto:info@trilogytrading.com' },
                { icon: <Phone size={20} />, label: 'Phone',   value: '+962 79 656 4791',        href: 'tel:+962796564791' },
                { icon: <MapPin size={20} />,label: 'Address', value: 'Aqaba — Alhmeima, Jordan', href: undefined },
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
