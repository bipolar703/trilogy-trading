import { motion } from 'framer-motion'
import { Factory, Zap } from 'lucide-react'
import { fadeUp } from './srfUtils'

const USAGES = [
  {
    icon: Factory,
    title: 'Cement Kilns',
    desc: 'Used as a direct or partial replacement for conventional fuel in rotary cement kilns, thanks to its high calorific value and low chlorine content.',
    accent: 'gold',
    accentClass: 'border-gold-400/30 bg-gold-400/5 text-gold-400',
  },
  {
    icon: Zap,
    title: 'Heavy Industrial Power Plants',
    desc: 'Suitable for electricity and heat generation plants in heavy industries seeking to reduce emissions while maintaining operational efficiency.',
    accent: 'emerald',
    accentClass: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400',
  },
]

export default function SRFApplications() {
  return (
    <section aria-label="Industrial applications of SRF/RDF" className="py-24 max-w-7xl mx-auto px-6">
      <motion.div {...fadeUp(0)} className="text-center mb-14">
        <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/70 block mb-3">Industrial Applications</span>
        <h2 className="text-3xl md:text-4xl font-black text-white/80 uppercase tracking-tight">
          Usage Sectors
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {USAGES.map(({ icon: Icon, title, desc, accentClass }, i) => (
          <motion.div
            key={title}
            {...fadeUp(i * 0.12)}
            className="group relative flex gap-6 p-8 rounded-[1.75rem] bg-navy-800/60 border border-white/[0.06] hover:border-white/[0.12] transition duration-500 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className={`relative z-10 w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:scale-110 ${accentClass}`}>
              <Icon size={24} />
            </div>

            <div className="relative z-10">
              <h3 className="text-xl font-black text-white mb-3 group-hover:text-gold-400 transition-colors duration-300">
                {title}
              </h3>
              <p className="text-white/35 leading-relaxed text-sm font-light">{desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
