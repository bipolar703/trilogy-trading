import { useTranslation } from 'react-i18next';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  MapPin,
  Anchor,
  Clock,
  Package2,
  Waves,
  Lock,
  TrendingUp,
  TrendingDown,
  Activity,
  Globe,
} from 'lucide-react';
import { ProductMeta } from '@/data/productData';
import { CommodityPrice } from '@/services/alphaVantage';
import { FredSeriesInfo } from '@/services/fred';

export interface ProductSpecsTableProps {
  productId: string;
  meta: ProductMeta;
  title: string;
  marketPulse: Record<string, CommodityPrice> | null;
  economicPulse: FredSeriesInfo[] | null;
  loadingPulse: boolean;
}

export default function ProductSpecsTable({
  productId,
  meta,
  title: _title,
  marketPulse,
  economicPulse,
  loadingPulse,
}: ProductSpecsTableProps) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const shouldReduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const LOGISTICS_STEPS = [
    { id: 0, key: 'origin', icon: <MapPin size={24} />, pos: { top: '30%', left: '15%' } },
    { id: 1, key: 'transit', icon: <Anchor size={24} />, pos: { top: '52%', left: '45%' } },
    { id: 2, key: 'entry', icon: <Waves size={24} />, pos: { top: '78%', left: '85%' } },
  ];

  return (
    <>
      {/* ─── Institutional Protocol Grid ────────────────────── */}
      <section className="relative py-32 border-t border-white/4">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-20">

            {/* Strategic Metadata / Governance */}
            <div className="lg:col-span-5 space-y-24">
              <div className="space-y-16">
                 <div className="space-y-6">
                    <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                       <div className="w-8 h-8 rounded-lg bg-gold-500/20 flex items-center justify-center">
                          <ShieldCheck size={16} className="text-gold-500" />
                       </div>
                       <h2 className="text-4xl font-black text-white tracking-tighter uppercase font-display">{t('product_detail.governance_title', { defaultValue: 'Quality & Governance' })}</h2>
                    </div>
                    <div className={`h-px w-full bg-linear-to-r from-gold-500/30 to-transparent ${isAr ? 'rotate-180' : ''}`} />
                 </div>

                 <div className="space-y-8">
                    <div className="p-8 bg-navy-800/20 border border-white/5 hover:border-gold-500/15 transition duration-700 relative overflow-hidden group">
                       <div className={`absolute top-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition duration-1000 rotate-12 group-hover:rotate-0 ${isAr ? 'left-0' : 'right-0'}`}>
                          <ShieldCheck size={180} />
                       </div>
                       <div className={`relative z-10 space-y-10 ${isAr ? 'text-right' : ''}`}>
                          <div className={`flex items-center justify-between ${isAr ? 'flex-row-reverse' : ''}`}>
                             <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                                <Lock size={20} className="text-gold-500/60" />
                                <span className="text-xs font-black uppercase tracking-[0.4em] text-white/60">{t('product_detail.labels.verification')}</span>
                             </div>
                             <span className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-black text-emerald-400 uppercase tracking-widest">{t('product_detail.labels.sgs_compliant')}</span>
                          </div>
                          <div>
                             <h3 className="text-3xl font-black text-white mb-4 uppercase tracking-tight">{t('product_detail.compliance.title')}</h3>
                             <p className="text-sm text-white/60 font-light leading-relaxed text-pretty">
                                {t('product_detail.compliance.desc')}
                              </p>
                          </div>
                          <div className={`grid grid-cols-2 gap-10 pt-6 border-t border-white/3 ${isAr ? 'flex-row-reverse' : ''}`}>
                             <div className="space-y-1">
                                <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 block">{t('product_detail.labels.standard')}</span>
                                <p className="text-sm font-bold text-white/70 uppercase">ASTM / ISO 9001:2015</p>
                             </div>
                             <div className="space-y-1">
                                <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 block">{t('product_detail.labels.analysis_hub')}</span>
                                <p className="text-sm font-bold text-white/70 uppercase">Saybolt / Intertek</p>
                             </div>
                          </div>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                       {[
                         { label: t('product_detail.labels.origin'), value: meta.origin.join(', '), icon: <MapPin size={22} /> },
                         { label: t('product_detail.labels.moq'), value: meta.minOrder, icon: <Package2 size={22} /> },
                         { label: t('product_detail.labels.lead_time'), value: meta.leadTime, icon: <Clock size={22} /> },
                         { label: t('product_detail.labels.financing'), value: 'LC / SBLC / CAD', icon: <ArrowRight size={22} /> },
                       ].map((item, idx) => (
                          <m.div
                            key={item.label}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className={`p-6 bg-white/1 border border-white/3 hover:bg-white/3 transition group/info ${isAr ? 'text-right' : ''}`}
                          >
                             <span className={`text-gold-500/60 group-hover/info:text-gold-500 transition-colors block mb-6 ${isAr ? 'flex justify-end' : ''}`}>{item.icon}</span>
                             <div className="space-y-2">
                                <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 block">{item.label}</span>
                                <p className="text-[0.8125rem] font-bold text-white/80 leading-tight uppercase tracking-tight">{item.value}</p>
                             </div>
                          </m.div>
                       ))}
                    </div>
                 </div>
              </div>
            </div>

            {/* Technical Specifications Terminal */}
            <div className="lg:col-span-7 space-y-24">
              <div className="space-y-16">
                 <div className={`flex items-end justify-between border-b border-white/6 pb-10 ${isAr ? 'flex-row-reverse' : ''}`}>
                    <div className={`space-y-3 ${isAr ? 'text-right' : ''}`}>
                       <h2 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase font-display">{t('product_detail.specs_overview')}</h2>
                       <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                          <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500">{t('product_detail.specs_subtitle')}</span>
                          <div className="h-px w-20 bg-gold-500/30" />
                       </div>
                    </div>
                 </div>

                 <div className="border border-white/5 divide-y divide-white/4">
                    {meta.specs.map((spec, i) => (
                      <m.div
                        key={i}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05, duration: 0.5 }}
                        className={`group flex items-center gap-6 py-5 px-6 hover:bg-white/1.5 transition-colors ${isAr ? 'flex-row-reverse text-right' : ''}`}
                      >
                        <span aria-hidden="true" className="text-xs font-mono text-white/60 tabular-nums w-6 shrink-0 leading-none">{String(i + 1).padStart(2, '0')}</span>
                        <p className="flex-1 text-[0.875rem] font-semibold text-white/70 leading-snug group-hover:text-white/90 transition-colors uppercase tracking-tight">
                          {t(`products.${productId}.specs.${i}`, { defaultValue: spec })}
                        </p>
                        <span aria-hidden="true" className="text-xs font-black uppercase tracking-widest text-gold-500/60 group-hover:text-gold-500/80 transition-colors shrink-0">SGS</span>
                      </m.div>
                    ))}
                 </div>
              </div>

              {/* Market Intelligence / Live Ticker Terminal */}
              <div className="p-12 bg-navy-800/30 border border-white/[0.07] relative overflow-hidden group">
                {/* Digital data flow animation */}
                <m.div
                  initial={{ x: '-100%' }}
                  animate={shouldReduceMotion ? {} : { x: '100%' }}
                  transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                  className="absolute bottom-0 left-0 w-full h-px bg-linear-to-r from-transparent via-gold-500/40 to-transparent"
                />

                <div className="relative z-10 flex flex-col xl:flex-row gap-12 items-start">
                  <div className={`flex-1 space-y-10 ${isAr ? 'text-right flex flex-col items-end' : ''}`}>
                    {/* Block wrapper: v4 space-y spaces via this child's margin-bottom, which an
                        inline-flex badge would absorb into its line box (shows under RTL line-height). */}
                    <div>
                      <div className="inline-flex items-center gap-4 px-5 py-2.5 rounded-full bg-gold-400/5 border border-gold-400/10 shadow-[0_0_20px_var(--gold-05)]">
                        <Activity size={16} className="text-gold-500" />
                        <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500">{t('product_detail.intelligence.badge')}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                       <h3 className="text-5xl md:text-6xl/none font-black text-white leading-[0.9] tracking-tighter uppercase font-display mb-6">
                          {t('product_detail.intelligence.title_part1')} <br />
                          <span className="text-gold-400 italic font-serif lowercase">{t('product_detail.intelligence.title_part2')}</span>
                       </h3>
                       <div className={`h-px w-32 bg-gold-500/20 ${isAr ? 'mr-0' : ''}`} />
                    </div>

                    <div className={`grid gap-6 w-full ${isAr ? 'text-right' : ''}`}>
                       {loadingPulse ? (
                         <div className={`flex gap-4 ${shouldReduceMotion ? '' : 'animate-pulse'}`}>
                           <div className="flex-1 h-20 rounded-2xl bg-white/4" />
                           <div className="flex-1 h-20 rounded-2xl bg-white/4" />
                         </div>
                       ) : (
                         <>
                           {/* Live Commodities Pricing */}
                           {marketPulse && Object.entries(marketPulse).map(([key, data]) => (
                             <m.div
                               initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                               animate={{ opacity: 1, x: 0 }}
                               key={key}
                               className={`p-5 bg-white/2 border border-white/4 flex items-center justify-between group/ticker hover:border-gold-500/30 hover:bg-gold-500/1.5 transition duration-500 ${isAr ? 'flex-row-reverse' : ''}`}
                             >
                                <div className={`flex items-center gap-6 ${isAr ? 'flex-row-reverse' : ''}`}>
                                   <div className="w-10 h-10 flex items-center justify-center text-gold-500 border border-gold-500/15">
                                      <Activity size={22} />
                                   </div>
                                   <div className={isAr ? 'text-right' : ''}>
                                      <span className="text-xs font-black uppercase tracking-[0.4em] text-white/60 block group-hover/ticker:text-gold-500/60 transition-colors">{key.replace('_', ' ')} INDEX</span>
                                      <span className="text-2xl font-bold text-white tracking-tighter uppercase">{data.value} <span className="text-xs font-black text-white/60">{data.unit}</span></span>
                                 </div>
                                </div>
                                <div className={`flex items-center gap-2 px-4 py-1.5 text-xs font-black uppercase tracking-widest ${
                                  (data.change || 0) >= 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                } ${isAr ? 'flex-row-reverse' : ''}`}>
                                   {(data.change || 0) >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                   {Math.abs(data.change || 0)}%
                                </div>
                             </m.div>
                           ))}
                           {/* Macro Economic Indicators */}
                           {economicPulse && economicPulse.map((data, idx) => (
                             <m.div
                               initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                               animate={{ opacity: 1, x: 0 }}
                               key={idx}
                               className={`p-5 bg-gold-500/2 border border-gold-500/15 flex items-center justify-between group/fred hover:border-gold-500/30 transition duration-500 ${isAr ? 'flex-row-reverse' : ''}`}
                              >
                               <div className={`flex items-center gap-6 ${isAr ? 'flex-row-reverse text-right' : ''}`}>
                                  <div className="w-10 h-10 bg-gold-500/15 flex items-center justify-center text-gold-400 border border-gold-500/20">
                                     <Globe size={22} />
                                  </div>
                                  <div className="space-y-1">
                                     <div className="flex items-center gap-2">
                                       <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-500/40">ECON_PULSE_DATA</span>
                                       {data.isMockData && (
                                         <span
                                           title="Live data unavailable — FRED API requires a server-side proxy. This value is a static reference figure."
                                           className="text-xs font-black uppercase tracking-widest text-amber-400/60 border border-amber-400/20 px-1.5 py-0.5 rounded-sm cursor-help"
                                         >
                                           indicative
                                         </span>
                                       )}
                                     </div>
                                     <span className="text-sm font-black text-white uppercase tracking-tight max-w-[200px] block leading-tight">{data.title}</span>
                                  </div>
                               </div>
                               <div className={`text-right space-y-1 ${isAr ? 'text-left' : ''}`}>
                                  <div className="text-2xl font-bold text-white tracking-tighter">{data.latestValue}</div>
                                  <div className={`flex items-center justify-end gap-1.5 text-xs font-black tracking-widest ${
                                    data.change >= 0 ? 'text-emerald-400' : 'text-red-400'
                                  } ${isAr ? 'flex-row-reverse' : ''}`}>
                                     {data.change >= 0 ? 'STATUS: UP' : 'STATUS: DOWN'}
                                     <span className="opacity-60 uppercase">{data.change >= 0 ? '+' : ''}{data.change}%</span>
                                  </div>
                               </div>
                             </m.div>
                           ))}

                           {!marketPulse && !economicPulse && !loadingPulse && (
                             <div role="status" className="p-8 bg-white/1 border border-dashed border-white/8 text-center w-full space-y-2">
                                <p className="text-xs font-black text-white/70 uppercase tracking-[0.3em]">
                                  {t('product_detail.intelligence.unavailable_title', { defaultValue: 'Market feed unavailable' })}
                                </p>
                                <p className="text-xs text-white/55 font-light leading-relaxed max-w-sm mx-auto">
                                  {t('product_detail.intelligence.unavailable_desc', { defaultValue: 'Pricing indicators could not be loaded. The specifications above are unaffected — contact the trade desk for a current quotation.' })}
                                </p>
                             </div>
                           )}
                         </>
                       )}
                    </div>
                  </div>

                  {/* Demand Indicator — omitted when no figure is on file */}
                  {meta.demand != null && (
                  <div className={`w-full xl:w-56 border border-white/6 shrink-0 ${isAr ? 'text-right' : ''}`}>
                    <div className={`px-6 py-3 border-b border-white/6 flex items-center justify-between ${isAr ? 'flex-row-reverse' : ''}`}>
                      <span className="text-xs font-black uppercase tracking-[0.45em] text-white/60">{t('product_detail.labels.market_engagement')}</span>
                      <span aria-hidden="true" className="text-xs font-mono text-gold-500/40 uppercase">Indicative</span>
                    </div>
                    <div className="px-6 py-8">
                      <div className={`flex items-end gap-1 mb-6 ${isAr ? 'flex-row-reverse' : ''}`}>
                        <span className="text-[4.5rem] font-black text-white leading-none tracking-tighter tabular-nums">{meta.demand}</span>
                        <span className="text-gold-500 text-xl font-light mb-2">%</span>
                      </div>
                      <div>
                        <div className="h-[2px] w-full bg-white/6 overflow-hidden">
                          <m.div
                            className="h-full bg-gold-400"
                            initial={{ width: '0%' }}
                            whileInView={{ width: `${meta.demand}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
                          />
                        </div>
                        <span aria-hidden="true" className="text-xs font-mono text-white/60 uppercase tracking-widest">ALLOCATION_READY</span>
                      </div>
                    </div>
                  </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Integrated Logistics Terminal ─────────────────── */}
      <section className="py-40 bg-navy-850 relative">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="text-center space-y-6 mb-32">
             <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase leading-none font-display">
               {t('product_detail.logistics.title_part1')} <span className="text-gold-400 italic font-serif lowercase">{t('product_detail.logistics.title_part2')}</span>
             </h2>
             <p className="text-sm text-white/55 font-light max-w-2xl mx-auto leading-relaxed">
                {t('product_detail.logistics.desc')}
             </p>
          </div>

          <ol className="lg:hidden space-y-3">
             {LOGISTICS_STEPS.map((step) => (
               <li key={step.id} className="flex gap-5 p-6 bg-white/2 border border-white/5">
                 <span className="w-12 h-12 shrink-0 rounded-full bg-navy-850 border border-white/10 flex items-center justify-center text-gold-500">
                   {step.icon}
                 </span>
                 <div className="min-w-0">
                   <span className="text-xs font-black uppercase tracking-widest text-gold-500 block mb-1.5">
                     {t('product_detail.logistics.phase', { n: step.id + 1, defaultValue: 'Phase 0{{n}}' })}
                   </span>
                   <h3 className="text-white font-bold text-lg mb-2">{t(`product_detail.logistics.steps.${step.key}.title`)}</h3>
                   <p className="text-xs text-white/55 font-light leading-relaxed">{t(`product_detail.logistics.steps.${step.key}.desc`)}</p>
                 </div>
               </li>
             ))}
          </ol>

          <div className="relative hidden lg:block h-[460px] bg-white/2 border border-white/5 overflow-hidden group">
             {/* Panel header */}
             <div className={`absolute top-0 left-0 right-0 z-20 border-b border-white/5 px-10 py-4 flex items-center justify-between ${isAr ? 'flex-row-reverse' : ''}`}>
                <span aria-hidden="true" className="text-xs font-mono text-white/60 uppercase tracking-widest">TR_LOG / GLOBAL OPS</span>
                <div className={`flex items-center gap-2 ${isAr ? 'flex-row-reverse' : ''}`}>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
                  <span aria-hidden="true" className="text-xs font-mono text-white/60 uppercase tracking-widest">ACTIVE</span>
                </div>
             </div>

             {/* Map / Abstract Grid */}
             <div className="absolute inset-0 z-0 opacity-20 pointer-events-none"
               style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '40px 40px' }}
             />

             {/* Interactive Step Nodes */}
             <div className="absolute inset-0 z-10">
                {LOGISTICS_STEPS.map((step) => (
                  <m.div
                    key={step.id}
                    style={{ top: step.pos.top, left: step.pos.left }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <m.button
                      onHoverStart={() => setActiveStep(step.id)}
                      onHoverEnd={() => setActiveStep(null)}
                      onFocus={() => setActiveStep(step.id)}
                      onBlur={() => setActiveStep(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveStep(prev => prev === step.id ? null : step.id);
                        }
                      }}
                      tabIndex={0}
                      aria-label={t(`product_detail.logistics.steps.${step.key}.title`)}
                      aria-expanded={activeStep === step.id}
                      className={`relative w-20 h-20 rounded-full flex items-center justify-center transition duration-500 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-gold-400/60 ${
                         activeStep === step.id ? 'bg-gold-500 border-10 border-navy-850' : 'bg-navy-850 border border-white/10'
                      }`}
                    >
                       <div className={`transition-colors duration-500 ${activeStep === step.id ? 'text-black' : 'text-gold-500'}`}>
                         {step.icon}
                       </div>

                       {/* Connection Line */}
                       {step.id < 2 && (
                         <div className="absolute top-1/2 left-full w-[20vw] h-px bg-linear-to-r from-gold-500/50 to-transparent pointer-events-none hidden lg:block" />
                       )}

                       {/* Hover Portal */}
                       <AnimatePresence>
                         {activeStep === step.id && (
                           <m.div
                             initial={{ opacity: 0, scale: 0.9, y: 10 }}
                             animate={{ opacity: 1, scale: 1, y: 0 }}
                             exit={{ opacity: 0, scale: 0.9, y: 10 }}
                             className={`absolute left-1/2 -translate-x-1/2 w-64 p-6 bg-navy-900/95 backdrop-blur-xs border border-white/15 z-30 ${step.id === 2 ? 'bottom-full mb-6' : 'top-full mt-6'}`}
                           >
                              <span className="text-xs font-black uppercase tracking-widest text-gold-500 block mb-2">{t('product_detail.logistics.phase', { n: step.id + 1, defaultValue: 'Phase 0{{n}}' })}</span>
                              <h3 className="text-white font-bold text-lg mb-3">{t(`product_detail.logistics.steps.${step.key}.title`)}</h3>
                              <p className="text-xs text-white/55 font-light leading-relaxed">{t(`product_detail.logistics.steps.${step.key}.desc`)}</p>
                           </m.div>
                         )}
                       </AnimatePresence>
                    </m.button>
                  </m.div>
                ))}
             </div>

             {/* Animated Path Overlay */}
             <svg className="absolute inset-0 w-full h-full pointer-events-none z-5 opacity-40" viewBox="0 0 100 100" preserveAspectRatio="none">
                <m.path
                  d="M 15 20 Q 45 40, 45 50 T 85 80"
                  fill="transparent"
                  stroke="rgba(212,175,55,1)"
                  strokeWidth="0.5"
                  strokeDasharray="10 20"
                  initial={{ strokeDashoffset: 0 }}
                  animate={{ strokeDashoffset: -200 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                />
             </svg>
          </div>
        </div>
      </section>
    </>
  );
}
