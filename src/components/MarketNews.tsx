import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrendingUp, Minus, Clock, ChevronRight, Newspaper } from 'lucide-react'

const NEWS_ITEMS = [
  {
    id: 1,
    category: 'Fertilizers',
    tag: 'Market Update',
    headline: 'Urea prices edge higher on Indian tender demand and tightening Black Sea supply',
    summary: 'Indian procurement tenders for Q2 have absorbed an estimated 800,000 MT from global spot markets, pushing FOB Yuzhny benchmarks up 4.2% week-on-week.',
    date: 'Mar 26, 2026',
    readTime: '3 min read',
    trend: 'up',
  },
  {
    id: 2,
    category: 'Metals',
    tag: 'Price Alert',
    headline: 'Steel rebar futures consolidate as Chinese construction activity signals recovery',
    summary: "Shanghai rebar futures closed flat for a third consecutive session as PMI data from China's construction sector returned to expansion territory for the first time since Q3 2025.",
    date: 'Mar 25, 2026',
    readTime: '4 min read',
    trend: 'neutral',
  },
  {
    id: 3,
    category: 'Energy',
    tag: 'Supply Watch',
    headline: 'OPEC+ maintains output cuts; Gas Oil 0.1% premiums widen in Fujairah hub',
    summary: 'The latest OPEC+ ministerial meeting confirmed existing production quotas through H1 2026, supporting middle distillate margins across key MENA bunkering hubs.',
    date: 'Mar 24, 2026',
    readTime: '2 min read',
    trend: 'up',
  },
  {
    id: 4,
    category: 'Petrochemicals',
    tag: 'Trade Flow',
    headline: 'HDPE import demand rises across North Africa as local packaging sector expands',
    summary: 'Moroccan and Egyptian converters are accelerating HDPE procurement ahead of anticipated Q3 capacity additions, with CFR Mediterranean offers tightening by $35/MT.',
    date: 'Mar 23, 2026',
    readTime: '3 min read',
    trend: 'up',
  },
  {
    id: 5,
    category: 'Construction',
    tag: 'Regional',
    headline: 'Jordan infrastructure pipeline drives cement demand outlook for 2026',
    summary: 'Government-backed infrastructure projects across Aqaba and Amman metropolitan zones are expected to sustain OPC cement imports at elevated levels through year-end.',
    date: 'Mar 22, 2026',
    readTime: '5 min read',
    trend: 'neutral',
  },
  {
    id: 6,
    category: 'Fertilizers',
    tag: 'Seasonal',
    headline: 'Spring application season boosts herbicide and fungicide inquiries across Levant',
    summary: 'Pre-season agrochemical buying activity in Jordan, Lebanon and Syria is running 15% ahead of 2025 levels, reflecting improved farmer liquidity and expanded credit access.',
    date: 'Mar 21, 2026',
    readTime: '3 min read',
    trend: 'up',
  },
]

const CATEGORY_COLORS: Record<string, string> = {
  Fertilizers: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Metals: 'text-slate-300 bg-slate-300/10 border-slate-300/20',
  Energy: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Petrochemicals: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Construction: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
}

export default function MarketNews() {
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const categories = ['All', ...Array.from(new Set(NEWS_ITEMS.map(n => n.category)))]

  const filtered = activeCategory === 'All'
    ? NEWS_ITEMS
    : NEWS_ITEMS.filter(n => n.category === activeCategory)

  return (
    <section className="py-32 bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20">
              <Newspaper size={10} className="text-gold-500" />
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-gold-400">Market Intelligence</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter flex items-center gap-4 flex-wrap">
              <span className="text-white">Commodity</span>
              <span className="text-gold-500 font-serif italic">Pulse</span>
            </h2>
            <p className="text-slate-400 max-w-lg text-lg font-light">
              Curated market intelligence across the commodities we trade — updated weekly.
            </p>
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeCategory === cat
                    ? 'bg-gold-500 text-black'
                    : 'bg-white/[0.03] border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* News grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.06, duration: 0.5 }}
                className="group relative flex flex-col p-7 rounded-2xl bg-[#05070a]/60 border border-white/[0.05] hover:border-gold-500/20 transition-all duration-400 backdrop-blur-md cursor-default"
              >
                {/* Top row */}
                <div className="flex items-center justify-between mb-5">
                  <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${CATEGORY_COLORS[item.category] || 'text-white/40 bg-white/5 border-white/10'}`}>
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {item.trend === 'up' ? (
                      <TrendingUp size={12} className="text-emerald-400" />
                    ) : (
                      <Minus size={12} className="text-slate-500" />
                    )}
                    <span className={`text-[9px] font-black uppercase tracking-widest ${item.trend === 'up' ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {item.tag}
                    </span>
                  </div>
                </div>

                {/* Headline */}
                <h3 className="text-white/90 font-bold text-base leading-snug mb-3 group-hover:text-white transition-colors flex-1">
                  {item.headline}
                </h3>

                {/* Summary */}
                <p className="text-slate-500 text-sm font-light leading-relaxed mb-6 line-clamp-3">
                  {item.summary}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-white/[0.05]">
                  <div className="flex items-center gap-3 text-[10px] text-white/25 font-black uppercase tracking-widest">
                    <span>{item.date}</span>
                    <span>·</span>
                    <Clock size={10} />
                    <span>{item.readTime}</span>
                  </div>
                  <ChevronRight size={14} className="text-slate-700 group-hover:text-gold-500 group-hover:translate-x-1 transition-all" />
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">
            Market reports are for informational purposes · Prices subject to change without notice
          </p>
        </div>

      </div>
    </section>
  )
}
