import { useState, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import SEO from '@/components/SEO'
import { motion, AnimatePresence } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import {
  Search, ArrowRight, Shield, TrendingUp, BarChart3, FileText, Globe, Activity
} from 'lucide-react'
import { PRODUCT_CATEGORIES } from '@/data/siteData'
import { Link } from 'react-router-dom'
import TextReveal from '@/components/TextReveal'
import MagneticButton from '@/components/MagneticButton'

import { PRODUCT_META, SECTORS } from '@/data/productData'
import ProductCard from '@/components/ProductCard'

export default function Products() {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [activeSector, setActiveSector] = useState<string | null>(null)
  const heroRef = useRef<HTMLElement>(null)

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return PRODUCT_CATEGORIES.filter((cat) => {
      const m = PRODUCT_META[cat.id]
      const matchSearch =
        !q ||
        cat.title.toLowerCase().includes(q) ||
        m.specs.some((s: string) => s.toLowerCase().includes(q)) ||
        m.origin.some((o: string) => o.toLowerCase().includes(q))
      const matchSector = !activeSector || m.sector === activeSector
      return matchSearch && matchSector
    })
  }, [query, activeSector])

  return (
    <PageTransition>
      <div className="min-h-screen bg-[#050d1a] selection:bg-gold-500/30 selection:text-white">
        <SEO
          title={t('products_page.seo_title', { defaultValue: 'Institutional Portfolio' })}
          description={t('products_page.seo_desc', { defaultValue: 'Institutional commodity portfolio — fertilizers, metals, construction materials, energy products, and petrochemicals for MENA markets.' })}
          path="/products"
        />

        {/* ── Institutional Data Ticker ────────────────────────── */}
        <div className="h-10 bg-[#0a1222] border-b border-white/[0.05] overflow-hidden flex items-center relative z-40">
           <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#0a1222] to-transparent z-10" />
           <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#0a1222] to-transparent z-10" />
           
           <motion.div 
             animate={{ x: [0, -2000] }}
             transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
             className="flex items-center gap-16 whitespace-nowrap px-10"
           >
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="flex items-center gap-16">
                   <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">UREA_INDEX</span>
                      <span className="text-[10px] font-bold text-gold-500 font-mono">$342.00</span>
                      <span className="text-[9px] font-black text-emerald-500 font-mono">+0.4%</span>
                   </div>
                   <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">DAP_FOB_MOROCCO</span>
                      <span className="text-[10px] font-bold text-gold-500 font-mono">$580.00</span>
                      <span className="text-[9px] font-black text-emerald-500 font-mono">+1.2%</span>
                   </div>
                   <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">STEEL_REBAR_MENA</span>
                      <span className="text-[10px] font-bold text-gold-500 font-mono">$612.50</span>
                      <span className="text-[9px] font-black text-red-500 font-mono">-0.2%</span>
                   </div>
                   <div className="flex items-center gap-3">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">CRUDE_OIL_BRENT</span>
                      <span className="text-[10px] font-bold text-gold-500 font-mono">$84.12</span>
                      <span className="text-[9px] font-black text-emerald-500 font-mono">+0.8%</span>
                   </div>
                </div>
              ))}
           </motion.div>
        </div>

        {/* ── Hero ─────────────────────────────────────────── */}
        <section
          ref={heroRef}
          className="relative pt-32 pb-40 overflow-hidden"
        >
          {/* Institutional Watermark */}
          <div className="absolute top-48 left-12 z-20 pointer-events-none hidden xl:block opacity-40">
             <div className="flex items-center gap-4 py-2 px-1 border-l border-gold-500/30">
                <div className="flex flex-col">
                   <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 leading-none mb-1 uppercase">Portfolio Terminal</span>
                   <span className="text-[9px] font-mono text-gold-500/40 uppercase tracking-widest">Global Sourcing Node</span>
                </div>
             </div>
          </div>

          {/* Animated Noise & Grain */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" />
          
          {/* Background Ambient Glow */}
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-gold-400/[0.03] rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-gold-600/[0.02] rounded-full blur-[150px] pointer-events-none" />

          {/* Grid background with 3D feel */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              perspective: '1000px',
              backgroundImage: `
                linear-gradient(rgba(212,175,55,0.4) 1px, transparent 1px),
                linear-gradient(90deg, rgba(212,175,55,0.4) 1px, transparent 1px)
              `,
              backgroundSize: '100px 100px',
              transform: 'rotateX(60deg) scale(2)',
              transformOrigin: 'top',
            }}
          />

          {/* Large background wordmark with parallax */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden" aria-hidden="true">
            <span
              className="font-display font-black text-[clamp(120px,22vw,300px)] leading-none select-none whitespace-nowrap uppercase opacity-[0.015] tracking-tighter"
              style={{ color: '#d4af37' }}
            >
              {t('products_page.bg_text', { defaultValue: 'COMMODITIES' })}
            </span>
          </div>

          <div className="relative max-w-7xl mx-auto px-6 text-center space-y-12">
            {/* Dynamic Pulse Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-4 px-6 py-3 rounded-full border border-gold-500/15 bg-[#0a1222]/80 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)]"
            >
              <div className="relative flex items-center justify-center">
                <span className="absolute w-2.5 h-2.5 rounded-full bg-gold-500 animate-ping opacity-30" />
                <span className="relative w-2 h-2 rounded-full bg-gold-500" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500/90">{t('products_page.portfolio_badge')}</span>
              <div className="w-px h-3 bg-white/10 mx-1" />
              <div className="flex items-center gap-2">
                <Activity size={12} className="text-emerald-500/60" />
                <span className="text-[10px] font-mono text-white/40">Market Volatility: <span className="text-emerald-500/60 uppercase">Stable</span></span>
              </div>
            </motion.div>

            {/* Main Headline with Staggered Entry */}
            <div className="space-y-8 max-w-5xl mx-auto">
              <h1 className="font-display font-black text-[clamp(48px,8vw,125px)] leading-[0.8] tracking-tighter text-white uppercase">
                <TextReveal>{t('products_page.title1')}</TextReveal>
                <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 1, delay: 0.4 }}
                  className="block gradient-text-gold italic font-serif mt-6 lowercase text-[0.8em]"
                >
                   {t('products_page.title2')}
                </motion.span>
              </h1>
              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.6 }}
                className="text-lg md:text-2xl text-white/30 max-w-3xl mx-auto leading-relaxed font-light italic font-serif"
              >
                {t('products_page.subtitle')}
              </motion.p>
            </div>

            {/* Filter Console */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="bg-[#0a1222]/80 backdrop-blur-3xl border border-white/[0.1] rounded-[3.5rem] p-5 md:p-6 max-w-6xl mx-auto shadow-[0_60px_120px_rgba(0,0,0,0.6)] space-y-4 md:space-y-0 md:flex md:items-center md:gap-6 lg:gap-10 relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-gold-500/[0.05] to-transparent pointer-events-none" />
              <div className="noise-overlay opacity-[0.02]" />
              
              {/* Search Console */}
              <div className="flex-1 relative group">
                <Search
                  size={18}
                  className="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-gold-500 transition-all duration-500"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('products_page.search_placeholder', { defaultValue: 'Search by grade, origin, tech...' })}
                  className="w-full bg-white/[0.03] border border-white/5 focus:border-gold-500/40 rounded-2xl pl-16 pr-10 py-6 text-sm text-white placeholder-white/20 focus:outline-none focus:bg-white/[0.05] transition-all tracking-wide font-light shadow-inner uppercase"
                />
              </div>

              {/* Sector Console */}
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-2 px-1">
                {SECTORS.map(({ id, labelKey, count }) => {
                  const active = id === null ? !activeSector : activeSector === id
                  return (
                    <button
                      key={String(id)}
                      onClick={() => setActiveSector(id)}
                      className={`relative whitespace-nowrap px-8 py-4 rounded-xl text-[11px] font-black uppercase tracking-[0.3em] transition-all duration-700 ${
                        active ? 'text-black shadow-2xl' : 'text-white/30 hover:text-white/70'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="sector-console-bg"
                          className="absolute inset-0 rounded-xl"
                          style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e)' }}
                          transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        />
                      )}
                      {!active && (
                        <span className="absolute inset-0 rounded-xl bg-white/[0.03] border border-white/5" />
                      )}
                      <span className="relative z-10 flex items-center gap-4">
                        {t(labelKey)}
                        <span className={`px-2.5 py-1 rounded-[6px] font-mono text-[10px] font-black ${active ? 'bg-black/15 text-black/70' : 'bg-white/5 text-white/20'}`}>
                          {count}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Premium Divider ──────────────────────────────── */}
        <div className="relative max-w-7xl mx-auto px-6 overflow-hidden">
          <motion.div 
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 1.5, ease: "circOut" }}
            className="h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent origin-center" 
          />
          <div className="absolute left-1/2 -translate-x-1/2 -top-4 w-8 h-8 rounded-full border border-gold-500/20 bg-[#050d1a] flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.15)]">
            <motion.div 
              animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.3, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full bg-gold-500 shadow-[0_0_20px_rgba(212,175,55,1)]" 
            />
          </div>
        </div>

        {/* ── Result Pulse Header ─────────────────────────── */}
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-12 flex items-center justify-between border-b border-white/5 mb-20">
           <div className="flex items-center gap-8">
              <div className="w-16 h-16 rounded-3xl bg-white/[0.03] border border-white/10 flex items-center justify-center shadow-2xl relative group overflow-hidden">
                 <div className="absolute inset-0 bg-gold-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                 <Globe size={26} className="text-white/20 group-hover:text-gold-500 transition-all duration-700" />
              </div>
              <div className="space-y-2">
                 <h2 className="text-[12px] font-black uppercase tracking-[0.5em] text-white/80">{activeSector ? t(`sectors.${activeSector}`) : 'Institutional Portfolio'}</h2>
                 <p className="text-[11px] font-mono text-white/20 uppercase tracking-widest leading-none">{filtered.length} Secure Asset Channels Verified</p>
              </div>
           </div>
           
           <div className="hidden lg:flex items-center gap-16">
              <div className="flex flex-col items-end gap-2">
                 <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/15">Node Authority System</span>
                 <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                       <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                       <span className="text-[11px] font-black text-emerald-500/80 uppercase tracking-widest">Live Terminal Sync</span>
                    </div>
                    <div className="h-4 w-px bg-white/10" />
                    <span className="text-[11px] font-mono text-white/30 uppercase tracking-widest">Global Ops Node TR_09</span>
                 </div>
              </div>
           </div>
        </div>

        {/* ── Product Grid ─────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-6 py-12">
          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              <motion.div
                layout
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
              >
                <AnimatePresence mode="popLayout">
                  {filtered.map((cat, i) => (
                    <ProductCard
                      key={cat.id}
                      cat={cat}
                      index={i}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-48 bg-[#0a1222]/30 backdrop-blur-xl border border-dashed border-white/5 rounded-[4rem] text-center shadow-2xl overflow-hidden relative group"
              >
                <div className="absolute inset-0 bg-gold-500/[0.01] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                   <div className="w-24 h-24 rounded-[2rem] border border-white/[0.06] bg-white/[0.02] flex items-center justify-center mx-auto mb-10 shadow-inner relative group-hover:scale-110 transition-transform duration-700">
                     <Search size={32} className="text-white/10 group-hover:text-gold-500/20 transition-colors" />
                   </div>
                   <h3 className="text-3xl font-black text-white/50 mb-4 tracking-tighter uppercase font-display">{t('products_page.empty_title')}</h3>
                   <p className="text-lg text-white/20 max-w-md mx-auto font-light leading-relaxed mb-16 italic font-serif">
                     {t('products_page.empty_desc')}
                   </p>
                   <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                      <button
                        onClick={() => { setQuery(''); setActiveSector(null) }}
                        className="px-10 py-5 rounded-2xl border border-white/10 text-[11px] font-black uppercase tracking-[0.3em] text-white/40 hover:text-white hover:border-white/30 transition-all shadow-xl"
                      >
                        Reset Terminal Channels
                      </button>
                      <Link
                        to="/contact"
                        className="px-10 py-5 rounded-2xl bg-gold-500 text-black text-[11px] font-black uppercase tracking-[0.3em] hover:bg-gold-400 transition-all shadow-[0_20px_50px_rgba(212,175,55,0.2)] hover:scale-105 active:scale-95"
                      >
                        Submit Custom Procurement RFQ
                      </Link>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* ── Trade Standards Strip ────────────────────────── */}
        <section className="border-t border-b border-white/[0.05] py-20 bg-white/[0.01] mt-32">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
              {[
                { icon: Shield, title: t('products_page.trade_standards.iso_title'), desc: t('products_page.trade_standards.iso_desc') },
                { icon: FileText, title: t('products_page.trade_standards.docs_title'), desc: t('products_page.trade_standards.docs_desc') },
                { icon: Globe, title: t('products_page.trade_standards.incoterms_title'), desc: t('products_page.trade_standards.incoterms_desc') },
                { icon: BarChart3, title: t('products_page.trade_standards.intel_title'), desc: t('products_page.trade_standards.intel_desc') },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex flex-col gap-6 p-8 rounded-[2rem] bg-white/[0.01] hover:bg-white/[0.03] transition-all border border-transparent hover:border-white/5 group/std">
                  <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/15 flex items-center justify-center shrink-0 group-hover/std:scale-110 transition-transform">
                    <Icon size={20} className="text-gold-500/70" />
                  </div>
                  <div>
                    <h4 className="text-[12px] font-black uppercase tracking-[0.3em] text-white/80 mb-3 group-hover/std:text-gold-500 transition-colors">{title}</h4>
                    <p className="text-sm text-white/30 leading-relaxed font-light">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ─────────────────────────────────────────── */}
        <section className="relative py-48 px-6 overflow-hidden">
          {/* Decorative */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] rounded-full blur-[200px]"
              style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(212,175,55,0.08) 0%, transparent 70%)' }}
            />
            <div className="absolute top-24 right-24 w-60 h-60 rounded-full border border-gold-500/[0.03] animate-pulse" />
            <div className="absolute bottom-24 left-24 w-80 h-80 rounded-full border border-white/[0.02]" />
          </div>

          <div className="relative max-w-5xl mx-auto text-center space-y-12">
            <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full border border-gold-500/20 bg-gold-950/10 backdrop-blur-xl">
              <TrendingUp size={14} className="text-gold-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500">{t('products_page.cta.badge')}</span>
            </div>
            <h2 className="font-display font-black text-[clamp(40px,7vw,100px)] leading-[1.1] tracking-tighter text-white mb-4 uppercase">
              <TextReveal>{t('products_page.cta.title1')}</TextReveal>{' '}
              <TextReveal
                delay={0.1}
                className="gradient-text-gold italic font-serif lowercase"
              >
                {t('products_page.cta.title2')}
              </TextReveal>
            </h2>
            <p className="text-lg md:text-xl text-white/25 max-w-2xl mx-auto leading-relaxed font-light italic font-serif">
              {t('products_page.cta.desc')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-10">
              <MagneticButton>
                <Link
                  to="/contact"
                  className="group inline-flex items-center gap-4 px-12 py-6 rounded-2xl text-black text-[12px] font-black uppercase tracking-[0.3em] transition-all hover:scale-105 active:scale-95 shadow-[0_20px_60px_rgba(212,175,55,0.25)] focus:ring-4 focus:ring-gold-400/30"
                  style={{ background: 'linear-gradient(135deg, #f2ea79, #d9981e, #a67e33)' }}
                >
                  {t('products_page.cta.submit_rfq')}
                  <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform duration-500" />
                </Link>
              </MagneticButton>
              <Link
                to="/services"
                className="group inline-flex items-center gap-4 px-12 py-6 rounded-2xl border border-white/[0.1] bg-white/[0.02] text-white/40 hover:text-white hover:border-white/30 text-[11px] font-black uppercase tracking-[0.3em] transition-all backdrop-blur-3xl"
              >
                {t('products_page.cta.our_services')}
              </Link>
            </div>
          </div>
        </section>

        {/* ── Footer Spacer ── */}
        <div className="h-20" />
      </div>
    </PageTransition>
  )
}
