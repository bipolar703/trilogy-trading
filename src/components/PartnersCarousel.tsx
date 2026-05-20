
const PARTNERS = [
  { name: 'Yara International',    category: 'Fertilizers' },
  { name: 'SABIC',                  category: 'Petrochemicals' },
  { name: 'OCP Group',              category: 'Phosphates' },
  { name: 'ArcelorMittal',          category: 'Steel' },
  { name: 'Shell Trading',          category: 'Energy' },
  { name: 'Trafigura',              category: 'Commodities' },
  { name: 'Vitol',                  category: 'Energy' },
  { name: 'Intertek',               category: 'Inspection' },
  { name: 'SGS',                    category: 'Certification' },
  { name: 'Bureau Veritas',         category: 'Inspection' },
  { name: 'Nutrien',                category: 'Fertilizers' },
  { name: 'EuroChem',               category: 'Fertilizers' },
]

// Split partners into two rows, doubled for seamless loop
const ROW1 = [...PARTNERS.slice(0, 6), ...PARTNERS.slice(0, 6)]
const ROW2 = [...PARTNERS.slice(6), ...PARTNERS.slice(6)]

export default function PartnersCarousel() {
  return (
    <section className="py-20 bg-navy-950 border-y border-white/[0.04] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-10">
        <p className="text-center text-[0.6875rem] font-black uppercase tracking-[0.35em] text-white/40">
          Global Network — Verified Supply Partners
        </p>
      </div>

      {/* Row 1 — scrolls left */}
      <div className="relative mb-4">
        <div className="flex animate-scroll-left gap-6 w-max" >
          {ROW1.map((partner, i) => (
            <div
              key={i}
              className="shrink-0 flex flex-col items-center justify-center px-8 py-4 rounded-xl border border-white/[0.05] bg-white/[0.02] hover:border-gold-500/20 hover:bg-gold-500/[0.03] transition duration-300 cursor-default min-w-[160px]"
            >
              <span className="text-[0.8125rem] font-black text-white/55 tracking-tight whitespace-nowrap hover:text-white/50 transition-colors">
                {partner.name}
              </span>
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/40 mt-1">
                {partner.category}
              </span>
            </div>
          ))}
        </div>
        {/* Edge fade masks */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#050d1a] to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#050d1a] to-transparent pointer-events-none z-10" />
      </div>

      {/* Row 2 — scrolls right */}
      <div className="relative">
        <div className="flex animate-scroll-right gap-6 w-max" >
          {ROW2.map((partner, i) => (
            <div
              key={i}
              className="shrink-0 flex flex-col items-center justify-center px-8 py-4 rounded-xl border border-white/[0.05] bg-white/[0.02] hover:border-gold-500/20 hover:bg-gold-500/[0.03] transition duration-300 cursor-default min-w-[160px]"
            >
              <span className="text-[0.8125rem] font-black text-white/55 tracking-tight whitespace-nowrap hover:text-white/50 transition-colors">
                {partner.name}
              </span>
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/40 mt-1">
                {partner.category}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#050d1a] to-transparent pointer-events-none z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#050d1a] to-transparent pointer-events-none z-10" />
      </div>
    </section>
  )
}
