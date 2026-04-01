import React, { useRef, useEffect, useState } from 'react';
import SEO from '@/components/SEO';
import { motion, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Building2,
  Globe2,
  ShieldCheck,
  ArrowRight,
  Sprout,
  Award,
  FileCheck,
  BadgeCheck,
  Anchor
} from 'lucide-react';
import { PRODUCT_CATEGORIES, STATS } from '../data/siteData';
import MagneticButton from '@/components/MagneticButton';
import TextReveal from '@/components/TextReveal';
import SupplyMap from '@/components/SupplyMap';
import MarketNews from '@/components/MarketNews';
import PartnersCarousel from '@/components/PartnersCarousel';
import ProductCard from '@/components/ProductCard';

const CERTIFICATIONS = [
  { label: 'SGS Certified', Icon: ShieldCheck },
  { label: 'ISO 9001:2015', Icon: Award },
  { label: 'Incoterms 2020', Icon: Globe2 },
  { label: 'UCP 600 Compliant', Icon: FileCheck },
  { label: 'Intertek Approved', Icon: BadgeCheck },
  { label: 'Port Authority Registered', Icon: Anchor },
];

const TESTIMONIALS = [
  {
    quote: "Trilogy's sourcing network gave us access to urea pricing 12% below our previous supplier, with identical SGS certification. Delivery to Aqaba was on schedule — quarter after quarter.",
    name: 'Khalid Al-Mansoori',
    role: 'Head of Procurement',
    company: 'Al Mansoori Group',
  },
  {
    quote: "Their structured LC handling removed the financing friction we'd experienced with other traders. The team understood UCP 600 better than our own bank's trade desk.",
    name: 'Rania Haddad',
    role: 'CFO',
    company: 'Haddad Industrial Co.',
  },
  {
    quote: "We needed 800 MT of steel rebar for a government project on a tight deadline. Trilogy sourced, certified, and delivered to site within three weeks. Exceptional execution.",
    name: 'Omar Basim',
    role: 'Project Director',
    company: 'Basim Infrastructure',
  },
];

// ─── useCountUp Hook ───────────────────────────────────────
function useCountUp(target: number, inView: boolean, duration = 2000) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target, duration]);
  return count;
}

function StatCounter({ value }: { value: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const numericMatch = value.match(/(\d+)/);
  const numeric = numericMatch ? parseInt(numericMatch[1], 10) : 0;
  const suffix = value.replace(/\d+/, '');
  const count = useCountUp(numeric, inView);
  return <span ref={ref}>{count}{suffix}</span>;
}

// ─── Icon Mapping ──────────────────────────────────────────
// iconMap moved to src/components/ProductCard.tsx

// ProductCard moved to src/components/ProductCard.tsx

const Home: React.FC = () => {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });
  
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  
  // Antigravity parallax & perspective transforms
  const backgroundY = useTransform(smoothProgress, [0, 1], ['0%', '15%']);
  const contentPerspective = useTransform(smoothProgress, [0, 0.5], ['1000px', '2200px']);
  const lineDraw = useTransform(smoothProgress, [0.3, 0.8], [0, 1]);

  return (
    <PageTransition>
    <div ref={containerRef} className="relative overflow-hidden font-sans">
      <SEO description="Trilogy Trading LLC connects MENA buyers with world-class suppliers of fertilizers, metals, energy products, and construction materials." path="/" />
      {/* 🧾 Design Spells: Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-500 via-gold-200 to-gold-600 z-[100] origin-left"
        style={{ scaleX: smoothProgress }}
      />

      {/* 🔮 Antigravity Noise Overlay */}
      <div 
        className="pointer-events-none fixed inset-0 z-[100] h-full w-full opacity-[0.035] mix-blend-screen" 
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}
      />

      {/* 🔮 Antigravity Background Mesh */}
      <motion.div 
        style={{ y: backgroundY }}
        className="fixed inset-0 pointer-events-none opacity-40 mix-blend-screen overflow-hidden"
      >
        <motion.div 
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.15),transparent_60%)] blur-[80px]" 
        />
        <motion.div 
          animate={{ rotate: -360, scale: [1, 1.2, 1] }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
          className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle_at_center,rgba(30,41,59,0.5),transparent_60%)] blur-[80px]" 
        />
      </motion.div>

      <main className="relative z-10 pt-32 pb-20">
        
        {/* ─── Hero Section ──────────────────────────────────── */}
        <section className="max-w-7xl mx-auto px-6 mb-32">
          <div className="flex flex-col items-center text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full border border-gold-500/20 bg-gold-500/[0.04] mb-12 shadow-[0_0_24px_rgba(212,175,55,0.06)]"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-gold-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-[0.3em] font-semibold text-gold-200/60 font-mono">
                <TextReveal>{t('home.hero.badge', 'Dubai Headquartered • Global Reach')}</TextReveal>
              </span>
            </motion.div>

            <h1 className="text-4xl md:text-6xl lg:text-[6.5rem] font-bold tracking-tight leading-[0.9] mb-10 max-w-5xl text-center mx-auto">
              <TextReveal delay={0.2} className="text-white opacity-95">{t('home.hero.title1')}</TextReveal>
              <motion.span
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="bg-gradient-to-r from-gold-100 via-gold-400 to-gold-200 bg-clip-text text-transparent italic font-serif py-4 px-2 pb-6 inline-block"
              >
                {t('home.hero.title2')}
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="max-w-2xl text-lg md:text-xl text-slate-400 font-light leading-relaxed mb-16"
            >
              {t('home.hero.subtitle')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-6 mb-24"
            >
              <MagneticButton className="relative px-12 py-6 rounded-2xl overflow-hidden group">
                <Link to="/products" className="relative flex items-center gap-3">
                  <div className="absolute inset-0 bg-gold-500 group-hover:bg-gold-400 transition-colors duration-500 rounded-2xl" />
                  <span className="relative z-10 text-black font-black tracking-[0.2em] flex items-center gap-3 uppercase text-[11px]">
                    {t('home.hero.cta_products')} <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
                  </span>
                </Link>
              </MagneticButton>
              <Link
                to="/contact"
                className="relative overflow-hidden px-12 py-6 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md transition-all duration-500 group focus:outline-none inline-flex items-center justify-center"
              >
                <div className="absolute inset-0 bg-gold-400/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] rounded-2xl" />
                <span className="relative z-10 text-white/60 font-bold tracking-[0.2em] uppercase text-[11px] group-hover:text-gold-200 transition-colors duration-500">{t('home.hero.cta_quote')}</span>
              </Link>
            </motion.div>

            <div className="flex flex-wrap justify-center gap-8 text-[10px] font-black tracking-[0.25em] text-white/20 uppercase">
              <span className="flex items-center gap-2.5 hover:text-gold-500/70 transition-colors duration-300 cursor-default"><ShieldCheck size={14} className="text-gold-500/40" /> {t('home.hero.trust1')}</span>
              <span className="text-white/[0.06]">·</span>
              <span className="flex items-center gap-2.5 hover:text-gold-500/70 transition-colors duration-300 cursor-default"><Globe2 size={14} className="text-gold-500/40" /> {t('home.hero.trust2')}</span>
              <span className="text-white/[0.06]">·</span>
              <span className="flex items-center gap-2.5 hover:text-gold-500/70 transition-colors duration-300 cursor-default"><Building2 size={14} className="text-gold-500/40" /> {t('home.hero.trust3')}</span>
            </div>
          </div>
        </section>

        {/* ─── Business Metrics (Floating Glass) ──────────────── */}
        <section className="relative px-6 -mb-20 z-20">
          <motion.div 
            initial={{ opacity: 0, y: 80, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ margin: "-100px", once: true }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ perspective: contentPerspective }}
            className="group max-w-6xl mx-auto relative rounded-[2.5rem]"
          >
            {/* Spinning gradient border spell */}
            <div className="absolute -inset-0.5 rounded-[2.5rem] bg-gradient-to-r from-gold-500/0 via-gold-500/40 to-gold-500/0 opacity-0 group-hover:opacity-100 blur transition-opacity duration-1000 group-hover:duration-300" />
            
            <div className="relative backdrop-blur-3xl bg-slate-900/50 border border-white/10 shadow-[0_60px_120px_rgba(0,0,0,0.6)] p-8 md:p-16 rounded-[2.5rem] overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.1),transparent_50%)] pointer-events-none" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-12 text-center relative z-10">
                {STATS.map((stat, idx) => (
                  <div key={idx} className="space-y-4">
                    <motion.span 
                      initial={{ opacity: 0, rotateX: 90 }}
                      whileInView={{ opacity: 1, rotateX: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1, duration: 1 }}
                      className="block text-5xl md:text-6xl font-bold text-white drop-shadow-[0_4px_16px_rgba(255,191,0,0.15)]"
                    >
                      <StatCounter value={stat.value} />
                    </motion.span>
                    <span className="block text-[10px] uppercase tracking-[0.3em] font-black text-slate-400 group-hover:text-gold-500 transition-colors">{t(`stats.${['years','countries','projects','satisfaction'][idx]}`, stat.label)}</span>
                  </div>
                ))}
                {/* Decorative separator lines */}
                <div className="absolute top-1/2 left-1/4 h-8 w-px bg-white/5 -translate-y-1/2 hidden lg:block" />
                <div className="absolute top-1/2 left-1/2 h-8 w-px bg-white/5 -translate-y-1/2 hidden lg:block" />
                <div className="absolute top-1/2 left-3/4 h-8 w-px bg-white/5 -translate-y-1/2 hidden lg:block" />
              </div>
            </div>
          </motion.div>
        </section>

        {/* ─── Certifications & Trust Strip ──────────────────── */}
        <section className="relative py-16 bg-[#05070a] border-y border-white/[0.04]">
          <div className="max-w-6xl mx-auto px-6">
            <p className="text-center text-[9px] font-black uppercase tracking-[0.35em] text-white/20 mb-10">
              {t('home.certifications_strip')}
            </p>
            <div className="flex flex-wrap justify-center items-center gap-6 md:gap-12">
              {CERTIFICATIONS.map((cert) => (
                <motion.div
                  key={cert.label}
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center gap-3 px-6 py-3 rounded-full border border-white/[0.06] bg-white/[0.02] hover:border-gold-500/20 hover:bg-gold-500/[0.03] transition-all duration-300 cursor-default"
                >
                  <cert.Icon size={14} className="text-gold-500/60" />
                  <span className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em]">{cert.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Supply Chain Map ────────────────────────────────── */}
        <section className="py-32 bg-[#05070a]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
              <div className="space-y-4">
                <h2 className="text-4xl md:text-6xl font-bold tracking-tighter flex items-center gap-4 flex-wrap">
                  <TextReveal>{t('home.sourcing_map.title1')}</TextReveal>
                  <TextReveal delay={0.2} className="text-gold-500 font-serif italic">{t('home.sourcing_map.title2')}</TextReveal>
                </h2>
                <p className="text-slate-400 max-w-lg text-lg font-light">
                  {t('home.sourcing_map.subtitle')}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-white/20">
                <span className="w-3 h-3 rounded-full bg-gold-500 inline-block" /> {t('home.sourcing_map.hub_label')}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="min-h-[200px]">
                <SupplyMap />
              </div>
            </motion.div>
          </div>
        </section>

        {/* ─── Partners Carousel ───────────────────────────────── */}
        <PartnersCarousel />

        {/* ─── Product Portfolio (Isometric Experience) ────────── */}
        <section className="bg-slate-950 pt-56 pb-32 relative">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-12">
              <div className="space-y-6">
                <h2 className="text-5xl md:text-7xl font-bold tracking-tighter flex items-center gap-4 flex-wrap">
                  <TextReveal>{t('home.products_section.title1')}</TextReveal>
                  <TextReveal delay={0.2} className="text-gold-500 italic font-serif">{t('home.products_section.title2')}</TextReveal>
                </h2>
                <p className="text-slate-400 max-w-xl text-xl font-light">
                  {t('home.products_section.subtitle')}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {PRODUCT_CATEGORIES.slice(0, 3).map((product, idx) => (
                <ProductCard key={product.id} cat={product} index={idx} />
              ))}
            </div>
          </div>
        </section>

        {/* ─── Testimonials ──────────────────────────────────── */}
        <section className="py-32 bg-[#05070a]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-20">
              <h2 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 flex items-center justify-center gap-4 flex-wrap">
                <TextReveal>{t('home.testimonials.title1')}</TextReveal>
                <TextReveal delay={0.2} className="text-gold-500 font-serif italic">{t('home.testimonials.title2')}</TextReveal>
              </h2>
              <p className="text-slate-500 max-w-xl mx-auto text-lg font-light">
                {t('home.testimonials.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {TESTIMONIALS.map((t, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ delay: idx * 0.12, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative p-10 rounded-[2rem] glass-premium border border-white/[0.06] hover:border-gold-500/20 transition-all duration-700 overflow-hidden"
                >
                  <div className="noise-overlay" />
                  {/* Quote mark ornament */}
                  <div className="absolute top-10 right-10 text-8xl font-serif text-gold-500/5 leading-none select-none italic">"</div>
                  
                  <p className="text-white/60 text-lg leading-relaxed font-light mb-10 italic relative z-10">
                    {t.quote}
                  </p>
                  <div className="flex items-center gap-5 pt-8 border-t border-white/[0.05] relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-500/20 to-gold-900/20 border border-gold-500/20 flex items-center justify-center text-gold-400 font-black text-lg shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white font-bold text-[15px]">{t.name}</p>
                      <p className="text-gold-500/40 text-[10px] uppercase tracking-[0.25em] font-black">{t.role} · {t.company}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Institutional Process (Scroll Narrative) ────────── */}
        <section className="relative py-48 bg-[#05070a] group/process">
          {/* Scroll Narrative Thread */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5 hidden lg:block">
            <motion.div 
              style={{ scaleY: lineDraw }}
              className="w-full h-full bg-gradient-to-b from-gold-500 via-gold-200 to-gold-500 origin-top shadow-[0_0_15px_rgba(245,158,11,0.5)]"
            />
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="text-center mb-40">
              <h2 className="text-5xl md:text-8xl font-bold tracking-tighter mb-8 flex items-center justify-center gap-4 flex-wrap">
                <TextReveal>{t('home.trade_cycle.title1')}</TextReveal>
                <TextReveal delay={0.2} className="text-gold-500 font-serif italic pb-4">{t('home.trade_cycle.title2')}</TextReveal>
              </h2>
              <p className="text-slate-500 max-w-2xl mx-auto text-xl font-light">
                {t('home.trade_cycle.subtitle')}
              </p>
            </div>

            <div className="space-y-32">
              {[
                { titleKey: 'home.trade_cycle.stage1_title', descKey: 'home.trade_cycle.stage1_desc', align: 'left', icon: Sprout },
                { titleKey: 'home.trade_cycle.stage2_title', descKey: 'home.trade_cycle.stage2_desc', align: 'right', icon: ShieldCheck },
                { titleKey: 'home.trade_cycle.stage3_title', descKey: 'home.trade_cycle.stage3_desc', align: 'left', icon: Anchor }
              ].map((step, i) => {
                const stepRef = useRef(null);
                const isInView = useInView(stepRef, { once: true, margin: "-100px" });
                
                return (
                  <div key={i} ref={stepRef} className={`flex flex-col lg:flex-row items-center gap-12 lg:gap-32 ${step.align === 'right' ? 'lg:flex-row-reverse' : ''}`}>
                    <motion.div 
                      initial={{ opacity: 0, x: step.align === 'left' ? -50 : 50 }}
                      animate={isInView ? { opacity: 1, x: 0 } : {}}
                      transition={{ duration: 0.8 }}
                      className="flex-1 space-y-6"
                    >
                      <div className="flex items-center gap-4 text-gold-500">
                        <span className="text-sm font-mono tracking-[0.3em]">STAGE 0{i+1}</span>
                        <div className="h-px w-12 bg-gold-500/30" />
                      </div>
                      <h3 className="text-4xl md:text-5xl font-bold uppercase tracking-tighter text-balance">{t(step.titleKey)}</h3>
                      <p className="text-slate-400 text-lg leading-relaxed font-light text-pretty">{t(step.descKey)}</p>
                    </motion.div>
                    
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={isInView ? { scale: 1, opacity: 1 } : {}}
                      className="w-32 h-32 lg:w-48 lg:h-48 rounded-full border border-gold-500/20 bg-slate-900/40 backdrop-blur-xl flex items-center justify-center relative shadow-2xl"
                    >
                      <div className="absolute inset-0 rounded-full bg-gold-500/5 animate-ping opacity-20" />
                      <step.icon size={48} className="text-gold-500" />
                    </motion.div>
                    
                    <div className="flex-1 hidden lg:block" />
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ─── Market Intelligence Feed ──────────────────────── */}
        <MarketNews />

        {/* ─── Final CTA Section ──────────────────────────────── */}
        <section className="relative py-48 overflow-hidden rounded-t-[4rem] bg-gradient-to-b from-slate-900 to-[#05070a] border-t border-white/5">
           <div className="absolute inset-0 pointer-events-none overflow-hidden mix-blend-screen">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-[radial-gradient(100%_100%_at_50%_50%,rgba(212,175,55,0.08)_0%,transparent_100%)] blur-[80px]" />
           </div>

           <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="space-y-12"
              >
                <h2 className="text-5xl md:text-8xl font-bold tracking-tighter leading-none flex items-center justify-center gap-4 flex-wrap pb-4">
                  <TextReveal>{t('home.cta.title')}</TextReveal>
                </h2>
                <p className="text-slate-400 text-xl md:text-2xl font-light leading-relaxed max-w-2xl mx-auto">
                  {t('home.cta.subtitle')}
                </p>
                <div className="pt-8">
                  <Link to="/contact">
                    <MagneticButton className="px-16 py-8 rounded-full bg-white text-black font-black uppercase text-sm tracking-[0.3em] hover:bg-gold-400 transition-colors shadow-[0_20px_60px_rgba(255,255,255,0.1)]">
                      {t('home.cta.button')}
                    </MagneticButton>
                  </Link>
                </div>
              </motion.div>
           </div>
        </section>

      </main>
    </div>
    </PageTransition>
  );
};

export default Home;
