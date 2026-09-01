import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import { FlaskConical, Ruler, GitCompareArrows, FileText, AlertTriangle } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   Values below are transcribed from supplier-provided reference
   sheets for preliminary buyer evaluation. They are NOT a
   certificate of analysis and NOT a binding commercial offer.
   ───────────────────────────────────────────────────────────── */

/* ─── Grade 54-60 | TCP ────────────────────────────────────── */
const TCP_CHEM = [
  { c: 'TCP',                    v: '54–60' },
  { c: 'P₂O₅',                   v: '24.7–27.46' },
  { c: 'CaO',                    v: '38.0–48.0' },
  { c: 'CO₂',                    v: '1.3–2.0' },
  { c: 'F',                      v: '1.7–3.0' },
  { c: 'SiO₂',                   v: '20.0–28' },
  { c: 'Al₂O₃',                  v: '2.8–4.0' },
  { c: 'Fe₂O₃',                  v: '1.4–3.0' },
  { c: 'MgO',                    v: '0.1–0.65' },
  { c: 'Na₂O',                   v: '1.7–3.0' },
  { c: 'Citric acid solubility', v: '20.0–24.0' },
  { c: 'Water solubility',       v: '0.25–0.29' },
  { c: 'H₂O',                    v: '6 MAX' },
];

const TCP_SIZE = [
  { mesh: '+4',   w: '1–5' },
  { mesh: '+24',  w: '22.0–26.0' },
  { mesh: '+48',  w: '23.0–27.0' },
  { mesh: '+100', w: '15.0–19.0' },
  { mesh: '+200', w: '7.0–10.0' },
  { mesh: '+270', w: '3.0–6.0' },
];

/* ─── Grade 64-66 | BPL ────────────────────────────────────── */
const BPL_CHEM = [
  { c: 'BPL',      v: '64 / 66' },
  { c: 'P₂O₅',     v: '29.29–30.20' },
  { c: 'CaO',      v: '47.0–49.0' },
  { c: 'CO₂',      v: '4.0–6.0' },
  { c: 'SiO₂',     v: '12 MAX' },
  { c: 'Cl',       v: '0.0300–0.0800' },
  { c: 'R₂O₃',     v: '2.5 MAX' },
  { c: 'MgO',      v: '0.65 MAX' },
  // source sheet prints "Na20"; read as Na₂O — flagged below for confirmation
  { c: 'Na₂O*',    v: '0.3–0.5' },
  { c: 'K₂O',      v: '0.03–0.05' },
  { c: 'Moisture', v: '5 MAX' },
];

const BPL_SIZE = [
  { mesh: '+4',   w: '0.00–4.00' },
  { mesh: '−270', w: '3.00–8.00' },
];

/* ─── Side-by-side comparison ──────────────────────────────── */
const COMPARISON = [
  { p: 'Grade designation', tcp: 'TCP 54–60',     bpl: 'BPL 64 / 66' },
  { p: 'P₂O₅',              tcp: '24.7–27.46',    bpl: '29.29–30.20' },
  { p: 'CaO',               tcp: '38.0–48.0',     bpl: '47.0–49.0' },
  { p: 'CO₂',               tcp: '1.3–2.0',       bpl: '4.0–6.0' },
  { p: 'SiO₂',              tcp: '20.0–28',       bpl: '12 MAX' },
  { p: 'MgO',               tcp: '0.1–0.65',      bpl: '0.65 MAX' },
  { p: 'Sodium oxide',      tcp: 'Na₂O: 1.7–3.0', bpl: 'Na₂O*: 0.3–0.5' },
  { p: 'Maximum moisture',  tcp: 'H₂O: 6 MAX',    bpl: 'Moisture: 5 MAX' },
];

const QUOTATION_INPUTS = [
  'Requested grade and target P₂O₅',
  'Required quantity and shipment schedule',
  'Destination port',
  'Preferred delivery basis — FOB, CFR, or CIF',
  'Required impurity limits',
  'Particle-size requirements',
  'Inspection requirements',
  'Proposed payment terms',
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

function TableCard({
  icon: Icon, title, headA, headB, rows, note, isAr,
}: {
  icon: typeof FlaskConical;
  title: string;
  headA: string;
  headB: string;
  rows: { a: string; b: string }[];
  note?: string;
  isAr: boolean;
}) {
  return (
    <div className="flex flex-col">
      <div className={`flex items-center gap-3 mb-5 ${isAr ? 'flex-row-reverse' : ''}`}>
        <span className="inline-flex w-9 h-9 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 shrink-0">
          <Icon size={16} />
        </span>
        <h3 className="text-xs font-black uppercase tracking-[0.35em] text-white/70">{title}</h3>
      </div>

      <div className="overflow-x-auto border border-white/[0.06]">
        <table className="w-full min-w-[320px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.015]">
              <th scope="col" className={`px-5 py-4 text-xs font-black uppercase tracking-[0.2em] text-white/55 ${isAr ? 'text-right' : ''}`}>{headA}</th>
              <th scope="col" className={`px-5 py-4 text-xs font-black uppercase tracking-[0.2em] text-gold-500 ${isAr ? 'text-right' : ''}`}>{headB}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {rows.map(({ a, b }) => (
              <tr key={a} className={`hover:bg-white/[0.015] transition-colors ${isAr ? 'text-right' : ''}`}>
                <th scope="row" className="px-5 py-3 text-sm font-semibold text-white/75 whitespace-nowrap">{a}</th>
                <td className="px-5 py-3 text-sm font-mono font-bold text-white/85 tabular-nums whitespace-nowrap">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {note && (
        <p className={`mt-4 text-xs text-white/50 font-light leading-relaxed ${isAr ? 'text-right' : ''}`}>{note}</p>
      )}
    </div>
  );
}

export default function RockPhosphateSections() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  return (
    <>
      {/* ─── Grade 54-60 | TCP ──────────────────────────────── */}
      <section aria-label="Rock phosphate grade 54-60 TCP specifications" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Tricalcium Phosphate Basis" title="Grade 54-60 · TCP" isAr={isAr} />

          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10"
          >
            <TableCard
              icon={FlaskConical}
              title="Chemical Specifications"
              headA="Chemical component"
              headB="Specification (%)"
              rows={TCP_CHEM.map(({ c, v }) => ({ a: c, b: v }))}
              isAr={isAr}
            />
            <TableCard
              icon={Ruler}
              title="Particle Size"
              headA="Size (Tyler mesh)"
              headB="Weight (%)"
              rows={TCP_SIZE.map(({ mesh, w }) => ({ a: mesh, b: w }))}
              note="Particle-size values are reproduced as supplied. Fraction definitions and the complete size distribution require confirmation."
              isAr={isAr}
            />
          </m.div>
        </div>
      </section>

      {/* ─── Grade 64-66 | BPL ──────────────────────────────── */}
      <section aria-label="Rock phosphate grade 64-66 BPL specifications" className="relative py-32 bg-navy-850 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Bone Phosphate of Lime Basis" title="Grade 64-66 · BPL" isAr={isAr} />

          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10"
          >
            <TableCard
              icon={FlaskConical}
              title="Chemical Specifications"
              headA="Chemical component"
              headB="Specification (%)"
              rows={BPL_CHEM.map(({ c, v }) => ({ a: c, b: v }))}
              note="* The source sheet prints “Na20”. Na₂O is an interpretation of that notation and requires supplier confirmation."
              isAr={isAr}
            />
            <TableCard
              icon={Ruler}
              title="Particle Size"
              headA="Size (Tyler mesh)"
              headB="Weight (%)"
              rows={BPL_SIZE.map(({ mesh, w }) => ({ a: mesh, b: w }))}
              note="Only the particle-size limits listed in the source are presented; intermediate fractions are not specified."
              isAr={isAr}
            />
          </m.div>
        </div>
      </section>

      {/* ─── Comparison & quotation requirements ────────────── */}
      <section aria-label="Rock phosphate grade comparison and quotation requirements" className="relative py-32 border-t border-white/[0.04]">
        <div className="max-w-[1400px] mx-auto px-6">
          <SectionHeading kicker="Buyer Evaluation" title="Comparison &amp; Quotation" isAr={isAr} />

          {/* Comparison table */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className={`flex items-center gap-3 mb-5 ${isAr ? 'flex-row-reverse' : ''}`}>
              <span className="inline-flex w-9 h-9 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 shrink-0">
                <GitCompareArrows size={16} />
              </span>
              <h3 className="text-xs font-black uppercase tracking-[0.35em] text-white/70">Specification Comparison</h3>
            </div>

            <div className="overflow-x-auto border border-white/[0.06]">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.015]">
                    <th scope="col" className={`px-6 py-5 text-xs font-black uppercase tracking-[0.3em] text-white/55 ${isAr ? 'text-right' : ''}`}>Parameter</th>
                    <th scope="col" className={`px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-gold-500 ${isAr ? 'text-right' : ''}`}>Grade 54-60 · TCP</th>
                    <th scope="col" className={`px-6 py-5 text-xs font-black uppercase tracking-[0.2em] text-white/70 ${isAr ? 'text-right' : ''}`}>Grade 64-66 · BPL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {COMPARISON.map(({ p, tcp, bpl }) => (
                    <tr key={p} className={`hover:bg-white/[0.015] transition-colors ${isAr ? 'text-right' : ''}`}>
                      <th scope="row" className="px-6 py-4 text-sm font-semibold text-white/75 whitespace-nowrap">{p}</th>
                      <td className="px-6 py-4 text-sm font-mono font-bold text-gold-400/90 tabular-nums whitespace-nowrap">{tcp}</td>
                      <td className="px-6 py-4 text-sm font-mono font-bold text-white/85 tabular-nums whitespace-nowrap">{bpl}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={`mt-4 text-xs text-white/50 font-light leading-relaxed ${isAr ? 'text-right' : ''}`}>
              * Na₂O on Grade 64-66 is interpreted from the source notation “Na20” and requires supplier confirmation.
            </p>
          </m.div>

          {/* Quotation requirements */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mt-20"
          >
            <div className={`flex items-center gap-3 mb-8 ${isAr ? 'flex-row-reverse' : ''}`}>
              <span className="inline-flex w-9 h-9 rounded-lg bg-gold-500/8 border border-gold-500/15 items-center justify-center text-gold-500 shrink-0">
                <FileText size={16} />
              </span>
              <h3 className="text-xs font-black uppercase tracking-[0.35em] text-white/70">Information Required for a Commercial Quotation</h3>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/[0.05] border border-white/[0.05]">
              {QUOTATION_INPUTS.map((item, i) => (
                <li
                  key={item}
                  className={`flex items-baseline gap-4 bg-navy-950 px-6 py-5 ${isAr ? 'flex-row-reverse text-right' : ''}`}
                >
                  <span aria-hidden="true" className="text-xs font-mono font-bold text-gold-500/60 tabular-nums shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm text-white/70 font-light leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>

            <p className={`mt-6 text-sm text-white/55 font-light leading-relaxed ${isAr ? 'text-right' : ''}`}>
              Price, availability, delivery terms, and final specifications are subject to a separate written offer and confirmation.
            </p>
          </m.div>

          {/* Important notice */}
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-16 border border-gold-500/20 bg-gold-500/[0.03] p-8"
          >
            <div className={`flex items-start gap-4 ${isAr ? 'flex-row-reverse text-right' : ''}`}>
              <AlertTriangle size={18} className="text-gold-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.35em] text-gold-500 mb-3">Important Notice</h3>
                <p className="text-sm text-white/60 font-light leading-relaxed">
                  Specifications are reproduced from supplier-provided reference sheets for preliminary evaluation.
                  This document is not a certificate of analysis and not a binding commercial offer. Analytical basis,
                  test methods, availability, and final contractual specifications are subject to written confirmation.
                </p>
              </div>
            </div>
          </m.div>
        </div>
      </section>
    </>
  );
}
