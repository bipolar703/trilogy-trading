import { motion } from 'framer-motion'
import { Flame, BarChart2, Droplets, FlameKindling, Beaker, Wind } from 'lucide-react'
import { fadeUp } from './srfUtils'

const SPECS = [
  { ar: 'Net Calorific Value',   en: 'NCV',       value: '17.1', unit: 'MJ/kg', icon: Flame,         highlight: true,  barMax: 25,   coalCompare: '29 MJ/kg (Coal)' },
  { ar: 'Gross Calorific Value', en: 'GCV',       value: '18.9', unit: 'MJ/kg', icon: FlameKindling, highlight: false, barMax: 25,   coalCompare: null },
  { ar: 'Moisture Content',      en: 'Moisture',  value: '10.9', unit: '%',     icon: Droplets,      highlight: false, barMax: 30,   coalCompare: null },
  { ar: 'Chlorine Content',      en: 'Chlorine',  value: '0.11', unit: '%',     icon: Beaker,        highlight: true,  barMax: 0.5,  coalCompare: null },
  { ar: 'Ash Content',           en: 'Ash',       value: '5.4',  unit: '%',     icon: Wind,          highlight: false, barMax: 20,   coalCompare: null },
  { ar: 'Volatile Matter',       en: 'Volatiles', value: '76.4', unit: '%',     icon: BarChart2,     highlight: false, barMax: 100,  coalCompare: null },
]

const COMPARISON_ROWS = [
  { label: 'Net Calorific Value', srf: '17.1 MJ/kg', coal: '29 MJ/kg',  srfGood: false },
  { label: 'CO₂ Emissions',       srf: '−40%',        coal: 'Baseline',  srfGood: true  },
  { label: 'Chlorine Content',    srf: '0.11%',       coal: '~0.3%',     srfGood: true  },
  { label: 'Biomass Fraction',    srf: '64.4%',       coal: '0%',        srfGood: true  },
  { label: 'Renewable Energy',    srf: 'Yes',         coal: 'No',        srfGood: true  },
]

export default function SRFSpecs() {
  return (
    <>
      {/* ════════════════════════════════════════════════
          TECHNICAL SPECS TABLE
      ════════════════════════════════════════════════ */}
      <section aria-label="SRF technical specifications" className="border-t border-white/[0.04] py-24 bg-[#070f1e]/60">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div {...fadeUp(0)} className="text-center mb-14">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-emerald-400/50 block mb-3">Certified Data</span>
            <h2 className="text-3xl md:text-4xl font-black text-white/80 uppercase tracking-tight">
              Technical Specifications
            </h2>
            <p className="text-white/55 text-sm mt-3 font-light">Certified laboratory results per UKAS / ISO 17025</p>
          </motion.div>

          {/* Table */}
          <motion.div
            {...fadeUp(0.1)}
            className="rounded-[1.75rem] overflow-hidden border border-white/[0.07] bg-navy-800/80 shadow-[0_24px_80px_rgba(0,0,0,0.5)]"
          >
            {/* Header */}
            <div className="grid grid-cols-4 bg-white/[0.03] border-b border-white/[0.06] px-6 py-4">
              {['Parameter', 'Value', 'Unit', 'Level'].map((h) => (
                <span key={h} className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/55">{h}</span>
              ))}
            </div>

            {/* Rows */}
            {SPECS.map(({ ar, en, value, unit, icon: Icon, highlight, barMax, coalCompare }, i) => {
              const barPct = Math.min((parseFloat(value) / barMax) * 100, 100)
              return (
                <motion.div
                  key={en}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07, duration: 0.5 }}
                  className={`grid grid-cols-4 items-center px-6 py-5 border-b border-white/[0.04] last:border-0 transition duration-300 group/row ${
                    highlight
                      ? 'bg-gradient-to-l from-emerald-500/[0.06] to-transparent hover:from-emerald-500/[0.1]'
                      : 'hover:bg-white/[0.02]'
                  }`}
                >
                  {/* Parameter name */}
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${highlight ? 'bg-emerald-500/15 text-emerald-400' : 'bg-white/[0.04] text-white/50'}`}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-white/70 group-hover/row:text-white/90 transition-colors block leading-tight">{ar}</span>
                      <span className="text-[0.6875rem] font-mono text-white/50 uppercase">{en}</span>
                    </div>
                  </div>

                  {/* Value */}
                  <div>
                    <span className={`text-2xl font-black font-mono tabular-nums leading-none ${highlight ? 'text-emerald-400' : 'text-white/60'}`}>
                      {value}
                    </span>
                  </div>

                  {/* Unit */}
                  <div>
                    <span className="text-xs font-mono text-white/55 bg-white/[0.04] px-2 py-1 rounded-md">{unit}</span>
                  </div>

                  {/* Visual bar column */}
                  <div className="flex flex-col gap-1">
                    <div className="relative h-2 rounded-full bg-emerald-500/20 overflow-hidden w-full max-w-[120px]">
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-emerald-500 rounded-full"
                        initial={{ width: '0%' }}
                        whileInView={{ width: `${barPct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    {coalCompare && (
                      <span className="text-[0.6875rem] font-mono text-white/50 whitespace-nowrap">{coalCompare}</span>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          SRF vs COAL COMPARISON PANEL
      ════════════════════════════════════════════════ */}
      <section aria-label="SRF versus coal comparison" className="py-20 max-w-5xl mx-auto px-6">
        <motion.div {...fadeUp(0)} className="text-center mb-10">
          <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-emerald-400/50 block mb-3">Comparative Analysis</span>
          <h2 className="text-3xl md:text-4xl font-black text-white/80 tracking-tight">
            SRF/RDF vs Coal
          </h2>
        </motion.div>

        <motion.div
          {...fadeUp(0.1)}
          className="rounded-[1.75rem] overflow-hidden border border-white/[0.07] bg-[#080f1d]/90 shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
        >
          {/* Comparison header */}
          <div className="grid grid-cols-3 border-b border-white/[0.06]">
            <div className="px-6 py-4 bg-white/[0.02]">
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/55">Parameter</span>
            </div>
            <div className="px-6 py-4 bg-emerald-500/[0.07] border-x border-emerald-500/10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400">SRF / RDF</span>
              </div>
            </div>
            <div className="px-6 py-4 bg-amber-500/[0.04]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-600 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-amber-600/70">Coal</span>
              </div>
            </div>
          </div>

          {/* Comparison rows */}
          {COMPARISON_ROWS.map(({ label, srf, coal, srfGood }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              className="grid grid-cols-3 border-b border-white/[0.04] last:border-0 group/crow hover:bg-white/[0.015] transition-colors duration-300"
            >
              <div className="px-6 py-4 flex items-center">
                <span className="text-sm text-white/50 font-medium group-hover/crow:text-white/70 transition-colors">{label}</span>
              </div>
              <div className="px-6 py-4 bg-emerald-500/[0.04] border-x border-emerald-500/[0.07] flex items-center">
                <span className={`text-base font-black font-mono ${srfGood ? 'text-emerald-400' : 'text-white/60'}`}>{srf}</span>
                {srfGood && <span className="mr-2 text-emerald-500 text-xs">✓</span>}
              </div>
              <div className="px-6 py-4 flex items-center">
                <span className="text-base font-black font-mono text-amber-600/60">{coal}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </>
  )
}
