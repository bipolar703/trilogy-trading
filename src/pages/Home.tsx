import React from 'react';
import SEO from '@/components/SEO';
import ErrorBoundary from '@/components/ErrorBoundary';
import { m, useTransform } from 'framer-motion';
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
import { scrollProgress } from '@/lib/scrollMotionValues';
const SupplyMap = React.lazy(() => import('@/components/SupplyMap'));
const CinematicHero = React.lazy(() => import('@/components/CinematicHero'));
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
  const lineDraw = useTransform(scrollProgress, [0.3, 0.8], [0, 1]);

  return (
    <PageTransition>
    <div className="relative overflow-hidden font-sans">
      <SEO
        description="Trilogy Supplies Commercial Agencies Trading LLC is a Jordanian B2B commodity broker established in 2014 — connecting verified suppliers with institutional buyers of phosphates, fertilizers, metals, and energy products across 20 active MENA markets. SGS and Intertek certified."
        path="/"
        dateModified="2026-06-24"
      />
      {/* Scroll Progress Bar */}
      <m.div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-500 via-gold-200 to-gold-600 z-[100] origin-left"
        style={{ scaleX: scrollProgress }}
      />


      {/* Background Mesh — pure CSS radial gradients, no blur filter (avoids GPU compositing cost) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none hidden md:block"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 70vw 70vw at -10% -20%, var(--gold-08) 0%, transparent 60%), ' +
            'radial-gradient(ellipse 60vw 60vw at 110% 120%, rgba(30,41,59,0.2) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 pb-20">

        {/* ─── Cinematic Hero + Remotion Video Background ────── */}
        <div className="relative min-h-[100dvh]">
          {/* Remotion video — full-bleed background */}
          <div className="absolute inset-0 z-0">
            <ErrorBoundary silent>
              <React.Suspense fallback={<div className="absolute inset-0 bg-navy-950" />}>
                <TrilogyHeroVideo />
              </React.Suspense>
            </ErrorBoundary>
          </div>
          {/* Dark overlay so hero UI stays readable */}
          <div className="absolute inset-0 z-[1] bg-navy-950/60 pointer-events-none" />
          {/* CinematicHero UI on top */}
          <div className="relative z-[2]">
            <React.Suspense fallback={<div className="absolute inset-0" />}>
              <CinematicHero />
            </React.Suspense>
          </div>
        </div>

        {/* ─── Editorial Callout ───────────────────────────────── */}
        <section aria-label="Client reach and market presence" className="relative z-20 bg-navy-900 border-t border-b border-white/[0.04] py-16">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <m.blockquote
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
            </m.blockquote>
          </div>
        </section>

        {/* ─── GEO: Company description — answer-ready for AI citation ─── */}
        <section aria-label="About Trilogy Trading LLC" className="relative bg-navy-900 border-b border-white/[0.04] py-10">
          <div className="max-w-4xl mx-auto px-6">
            <p className="text-white/80 text-base leading-relaxed font-semibold text-center">
              {t('home.about_paragraph')}
            </p>
          </div>
        </section>

        {/* ─── Certifications & Trust Strip ──────────────────── */}
        <section aria-label="Quality certifications and compliance standards" className="relative py-10 bg-navy-950 border-b border-white/[0.04]">
          <div className="max-w-6xl mx-auto px-6">
            <p className="text-center text-xs font-black uppercase tracking-[0.45em] text-white/60 mb-8">
              {t('home.certifications_strip')}
            </p>
            <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
              {CERTIFICATIONS.map((cert) => (
                // Pure CSS hover — m.div whileHover fires on tap in some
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
                <span aria-hidden="true" className="text-xs font-black uppercase tracking-[0.5em] text-gold-400/70 block mb-3">
                  {t('home.sourcing_map.eyebrow')}
                </span>
                <h2 className="text-4xl md:text-6xl font-black tracking-tight flex items-center gap-4 flex-wrap">
                  <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>{t('home.sourcing_map.title1')}</m.span>
                  <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} className="text-gold-400 font-serif italic">{t('home.sourcing_map.title2')}</m.span>
                </h2>
                <p className="text-white/65 max-w-lg text-lg font-light mt-4">
                  {t('home.sourcing_map.subtitle')}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.2em] text-white/65">
                <span className="w-3 h-3 rounded-full bg-gold-400 inline-block" /> {t('home.sourcing_map.hub_label')}
              </div>
            </div>
            <m.div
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
            </m.div>
          </div>
        </section>

        {/* ─── Partners Carousel ───────────────────────────────── */}
        {/* min-height reserves real content's rendered space — fallback={null} left
            zero height reserved, so mounting the resolved section permanently shifted
            everything below it (measured CLS culprit: 0.713 on the live site). */}
        <div className="section-lazy"><React.Suspense fallback={<div className="min-h-[640px]" />}><PartnersCarousel /></React.Suspense></div>

        {/* ─── Product Portfolio ────────── */}
        <section aria-label="Commodity product portfolio — fertilizers, metals, construction, energy, SRF, sulphur" className="bg-navy-950 pt-32 pb-32 relative section-lazy">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-12">
              <div className="space-y-3">
                <span aria-hidden="true" className="text-xs font-black uppercase tracking-[0.5em] text-gold-400/70 block mb-3">
                  {t('home.products_section.eyebrow')}
                </span>
                <h2 className="text-5xl md:text-7xl font-black tracking-tight flex items-center gap-4 flex-wrap">
                  <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>{t('home.products_section.title1')}</m.span>
                  <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} className="text-gold-400 italic font-serif">{t('home.products_section.title2')}</m.span>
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
                className="group md:col-span-2 relative overflow-hidden rounded-2xl min-h-[320px] flex flex-col justify-between p-10 border border-white/[0.05] hover:border-emerald-500/20 transition-[border-color] duration-500 bg-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset"
                style={{ background: `linear-gradient(145deg, rgba(var(--accent-emerald), 0.05) 0%, rgba(var(--accent-emerald), 0.02) 100%)` }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.09]"
                  style={{ background: 'radial-gradient(ellipse at 15% 45%, rgba(52,211,153,1) 0%, transparent 55%)' }} />
                <div className="relative z-10">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-emerald-400/70 block mb-6">{t('home.products_section.sector_agriculture')}</span>
                  <h3 className="font-black text-white tracking-tight leading-[0.9] mb-4"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}>
                    {t('products.fertilizers.title')}
                  </h3>
                  <p className="text-white/65 font-light text-base max-w-sm leading-relaxed mb-6">
                    {t('products.fertilizers.subtitle')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {fertItems.slice(0, 4).map(item => (
                      <span key={item} className="text-xs font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-lg border border-emerald-500/15 text-emerald-400/60 bg-emerald-500/[0.04]">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-8 mt-6 border-t border-white/[0.05]">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_explore')}</span>
                  <ArrowRight size={16} className="text-emerald-400/40 group-hover:text-emerald-400 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              <Link
                to="/products/metals"
                className="group relative overflow-hidden rounded-2xl min-h-[320px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-blue-500/20 transition-[border-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset"
                style={{ background: `linear-gradient(145deg, rgba(var(--accent-blue), 0.05) 0%, rgba(var(--accent-blue), 0.02) 100%)` }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
                  style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(96,165,250,1) 0%, transparent 55%)' }} />
                <div className="absolute inset-0 opacity-[0.025] pointer-events-none"
                  style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
                <div className="relative z-10">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-blue-400/70 block mb-4">{t('home.products_section.sector_metals')}</span>
                  <h3 className="text-3xl font-black text-white tracking-tight leading-[0.92] mb-3">
                    {t('products.metals.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm leading-relaxed">
                    {t('products.metals.subtitle')}
                  </p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-6 mt-4 border-t border-white/[0.05]">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_specs')}</span>
                  <ArrowRight size={14} className="text-blue-400/30 group-hover:text-blue-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              {/* ── Row 2: Pozzolana + Energy + SRF ── */}
              <Link
                to="/products/pozzolana"
                className="group relative overflow-hidden rounded-2xl min-h-[240px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-amber-500/20 transition-[border-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset"
                style={{ background: `linear-gradient(145deg, rgba(var(--accent-gold), 0.05) 0%, rgba(var(--accent-gold), 0.02) 100%)` }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
                  style={{ background: 'radial-gradient(ellipse at 25% 75%, rgba(245,158,11,1) 0%, transparent 55%)' }} />
                <div className="relative z-10">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-amber-400/70 block mb-4">{t('home.products_section.sector_construction')}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight leading-[0.95] mb-2">
                    {t('products.pozzolana.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm">{t('products.pozzolana.subtitle')}</p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-5 mt-4 border-t border-white/[0.05]">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_enquire')}</span>
                  <ArrowRight size={14} className="text-amber-400/30 group-hover:text-amber-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              <Link
                to="/products/energy"
                className="group relative overflow-hidden rounded-2xl min-h-[240px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-yellow-500/20 transition-[border-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset"
                style={{ background: `linear-gradient(145deg, rgba(var(--accent-gold), 0.05) 0%, rgba(var(--accent-gold), 0.02) 100%)` }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
                  style={{ background: 'radial-gradient(ellipse at 70% 25%, rgba(234,179,8,1) 0%, transparent 50%)' }} />
                <div className="relative z-10">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-yellow-400/70 block mb-4">{t('home.products_section.sector_energy')}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight leading-[0.95] mb-2">
                    {t('products.energy.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm">{t('products.energy.subtitle')}</p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-5 mt-4 border-t border-white/[0.05]">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_enquire')}</span>
                  <ArrowRight size={14} className="text-yellow-400/30 group-hover:text-yellow-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              <Link
                to="/products/srf"
                className="group relative overflow-hidden rounded-2xl min-h-[240px] flex flex-col justify-between p-8 border border-white/[0.05] hover:border-teal-500/20 transition-[border-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset"
                style={{ background: `linear-gradient(145deg, rgba(var(--accent-emerald), 0.05) 0%, rgba(var(--accent-emerald), 0.02) 100%)` }}
              >
                <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
                  style={{ background: 'radial-gradient(ellipse at 55% 80%, rgba(20,184,166,1) 0%, transparent 55%)' }} />
                <div className="relative z-10">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-teal-400/70 block mb-4">{t('home.products_section.sector_srf')}</span>
                  <h3 className="text-2xl font-black text-white tracking-tight leading-[0.95] mb-2">
                    {t('products.srf.title')}
                  </h3>
                  <p className="text-white/60 font-light text-sm">{t('products.srf.subtitle')}</p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-5 mt-4 border-t border-white/[0.05]">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-white/60 group-hover:text-white/60 transition-colors">{t('home.products_section.action_enquire')}</span>
                  <ArrowRight size={14} className="text-teal-400/30 group-hover:text-teal-400/70 group-hover:translate-x-1 transition-[color,transform] duration-300" />
                </div>
              </Link>

              {/* ── Row 3: Sulphur — full-width editorial banner ── */}
              <Link
                to="/products/sulphur"
                className="group md:col-span-3 relative overflow-hidden rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 p-10 md:px-14 md:py-12 border border-gold-400/15 hover:border-gold-400/35 transition-[border-color] duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset"
                style={{ background: 'linear-gradient(135deg, #0c0a02 0%, #100d03 45%, #0a0900 100%)' }}
              >
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute right-0 top-0 w-[45%] h-full opacity-[0.07]"
                    style={{ background: 'radial-gradient(ellipse at 85% 50%, var(--color-gold-400) 0%, transparent 60%)' }} />
                </div>
                <div className="relative z-10 flex-1">
                  <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/70 block mb-4">{t('home.products_section.sector_sulphur')}</span>
                  <h3 className="font-black text-white tracking-tight leading-[0.9] mb-3"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3.75rem)' }}>
                    {t('products.sulphur.title')}
                  </h3>
                  <p className="text-white/60 font-light text-base max-w-xs">{t('products.sulphur.subtitle')}</p>
                </div>
                <div className="relative z-10 flex flex-wrap gap-x-8 gap-y-3">
                  {PRODUCT_CATEGORIES[5].items.map(item => (
                    <span key={item} className="text-xs font-black uppercase tracking-[0.2em] text-gold-400/70">{item}</span>
                  ))}
                </div>
                <div className="relative z-10 shrink-0">
                  <span className="flex items-center gap-3 text-xs font-black uppercase tracking-[0.3em] text-gold-400/70 group-hover:text-gold-400 transition-colors duration-300">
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
              <div aria-hidden="true" className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-gold-400/20" />
                <span className="text-xs font-black uppercase tracking-[0.5em] text-gold-400/70">{t('home.testimonials.eyebrow')}</span>
                <div className="h-px flex-1 bg-gold-400/20" />
              </div>
              <h2 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-8 flex items-center justify-center gap-4 flex-wrap">
                <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>{t('home.testimonials.title1')}</m.span>
                <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} className="text-gold-400 font-serif italic">{t('home.testimonials.title2')}</m.span>
              </h2>
              <p className="text-white/65 max-w-2xl mx-auto text-xl font-light">
                {t('home.testimonials.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

              {/* ── Featured testimonial — 2 of 3 columns ── */}
              {TESTIMONIALS[0] && (
                <m.article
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
                      <p className="text-gold-400/70 text-xs uppercase tracking-[0.25em] font-black mt-0.5">{TESTIMONIALS[0].role} · {TESTIMONIALS[0].company}</p>
                    </div>
                  </div>

                  <div aria-hidden="true" className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                    style={{ boxShadow: 'inset 0 0 80px var(--gold-04)' }} />
                </m.article>
              )}

              {/* ── Compact testimonials — stacked in column 3 ── */}
              <div className="flex flex-col gap-5">
                {TESTIMONIALS.slice(1, 3).map((testimonial, i) => (
                  <m.article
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
                        <p className="text-white/80 font-black text-xs uppercase tracking-[0.08em]">{testimonial.name}</p>
                        <p className="text-gold-400/70 text-xs uppercase tracking-[0.2em] font-black mt-0.5">{testimonial.role} · {testimonial.company}</p>
                      </div>
                    </div>
                  </m.article>
                ))}
              </div>

            </div>
          </div>
        </section>

        {/* ─── Institutional Process ────────── */}
        <section aria-label="How we operate — three-stage trade cycle" className="relative py-32 bg-navy-950 group/process section-lazy">
          {/* Scroll Narrative Thread */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/5 hidden lg:block">
            <m.div
              style={{ scaleY: lineDraw }}
              className="w-full h-full bg-gradient-to-b from-[var(--color-gold-400)] via-[#e8c84a] to-[var(--color-gold-400)] origin-top shadow-[0_0_15px_var(--gold-50)]"
            />
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="text-center mb-24">
              <span aria-hidden="true" className="text-xs font-black uppercase tracking-[0.5em] text-gold-400/70 block mb-3">
                {t('home.trade_cycle.eyebrow')}
              </span>
              <h2 className="text-5xl md:text-7xl font-black tracking-tight mb-6 flex items-center justify-center gap-4 flex-wrap">
                <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>{t('home.trade_cycle.title1')}</m.span>
                <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 }} className="text-gold-400 font-serif italic pb-2">{t('home.trade_cycle.title2')}</m.span>
              </h2>
              <p className="text-white/65 max-w-2xl mx-auto text-xl font-light">
                {t('home.trade_cycle.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                { titleKey: 'home.trade_cycle.stage1_title', descKey: 'home.trade_cycle.stage1_desc', icon: Sprout,      accent: 'emerald', credentialKey: 'home.trade_cycle.credential1' },
                { titleKey: 'home.trade_cycle.stage2_title', descKey: 'home.trade_cycle.stage2_desc', icon: ShieldCheck, accent: 'gold',    credentialKey: 'home.trade_cycle.credential2' },
                { titleKey: 'home.trade_cycle.stage3_title', descKey: 'home.trade_cycle.stage3_desc', icon: Anchor,      accent: 'blue',    credentialKey: 'home.trade_cycle.credential3' },
              ].map((step, i) => (
                <m.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ delay: i * 0.12, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="group relative flex flex-col gap-6 p-8 bg-navy-900 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-[border-color] duration-500 overflow-hidden cursor-default"
                >
                  {/* Number watermark */}
                  <div className="absolute -bottom-3 -right-1 text-[88px] font-black leading-none select-none pointer-events-none"
                    style={{ color: `rgba(var(--accent-${step.accent}),0.04)` }}>
                    0{i + 1}
                  </div>

                  {/* Top accent line on hover — CSS opacity avoids JS DOM mutation */}
                  <div className="absolute top-0 left-8 right-8 h-px overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                      style={{ background: `linear-gradient(90deg, transparent, rgba(var(--accent-${step.accent}),0.4), transparent)` }}
                    />
                  </div>

                  {/* Stage eyebrow */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black uppercase tracking-[0.4em] font-mono" style={{ color: `rgba(var(--accent-${step.accent}),0.5)` }}>
                      Stage 0{i + 1}
                    </span>
                    <div className="h-px flex-1" style={{ background: `rgba(var(--accent-${step.accent}),0.12)` }} />
                  </div>

                  {/* Icon */}
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-[background-color,border-color] duration-500"
                    style={{
                      background: `rgba(var(--accent-${step.accent}),0.07)`,
                      border: `1px solid rgba(var(--accent-${step.accent}),0.2)`,
                    }}
                  >
                    <step.icon size={20} style={{ color: `rgba(var(--accent-${step.accent}),0.8)` }} />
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
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.25em] transition-colors duration-500"
                    style={{ color: `rgba(var(--accent-${step.accent}),0.3)` }}>
                    <span>{t(step.credentialKey)}</span>
                  </div>
                </m.div>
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
          <div className="absolute inset-0 pointer-events-none opacity-0"
            style={{ backgroundImage: 'linear-gradient(var(--gold-80) 1px, transparent 1px), linear-gradient(90deg, var(--gold-80) 1px, transparent 1px)', backgroundSize: '80px 80px' }} />

          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-[1fr_1fr] gap-16 items-center">

              {/* Left: editorial copy */}
              <div>
                <m.div
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-8"
                >
                  <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gold-400/15 bg-gold-400/[0.04] mb-8">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                    <span className="text-xs font-black uppercase tracking-[0.4em] text-gold-400/80">EPC+F · BOT</span>
                  </div>
                  <h2
                    className="font-black text-white leading-[0.9] tracking-tight"
                    style={{ fontSize: 'clamp(2.5rem, 6vw, 5.5rem)' }}
                  >
                    {t('home.epcbot.heading_1')}{' '}
                    <span className="italic text-gold-400">{t('home.epcbot.heading_2')}</span>
                    <br />{t('home.epcbot.heading_3')}
                  </h2>
                </m.div>
                <m.p
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="text-white/60 text-base font-light leading-[1.8] mb-10 max-w-lg"
                >
                  {t('home.epcbot.desc')}
                </m.p>
                <m.div
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to="/projects"
                    className="group inline-flex items-center gap-3 px-8 py-3.5 rounded-2xl border border-gold-400/25 bg-gold-400/[0.04] text-gold-400 text-xs font-black uppercase tracking-[0.3em] hover:bg-gold-400/[0.08] hover:border-gold-400/45 transition duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
                  >
                    {t('home.epcbot.cta')}
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </m.div>
              </div>

              {/* Right: sector tiles */}
              <div className="grid grid-cols-2 gap-3">
                {(t('home.epcbot.sectors', { returnObjects: true }) as Array<{ label: string; sub: string }>).map((tile, i) => {
                  const ACCENTS = ['234,179,8', '96,165,250', '212,175,55', '52,211,153', '251,146,60', '212,175,55']
                  const accent = ACCENTS[i] ?? '212,175,55'
                  return (
                    <m.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.65, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                      className="group flex flex-col gap-2 p-5 rounded-xl border border-white/[0.06] bg-navy-900/60 hover:border-white/[0.12] transition-[border-color] duration-500 cursor-default"
                    >
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: `rgba(${accent},0.7)` }} />
                      <span className="text-sm font-black text-white/80 tracking-tight">{tile.label}</span>
                      <span className="text-xs font-black uppercase tracking-[0.2em] text-white/60">{tile.sub}</span>
                    </m.div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Market Intelligence Feed ──────────────────────── */}
        {/* min-height reserves real content's rendered space — see PartnersCarousel above. */}
        <div className="section-lazy"><React.Suspense fallback={<div className="min-h-[480px]" />}><MarketNews /></React.Suspense></div>

        {/* ─── Final CTA Section ──────────────────────────────── */}
        <section aria-label="Request a commodity quote — contact Trilogy Trading" className="relative py-48 overflow-hidden bg-navy-950 border-t border-white/[0.04] section-lazy">
          {/* Centered radial glow */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_at_center,var(--gold-07)_0%,transparent_70%)]" />
          </div>

          <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
            <m.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-10"
            >
              <div>
                <div aria-hidden="true" className="flex items-center justify-center gap-2 mb-6">
                  <span className="w-1 h-1 rounded-full bg-gold-400/70 inline-block flex-shrink-0" />
                  <span className="text-xs font-black uppercase tracking-[0.5em] text-gold-400/70">{t('home.cta.eyebrow')}</span>
                </div>
                <h2 className="text-5xl md:text-8xl font-black tracking-tight leading-none flex items-center justify-center gap-4 flex-wrap pb-4">
                  <m.span initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>{t('home.cta.title')}</m.span>
                </h2>
              </div>
              <p className="text-white/65 text-xl md:text-2xl font-light leading-relaxed max-w-2xl mx-auto">
                {t('home.cta.subtitle')}
              </p>
              <div className="pt-4">
                <Link to="/contact">
                  <MagneticButton className="inline-flex items-center rounded-2xl px-14 py-5 bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 text-navy-950 font-black uppercase text-sm tracking-[0.3em] hover:from-gold-300 hover:via-gold-400 hover:to-gold-400 transition duration-300 shadow-[0_8px_40px_var(--gold-25)] hover:shadow-[0_12px_50px_var(--gold-40)]">
                    {t('home.cta.button')}
                  </MagneticButton>
                </Link>
              </div>
            </m.div>
          </div>
        </section>

        {/* ─── FAQ Section ─────────────────────────────────────── */}
        <section
          id="faq"
          aria-label="Frequently asked questions about Trilogy Trading LLC"
          className="py-24 bg-navy-950 border-t border-white/[0.04]"
        >
          <div className="max-w-5xl mx-auto px-6">
            <div className="mb-12">
              <p className="font-display tracking-widest text-xs text-gold-400/70 uppercase mb-4">
                Common questions
              </p>
              <h2 className="text-3xl font-display font-bold text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="divide-y divide-white/[0.06]">

              <details open className="py-6 group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
                  <h3 className="text-lg font-display font-semibold text-white/90">
                    What commodities does Trilogy Trading supply?
                  </h3>
                  <span aria-hidden="true" className="text-gold-400/70 flex-shrink-0 text-xl leading-none group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  Trilogy Supplies Commercial Agencies Trading LLC supplies six commodity categories to B2B buyers across MENA: agricultural fertilizers (Urea 46%N, DAP 18-46-0, MAP 12-61-0, NPK blends), metals and steel (HR coil, cold rolled, rebar, H-beam), construction materials (OPC/SRC cement, pozzolana, ceramics), energy products (Gas Oil EN590, fuel oil, jet fuel), solid recovered fuel (SRF/RDF per EN 15359, NCV 17.1 MJ/kg), and elemental sulphur (99.5%+ purity, Iraqi origin).
                </p>
              </details>

              <details className="py-6 group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
                  <h3 className="text-lg font-display font-semibold text-white/90">
                    What trade finance terms does Trilogy Trading accept?
                  </h3>
                  <span aria-hidden="true" className="text-gold-400/70 flex-shrink-0 text-xl leading-none group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  Trilogy Trading supports Letters of Credit (LC at sight, deferred LC), Standby Letters of Credit (SBLC), and documentary collection under UCP 600. All trade finance instruments are coordinated through MENA's leading correspondent banks. Incoterms 2020 terms available: FOB, CIF, CFR, DAP, and DDP.
                </p>
              </details>

              <details className="py-6 group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
                  <h3 className="text-lg font-display font-semibold text-white/90">
                    Which countries does Trilogy Trading serve?
                  </h3>
                  <span aria-hidden="true" className="text-gold-400/70 flex-shrink-0 text-xl leading-none group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  Trilogy Trading serves institutional buyers across 11 active MENA markets: Jordan, Saudi Arabia, Egypt, United Arab Emirates, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon. The company is headquartered in Amman, Jordan, established 2014.
                </p>
              </details>

              <details className="py-6 group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
                  <h3 className="text-lg font-display font-semibold text-white/90">
                    How does Trilogy Trading ensure commodity quality?
                  </h3>
                  <span aria-hidden="true" className="text-gold-400/70 flex-shrink-0 text-xl leading-none group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  Every shipment undergoes third-party inspection by SGS or Intertek at point of loading. Trilogy Trading holds ISO 9001:2015 Quality Management System certification. All fertilizers include Certificate of Analysis (CoA), MSDS, and phytosanitary certificates where applicable. Steel products comply with GB, JIS, or ASTM standards as specified.
                </p>
              </details>

              <details className="py-6 group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
                  <h3 className="text-lg font-display font-semibold text-white/90">
                    What is the minimum order quantity for commodity purchases?
                  </h3>
                  <span aria-hidden="true" className="text-gold-400/70 flex-shrink-0 text-xl leading-none group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  Minimum order quantities vary by commodity: fertilizers (Urea, DAP, MAP) start at 500 metric tonnes; metals and steel from 25 metric tonnes; construction materials (cement) from 500 metric tonnes; energy products from 500,000 litres; SRF from 1,000 metric tonnes; elemental sulphur from 500 metric tonnes. Smaller trial orders may be available subject to prior arrangement.
                </p>
              </details>

              <details className="py-6 group">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
                  <h3 className="text-lg font-display font-semibold text-white/90">
                    How do I request a price quotation from Trilogy Trading?
                  </h3>
                  <span aria-hidden="true" className="text-gold-400/70 flex-shrink-0 text-xl leading-none group-open:rotate-45 transition-transform duration-200">+</span>
                </summary>
                <p className="text-sm text-white/60 leading-relaxed mt-4">
                  Submit an RFQ through the contact form at trilogytradingllc.com/contact or email info@trilogytradingllc.com. Include commodity type, required grade/specification, quantity in metric tonnes, destination port, and preferred Incoterms. Trilogy Trading responds within 24 business hours with indicative pricing, availability, and shipping schedule.
                </p>
              </details>

            </div>
          </div>
        </section>

      </div>
    </div>
    </PageTransition>
  );
};

export default Home;
