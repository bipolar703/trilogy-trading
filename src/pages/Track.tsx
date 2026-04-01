import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Search, Package, Ship, Truck, CheckCircle2, Clock, MapPin, ArrowRight, FileText } from 'lucide-react'
import AnimatedHeader from '@/components/AnimatedHeader'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'

interface ShipmentStage {
  label: string; date: string; done: boolean; detail: string
}
interface Shipment {
  ref: string; product: string; quantity: string; origin: string
  destination: string; vessel: string; bl: string; incoterm: string
  status: string; eta: string; stages: ShipmentStage[]; transportMode: 'sea' | 'land'
}

const DEMO_SHIPMENTS: Record<string, Shipment> = {
  'TRL-2026-001': {
    ref: 'TRL-2026-001',
    product: 'Urea 46%N',
    quantity: '500 MT',
    origin: 'Yuzhny, Ukraine',
    destination: 'Aqaba, Jordan',
    vessel: 'MV Pacific Horizon',
    bl: 'YUZHAQ2026001',
    incoterm: 'CIF',
    status: 'In Transit',
    transportMode: 'sea',
    eta: 'Apr 4, 2026',
    stages: [
      { label: 'Order Confirmed', date: 'Mar 10, 2026', done: true,  detail: 'LC issued by Arab Bank Amman. Supplier confirmed.' },
      { label: 'Cargo Inspected', date: 'Mar 18, 2026', done: true,  detail: 'SGS inspection at Yuzhny. COA issued. Weight: 502.3 MT.' },
      { label: 'Vessel Loaded',   date: 'Mar 21, 2026', done: true,  detail: 'Bill of Lading issued. Vessel MV Pacific Horizon.' },
      { label: 'In Transit',      date: 'Mar 21, 2026', done: true,  detail: 'ETA Aqaba: Apr 4, 2026. Current position: Red Sea.' },
      { label: 'Port Arrival',    date: 'Apr 4, 2026',  done: false, detail: 'Expected arrival Aqaba Container Terminal.' },
      { label: 'Customs Cleared', date: 'Apr 6, 2026',  done: false, detail: 'Jordan Customs clearance. Estimated 48h.' },
      { label: 'Delivered',       date: 'Apr 7, 2026',  done: false, detail: 'Final delivery to buyer warehouse.' },
    ],
  },
  'TRL-2026-002': {
    ref: 'TRL-2026-002',
    product: 'Steel Rebar (B500B)',
    quantity: '1,200 MT',
    origin: 'Iskenderun, Turkey',
    destination: 'Umm Qasr, Iraq',
    vessel: 'Overland Fleet T-880',
    bl: 'ISKUQ2026002',
    incoterm: 'DDP',
    status: 'In Transit',
    transportMode: 'land',
    eta: 'Mar 30, 2026',
    stages: [
      { label: 'Order Confirmed', date: 'Mar 1, 2026',  done: true,  detail: 'TT payment received. Supplier confirmed tonnage.' },
      { label: 'Cargo Inspected', date: 'Mar 8, 2026',  done: true,  detail: 'Bureau Veritas inspection completed. Mill certs attached.' },
      { label: 'Cargo Loaded',    date: 'Mar 12, 2026', done: true,  detail: 'Loading at Iskenderun facility. Truck Convoy 08.' },
      { label: 'In Transit',      date: 'Mar 15, 2026', done: true,  detail: 'At Habur Border Crossing. Customs transit initiated.' },
      { label: 'En Route',        date: 'Mar 24, 2026', done: true,  detail: 'Current: Northern Iraq highway. Clear conditions.' },
      { label: 'Final Destination', date: 'Mar 28, 2026', done: false, detail: 'Estimated arrival at Umm Qasr depot.' },
      { label: 'Delivered',       date: 'Mar 30, 2026', done: false, detail: 'Offloading and receipt confirmation.' },
    ],
  },
}

export default function Track() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<Shipment | null>(null)
  const [notFound, setNotFound] = useState(false)

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const match = DEMO_SHIPMENTS[query.trim().toUpperCase()]
    if (match) { setResult(match); setNotFound(false) }
    else { setResult(null); setNotFound(true) }
  }

  return (
    <PageTransition>
      <div>
        <SEO title="Track Shipment" description="Track your Trilogy Trading shipment status in real time." path="/track" />
        <AnimatedHeader
          badge="Shipment Tracking"
          title={<><span className="text-white">Track Your </span><span className="gradient-text-gold">Cargo</span></>}
          subtitle="Enter your Trilogy reference number to view live shipment status."
          minHeight="360px"
        >
          {/* Search form inside header */}
          <form onSubmit={handleSearch} className="max-w-lg mx-auto">
            <div className="relative group">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-gold-500 transition-colors" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="e.g. TRL-2026-001"
                className="w-full bg-[#05070a]/60 backdrop-blur-xl border border-white/10 rounded-2xl pl-12 pr-32 py-5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-gold-500/50 transition-all tracking-wider"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 rounded-xl bg-gold-500 text-black text-[10px] font-black uppercase tracking-widest hover:bg-gold-400 transition-colors"
              >
                Track
              </button>
            </div>
            <p className="text-center text-[10px] text-white/20 font-black uppercase tracking-widest mt-3">
              Demo: try TRL-2026-001 or TRL-2026-002
            </p>
          </form>
        </AnimatedHeader>

        <main className="max-w-4xl mx-auto px-6 py-24">
          <AnimatePresence mode="wait">

            {/* Not found */}
            {notFound && !result && (
              <motion.div key="notfound" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-center py-20">
                <Package size={48} className="mx-auto text-slate-700 mb-6" />
                <h3 className="text-xl font-bold text-white mb-2">Reference Not Found</h3>
                <p className="text-white/40 mb-8">No shipment matched "{query}". Please check your reference number or contact our trade desk.</p>
                <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gold-500 text-black font-black text-[11px] uppercase tracking-widest hover:bg-gold-400 transition-colors">
                  Contact Trade Desk <ArrowRight size={14} />
                </Link>
              </motion.div>
            )}

            {/* Result */}
            {result && (
              <motion.div key={result.ref} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
                
                {/* Live Visualization: The "Million Dollar" Design Spell */}
                <div className="relative p-8 rounded-[2.5rem] bg-[#05070a]/80 border border-gold-500/10 overflow-hidden group/viz shadow-2xl">
                  {/* Grain & Glow */}
                  <div className="absolute inset-0 bg-gold-500/[0.02] pointer-events-none" />
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-gold-500/10 rounded-full blur-[80px] pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 md:gap-16 lg:gap-24">
                    {/* Origin Icon */}
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 mb-3 shadow-inner">
                        <MapPin size={24} />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 text-center">{result.origin}</span>
                    </div>

                    {/* Animated Path */}
                    <div className="flex-1 w-full relative py-8">
                       <div className="h-px w-full bg-gradient-to-r from-white/5 via-white/20 to-white/5 relative">
                          {/* Pulsing Path */}
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 2, ease: "easeInOut" }}
                            className="absolute inset-0 bg-gold-500 shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                          />
                          
                          {/* The "Truck/Ship" Vehicle */}
                          <motion.div 
                            animate={{ 
                               left: ["0%", "70%"],
                               y: [0, -2, 0, 2, 0]
                            }}
                            transition={{ 
                               left: { duration: 15, repeat: Infinity, ease: "linear" },
                               y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                            }}
                            className="absolute top-0 -translate-y-1/2 -translate-x-1/2 z-20"
                          >
                             <div className="relative group/vehicle">
                                <div className="absolute inset-0 bg-gold-500/40 blur-xl scale-150 animate-pulse" />
                                <div className="relative w-12 h-12 rounded-xl bg-gold-500 text-black flex items-center justify-center shadow-2xl transition-transform group-hover/vehicle:scale-110">
                                   {result.transportMode === 'sea' ? <Ship size={24} /> : <Truck size={24} />}
                                </div>
                                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-[9px] font-black text-gold-500 border border-gold-500/30 whitespace-nowrap opacity-0 group-hover/vehicle:opacity-100 transition-all scale-90 group-hover/vehicle:scale-100 uppercase tracking-widest">
                                   {result.transportMode === 'sea' ? 'Shipment' : 'Truck Convoy'}
                                </div>
                             </div>
                          </motion.div>

                          {/* Decorative coordinates */}
                          <div className="absolute -top-6 left-0 text-[8px] font-mono text-white/10 uppercase tracking-widest">Lat: 31.9454° N</div>
                          <div className="absolute -top-6 right-0 text-[8px] font-mono text-white/10 uppercase tracking-widest">Long: 35.9284° E</div>
                       </div>
                    </div>

                    {/* Destination Icon */}
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-500 mb-3 group-hover/viz:scale-105 transition-transform">
                        <CheckCircle2 size={24} className="animate-pulse" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gold-500 text-center">{result.destination}</span>
                    </div>
                  </div>
                </div>

                {/* Header card */}
                <div className="p-8 rounded-3xl bg-[#05070a]/80 border border-white/[0.06] backdrop-blur-xl">
                  <div className="flex flex-wrap items-start justify-between gap-6 mb-8">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.3em] text-gold-500/60 mb-2">Reference</p>
                      <h2 className="text-3xl font-black text-white tracking-tight">{result.ref}</h2>
                    </div>
                    <span className="px-4 py-2 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-400 text-[10px] font-black uppercase tracking-widest">
                      {result.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                      { icon: Package, label: 'Product', value: result.product },
                      { icon: Ship, label: 'Vessel', value: result.vessel },
                      { icon: MapPin, label: 'Route', value: `${result.origin} → ${result.destination}` },
                      { icon: Clock, label: 'ETA', value: result.eta },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label}>
                        <div className="flex items-center gap-1.5 text-white/25 mb-1">
                          <Icon size={10} />
                          <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
                        </div>
                        <p className="text-white/80 text-sm font-bold">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-white/[0.05]">
                    {[
                      { label: 'Quantity', value: result.quantity },
                      { label: 'Incoterm', value: result.incoterm },
                      { label: 'B/L Number', value: result.bl },
                    ].map(item => (
                      <div key={item.label} className="px-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                        <span className="text-[9px] font-black uppercase tracking-widest text-white/25">{item.label}: </span>
                        <span className="text-sm font-bold text-white/70">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Timeline */}
                <div className="p-8 rounded-3xl bg-[#05070a]/80 border border-white/[0.06] backdrop-blur-xl">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-8">Shipment Timeline</h3>
                  <div className="relative">
                    {/* spine */}
                    <div className="absolute left-5 top-0 bottom-0 w-px bg-white/[0.05]" />
                    <div className="space-y-8">
                      {result.stages.map((stage, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.07 }}
                          className="flex gap-6 relative"
                        >
                          {/* dot */}
                          <div className={`relative z-10 w-10 h-10 shrink-0 rounded-full border-2 flex items-center justify-center ${stage.done ? 'border-gold-500 bg-gold-500/10' : 'border-white/10 bg-[#05070a]'}`}>
                            {stage.done
                              ? <CheckCircle2 size={16} className="text-gold-500" />
                              : <Clock size={16} className="text-white/20" />
                            }
                          </div>
                          <div className="pt-1 pb-6">
                            <div className="flex items-center gap-3 mb-1 flex-wrap">
                              <span className={`font-bold text-base ${stage.done ? 'text-white' : 'text-white/30'}`}>{stage.label}</span>
                              <span className="text-[9px] font-black uppercase tracking-widest text-white/20">{stage.date}</span>
                            </div>
                            <p className={`text-sm font-light leading-relaxed ${stage.done ? 'text-white/50' : 'text-white/20'}`}>{stage.detail}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Document CTA */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/contact" className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-gold-500 text-black font-black text-[11px] uppercase tracking-widest hover:bg-gold-400 transition-colors">
                    Contact Trade Desk <ArrowRight size={14} />
                  </Link>
                  <button className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl border border-white/10 text-white/50 font-black text-[11px] uppercase tracking-widest hover:border-gold-500/30 hover:text-gold-400 transition-all">
                    <FileText size={14} /> Request Documents
                  </button>
                </div>

              </motion.div>
            )}

            {/* Empty state */}
            {!result && !notFound && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center py-20 space-y-4">
                <Ship size={56} className="mx-auto text-white/[0.04]" />
                <p className="text-white/20 text-sm font-light">Enter your reference number above to track your shipment</p>
              </motion.div>
            )}

          </AnimatePresence>
        </main>
      </div>
    </PageTransition>
  )
}
