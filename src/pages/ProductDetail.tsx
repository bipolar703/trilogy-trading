import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import SEO from '@/components/SEO';
import PageTransition from '@/components/PageTransition';
import { 
  ArrowLeft, 
  ArrowRight,
  ShieldCheck, 
  MapPin, 
  Anchor, 
  Clock, 
  Package2,
  Waves,
  MousePointer2,
  Lock,
  TrendingUp,
  TrendingDown,
  Activity,
  Globe
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@/data/siteData';
import { PRODUCT_META } from '@/data/productData';
import MagneticButton from '@/components/MagneticButton';
import TextReveal from '@/components/TextReveal';
import { ProductDatasheets } from '@/components/ProductDatasheets';
import { 
  FERTILIZER_DATASHEETS, 
  CONSTRUCTION_DATASHEETS,
  METALS_DATASHEETS,
  ENERGY_DATASHEETS,
  PETROCHEMICALS_DATASHEETS
} from '@/data/datasheets';
import { getMarketPulse, CommodityPrice } from '@/services/alphaVantage';
import { getEconomicPulse, FredSeriesInfo } from '@/services/fred';

export default function ProductDetail() {
  const { productId } = useParams();
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const containerRef = useRef(null);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [marketPulse, setMarketPulse] = useState<Record<string, CommodityPrice> | null>(null);
  const [economicPulse, setEconomicPulse] = useState<FredSeriesInfo[] | null>(null);
  const [loadingPulse, setLoadingPulse] = useState(true);
  
  const product = PRODUCT_CATEGORIES.find(p => p.id === productId);
  const meta = PRODUCT_META[productId || ''];

  useEffect(() => {
    if (productId) {
      setLoadingPulse(true);
      
      // Parallel fetch for both data sources
      Promise.all([
        getMarketPulse(productId),
        getEconomicPulse(productId)
      ]).then(([market, economic]) => {
        setMarketPulse(market);
        setEconomicPulse(economic);
        setLoadingPulse(false);
      }).catch(() => {
        setLoadingPulse(false);
      });
    }
  }, [productId]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const heroY = useTransform(scrollYProgress, [0, 1], [0, 400]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 1.1]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);

  if (!product || !meta) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05070a] text-white font-display">
        <div className="text-center space-y-6 max-w-sm px-6">
          <div className="w-16 h-px bg-gold-500/30 mx-auto" />
          <h1 className="text-4xl font-black uppercase tracking-tighter">
            {t('product_detail.offline.title', { defaultValue: 'Security Protocol: Offline' })}
          </h1>
          <p className="text-white/40 text-sm leading-relaxed font-light">
            {t('product_detail.offline.desc', { defaultValue: 'The requested commodity channel is restricted or unavailable.' })}
          </p>
          <Link to="/products" className="inline-flex items-center gap-2 text-gold-500 font-black uppercase tracking-[0.3em] text-[10px] pt-4">
            <ArrowLeft size={14} /> {t('product_detail.offline.back', { defaultValue: 'Return to Terminal' })}
          </Link>
        </div>
      </div>
    );
  }

  const title = t(`products.${product.id}.title`, { defaultValue: product.title });
  const subtitle = t(`products.${product.id}.subtitle`, { defaultValue: product.subtitle });
  const description = t(`products.${product.id}.long_description`, { defaultValue: meta.description });

  const LOGISTICS_STEPS = [
    { id: 0, key: 'origin', icon: <MapPin size={24} />, pos: { top: '20%', left: '15%' } },
    { id: 1, key: 'transit', icon: <Anchor size={24} />, pos: { top: '50%', left: '45%' } },
    { id: 2, key: 'entry', icon: <Waves size={24} />, pos: { top: '80%', left: '85%' } },
  ];

  return (
    <PageTransition>
      <div ref={containerRef} className="bg-[#05070a] min-h-screen overflow-x-hidden selection:bg-gold-500/30 selection:text-white">
        <SEO 
          title={`${title} | ${t('seo.institutional_commodity', { defaultValue: 'Trilogy Strategic Supply' })}`}
          description={description}
          path={`/products/${productId}`}
        />

        {/* ─── Luxury Hero Section ────────────────────────────── */}
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
          {/* Digital Flagship Watermark */}
          <div className={`absolute top-32 z-20 pointer-events-none hidden xl:block ${isAr ? 'right-12' : 'left-12'}`}>
             <div className={`flex items-center gap-4 py-2 px-1 border-gold-500/30 ${isAr ? 'border-r' : 'border-l'}`}>
                <div className={`flex flex-col ${isAr ? 'text-right' : 'text-left'}`}>
                   <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 leading-none mb-1">TERMINAL 1.0</span>
                   <span className="text-[9px] font-mono text-gold-500/40 uppercase tracking-widest">{productId?.toUpperCase()} SECURE_NODE</span>
                </div>
             </div>
          </div>

          {/* Parallax Background */}
          <motion.div 
            style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
            className="absolute inset-0 z-0"
          >
            {meta.image ? (
              <div className="relative w-full h-full">
                <img 
                  src={meta.image} 
                  alt={title} 
                  className="w-full h-full object-cover saturate-[0.7] brightness-[0.35] contrast-[1.1]" 
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#05070a] via-transparent to-[#05070a]" />
              </div>
            ) : (
                <div className="w-full h-full bg-[#05070a]" />
            )}
          </motion.div> 

          {/* Institutional Grid Glow */}
          <div className="absolute inset-0 z-[1] opacity-[0.03] pointer-events-none" 
            style={{ backgroundImage: 'linear-gradient(rgba(212,175,55,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.2) 1px, transparent 1px)', backgroundSize: '100px 100px' }} 
          />

          <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 pt-24">
            <motion.div
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={`flex items-center gap-6 mb-16 ${isAr ? 'flex-row-reverse' : ''}`}>
                <Link to="/products" className={`group flex items-center gap-4 px-6 py-3 rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-xl hover:border-gold-500/30 transition-all shadow-2xl ${isAr ? 'flex-row-reverse' : ''}`}>
                  <ArrowLeft size={16} className={`text-white/20 group-hover:text-gold-500 transition-all ${isAr ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} />
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 group-hover:text-white transition-colors">{t('product_detail.labels.back_to_portfolio', { defaultValue: 'PORTFOLIO' })}</span>
                </Link>
                <div className={`h-px flex-1 bg-gradient-to-r from-gold-500/20 via-transparent to-transparent ${isAr ? 'rotate-180' : ''}`} />
              </div>
              
              <div className="grid lg:grid-cols-12 gap-16 items-end relative">
                <div className="lg:col-span-8">
                  <h1 className={`text-[clamp(48px,12vw,160px)] font-black leading-[0.8] tracking-tighter text-white mb-10 uppercase font-display select-none ${isAr ? 'text-right' : 'text-left'}`}>
                    <TextReveal>{title}</TextReveal>
                  </h1>
                </div>
                <div className="lg:col-span-4 pb-12">
                   <motion.div 
                     initial={{ opacity: 0, x: 30 }}
                     animate={{ opacity: 1, x: 0 }}
                     transition={{ duration: 1.2, delay: 0.6 }}
                     className="p-10 rounded-[3rem] glass-premium border border-white/10 relative overflow-hidden group shadow-2xl"
                   >
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-gold-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                      <div className={`relative z-10 space-y-8 ${isAr ? 'text-right' : ''}`}>
                         <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                            <div className="w-10 h-10 rounded-xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center">
                               <Globe size={18} className="text-gold-500" />
                            </div>
                            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-gold-500 uppercase">{t(`products_page.sectors.${meta.sector.toLowerCase()}`, { defaultValue: meta.sector })} VERTICAL</span>
                         </div>
                        <p className={`text-xl text-white/50 font-light leading-relaxed font-serif italic text-pretty ${isAr ? 'leading-loose' : 'leading-relaxed'}`}>
                           {description}
                         </p>
                      </div>

                      {/* Institutional Data Bar */}
                      <div className={`flex flex-wrap items-center gap-12 lg:gap-24 mt-20 pt-12 border-t border-white/[0.05] ${isAr ? 'flex-row-reverse' : ''}`}>
                        {[
                          { label: t('product_detail.labels.classification'), value: subtitle, icon: <Activity size={12} className="text-gold-500/40" /> },
                          { label: t('product_detail.labels.market_status'), value: t('product_detail.values.dynamic_allocation'), icon: <TrendingUp size={12} className="text-emerald-500/40" /> },
                          { label: t('product_detail.labels.base_origin'), value: meta.origin[0], icon: <MapPin size={12} className="text-gold-500/40" /> },
                          { label: 'Security Grade', value: 'SGS/UCP 600', icon: <Lock size={12} className="text-gold-500/40" /> },
                        ].map(item => (
                          <div key={item.label} className={`space-y-3 group/item ${isAr ? 'text-right' : ''}`}>
                            <div className={`flex items-center gap-2 ${isAr ? 'flex-row-reverse' : ''}`}>
                               {item.icon}
                               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/20 block uppercase">{item.label}</span>
                            </div>
                            <p className="text-white font-bold tracking-tight text-2xl group-hover:text-gold-500 transition-colors uppercase">{item.value}</p>
                          </div>
                        ))}
                      </div>
                   </motion.div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Interactive Mouse Hint */}
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`absolute bottom-12 hidden lg:flex flex-col items-center gap-4 opacity-30 group ${isAr ? 'left-12' : 'right-12'}`}
          >
             <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white vertical-text uppercase">{t('product_detail.scroll_down', { defaultValue: 'Scroll to Explore' })}</span>
             <MousePointer2 size={16} className="text-white" />
          </motion.div>
        </section>

        {/* ─── Institutional Protocol Grid ────────────────────── */}
        <section className="relative py-48 border-t border-white/[0.03]">
          <div className="max-w-[1400px] mx-auto px-6">
            <div className="grid lg:grid-cols-12 gap-32">
              
              {/* Strategic Metadata / Governance */}
              <div className="lg:col-span-5 space-y-24">
                <div className="space-y-16">
                   <div className="space-y-6">
                      <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                         <div className="w-8 h-8 rounded-lg bg-gold-500/20 flex items-center justify-center">
                            <ShieldCheck size={16} className="text-gold-500" />
                         </div>
                         <h3 className="text-4xl font-black text-white tracking-tighter uppercase font-display">{t('product_detail.governance_title', { defaultValue: 'Quality & Governance' })}</h3>
                      </div>
                      <div className={`h-px w-full bg-gradient-to-r from-gold-500/30 to-transparent ${isAr ? 'rotate-180' : ''}`} />
                   </div>
                   
                   <div className="space-y-8">
                      <div className="p-12 rounded-[3.5rem] bg-[#0a1222]/30 backdrop-blur-2xl border border-white/[0.05] hover:border-gold-500/20 transition-all duration-700 relative overflow-hidden group shadow-[0_40px_100px_rgba(0,0,0,0.4)]">
                         <div className={`absolute top-0 p-12 opacity-[0.02] group-hover:opacity-[0.05] transition-all duration-1000 rotate-12 group-hover:rotate-0 ${isAr ? 'left-0' : 'right-0'}`}>
                            <ShieldCheck size={180} />
                         </div>
                         <div className={`relative z-10 space-y-10 ${isAr ? 'text-right' : ''}`}>
                            <div className={`flex items-center justify-between ${isAr ? 'flex-row-reverse' : ''}`}>
                               <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                                  <Lock size={20} className="text-gold-500/60" />
                                  <span className="text-[11px] font-black uppercase tracking-[0.4em] text-white/30 uppercase">{t('product_detail.labels.verification')}</span>
                               </div>
                               <span className="px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-black text-emerald-400 uppercase tracking-widest uppercase">SGS COMPLIANT</span>
                            </div>
                            <div>
                               <h4 className="text-3xl font-black text-white mb-4 uppercase tracking-tight">{t('product_detail.compliance.title')}</h4>
                               <p className="text-sm text-white/40 font-light leading-relaxed text-pretty">
                                  {t('product_detail.compliance.desc')}
                                </p>
                            </div>
                            <div className={`grid grid-cols-2 gap-10 pt-6 border-t border-white/[0.03] ${isAr ? 'flex-row-reverse' : ''}`}>
                               <div className="space-y-1">
                                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15 block uppercase">Standard</span>
                                  <p className="text-sm font-bold text-white/70 uppercase">ASTM / ISO 9001:2015</p>
                               </div>
                               <div className="space-y-1">
                                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15 block uppercase">Analysis Hub</span>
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
                            <motion.div 
                              key={item.label} 
                              initial={{ opacity: 0, y: 20 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className={`p-8 rounded-[2.5rem] bg-white/[0.01] border border-white/[0.03] hover:bg-white/[0.03] transition-all group/info ${isAr ? 'text-right' : ''}`}
                            >
                               <span className={`text-gold-500/30 group-hover/info:text-gold-500 transition-colors block mb-6 ${isAr ? 'flex justify-end' : ''}`}>{item.icon}</span>
                               <div className="space-y-2">
                                  <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15 block uppercase uppercase">{item.label}</span>
                                  <p className="text-[13px] font-bold text-white/80 leading-tight uppercase tracking-tight uppercase">{item.value}</p>
                               </div>
                            </motion.div>
                         ))}
                      </div>
                   </div>
                </div>
              </div>

              {/* Technical Specifications Terminal */}
              <div className="lg:col-span-7 space-y-24">
                <div className="space-y-16">
                   <div className={`flex items-center justify-between border-b border-white/10 pb-12 ${isAr ? 'flex-row-reverse' : ''}`}>
                      <div className={`space-y-3 ${isAr ? 'text-right' : ''}`}>
                         <h2 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase font-display">{t('product_detail.specs_overview')}</h2>
                         <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-gold-500">{t('product_detail.specs_subtitle')}</span>
                            <div className="h-px w-20 bg-gold-500/30" />
                         </div>
                      </div>
                      <div className={`hidden xl:block ${isAr ? 'text-left' : 'text-right'}`}>
                         <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15 block uppercase uppercase">{t('product_detail.labels.terminal_id')}</span>
                         <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">{productId?.toUpperCase()}-NODE-8812</span>
                      </div>
                   </div>

                   <div className="grid sm:grid-cols-2 gap-4">
                      {meta.specs.map((spec, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, scale: 0.95 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.08, duration: 0.6 }}
                          className="group p-10 bg-white/[0.01] hover:bg-white/[0.03] border border-white/[0.05] hover:border-gold-500/30 rounded-[2rem] transition-all relative overflow-hidden"
                        >
                           <div className="absolute -top-px left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
                           <div className={`space-y-6 relative z-10 ${isAr ? 'text-right' : ''}`}>
                              <div className={`flex items-center gap-3 ${isAr ? 'flex-row-reverse' : ''}`}>
                                 <span className="text-[10px] font-mono text-gold-500/40 uppercase">G_REF_{String(i+1).padStart(2, '0')}</span>
                                 <div className="w-1.5 h-1.5 rounded-full bg-gold-500/10 group-hover:bg-gold-500 animate-pulse" />
                              </div>
                              <h4 className="text-2xl font-bold text-white/90 leading-tight group-hover:text-gold-400 transition-colors tracking-tight uppercase">
                                {t(`products.${productId}.specs.${i}`, { defaultValue: spec })}
                              </h4>
                              <div className="pt-4 border-t border-white/[0.05]">
                                 <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/15 uppercase uppercase">Certification: ISO/SGS Audited</span>
                              </div>
                           </div>
                        </motion.div>
                      ))}
                   </div>
                </div>

                {/* Market Intelligence / Live Ticker Terminal */}
                <div className="p-16 rounded-[4.5rem] bg-[#0a1222]/40 backdrop-blur-3xl border border-white/[0.08] relative overflow-hidden group shadow-2xl">
                  {/* Digital data flow animation */}
                  <motion.div 
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                    className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-gold-500/40 to-transparent"
                  />
                  
                  <div className="relative z-10 flex flex-col xl:flex-row gap-20 items-center">
                    <div className={`flex-1 space-y-10 ${isAr ? 'text-right flex flex-col items-end' : ''}`}>
                      <div className="inline-flex items-center gap-4 px-5 py-2.5 rounded-full bg-gold-400/5 border border-gold-400/10 shadow-[0_0_20px_rgba(212,175,55,0.05)]">
                        <Activity size={16} className="text-gold-500" />
                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500 uppercase">{t('product_detail.intelligence.badge')}</span>
                      </div>
                      <div className="space-y-4">
                         <h3 className="text-5xl md:text-6xl font-black text-white leading-[0.9] tracking-tighter uppercase font-display mb-6">
                            {t('product_detail.intelligence.title_part1')} <br /> 
                            <span className="gradient-text-gold italic font-serif lowercase">{t('product_detail.intelligence.title_part2')}</span>
                         </h3>
                         <div className={`h-px w-32 bg-gold-500/20 ${isAr ? 'mr-0' : ''}`} />
                      </div>
                      
                      <div className={`grid gap-6 w-full ${isAr ? 'text-right' : ''}`}>
                         {loadingPulse ? (
                           <div className={`flex items-center gap-6 animate-pulse p-4 rounded-3xl bg-white/[0.02] ${isAr ? 'flex-row-reverse' : ''}`}>
                              <div className="w-14 h-14 rounded-2xl bg-white/5" />
                              <div className={`space-y-3 ${isAr ? 'text-right' : ''}`}>
                                 <div className="w-32 h-2.5 bg-white/10 rounded" />
                                 <div className="w-24 h-2 bg-white/5 rounded" />
                              </div>
                           </div>
                         ) : (
                           <>
                             {/* Live Commodities Pricing */}
                             {marketPulse && Object.entries(marketPulse).map(([key, data]) => (
                               <motion.div 
                                 initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                                 animate={{ opacity: 1, x: 0 }}
                                 key={key} 
                                 className={`p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/[0.05] flex items-center justify-between group/ticker hover:border-gold-500/40 hover:bg-gold-500/[0.02] transition-all duration-500 shadow-xl ${isAr ? 'flex-row-reverse' : ''}`}
                               >
                                  <div className={`flex items-center gap-6 ${isAr ? 'flex-row-reverse' : ''}`}>
                                     <div className="w-12 h-12 rounded-2xl bg-gold-500/10 flex items-center justify-center text-gold-500 border border-gold-500/20 group-hover/ticker:scale-110 transition-transform">
                                        <Activity size={22} />
                                     </div>
                                     <div className={`space-y-1 ${isAr ? 'text-right' : ''}`}>
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 block group-hover/ticker:text-gold-500/60 transition-colors uppercase tracking-[0.4em] uppercase">{key.replace('_', ' ')} INDEX</span>
                                        <span className="text-2xl font-bold text-white tracking-tighter uppercase">{data.value} <span className="text-[11px] font-black text-white/30 uppercase">{data.unit}</span></span>
                                   </div>
                                  </div>
                                  <div className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest ${
                                    (data.change || 0) >= 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                  } ${isAr ? 'flex-row-reverse' : ''}`}>
                                     {(data.change || 0) >= 0 ? <TrendingUp size={14} className="animate-pulse" /> : <TrendingDown size={14} />}
                                     {Math.abs(data.change || 0)}%
                                  </div>
                               </motion.div>
                             ))}
                             {/* Macro Economic Indicators */}
                             {economicPulse && economicPulse.map((data, idx) => (
                               <motion.div 
                                 initial={{ opacity: 0, x: isAr ? 20 : -20 }}
                                 animate={{ opacity: 1, x: 0 }}
                                 key={idx} 
                                 className={`p-8 rounded-[2.5rem] bg-gold-500/[0.03] border border-gold-500/20 flex items-center justify-between group/fred hover:border-gold-500/40 transition-all duration-500 shadow-xl ${isAr ? 'flex-row-reverse' : ''}`}
                                >
                                  <div className={`flex items-center gap-6 ${isAr ? 'flex-row-reverse text-right' : ''}`}>
                                     <div className="w-12 h-12 rounded-2xl bg-gold-500/30 flex items-center justify-center text-gold-400 border border-gold-500/30">
                                        <Globe size={22} />
                                     </div>
                                     <div className="space-y-1">
                                        <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500/40 block">ECON_PULSE_DATA</span>
                                        <span className="text-sm font-black text-white uppercase tracking-tight max-w-[200px] block leading-tight uppercase">{data.title}</span>
                                     </div>
                                  </div>
                                  <div className={`text-right space-y-1 ${isAr ? 'text-left' : ''}`}>
                                     <div className="text-2xl font-bold text-white tracking-tighter">{data.latestValue}</div>
                                     <div className={`flex items-center justify-end gap-1.5 text-[10px] font-black tracking-widest ${
                                       data.change >= 0 ? 'text-emerald-400' : 'text-red-400'
                                     } ${isAr ? 'flex-row-reverse' : ''}`}>
                                        {data.change >= 0 ? 'STATUS: UP' : 'STATUS: DOWN'}
                                        <span className="opacity-60 uppercase">{data.change >= 0 ? '+' : ''}{data.change}%</span>
                                     </div>
                                  </div>
                               </motion.div>
                             ))}

                             {!marketPulse && !economicPulse && !loadingPulse && (
                               <div className="p-8 rounded-3xl bg-white/[0.01] border border-dashed border-white/10 text-center w-full">
                                  <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] animate-pulse">Syncing Terminal Protocols...</p>
                               </div>
                             )}
                           </>
                         )}
                      </div>
                    </div>

                    {/* Circular Demand Visualizer */}
                    <div className="w-full md:w-80 aspect-square relative flex items-center justify-center group shadow-[0_0_100px_rgba(212,175,55,0.05)]">
                       <motion.div 
                         initial={{ rotate: 0 }}
                         animate={{ rotate: 360 }}
                         transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                         className="absolute inset-0 rounded-full border border-gold-500/5 group-hover:border-gold-500/10 transition-colors" 
                       />
                       <div className="absolute inset-6 rounded-full border border-white/[0.02]" />
                       <div className="absolute inset-12 rounded-full bg-[#05070a] shadow-inner flex flex-col items-center justify-center p-8 text-center border border-white/[0.05]">
                          <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/30 mb-2 uppercase">{t('product_detail.labels.market_engagement')}</span>
                          <span className="text-7xl font-black text-white leading-none tracking-tighter">{meta.demand || 50}<span className="text-2xl text-gold-500 font-serif italic">%</span></span>
                          <div className="mt-4 pt-4 border-t border-white/10 w-full flex flex-col items-center gap-3">
                             <span className="text-[8px] font-mono text-gold-400/60 uppercase animate-pulse">ALLOCATION_READY</span>
                             <div className="flex items-center gap-2">
                               <div className="flex -space-x-1">
                                 {[1, 2, 3].map((i) => (
                                   <div key={i} className={`w-2 h-6 rounded-sm ${i <= (meta.demand || 50) / 33 ? 'bg-emerald-500/80 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-white/5'}`} />
                                 ))}
                               </div>
                               <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/40">Sentiment</span>
                             </div>
                          </div>
                       </div>

                       
                       <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <motion.circle 
                             cx="50%" cy="50%" r="48%" 
                             fill="transparent" 
                             stroke="rgba(212,175,55,0.05)" 
                             strokeWidth="1" 
                          />
                          <motion.circle 
                             cx="50%" cy="50%" r="48%" 
                             fill="transparent" 
                             stroke="url(#goldGradient)" 
                             strokeWidth="3" 
                             strokeDasharray="301.59"
                             initial={{ strokeDashoffset: 301.59 }}
                             whileInView={{ strokeDashoffset: 301.59 * (1 - (meta.demand || 50)/100) }}
                             transition={{ duration: 2.5, ease: [0.16, 1, 0.3, 1] }}
                             strokeLinecap="round"
                          />
                          <defs>
                             <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#f2ea79" />
                                <stop offset="100%" stopColor="#d9981e" />
                             </linearGradient>
                          </defs>
                       </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Commercial Datasheets ────── */}
        {productId === 'fertilizers' && <ProductDatasheets datasheets={FERTILIZER_DATASHEETS} />}
        {productId === 'construction' && <ProductDatasheets datasheets={CONSTRUCTION_DATASHEETS} />}
        {productId === 'metals' && <ProductDatasheets datasheets={METALS_DATASHEETS} />}
        {productId === 'energy' && <ProductDatasheets datasheets={ENERGY_DATASHEETS} />}
        {productId === 'petrochemicals' && <ProductDatasheets datasheets={PETROCHEMICALS_DATASHEETS} />}

        {/* ─── Integrated Logistics Terminal ─────────────────── */}
        <section className="py-40 bg-[#05070a] relative">
          <div className="max-w-[1400px] mx-auto px-6">
            <div className="text-center space-y-6 mb-32">
               <h2 className="text-6xl md:text-8xl font-black text-white tracking-tighter uppercase leading-none font-display">
                 {t('product_detail.logistics.title_part1')} <span className="gradient-text-gold italic font-serif lowercase">{t('product_detail.logistics.title_part2')}</span>
               </h2>
               <p className="text-sm text-white/30 font-light max-w-2xl mx-auto leading-relaxed">
                  {t('product_detail.logistics.desc')}
               </p>
            </div>

            <div className="relative h-[600px] bg-white/[0.02] border border-white/5 rounded-[4rem] overflow-hidden group">
               {/* Terminal Overlay */}
               <div className="absolute top-8 left-12 z-20 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="ml-4 text-[9px] font-mono text-white/20 uppercase tracking-widest">Global Ops Node: TR_LOG_SYS_v2.0</span>
               </div>

               {/* Map / Abstract Grid */}
               <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" 
                 style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
               />

               {/* Interactive Step Nodes */}
               <div className="absolute inset-0 z-10">
                  {LOGISTICS_STEPS.map((step) => (
                    <motion.div
                      key={step.id}
                      style={{ top: step.pos.top, left: step.pos.left }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      <motion.button
                        onHoverStart={() => setActiveStep(step.id)}
                        onHoverEnd={() => setActiveStep(null)}
                        className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 ${
                           activeStep === step.id ? 'bg-gold-500 border-[10px] border-[#05070a]' : 'bg-[#05070a] border border-white/10'
                        }`}
                      >
                         <div className={`transition-colors duration-500 ${activeStep === step.id ? 'text-black' : 'text-gold-500'}`}>
                           {step.icon}
                         </div>
                         
                         {/* Connection Line */}
                         {step.id < 2 && (
                           <div className="absolute top-1/2 left-full w-[20vw] h-px bg-gradient-to-r from-gold-500/50 to-transparent pointer-events-none hidden lg:block" />
                         )}

                         {/* Hover Portal */}
                         <AnimatePresence>
                           {activeStep === step.id && (
                             <motion.div 
                               initial={{ opacity: 0, scale: 0.9, y: 10 }}
                               animate={{ opacity: 1, scale: 1, y: 0 }}
                               exit={{ opacity: 0, scale: 0.9, y: 10 }}
                               className="absolute bottom-full mb-6 w-64 p-8 rounded-[2rem] glass-premium border border-white/20 z-30"
                             >
                                <span className="text-[10px] font-black uppercase tracking-widest text-gold-500 block mb-2">Phase 0{step.id + 1}</span>
                                <h5 className="text-white font-bold text-lg mb-3">{t(`product_detail.logistics.steps.${step.key}.title`)}</h5>
                                <p className="text-xs text-white/40 font-light leading-relaxed">{t(`product_detail.logistics.steps.${step.key}.desc`)}</p>
                             </motion.div>
                           )}
                         </AnimatePresence>
                      </motion.button>
                    </motion.div>
                  ))}
               </div>
               
               {/* Animated Path Overlay */}
               <svg className="absolute inset-0 w-full h-full pointer-events-none z-5 opacity-40">
                  <motion.path 
                    d="M 15% 20% Q 45% 40%, 45% 50% T 85% 80%" 
                    fill="transparent" 
                    stroke="rgba(212,175,55,1)" 
                    strokeWidth="1" 
                    strokeDasharray="10 20"
                    animate={{ strokeDashoffset: -200 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  />
               </svg>
            </div>
          </div>
        </section>

        {/* ─── Final Call to Trade ─────────────────────────── */}
        <section className="relative py-60 overflow-hidden">
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gold-500/5 rounded-full blur-[200px]" />
           
           <div className="max-w-[1200px] mx-auto px-6 text-center space-y-16 relative z-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="space-y-12"
              >
                  <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full border border-gold-400/20 bg-gold-950/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500">{t('product_detail.cta.badge')}</span>
                  </div>
                  <h2 className="text-6xl md:text-[clamp(80px,10vw,140px)] font-black text-white tracking-tighter uppercase leading-[0.8] font-display">
                    {t('product_detail.cta.title_part1')} <br /> 
                    <span className="gradient-text-gold italic font-serif lowercase">{t('product_detail.cta.title_part2')}</span>
                  </h2>
                  <p className="text-lg md:text-xl text-white/30 font-light max-w-2xl mx-auto italic font-serif leading-relaxed">
                    {t('product_detail.cta.desc', { title })}
                  </p>
                  
                  <div className={`flex flex-col sm:flex-row items-center justify-center gap-8 pt-12 ${isAr ? 'flex-row-reverse' : ''}`}>
                     <MagneticButton>
                        <Link 
                          to={`/contact?product=${productId}`}
                          className="px-16 py-6 rounded-2xl bg-white text-black font-black uppercase tracking-[0.3em] text-[12px] hover:bg-gold-500 transition-all hover:scale-105 active:scale-95 shadow-[0_20px_60px_rgba(255,255,255,0.05)] uppercase"
                        >
                          {t('product_detail.cta.button')}
                        </Link>
                     </MagneticButton>
                     <Link to="/products" className={`group text-white/40 hover:text-white transition-colors text-[10px] uppercase font-black tracking-[0.3em] flex items-center gap-3 ${isAr ? 'flex-row-reverse' : ''}`}>
                        <ArrowLeft size={16} className={`transition-transform ${isAr ? 'group-hover:translate-x-1 rotate-180' : 'group-hover:-translate-x-1'}`} /> {t('product_detail.cta.other_verticals')}
                     </Link>
                  </div>
              </motion.div>
           </div>
        </section>

        {/* Floating Sector Badge (Mobile/Desktop) */}
        <div className={`fixed bottom-12 z-50 pointer-events-none ${isAr ? 'right-12' : 'left-12'}`}>
           <div className={`px-6 py-3 rounded-full glass-premium border border-white/10 backdrop-blur-3xl shadow-2xl flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
              <div className="w-2 h-2 rounded-full bg-gold-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/80 uppercase">{title} Channel</span>
           </div>
        </div>

        {/* ─── Footer Spacer ─── */}
        <div className="h-20" />
      </div>
    </PageTransition>
  );
}
