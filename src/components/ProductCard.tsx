import React, { useRef, useState, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { m, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Globe2, MapPin, Anchor, ShieldCheck, ArrowUpRight, TrendingUp, X, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Sprout, Beaker, Cog, HardHat, Zap, Droplets, Factory, Mountain } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { PRODUCT_META } from '@/data/productData'
import { responsiveImg, IMG_SIZES } from '@/utils/responsiveImage'

const iconMap: Record<string, React.ElementType> = {
  '🌱': Sprout, '🧪': Beaker, '⚙️': Cog, '🏗️': HardHat,
  '⚡': Zap, '🛢️': Droplets, '🌍': Globe2, '🚢': Factory, '📋': ShieldCheck,
  '⏳': Mountain, '⛏️': Mountain,
}

const sectorColor: Record<string, string> = {
  Agriculture: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Construction: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Energy:       'text-blue-400  bg-blue-400/10  border-blue-400/20',
}

// ─── Full-screen gallery modal ──────────────────────────────
const GalleryModal = React.forwardRef<HTMLDivElement, {
  images: string[]
  startIndex: number
  title: string
  onClose: () => void
}>(function GalleryModal({ images, startIndex, title, onClose }, forwardedRef) {
  const { t } = useTranslation()
  const [idx, setIdx] = useState(startIndex)

  // Internal ref for focus management; also satisfies the forwarded ref
  const innerRef = useRef<HTMLDivElement | null>(null)

  // Merge forwardedRef + innerRef onto the same node
  const mergeRef = useCallback((node: HTMLDivElement | null) => {
    innerRef.current = node
    if (typeof forwardedRef === 'function') {
      forwardedRef(node)
    } else if (forwardedRef) {
      (forwardedRef as React.MutableRefObject<HTMLDivElement | null>).current = node
    }
  }, [forwardedRef])

  // Shift focus to the first button in the dialog on mount (Fix 3 — WCAG 2.4.3)
  useEffect(() => {
    innerRef.current?.querySelector('button')?.focus()
  }, [])

  const prev = useCallback(() => setIdx((i) => (i - 1 + images.length) % images.length), [images.length])
  const next = useCallback(() => setIdx((i) => (i + 1) % images.length), [images.length])

  // ponytail: inlined useLatest — avoids stale-closure onClose in the keydown listener below
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose }, [onClose])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape')     onCloseRef.current()
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onCloseRef, prev, next])

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Focus trap — Tab cycles within the modal
  useEffect(() => {
    const modal = innerRef.current
    if (!modal) return
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const focusable = Array.from(
        modal.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
      )
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus() }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <m.div
      ref={mergeRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
      tabIndex={-1}
      className="fixed inset-0 z-[9999] flex flex-col outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/92"
        onClick={onClose}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-5 pb-3 shrink-0">
        <div>
          <p className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-white/55 mb-0.5">
            {t('product_card.gallery_label')}
          </p>
          <h3 id="gallery-title" className="text-sm font-black uppercase tracking-widest text-white">{title}</h3>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-white/55">
            {idx + 1} <span className="text-white/55">/</span> {images.length}
          </span>
          <button
            onClick={onClose}
            aria-label="Close gallery"
            className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors duration-200"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Main photo — prev/next as flex siblings so they never overlay the image */}
      <div className="relative z-10 flex-1 flex items-center min-h-0">
        <button
          onClick={prev}
          aria-label="Previous photo"
          className="shrink-0 w-12 h-12 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/70 transition-colors duration-200 mx-2"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="flex-1 flex items-center justify-center min-h-0 min-w-0">
          <AnimatePresence mode="wait">
            <m.img
              key={idx}
              src={images[idx]}
              {...responsiveImg(images[idx], IMG_SIZES.full)}
              alt={`${title} ${idx + 1}`}
              decoding="async"
              className="max-w-full max-h-full rounded-2xl object-contain shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
            />
          </AnimatePresence>
        </div>

        <button
          onClick={next}
          aria-label="Next photo"
          className="shrink-0 w-12 h-12 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/70 transition-colors duration-200 mx-2"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Thumbnail strip */}
      <div className="relative z-10 flex gap-2 justify-center px-6 py-4 shrink-0 overflow-x-auto">
        {images.map((src, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`View ${title} photo ${i + 1}`}
            aria-pressed={i === idx}
            className={`shrink-0 w-14 h-10 rounded-lg overflow-hidden border-2 transition-[border-color,opacity,transform] duration-200 ${
              i === idx ? 'border-gold-400 opacity-100 scale-105' : 'border-transparent opacity-40 hover:opacity-70'
            }`}
          >
            <img src={src} {...responsiveImg(src, IMG_SIZES.thumb)} alt={`${title} photo ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </m.div>
  )
})

// ─── Auto-rotating carousel ─────────────────────────────────
function PhotoCarousel({
  images, title, photoCountLabel, viewAllLabel, onOpenGallery,
}: {
  images: string[]
  title: string
  photoCountLabel: string
  viewAllLabel: string
  onOpenGallery: (idx: number) => void
}) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  // Stop auto-rotation when the card is off-screen (IntersectionObserver)
  const cardRef = useRef<HTMLDivElement>(null)
  const visibleRef = useRef(false)
  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { visibleRef.current = e.isIntersecting }, { threshold: 0.1 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Rotate every 3.5 s unless paused or reduced-motion is preferred
  useEffect(() => {
    if (paused || prefersReducedMotion || images.length < 2) return
    const id = setInterval(() => {
      if (!visibleRef.current) return
      setCurrent((i) => (i + 1) % images.length)
    }, 3500)
    return () => clearInterval(id)
  }, [paused, prefersReducedMotion, images.length])

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      aria-label={`Open ${title} photo gallery`}
      aria-live="off"
      className="relative w-full h-48 sm:h-56 md:h-64 overflow-hidden rounded-t-[2rem] shrink-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-gold-400/60 focus-visible:ring-inset focus-visible:outline-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { if (!prefersReducedMotion) setPaused(false) }}
      onFocus={() => setPaused(true)}
      onClick={() => onOpenGallery(current)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenGallery(current) } }}
    >
      {/* Crossfading photos */}
      <AnimatePresence mode="sync">
        <m.img
          key={current}
          src={images[current]}
          {...responsiveImg(images[current], IMG_SIZES.card)}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover brightness-75"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.8 }}
        />
      </AnimatePresence>

      {/* Bottom gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-navy-800 pointer-events-none" />

      {/* Top-left: photo count badge */}
      <div className="absolute top-3 end-3 flex items-center gap-1.5 bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5">
        <Images size={11} className="text-gold-400" />
        <span className="text-xs font-mono font-bold text-white/70">{photoCountLabel}</span>
      </div>

      {/* Top-right: "click to expand" hint — only on hover */}
      <m.div
        className="absolute bottom-3 end-3 bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
      >
        <span className="text-xs font-mono text-white/50 uppercase tracking-widest">{viewAllLabel}</span>
      </m.div>

      {/* Manual prev/next for reduced-motion users (auto-rotation disabled) — 44px touch targets */}
      {prefersReducedMotion && images.length > 1 && (
        <div className="absolute inset-y-0 inset-x-0 flex items-center justify-between px-2 pointer-events-none z-10">
          <button
            className="pointer-events-auto w-11 h-11 flex items-center justify-center rounded-full bg-black/60 border border-white/10 text-white/70 hover:text-white transition-colors"
            onClick={(e) => { e.stopPropagation(); setCurrent((i) => (i - 1 + images.length) % images.length) }}
            aria-label="Previous photo"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            className="pointer-events-auto w-11 h-11 flex items-center justify-center rounded-full bg-black/60 border border-white/10 text-white/70 hover:text-white transition-colors"
            onClick={(e) => { e.stopPropagation(); setCurrent((i) => (i + 1) % images.length) }}
            aria-label="Next photo"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* Dot indicators — each button is 44px tall for touch compliance */}
      {images.length > 1 && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setPaused(true); setCurrent(i) }}
              aria-label={`Go to photo ${i + 1}`}
              className="w-11 h-11 flex items-center justify-center"
            >
              <span className={`block rounded-full transition duration-300 ${
                i === current
                  ? 'w-4 h-1.5 bg-gold-400'
                  : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/60'
              }`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Product Card ───────────────────────────────────────────
interface ProductCardProps {
  cat: { id: string; title: string; subtitle: string; icon: string; items: string[] }
  index: number
}

export default React.memo(function ProductCard({ cat, index }: ProductCardProps) {
  const { t } = useTranslation()
  const meta = PRODUCT_META[cat.id]
  const title = t(`products.${cat.id}.title`, cat.title)
  const subtitle = t(`products.${cat.id}.subtitle`, cat.subtitle)
  const items = t(`products.${cat.id}.items`, { returnObjects: true, defaultValue: cat.items }) as string[]

  const ref = useRef<HTMLDivElement>(null)
  const Icon = iconMap[cat.icon] || Globe2
  const demandVal = meta?.demand
  const sectorCls = sectorColor[meta?.sector] ?? 'text-gold-400 bg-gold-400/10 border-gold-400/20'
  const accentToken = meta?.sector === 'Agriculture' ? 'emerald' : meta?.sector === 'Energy' ? 'blue' : 'gold'

  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryStart, setGalleryStart] = useState(0)

  // Track the element that triggered the gallery so focus can be returned on close
  const galleryTriggerRef = useRef<HTMLElement | null>(null)

  const openGallery = useCallback((idx: number) => {
    galleryTriggerRef.current = document.activeElement as HTMLElement
    setGalleryStart(idx)
    setGalleryOpen(true)
  }, [])

  const closeGallery = useCallback(() => {
    setGalleryOpen(false)
    // Return focus to the trigger after the exit animation frame
    requestAnimationFrame(() => {
      galleryTriggerRef.current?.focus()
    })
  }, [])

  // photos: use images[] gallery if defined, otherwise single image fallback
  const photos: string[] = meta?.images?.length ? meta.images : meta?.image ? [meta.image] : []

  const rafRef = useRef(0)

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const clientX = e.clientX
    const clientY = e.clientY
    const target  = e.currentTarget
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      if (!ref.current) return
      const rect = ref.current.getBoundingClientRect()
      target.style.setProperty('--mouse-x', `${clientX - rect.left}px`)
      target.style.setProperty('--mouse-y', `${clientY - rect.top}px`)
    })
  }, [])

  const handleMouseLeave = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <>
      <m.div
        ref={ref}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ delay: index * 0.07, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative flex flex-col bg-navy-800/80 border border-white/[0.06] hover:border-gold-400/25 hover:shadow-[0_12px_60px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow] duration-500 rounded-[2rem] shadow-[0_4px_40px_rgba(0,0,0,0.5)] overflow-hidden"
      >
        {/* Spotlight */}
        <div
          className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0 rounded-[2rem]"
          style={{ background: 'radial-gradient(450px circle at var(--mouse-x,50%) var(--mouse-y,50%), var(--gold-07), transparent 70%)' }}
        />
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        {/* Sector accent strip */}
        <div
          className="absolute start-0 inset-y-8 w-[3px] rounded-full z-20 pointer-events-none"
          style={{ background: `rgba(var(--accent-${accentToken}), 0.55)`, boxShadow: `0 0 18px rgba(var(--accent-${accentToken}), 0.35)` }}
        />

        {/* ── Photo area ── */}
        {photos.length > 1 ? (
          <PhotoCarousel
            images={photos}
            title={title}
            photoCountLabel={t('product_card.photo_count', { n: photos.length, defaultValue: '{{n}} photos' })}
            viewAllLabel={t('product_card.view_all', { defaultValue: 'View all' })}
            onOpenGallery={(i) => openGallery(i)}
          />
        ) : photos.length === 1 ? (
          <div
            className="relative w-full h-64 overflow-hidden rounded-t-[2rem] shrink-0 cursor-pointer"
            onClick={() => openGallery(0)}
          >
            <img
              src={photos[0]}
              {...responsiveImg(photos[0], IMG_SIZES.card)}
              alt={title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover brightness-75 group-hover:brightness-90 scale-105 group-hover:scale-100 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-navy-800" />
          </div>
        ) : null}

        {photos.length > 0 && meta?.sector && (
          <div className={`absolute top-3 start-3 z-30 text-xs font-black uppercase tracking-[0.22em] border px-2 py-1 rounded-lg ${sectorCls}`}>
            {t(`products_page.sectors.${meta.sector.toLowerCase()}`, { defaultValue: meta.sector })}
          </div>
        )}

        {/* Trade data strip */}
        <div className="flex items-stretch divide-x divide-white/[0.06] bg-navy-950/80 shrink-0 border-b border-white/[0.05]">
          <div className="flex-1 min-w-0 flex flex-col gap-0.5 px-2.5 py-2.5">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.06em] text-white/60 truncate">{t('product_card.min_order', { defaultValue: 'Min Order' })}</span>
            <span className="text-xs font-mono font-bold text-white/65 truncate">{meta?.minOrder}</span>
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-0.5 px-2.5 py-2.5">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.06em] text-white/60 truncate">{t('product_card.lead_time', { defaultValue: 'Lead Time' })}</span>
            <span className="text-xs font-mono font-bold text-white/65 truncate">{meta?.leadTime}</span>
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-0.5 px-2.5 py-2.5">
            <span className="text-[0.6875rem] font-black uppercase tracking-[0.06em] text-white/60 truncate">{t('product_card.inspection', { defaultValue: 'Inspection' })}</span>
            <span title={meta?.inspection} className="text-xs font-mono font-bold text-emerald-400/70 truncate">{meta?.inspection?.split(' / ')[0]}</span>
          </div>
        </div>

        {/* Watermark icon */}
        <div className="absolute top-2 right-2 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-700 pointer-events-none">
          <Icon size={140} strokeWidth={0.4} />
        </div>

        {/* ── Card body ── */}
        <div className="relative z-10 p-7 flex flex-col h-full">

          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400/15 to-gold-400/5 border border-gold-400/20 flex items-center justify-center text-gold-400 shadow-[0_0_20px_var(--gold-08)] group-hover:border-gold-400/40 transition-colors duration-500 shrink-0">
              <Icon size={22} />
            </div>
            {demandVal != null && (
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={10} className="text-gold-400/60" />
                <span className="text-xs font-black uppercase tracking-widest text-white/50">{t('products_page.market_demand')}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-20">
                  <Progress value={demandVal} className="h-1.5 bg-white/5 [&>div]:bg-gradient-to-r [&>div]:from-gold-400/60 [&>div]:to-gold-400" />
                </div>
                <span className="text-xs font-mono font-bold text-gold-400/80 tabular-nums">{demandVal}%</span>
              </div>
            </div>
            )}
          </div>

          {/* Title + subtitle */}
          <div className="mb-5">
            <h3 className="text-xl font-black tracking-tight text-white group-hover:text-gold-400 transition-colors duration-500 uppercase font-display leading-tight mb-1.5">
              {title}
            </h3>
            <p className="text-white/60 text-xs leading-relaxed font-light line-clamp-2 group-hover:text-white/80 transition-colors duration-500">
              {subtitle}
            </p>
          </div>

          {/* Spec chips */}
          {Array.isArray(items) && items.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-5">
              {items.slice(0, 4).map((item, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs font-mono text-white/60 group-hover:border-gold-400/15 group-hover:text-white/80 transition duration-500">
                  {item}
                </span>
              ))}
            </div>
          )}

          {/* Inline photo strip — only when multiple photos */}
          {photos.length > 1 && (
            <div className="flex gap-1.5 mb-5">
              {photos.slice(0, 4).map((src, i) => (
                <button
                  key={i}
                  onClick={() => openGallery(i)}
                  aria-label={`View ${title} photo ${i + 1}`}
                  className="relative flex-1 h-14 rounded-xl overflow-hidden border border-white/[0.06] hover:border-gold-400/40 transition duration-300 group/thumb"
                >
                  <img src={src} {...responsiveImg(src, IMG_SIZES.thumb)} alt={`${title} photo ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover brightness-60 group-hover/thumb:brightness-90 transition duration-300" />
                  {i === 3 && photos.length > 4 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-xs font-black text-white/80">+{photos.length - 4}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          <Separator className="bg-white/[0.06] mb-4 group-hover:bg-white/[0.1] transition-colors duration-700" />

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <MapPin size={9} className="text-white/50 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-white/50">{t('product_card.sourcing', { defaultValue: 'Sourcing' })}</span>
              </div>
              <p className="text-xs font-mono text-white/60 truncate">{meta?.origin?.slice(0, 2).join(' · ')}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Anchor size={9} className="text-white/50 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-white/50">{t('products_page.modal.incoterms')}</span>
              </div>
              <p className="text-xs font-mono text-white/60">{meta?.incoterms?.slice(0, 3).join(' · ')}</p>
            </div>
          </div>

          {/* CTA */}
          <div className="mt-auto flex gap-2.5">
            <Link
              to={cat.id === 'srf' ? '/products/srf' : `/products/${cat.id}`}
              className="group/btn flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/[0.07] hover:border-white/20 bg-transparent transition duration-300"
            >
              <span className="text-xs font-black uppercase tracking-[0.2em] text-white/60 group-hover/btn:text-white/95 transition-colors">
                {t('products_page.full_spec')}
              </span>
              <ArrowUpRight size={11} className="text-white/60 group-hover/btn:text-white/95 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition duration-300 rtl:-scale-x-100" />
            </Link>
            <Link
              to={`/contact?product=${cat.id}`}
              className="group/rfq flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl transition duration-300 hover:brightness-110"
              style={{
                background: `rgba(var(--accent-${accentToken}), 0.1)`,
                border: `1px solid rgba(var(--accent-${accentToken}), 0.22)`,
              }}
            >
              <span
                className="text-xs font-black uppercase tracking-[0.2em] opacity-70 group-hover/rfq:opacity-100 transition-opacity duration-300"
                style={{ color: `rgb(var(--accent-${accentToken}))` }}
              >
                {t('products_page.request_quote')}
              </span>
            </Link>
          </div>
        </div>
      </m.div>

      {/* ── Gallery modal (portal-like via AnimatePresence) ── */}
      <AnimatePresence>
        {galleryOpen && photos.length > 0 && (
          <GalleryModal
            images={photos}
            startIndex={galleryStart}
            title={title}
            onClose={closeGallery}
          />
        )}
      </AnimatePresence>
    </>
  )
})
