import { m } from 'framer-motion'
import { Leaf, FlameKindling, ChevronLeft, Award } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { fadeUp } from './srfUtils'

const STANDARDS = [
  { code: 'EN 15359',         desc: 'European standard for the classification and specification of Solid Recovered Fuel (SRF)' },
  { code: 'CEN/TC 343',       desc: 'European Committee for Standardisation — Solid Recovered Fuels, test methods' },
  { code: 'UKAS / ISO 17025', desc: 'Internationally accredited laboratory certification ensuring accuracy and reliability of test results' },
]

export default function SRFCompliance() {
  return (
    <>
      {/* ════════════════════════════════════════════════
          COMPLIANCE SECTION
      ════════════════════════════════════════════════ */}
      <section aria-label="Certifications and compliance standards" className="border-t border-white/4 py-24 bg-[#070f1e]/40">
        <div className="max-w-5xl mx-auto px-6">
          <m.div {...fadeUp(0)} className="text-center mb-14">
            <span className="text-xs font-black uppercase tracking-[0.5em] text-emerald-400/70 block mb-3">Certification & Compliance</span>
            <h2 className="text-3xl md:text-4xl font-black text-white/80 uppercase tracking-tight">
              International Standards
            </h2>
          </m.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STANDARDS.map(({ code, desc }, i) => (
              <m.div
                key={code}
                {...fadeUp(i * 0.1)}
                className="group relative flex flex-col gap-4 p-6 rounded-2xl border border-white/6 bg-white/2 hover:border-emerald-500/25 hover:bg-emerald-500/3 transition duration-500 overflow-hidden"
                whileHover={{ boxShadow: '0 0 0 1px rgba(34,197,94,0.25), 0 0 24px rgba(34,197,94,0.08)' }}
              >
                {/* Faint watermark checkmark */}
                <div
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
                  aria-hidden
                >
                  <span
                    className="text-[120px] font-black leading-none text-emerald-400"
                    style={{ opacity: 0.04 }}
                  >
                    ✓
                  </span>
                </div>

                <div className="relative z-10 flex items-center justify-between">
                  <Award
                    size={32}
                    className="text-emerald-400/60 group-hover:text-emerald-400 transition-colors duration-300"
                  />
                  <Badge variant="outline" className="text-xs font-black text-emerald-400 border-emerald-500/25 bg-emerald-500/10 tracking-wide px-2">
                    Certified
                  </Badge>
                </div>
                <div className="relative z-10">
                  <span className="text-base font-black font-mono text-white/80 group-hover:text-emerald-400 transition-colors block mb-2">{code}</span>
                  <p className="text-xs text-white/55 leading-relaxed font-light">{desc}</p>
                </div>
              </m.div>
            ))}
          </div>

          {/* Carbon reduction callout */}
          <m.div
            {...fadeUp(0.2)}
            className="mt-10 p-8 rounded-2xl bg-linear-to-l from-emerald-500/8 to-transparent border border-emerald-500/15 flex flex-col md:flex-row items-center gap-6"
          >
            <div className="shrink-0 flex items-center justify-center w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <Leaf size={36} className="text-emerald-400" />
            </div>
            <div className="text-center md:text-right flex-1">
              <h3 className="text-xl font-black text-white mb-2">
                40% Carbon Emissions Reduction
              </h3>
              <p className="text-white/55 text-sm leading-relaxed font-light">
                Compared to conventional coal, this fuel delivers a measurable reduction in the carbon footprint of industrial facilities,
                while maintaining production efficiency and meeting European environmental legislation requirements.
              </p>
            </div>
            <div className="shrink-0 text-center">
              <span className="text-5xl font-black font-mono text-emerald-400 leading-none block">−40%</span>
              <span className="text-xs font-mono text-white/50 uppercase tracking-[0.15em] mt-1 block">CO₂ emissions</span>
            </div>
          </m.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════
          CTA
      ════════════════════════════════════════════════ */}
      <section aria-label="Request a quote for SRF/RDF" className="relative py-36 px-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-[160px]"
            style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(34,197,94,0.06) 0%, transparent 70%)' }}
          />
          <div
            className="absolute top-0 right-1/3 w-[500px] h-[300px] rounded-full blur-[120px]"
            style={{ background: 'radial-gradient(ellipse, var(--gold-04) 0%, transparent 70%)' }}
          />
        </div>

        <m.div {...fadeUp(0)} className="relative max-w-3xl mx-auto text-center space-y-8">
          {/* Block wrapper: v4 space-y spaces via this child's margin-bottom, which an
              inline-flex badge would absorb into its line box (shows under RTL line-height). */}
          <div>
            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-gold-400/20 bg-gold-400/5">
              <FlameKindling size={12} className="text-gold-400" />
              <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400">Request a Quote</span>
            </div>
          </div>

          <h2
            className="font-black text-white leading-tight"
            style={{ fontSize: 'clamp(32px, 5vw, 72px)' }}
          >
            Ready to Switch to <span className="text-emerald-400">Cleaner, More Efficient Fuel?</span>
          </h2>

          <p className="text-white/55 leading-relaxed text-lg font-light max-w-xl mx-auto">
            Contact us for technical details, test reports, and availability schedules.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-4">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-3 px-10 py-5 rounded-2xl text-black text-xs font-black uppercase tracking-[0.3em] transition hover:scale-105 active:scale-95 shadow-[0_16px_50px_rgba(34,197,94,0.2)] focus:ring-4 focus:ring-emerald-500/30"
              style={{ background: 'linear-gradient(135deg, var(--color-srf-green-300), var(--color-srf-green-400), var(--color-srf-green-600))' }}
            >
              Contact Us Now
              <ChevronLeft size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl border border-white/9 bg-white/2 text-white/55 hover:text-white hover:border-white/25 text-xs font-black uppercase tracking-[0.3em] transition"
            >
              View Products
            </Link>
          </div>
        </m.div>
      </section>
    </>
  )
}
