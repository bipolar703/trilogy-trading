import React, { useRef } from 'react';
import SEO from '@/components/SEO';
import SilentBoundary from '@/components/SilentBoundary';
import { motion, useScroll, useTransform } from 'framer-motion';
import PageTransition from '@/components/PageTransition';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  Globe2,
  ShieldCheck,
  Sprout,
  Award,
  FileCheck,
  BadgeCheck,
  Anchor,
  ArrowRight,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/siteData';
import MagneticButton from '@/components/MagneticButton';
import TextReveal from '@/components/TextReveal';
const SupplyMap = React.lazy(() => import('@/components/SupplyMap'));
import CinematicHero from '@/components/CinematicHero';
const TrilogyHeroVideo = React.lazy(() => import('@/components/TrilogyHeroVideo'));
const MarketNews = React.lazy(() => import('@/components/MarketNews'));
const PartnersCarousel = React.lazy(() => import('@/components/PartnersCarousel'));
import { useStructuredData } from '@/hooks/useStructuredData';

const CERTIFICATIONS = [
  { label: 'SGS Certified', Icon: ShieldCheck },
  { label: 'ISO 9001:2015', Icon: Award },
  { label: 'Incoterms 2020', Icon: Globe2 },
  { label: 'UCP 600 Compliant', Icon: FileCheck },
  { label: 'Intertek Approved', Icon: BadgeCheck },
  { label: 'Port Authority Registered', Icon: Anchor },
];

type Testimonial = { quote: string; name: string; role: string; company: string };



const Home: React.FC = () => {
  useStructuredData('/');
  const { t } = useTranslation();
  const testimonialsRaw = t('home.testimonials.items', { returnObjects: true })
  const TESTIMONIALS: Testimonial[] = Array.isArray(testimonialsRaw) ? testimonialsRaw : []
  const fertItemsRaw = t('products.fertilizers.items', { returnObjects: true })
  const fertItems: string[] = Array.isArray(fertItemsRaw) ? fertItemsRaw : []
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // useSpring on scrollYProgress runs a spring computation on every scroll frame —
  // noticeable CPU cost on mobile with no perceptible benefit over the raw value.
  const lineDraw = useTransform(scrollYProgress, [0.3, 0.8], [0, 1]);

  return (
    <PageTransition>
    <div ref={containerRef} className="relative overflow-hidden font-sans">
      <SEO
        description="Trilogy Trading LLC is a Jordan-based B2B commodity trading company founded in 2009, supplying phosphates, fertilizers, metals, energy products, and construction materials to buyers across MENA and globally. SGS and Intertek certified."
        path="/"
        dateModified="2025-01-15"
      />
      {/* Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-500 via-gold-200 to-gold-600 z-[100] origin-left"
        style={{ scaleX: scrollYProgress }}
      />


      {/* Background Mesh — hidden on mobile: blur-[80px] + mix-blend-screen
          forces expensive GPU filter compositing on every paint/scroll frame. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen overflow-hidden hidden md:block"
      >
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-[radial-gradient(circle_at_center,var(--gold-15),transparent_60%)] blur-[80px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-[radial-gradient(circle_at_center,rgba(30,41,59,0.5),transparent_60%)] blur-[80px]" />
      </div>

      <main className="relative z-10 pb-20">

        {/* ─── Cinematic Hero + Remotion Video Background ────── */}
        <div className="relative min-h-screen">
          {/* Remotion video — full-bleed background */}
          <div className="absolute inset-0 z-0">
            <SilentBoundary>
              <React.Suspense fallback={<div className="absolute inset-0 bg-navy-950" />}>
                <TrilogyHeroVideo />
              </React.Suspense>
            </SilentBoundary>
          </div>
          {/* Dark overlay so hero UI stays readable */}
          <div className="absolute inset-0 z-[1] bg-navy-950/60 pointer-events-none" />
          {/* CinematicHero UI on top */}
          <div className="relative z-[2]">
            <CinematicHero />
          </div>
        </div>

        {/* ─── Editorial Callout ───────────────────────────────── */}
        <section aria-label="Client reach and market presence" className="relative z-20 bg-navy-900 border-t border-b border-white/[0.04] py-16">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <motion.blockquote
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="font-serif font-light text-white/70 leading-[1.5] tracking-tight"
                style={{ fontSize: 'clamp(1.35rem, 3vw, 2.5rem)' }}>
                {t('home.editorial.serving')}{' '}
                <span className="text-gold-400 font-black not-italic">{t('home.editorial.clients')}</span>{' '}
                {t('home.editorial.middle')}{' '}
                <span className="text-white/70">{t('home.editorial.suffix')}</span>
              </p>
            </motion.blockquote>
          </div>
        </section>

        {/* ─── GEO: Company description — answer-ready for AI citation ─── */}
        <section aria-label="About Trilogy Trading LLC" className="relative bg-navy-900 border-b border-white/[0.04] py-10">
          <div className="max-w-4xl mx-auto px-6">
            <p className="text-white/65 text-base leading-relaxed font-light text-center">
              <strong className="text-white/75 font-semibold">Trilogy Trading LLC</strong>{' '}
              is a Jordan-based <abbr title="Business-to-Business">B2B</abbr> commodity trading
              company supplying phosphates, fertilizers, metals, energy commodities, and agricultural
              goods to buyers across the{' '}
              <abbr title="Middle East and North Africa">MENA</abbr> region and globally. Founded in
              Amman, Jordan in 2009, we source directly from producers including{' '}
              <abbr title="Jordan Phosphate Mines Company">JPMC</abbr> and{' '}
              <abbr title="Gujarat Narmada Valley Fertilizers and Chemicals">GNFC</abbr> and have
              completed 500+ contracts across 30+ countries since 2009. All shipments carry full{' '}
              <abbr title="Certificate of Analysis">COA</abbr> documentation and third-party
              inspection by <abbr title="Société Générale de Surveillance">SGS</abbr> or Intertek.
            </p>
          </div>
        </section>

        {/* ─── Certifications & Trust Strip ──────────────────── */}
        <section aria-label="Quality certifications and compliance standards" className="relative py-10 bg-navy-950 border-b border-white/[0.04]">
          <div className="max-w-6xl mx-auto px-6">
            <p className="text-center text-[0.6875rem] font-black uppercase tracking-[0.45em] text-white/60 mb-8">
              {t('home.certifications_strip')}
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
              {CERTIFICATIONS.map((cert) => (
                // Pure CSS hover — motion.div whileHover fires on tap in some
                // Framer Motion versions (pointerenter ≈ touchstart), causing a
                // flash-of-scale on mobile. CSS :hover only fires on pointer devices.
                <div
                  key={cert.label}
                  className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl border border-white/[0.07] bg-navy-900 hover:border-gold-400/25 hover:bg-gold-400/[0.03] hover:scale-[1.04] transition duration-300 cursor-default"
                >
                  <cert.Icon size={12} className="text-gold-400/70 flex-shrink-0" />
                  <span className="text-xs font-black text-white/60 uppercase tracking-[0.25em]">{cert.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Supply Chain Map ────────────────────────────────── */}
        <section aria-label="Global sourcing network — 40+ origin countries" className="py-32 bg-navy-950 section-lazy">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
              <div className="space-y-3">
                <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-3">
                  {t('home.sourcing_map.eyebrow')}
                </span>
                <h2 className="text-4xl md:text-6xl font-black tracking-tight flex items-center gap-4 flex-wrap">
                  <TextReveal>{t('home.sourcing_map.title1')}</TextReveal>
                  <TextReveal delay={0.2} className="text-gold-400 font-serif italic">{t('home.sourcing_map.title2')}</TextReveal>
                </h2>
                <p className="text-white/65 max-w-lg text-lg font-light mt-4">
                  {t('home.sourcing_map.subtitle')}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/65">
                <span className="w-3 h-3 rounded-full bg-gold-400 inline-block" /> {t('home.sourcing_map.hub_label')}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              style={{ minHeight: 340 }}
            >
              <React.Suspense fallback={<div className="min-h-[340px] flex items-center justify-center"><div className="w-6 h-6 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" /></div>}>
                <div className="min-h-[340px]">
                  <SupplyMap />
                </div>
              </React.Suspense>
            </motion.div>
          </div>
        </section>

        {/* ─── Partners Carousel ───────────────────────────────── */}
        <div className="section-lazy"><React.Suspense fallback={null}><PartnersCarousel /></React.Suspense></div>

        {/* ─── Product Portfolio ────────── */}
        <section aria-label="Commodity product portfolio — fertilizers, metals, construction, energy, SRF, sulphur" className="bg-navy-950 pt-32 pb-32 relative section-lazy">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-12">
              <div className="space-y-3">
                <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-3">
                  {t('home.products_section.eyebrow')}
                </span>
                <h2 className="text-5xl md:text-7xl font-black tracking-tight flex items-center gap-4 flex-wrap">
                  <TextReveal>{t('home.products_section.title1')}</TextReveal>
                  <TextReveal delay={0.2} className="text-gold-400 italic font-serif">{t('home.products_section.title2')}</TextReveal>
                </h2>
                <p className="text-white/65 max-w-xl text-xl font-light mt-4">
                  {t('home.products_section.subtitle')}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* ── Row 1: Fertilizers (featured 2-col) + Metals ── */}
              <Link
                to="/products/fertilizers"
                className="group md:col-span-2 relative overflow-hidden rounded-2xl min-h-[320px] flex flex-col justify-between p-10 border border-white/[0.05] hover:border-emerald-500/20 transition-[border-color] duration-500"
                style={{ background: 'linear-gradient(145deg, #040e09 0%, #060f0b 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.09]"
                  style={{ background: 'radial-gradient(ellipse at 15% 45%, rgba(52,211,153,1) 0%, transparent 55%)' }} />
                <div className="relative z-10">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-emerald-400/50 block mb-6">{t('home.products_section.sector_agriculture')}</span>
                  <h3 className="font-black text-white tracking-tight leading-[0.9] mb-4"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}>
                    {t('products.fertilizers.title')}
                  </h3>
                  <p className="text-white/65 font-light text-base max-w-sm leading-relaxed mb-6">
                    {t('products.fertilizers.subtitle')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {fertItems.slice(0, 4).map(item => (
                      <span key={item} className="text-[0.6875rem] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-lg border border-emerald-500/15 text-emerald-400/60 bg-emerald-500/[0.04]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-8 mt-6 border-t border-white/[0.05]">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_explore')}</span>
                  <ArrowRight size={16} className="text-emerald-400/40 group-hover:text-emerald-400 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              <Link
                to="/products/metals"
                className="group relative overflow-hidden rounded-2xl min-h-[320px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-blue-500/20 transition-[border-color] duration-500"
                style={{ background: 'linear-gradient(145deg, #040810 0%, #060c1a 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
                  style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(96,165,250,1) 0%, transparent 55%)' }} />
                <div className="absolute inset-0 opacity-[0.025] pointer-events-none"
                  style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
                <div className="relative z-10">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-blue-400/50 block mb-4">{t('home.products_section.sector_metals')}</span>
                  <h3 className="text-3xl font-black text-white tracking-tight leading-[0.92] mb-3">
                    {t('products.metals.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm leading-relaxed">
                    {t('products.metals.subtitle')}
                  </p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-6 mt-4 border-t border-white/[0.05]">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_specs')}</span>
                  <ArrowRight size={14} className="text-blue-400/30 group-hover:text-blue-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              {/* ── Row 2: Construction + Energy + SRF ── */}
              <Link
                to="/products/construction"
                className="group relative overflow-hidden rounded-2xl min-h-[240px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-amber-500/20 transition-[border-color] duration-500"
                style={{ background: 'linear-gradient(145deg, #0d0906 0%, #130c07 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
                  style={{ background: 'radial-gradient(ellipse at 25% 75%, rgba(245,158,11,1) 0%, transparent 55%)' }} />
                <div className="relative z-10">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-amber-400/50 block mb-4">{t('home.products_section.sector_construction')}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight leading-[0.95] mb-2">
                    {t('products.construction.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm">{t('products.construction.subtitle')}</p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-5 mt-4 border-t border-white/[0.05]">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_enquire')}</span>
                  <ArrowRight size={14} className="text-amber-400/30 group-hover:text-amber-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              <Link
                to="/products/energy"
                className="group relative overflow-hidden rounded-2xl min-h-[240px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-yellow-500/20 transition-[border-color] duration-500"
                style={{ background: 'linear-gradient(145deg, #0c0b03 0%, #120f04 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
                  style={{ background: 'radial-gradient(ellipse at 70% 25%, rgba(234,179,8,1) 0%, transparent 50%)' }} />
                <div className="relative z-10">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-yellow-400/50 block mb-4">{t('home.products_section.sector_energy')}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight leading-[0.95] mb-2">
                    {t('products.energy.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm">{t('products.energy.subtitle')}</p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-5 mt-4 border-t border-white/[0.05]">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_enquire')}</span>
                  <ArrowRight size={14} className="text-yellow-400/30 group-hover:text-yellow-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              <Link
                to="/products/srf"
                className="group relative overflow-hidden rounded-2xl min-h-[240px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-teal-500/20 transition-[border-color] duration-500"
                style={{ background: 'linear-gradient(145deg, #030c0d 0%, #060f10 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
                  style={{ background: 'radial-gradient(ellipse at 55% 80%, rgba(20,184,166,1) 0%, transparent 55%)' }} />
                <div className="relative z-10">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-teal-400/50 block mb-4">{t('home.products_section.sector_srf')}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight leading-[0.95] mb-2">
                    {t('products.srf.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm">{t('products.srf.subtitle')}</p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-5 mt-4 border-t border-white/[0.05]">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_enquire')}</span>
                  <ArrowRight size={14} className="text-teal-400/30 group-hover:text-teal-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              {/* ── Row 3: Sulphur — full-width editorial banner ── */}
              <Link
                to="/products/sulphur"
                className="group md:col-span-3 relative overflow-hidden rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 p-10 md:px-14 md:py-12 border border-gold-400/15 hover:border-gold-400/35 transition-[border-color] duration-500"
                style={{ background: 'linear-gradient(135deg, #0c0a02 0%, #100d03 45%, #0a0900 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute right-0 top-0 w-[45%] h-full opacity-[0.07]"
                    style={{ background: 'radial-gradient(ellipse at 85% 50%, #d4af37 0%, transparent 60%)' }} />
                </div>
                <div className="relative z-10 flex-1">
                  <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/50 block mb-4">{t('home.products_section.sector_sulphur')}</span>
                  <h3 className="font-black text-white tracking-tight leading-[0.9] mb-3"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3.75rem)' }}>
                    {t('products.sulphur.title')}
                  </h3>
                  <p className="text-white/60 font-light text-base max-w-xs">{t('products.sulphur.subtitle')}</p>
                </div>
                <div className="relative z-10 flex flex-wrap gap-x-8 gap-y-3">
                  {PRODUCT_CATEGORIES[5].items.map(item => (
                    <span key={item} className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-gold-400/55">{item}</span>
                  ))}
                </div>
                <div className="relative z-10 shrink-0">
                  <span className="flex items-center gap-3 text-[0.6875rem] font-black uppercase tracking-[0.3em] text-gold-400/55 group-hover:text-gold-400 transition-colors duration-300">
                    {t('home.products_section.action_quote')}
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </div>
              </Link>

            </div>
          </div>
        </section>

        {/* ─── Testimonials ──────────────────────────────────── */}
        <section aria-label="Client testimonials and trade outcomes" className="py-32 bg-navy-900 section-lazy">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-20">
              <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-3">
                {t('home.testimonials.eyebrow')}
              </span>
              <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6 flex items-center justify-center gap-4 flex-wrap">
                <TextReveal>{t('home.testimonials.title1')}</TextReveal>
                <TextReveal delay={0.2} className="text-gold-400 font-serif italic">{t('home.testimonials.title2')}</TextReveal>
              </h2>
              <p className="text-white/65 max-w-xl mx-auto text-lg font-light">
                {t('home.testimonials.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              {/* ── Featured testimonial — 2 of 3 columns ── */}
              {TESTIMONIALS[0] && (
                <motion.article
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="group md:col-span-2 relative flex flex-col justify-between p-10 md:p-12 bg-navy-950 rounded-2xl border border-white/[0.06] hover:border-gold-400/20 transition-[border-color] duration-500 overflow-hidden"
                >
                  {/* Decorative large quote — typographic, not boxed */}
                  <div aria-hidden="true" className="font-serif text-gold-400/15 leading-none select-none mb-2"
                    style={{ fontSize: 'clamp(80px, 12vw, 140px)', lineHeight: 0.8 }}>
                    "
                  </div>

                  <blockquote className="flex-1 mt-6 mb-10">
                    <p className="text-white/75 text-base md:text-lg leading-[1.85] font-light max-w-2xl">
                      {TESTIMONIALS[0].quote}
                    </p>
                  </blockquote>

                  <div className="flex items-center gap-4 pt-6 border-t border-white/[0.05]">
                    <div
                      className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-base transition-transform duration-500 group-hover:scale-105"
                      style={{ background: 'linear-gradient(135deg, var(--gold-15), var(--gold-05))', border: '1px solid var(--gold-20)' }}
                    >
                      <span className="text-gold-400/80">{TESTIMONIALS[0].name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-white/80 font-black text-xs uppercase tracking-[0.08em]">{TESTIMONIALS[0].name}</p>
                      <p className="text-gold-400/55 text-[0.6875rem] uppercase tracking-[0.25em] font-black mt-0.5">{TESTIMONIALS[0].role} · {TESTIMONIALS[0].company}</p>
                    </div>
                  </div>

                  <div aria-hidden="true" className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{ boxShadow: 'inset 0 0 80px var(--gold-04)' }} />
                </motion.article>
              )}

              {/* ── Compact testimonials — stacked in column 3 ── */}
              <div className="flex flex-col gap-5">
                {TESTIMONIALS.slice(1, 3).map((testimonial, i) => (
                  <motion.article
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ delay: (i + 1) * 0.14, duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="group relative flex-1 flex flex-col p-6 bg-navy-950 rounded-2xl border border-white/[0.06] hover:border-gold-400/20 transition-[border-color] duration-500 overflow-hidden"
                  >
                    <div className="w-7 h-7 rounded-lg bg-gold-400/[0.08] border border-gold-400/[0.15] flex items-center justify-center mb-4 shrink-0">
                      <span aria-hidden="true" className="text-gold-400 font-serif text-base leading-none">"</span>
                    </div>

                    <blockquote className="flex-1 mb-5">
                      <p className="text-white/65 text-sm leading-[1.75]">{testimonial.quote}</p>
                    </blockquote>

                    <div className="flex items-center gap-3 pt-4 border-t border-white/[0.05]">
                      <div
                        className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-xs"
                        style={{ background: 'linear-gradient(135deg, var(--gold-15), var(--gold-05))', border: '1px solid var(--gold-20)' }}
                      >
                        <span className="text-gold-400/80">{testimonial.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="text-white/80 font-black text-[0.6875rem] uppercase tracking-[0.08em]">{testimonial.name}</p>
                        <p className="text-gold-400/55 text-[0.6875rem] uppercase tracking-[0.2em] font-black mt-0.5">{testimonial.role} · {testimonial.company}</p>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>

            </div>
          </div>
        </section>

        {/* ─── Institutional Process ────────── */}
        <section aria-label="How we operate — three-stage trade cycle" className="relative py-32 bg-navy-950 group/process section-lazy">
          {/* Scroll Narrative Thread */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5 hidden lg:block">
            <motion.div
              style={{ scaleY: lineDraw }}
              className="w-full h-full bg-gradient-to-b from-[#d4af37] via-[#e8c84a] to-[#d4af37] origin-top shadow-[0_0_15px_rgba(212,175,55,0.5)]"
            />
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="text-center mb-24">
              <span aria-hidden="true" className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-3">
                {t('home.trade_cycle.eyebrow')}
              </span>
              <h2 className="text-5xl md:text-7xl font-black tracking-tight mb-6 flex items-center justify-center gap-4 flex-wrap">
                <TextReveal>{t('home.trade_cycle.title1')}</TextReveal>
                <TextReveal delay={0.2} className="text-gold-400 font-serif italic pb-2">{t('home.trade_cycle.title2')}</TextReveal>
              </h2>
              <p className="text-white/65 max-w-2xl mx-auto text-xl font-light">
                {t('home.trade_cycle.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { titleKey: 'home.trade_cycle.stage1_title', descKey: 'home.trade_cycle.stage1_desc', icon: Sprout,      accent: '16,185,129',  credentialKey: 'home.trade_cycle.credential1' },
                { titleKey: 'home.trade_cycle.stage2_title', descKey: 'home.trade_cycle.stage2_desc', icon: ShieldCheck, accent: '212,175,55',  credentialKey: 'home.trade_cycle.credential2' },
                { titleKey: 'home.trade_cycle.stage3_title', descKey: 'home.trade_cycle.stage3_desc', icon: Anchor,       accent: '96,165,250', credentialKey: 'home.trade_cycle.credential3' },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ delay: i * 0.12, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex flex-col gap-6 p-8 bg-navy-900 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-[border-color] duration-500 overflow-hidden cursor-default"
                >
                  {/* Number watermark */}
                  <div className="absolute -bottom-3 -right-1 text-[88px] font-black leading-none select-none pointer-events-none"
                    style={{ color: `rgba(${step.accent},0.04)` }}>
                    0{i + 1}
                  </div>

                  {/* Top accent line on hover — CSS opacity avoids JS DOM mutation */}
                  <div className="absolute top-0 left-8 right-8 h-px overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                      style={{ background: `linear-gradient(90deg, transparent, rgba(${step.accent},0.4), transparent)` }}
                    />
                  </div>

                  {/* Stage eyebrow */}
                  <div className="flex items-center gap-3">
                    <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] font-mono" style={{ color: `rgba(${step.accent},0.5)` }}>
                      Stage 0{i + 1}
                    </span>
                    <div className="h-px flex-1" style={{ background: `rgba(${step.accent},0.12)` }} />
                  </div>

                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-[background-color,border-color] duration-500"
                    style={{
                      background: `rgba(${step.accent},0.07)`,
                      border: `1px solid rgba(${step.accent},0.2)`,
                    }}
                  >
                    <step.icon size={20} style={{ color: `rgba(${step.accent},0.8)` }} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 relative z-10">
                    <h3 className="text-lg font-black uppercase tracking-tight text-white/85 mb-3 group-hover:text-white transition-colors duration-300">
                      {t(step.titleKey)}
                    </h3>
                    <p className="text-white/65 text-sm leading-relaxed group-hover:text-white/60 transition-colors duration-500">
                      {t(step.descKey)}
                    </p>
                  </div>

                  {/* Bottom label */}
                  <div className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] transition-colors duration-500"
                    style={{ color: `rgba(${step.accent},0.3)` }}>
                    <span>{t(step.credentialKey)}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── EPC+F & BOT Teaser ──────────────────────────────── */}
        <section aria-label="EPC+F and BOT strategic projects" className="relative py-28 bg-navy-950 border-t border-white/[0.04] overflow-hidden section-lazy">
          {/* Background radial */}
          <div className="absolute inset-0 pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle at 10% 50%, var(--gold-04) 0%, transparent 45%), radial-gradient(circle at 90% 50%, rgba(96,165,250,0.03) 0%, transparent 45%)' }} />
          {/* Grid texture */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.012]"
            style={{ backgroundImage: 'linear-gradient(var(--gold-80) 1px, transparent 1px), linear-gradient(90deg, var(--gold-80) 1px, transparent 1px)', backgroundSize: '80px 80px' }} />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-[1fr_1fr] gap-16 items-center">

              {/* Left: editorial copy */}
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-8"
                >
                  <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04] mb-8">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                    <span className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/80">EPC+F · BOT</span>
                  </div>
                  <h2
                    className="font-black text-white leading-[0.9] tracking-tight"
                    style={{ fontSize: 'clamp(2.5rem, 6vw, 5.5rem)' }}
                  >
                    Build.{' '}
                    <span className="italic text-gold-400">Operate.</span>
                    <br />Transfer.
                  </h2>
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="text-white/50 text-base font-light leading-[1.8] mb-10 max-w-lg"
                >
                  Beyond commodity trading — Trilogy Trading delivers integrated EPC+F and BOT solutions across energy, water, infrastructure, and reconstruction projects in the Middle East, Africa, and beyond.
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to="/projects"
                    className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-2xl border border-gold-400/25 bg-gold-400/[0.04] text-gold-400 text-[0.6875rem] font-black uppercase tracking-[0.3em] hover:bg-gold-400/[0.08] hover:border-gold-400/45 transition duration-300"
                  >
                    Explore Projects
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </motion.div>
              </div>

              {/* Right: sector tiles */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Energy & Power', accent: '234,179,8',   sub: 'Solar · Grid · Storage' },
                  { label: 'Water & Utilities', accent: '96,165,250', sub: 'Desalination · Treatment' },
                  { label: 'Infrastructure', accent: '212,175,55',  sub: 'Smart Cities · Ports' },
                  { label: 'Telecom & Digital', accent: '52,211,153', sub: 'Fiber · Data Centers' },
                  { label: 'Reconstruction', accent: '251,146,60',  sub: 'Recovery · Rehabilitation' },
                  { label: 'Industrial Zones', accent: '212,175,55', sub: 'Corridors · Logistics' },
                ].map((tile, i) => (
                  <motion.div
                    key={tile.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.65, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="group flex flex-col gap-2 p-5 rounded-xl border border-white/[0.06] bg-navy-900/60 hover:border-white/[0.12] transition-[border-color] duration-500 cursor-default"
                  >
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `rgba(${tile.accent},0.7)` }} />
                    <span className="text-sm font-black text-white/80 tracking-tight">{tile.label}</span>
                    <span className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/35">{tile.sub}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Market Intelligence Feed ──────────────────────── */}
        <div className="section-lazy"><React.Suspense fallback={null}><MarketNews /></React.Suspense></div>

        {/* ─── Final CTA Section ──────────────────────────────── */}
        <section aria-label="Request a commodity quote — contact Trilogy Trading" className="relative py-48 overflow-hidden bg-navy-950 border-t border-white/[0.04] section-lazy">
          {/* Centered radial glow */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_at_center,var(--gold-07)_0%,transparent_70%)]" />
          </div>

          <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-10"
            >
              <div>
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/45 block mb-6">
                  {t('home.cta.eyebrow')}
                </span>
                <h2 className="text-5xl md:text-8xl font-black tracking-tight leading-none flex items-center justify-center gap-4 flex-wrap pb-4">
                  <TextReveal>{t('home.cta.title')}</TextReveal>
                </h2>
              </div>
              <p className="text-white/65 text-xl md:text-2xl font-light leading-relaxed max-w-2xl mx-auto">
                {t('home.cta.subtitle')}
              </p>
              <div className="pt-4">
                <Link to="/contact">
                  <MagneticButton className="inline-flex items-center rounded-2xl px-14 py-5 bg-gradient-to-r from-[#d4af37] via-[#e8c84a] to-[#c9a227] text-navy-950 font-black uppercase text-sm tracking-[0.3em] hover:from-[#e8c84a] hover:via-[#d4af37] hover:to-[#d4af37] transition duration-300 shadow-[0_8px_40px_var(--gold-25)] hover:shadow-[0_12px_50px_var(--gold-40)]">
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
