import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { m, useTransform, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRef, useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  X,
  Images,
  Globe,
  MousePointer2,
} from 'lucide-react';
import { type ProductMeta } from '@/data/productData';
import { PRODUCT_CATEGORIES } from '@/data/siteData';
import { responsiveImg, IMG_SIZES } from '@/utils/responsiveImage';
import { scrollY } from '@/lib/scrollMotionValues';

type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

/* ─── Pozzolana Photo Gallery ────────────────────────────── */
function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const { t } = useTranslation();
  // The bento layout needs exactly 5 tiles to fill; below that it left holes
  // (metals ships 3 photos). Fall back to an even grid that always fills.
  const bento = images.length >= 5;
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const close = useCallback(() => setLightbox(null), []);
  const prev = useCallback(() => setLightbox(i => i != null ? (i - 1 + images.length) % images.length : 0), [images.length]);
  const next = useCallback(() => setLightbox(i => i != null ? (i + 1) % images.length : 0), [images.length]);

  const openLightbox = useCallback((index: number) => {
    triggerRef.current = document.activeElement as HTMLElement;
    setLightbox(index);
    setShowHint(true);
    if (hintTimerRef.current) clearTimeout(hintTimerRef.current);
    hintTimerRef.current = setTimeout(() => setShowHint(false), 3000);
  }, []);

  useEffect(() => () => { if (hintTimerRef.current) clearTimeout(hintTimerRef.current); }, []);

  // Focus first button on open; restore focus on close
  useEffect(() => {
    if (lightbox != null && !wasOpenRef.current) {
      wasOpenRef.current = true;
      requestAnimationFrame(() => {
        lightboxRef.current?.querySelector<HTMLElement>('button')?.focus();
      });
    } else if (lightbox == null && wasOpenRef.current) {
      wasOpenRef.current = false;
      requestAnimationFrame(() => { triggerRef.current?.focus(); });
    }
  }, [lightbox]);

  // Keyboard navigation
  useEffect(() => {
    if (lightbox == null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [lightbox, close, prev, next]);

  // Tab focus trap
  useEffect(() => {
    if (lightbox == null) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const modal = lightboxRef.current;
      if (!modal) return;
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [lightbox]);

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = lightbox != null ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [lightbox]);

  return (
    <section className="max-w-7xl mx-auto px-6 py-20">
      <m.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="text-center mb-10"
      >
        <span className="text-xs font-black uppercase tracking-[0.5em] text-gold-400/70 block mb-3">{t('product_detail.gallery_eyebrow', { defaultValue: 'Real Product Photos' })}</span>
        <h2 className="text-3xl md:text-4xl font-black text-white/80 uppercase tracking-tight flex items-center justify-center gap-3">
          <Images size={28} className="text-gold-400/60" />
          {title}
        </h2>
      </m.div>

      {/* Grid: large hero + smaller tiles */}
      <m.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className={
          bento
            ? 'grid grid-cols-3 grid-rows-2 gap-2 h-[280px] sm:h-[380px] md:h-[480px]'
            : 'grid grid-cols-2 gap-2 auto-rows-[140px] sm:auto-rows-[190px] md:auto-rows-[240px]'
        }
      >
        {/* Hero — left column in the bento, a full-width band when the count is odd */}
        <button
          className={`relative overflow-hidden rounded-2xl group ${
            bento ? 'col-span-1 row-span-2' : images.length % 2 === 1 ? 'col-span-2' : 'col-span-1'
          }`}
          onClick={() => openLightbox(0)}
          aria-label={`View ${title} — image 1 of ${images.length}`}
        >
          <img src={images[0]} {...responsiveImg(images[0], IMG_SIZES.gridTile)} alt={`${title} — image 1`} loading="lazy" decoding="async" className="w-full h-full object-cover brightness-75 group-hover:brightness-100 group-hover:scale-105 transition duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5">
            <Images size={11} className="text-gold-400" />
            <span className="text-xs font-mono font-bold text-white/70">{t('product_card.photo_count', { n: images.length, defaultValue: '{{n}} photos' })}</span>
          </div>
        </button>

        {/* 4 tiles filling right 2 cols × 2 rows */}
        {images.slice(1, bento ? 5 : undefined).map((src, i) => (
          <button
            key={i}
            className="relative overflow-hidden rounded-2xl group"
            onClick={() => openLightbox(i + 1)}
            aria-label={`View ${title} — image ${i + 2} of ${images.length}`}
          >
            <img src={src} {...responsiveImg(src, IMG_SIZES.gridTile)} alt={`${title} — image ${i + 2}`} loading="lazy" decoding="async" className="w-full h-full object-cover brightness-65 group-hover:brightness-100 group-hover:scale-105 transition duration-500" />
            {bento && i === 3 && images.length > 5 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-2xl">
                <span className="text-white font-black text-2xl">+{images.length - 5}</span>
              </div>
            )}
          </button>
        ))}
      </m.div>

      {/* Lightbox — accessible dialog */}
      <AnimatePresence>
        {lightbox != null && (
          <m.div
            ref={lightboxRef}
            key="gallery-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pozzolana-gallery-title"
            tabIndex={-1}
            className="fixed inset-0 z-[9999] flex flex-col bg-black/95 outline-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between px-6 py-4 shrink-0">
              <div>
                <h3 id="pozzolana-gallery-title" className="text-sm font-black uppercase tracking-widest text-white">{title}</h3>
                <span className="text-xs font-mono text-white/55">{lightbox + 1} / {images.length}</span>
              </div>
              <div className="flex items-center gap-4">
                <AnimatePresence>
                  {showHint && (
                    <m.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs font-mono text-white/50 tracking-widest pointer-events-none"
                    >
                      {t('product_detail.gallery_hint', { defaultValue: '← → navigate · Esc close' })}
                    </m.span>
                  )}
                </AnimatePresence>
                <button
                  onClick={close}
                  aria-label="Close image gallery"
                  className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="relative flex-1 flex items-center justify-center px-14 min-h-0">
              <AnimatePresence mode="wait">
                <m.img
                  key={lightbox}
                  src={images[lightbox]}
                  {...responsiveImg(images[lightbox], IMG_SIZES.full)}
                  alt={`${title} — photo ${lightbox + 1} of ${images.length}`}
                  className="max-w-full max-h-full rounded-2xl object-contain shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                />
              </AnimatePresence>
              <button
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={next}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="flex gap-2 justify-center px-6 py-4 shrink-0 overflow-x-auto">
              {images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setLightbox(i)}
                  aria-label={`View ${title} — photo ${i + 1} of ${images.length}`}
                  aria-pressed={i === lightbox}
                  className={`shrink-0 w-14 h-10 rounded-lg overflow-hidden border-2 transition ${i === lightbox ? 'border-gold-400 opacity-100' : 'border-transparent opacity-40 hover:opacity-70'}`}
                >
                  <img src={src} {...responsiveImg(src, IMG_SIZES.thumb)} alt={`${title} — thumbnail ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ─── ProductHero Props ───────────────────────────────────── */
export interface ProductHeroProps {
  productId: string;
  product: ProductCategory;
  meta: ProductMeta;
  title: string;
  subtitle: string;
  description: string;
}

export default function ProductHero({ productId, meta, title, subtitle, description }: ProductHeroProps) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const shouldReduceMotion = useReducedMotion();

  // Use module-level scrollY MotionValue (single-RAF architecture — no useScroll)
  const heroY = useTransform(scrollY, [0, 900], shouldReduceMotion ? [0, 0] : [0, 400]);
  const heroScale = useTransform(scrollY, [0, 270], shouldReduceMotion ? [1, 1] : [1, 1.1]);
  const heroOpacity = useTransform(scrollY, [0, 360], [1, 0]);

  return (
    <>
      {/* ─── Luxury Hero Section ────────────────────────────── */}
      <section className="relative min-h-[100svh] flex items-center justify-center overflow-visible">
        {/* Parallax Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
        <m.div
          style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
          className="absolute inset-0"
        >
          {meta.image ? (
            <div className="relative w-full h-full">
              {/* lowercase attr: react-dom 18.3 doesn't map camelCase fetchPriority (React 19+) */}
              <img
                src={meta.image}
                {...responsiveImg(meta.image, IMG_SIZES.full)}
                alt=""
                {...{ fetchpriority: 'high' }}
                decoding="async"
                className="w-full h-full object-cover saturate-[0.7] brightness-[0.35] contrast-[1.1]"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-navy-950 via-transparent to-navy-950" />
            </div>
          ) : (
              <div className="w-full h-full bg-navy-850" />
          )}
        </m.div>
        </div>

        {/* Institutional Grid Glow */}
        <div className="absolute inset-0 z-[1] opacity-[0.03] pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(var(--gold-20) 1px, transparent 1px), linear-gradient(90deg, var(--gold-20) 1px, transparent 1px)', backgroundSize: '100px 100px' }}
        />

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 pt-24">
          <m.div
             initial={{ opacity: 0, scale: 0.98 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={`flex items-center gap-6 mb-16 ${isAr ? 'flex-row-reverse' : ''}`}>
              <Link to="/products" className={`group flex items-center gap-4 px-6 py-3 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-gold-500/30 transition shadow-2xl ${isAr ? 'flex-row-reverse' : ''}`}>
                <ArrowLeft size={16} className={`text-white/50 group-hover:text-gold-500 transition ${isAr ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} />
                <span className="text-xs font-black uppercase tracking-[0.3em] text-white/55 group-hover:text-white transition-colors">{t('product_detail.labels.back_to_portfolio', { defaultValue: 'PORTFOLIO' })}</span>
              </Link>
              <div className={`h-px flex-1 bg-gradient-to-r from-gold-500/20 via-transparent to-transparent ${isAr ? 'rotate-180' : ''}`} />
            </div>

            <div className="grid lg:grid-cols-12 gap-16 items-end relative">
              <div className="lg:col-span-8">
                <h1 className={`text-[clamp(48px,12vw,160px)] font-black leading-none tracking-tighter text-white mb-10 uppercase font-display select-none overflow-visible py-2 ${isAr ? 'text-right' : 'text-left'}`}>
                  <m.span
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {/* products.<id>.h1 exists only where the bare product name
                        is too thin to work as a heading — "Sulphur" is seven
                        characters and says nothing a search engine can use. It
                        is deliberately separate from products.<id>.title, which
                        labels the footer links, the product cards and the RFQ
                        dropdown and has to stay short. */}
                    {t(`products.${productId}.h1`, { defaultValue: title })}
                  </m.span>
                </h1>
              </div>
              <div className="lg:col-span-4 pb-12">
                 <m.div
                   initial={{ opacity: 0, x: 30 }}
                   animate={{ opacity: 1, x: 0 }}
                   transition={{ duration: 1.2, delay: 0.6 }}
                   className="bg-navy-900/80 border border-white/[0.08] overflow-hidden"
                 >
                    {/* Card header */}
                    <div className={`flex items-center justify-between px-8 py-4 border-b border-white/[0.06] ${isAr ? 'flex-row-reverse' : ''}`}>
                       <div className={`flex items-center gap-3 ${isAr ? 'flex-row-reverse' : ''}`}>
                          <Globe size={13} className="text-gold-500" />
                          <span className="text-[0.6875rem] font-black uppercase tracking-[0.45em] text-gold-500">{t(`products_page.sectors.${meta.sector.toLowerCase()}`, { defaultValue: meta.sector })}</span>
                       </div>
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
                    </div>

                    <div className={`px-8 pt-8 pb-6 ${isAr ? 'text-right' : ''}`}>
                       <p className={`text-[0.9375rem] text-white/60 font-light leading-relaxed font-body text-pretty ${isAr ? 'leading-loose' : ''}`}>
                          {description}
                       </p>
                    </div>

                    {/* Data grid */}
                    <div className="grid grid-cols-2 border-t border-white/[0.05]">
                      {[
                        { label: t('product_detail.labels.classification'), value: subtitle },
                        { label: t('product_detail.labels.market_status'), value: t('product_detail.values.dynamic_allocation') },
                        { label: t('product_detail.labels.base_origin'), value: meta.origin[0] },
                        { label: t('product_detail.labels.security', { defaultValue: 'Security' }), value: 'SGS / UCP 600' },
                      ].map((item, i) => (
                        <div
                          key={item.label}
                          className={`min-w-0 px-8 py-5 ${i % 2 === 0 ? (isAr ? 'border-l border-white/[0.04]' : 'border-r border-white/[0.04]') : ''} ${i >= 2 ? 'border-t border-white/[0.04]' : ''} ${isAr ? 'text-right' : ''}`}
                        >
                          <span className="text-[0.6875rem] font-black uppercase tracking-[0.2em] text-white/55 block mb-2">{item.label}</span>
                          <p className="text-[0.8125rem] font-bold text-white/70 uppercase tracking-wide leading-tight break-words">{item.value}</p>
                        </div>
                      ))}
                    </div>
                 </m.div>
              </div>
            </div>
          </m.div>
        </div>

        {/* Interactive Mouse Hint */}
        <m.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className={`absolute bottom-12 hidden lg:flex flex-col items-center gap-4 opacity-30 ${isAr ? 'left-12' : 'right-12'}`}
        >
           <span className="text-xs font-black uppercase tracking-[0.4em] text-white [writing-mode:vertical-rl]">{t('product_detail.scroll_down', { defaultValue: 'Scroll to Explore' })}</span>
           <MousePointer2 size={16} className="text-white" />
        </m.div>
      </section>

      {/* ─── Product Definition — AI-extractable prose & specs ─── */}
      <section aria-label={`${title} product overview`} className="relative z-10 border-t border-white/[0.05]">
        <article itemScope itemType="https://schema.org/Product">
          <meta itemProp="name" content={title} />
          <meta itemProp="brand" content="Trilogy Supplies Commercial Agencies Trading LLC" />

          <div className="max-w-[1400px] mx-auto">
            {/* Section identifier */}
            <div className={`flex items-baseline justify-between px-6 py-4 border-b border-white/[0.04] ${isAr ? 'flex-row-reverse' : ''}`}>
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-gold-400/70">{t('product_detail.product_overview', { defaultValue: 'Product Overview' })}</span>
              <span aria-hidden="true" className="text-[0.6875rem] font-mono text-white/55 uppercase tracking-widest hidden md:block">{productId?.toUpperCase()} / SPEC-SHEET</span>
            </div>

            {/* Two-column: description + spec rows */}
            <div className="grid lg:grid-cols-5 divide-y lg:divide-y-0 divide-white/[0.04]">
              <div className={`lg:col-span-2 px-6 py-10 ${isAr ? 'lg:border-l border-white/[0.04] lg:order-2' : 'lg:border-r border-white/[0.04]'}`}>
                <p className={`text-white/60 text-[0.9375rem] leading-[1.75] max-w-[55ch] font-body ${isAr ? 'text-right' : ''}`} itemProp="description">
                  {description}
                </p>
              </div>

              <dl className={`lg:col-span-3 ${isAr ? 'lg:order-1' : ''}`}>
                {[
                  { label: t('products_page.modal.origin'), abbr: undefined as string | undefined, value: meta.origin.join(', ') },
                  { label: t('products_page.modal.min_order'), abbr: undefined, value: meta.minOrder },
                  { label: t('products_page.modal.lead_time'), abbr: undefined, value: meta.leadTime },
                  { label: t('products_page.modal.incoterms'), abbr: 'International Commercial Terms', value: meta.incoterms.join(', ') },
                  { label: t('products_page.modal.inspection'), abbr: undefined, value: meta.inspection },
                  { label: t('product_detail.labels.sector', { defaultValue: 'Sector' }), abbr: undefined, value: t(`products_page.sectors.${meta.sector.toLowerCase()}`, { defaultValue: meta.sector }) },
                ].map(({ label, abbr: abbrTitle, value }) => (
                  <div
                    key={label}
                    className={`flex items-baseline justify-between gap-8 px-6 py-4 border-b border-white/[0.04] last:border-b-0 hover:bg-white/[0.012] transition-colors group cursor-default ${isAr ? 'flex-row-reverse' : ''}`}
                  >
                    <dt className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-white/55 group-hover:text-white/65 transition-colors shrink-0">
                      {abbrTitle ? <abbr title={abbrTitle} className="no-underline">{label}</abbr> : label}
                    </dt>
                    <dd className={`text-[0.8125rem] font-semibold text-white/60 uppercase tracking-wide leading-tight group-hover:text-white/80 transition-colors ${isAr ? 'text-left' : 'text-right'}`}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </article>
      </section>

      {/* ─── Photo Gallery — every product that ships images ────── */}
      {meta?.images && meta.images.length > 0 && (
        <ProductGallery
          images={meta.images}
          title={t('product_detail.gallery_title', { name: title, defaultValue: '{{name}} Gallery' })}
        />
      )}
    </>
  );
}
