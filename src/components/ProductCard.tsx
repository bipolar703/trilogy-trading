import React, { useRef, useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { m, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, X, ChevronLeft, ChevronRight, Images, MapPin, Anchor, Sprout, Cog, Zap, FlaskConical, Hourglass, Mountain, Pickaxe, Globe2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRODUCT_META } from '@/data/productData'
import { responsiveImg, IMG_SIZES } from '@/utils/responsiveImage'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'

// Emoji -> icon component. The data model stores an emoji per category (siteData.ts);
// this maps it to a real icon for the card's badge and background watermark. srf and
// energy share the same lightning emoji in the source data, so they intentionally
// share Zap here too — inherited from how the categories were authored, not a bug.
const iconMap: Record<string, React.ElementType> = {
  '🌱': Sprout, '⚙️': Cog, '⚡': Zap, '🟡': FlaskConical,
  '⏳': Hourglass, '🪨': Mountain, '⛏️': Pickaxe,
}

// Restored from the pre-token-collapse design (dropped in a6b8b78 along with an ad-hoc
// palette that had genuine problems elsewhere on the page). Chemicals is added here —
// sulphur and silica carry that sector now and didn't exist when this map was written.
const sectorColor: Record<string, string> = {
  Agriculture:  'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Construction: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Energy:       'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Chemicals:    'text-violet-400 bg-violet-400/10 border-violet-400/20',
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
  const reducedMotion = useReducedMotion()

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
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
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
      className="fixed inset-0 z-[150] flex flex-col outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.25 }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-navy-950/95"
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
            aria-label={t('products_page.catalog.gallery_close')}
            className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Main photo — prev/next as flex siblings so they never overlay the image */}
      <div className="relative z-10 flex-1 flex items-center min-h-0">
        <button
          onClick={prev}
          aria-label={t('products_page.catalog.photo_previous')}
          className="shrink-0 w-12 h-12 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/70 transition-colors duration-200 mx-2"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="flex-1 h-full flex items-center justify-center min-h-0 min-w-0">
          <AnimatePresence mode="wait">
            <m.img
              key={idx}
              src={images[idx]}
              {...responsiveImg(images[idx], IMG_SIZES.full)}
              alt={`${title} ${idx + 1}`}
              decoding="async"
              className="max-w-full max-h-full rounded-2xl object-contain shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
              initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.96 }}
              transition={{ duration: reducedMotion ? 0 : 0.22 }}
            />
          </AnimatePresence>
        </div>

        <button
          onClick={next}
          aria-label={t('products_page.catalog.photo_next')}
          className="shrink-0 w-12 h-12 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-black/70 transition-colors duration-200 mx-2"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Thumbnail strip */}
      <div className="relative z-10 flex gap-2 justify-start sm:justify-center px-6 py-4 shrink-0 overflow-x-auto">
        {images.map((src, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`View ${title} photo ${i + 1}`}
            aria-pressed={i === idx}
            className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-[border-color,opacity,transform] duration-200 ${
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

// Restored from the pre-5df1bea design: photos auto-rotate and crossfade rather
// than sitting still for a manual click-through. Real richness the "cut the
// invented market data" pass took out as collateral damage — nothing here claims
// to be live data, it is just a slideshow.
function PhotoCarousel({ images, title, onOpenGallery }: {
  images: string[]; title: string; onOpenGallery: (index: number) => void
}) {
  const { t } = useTranslation()
  const prefersReducedMotion = useReducedMotion() ?? false
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  // Stop rotating once the card scrolls off-screen — no point animating what
  // nobody can see, and it keeps a long grid from running dozens of timers.
  const areaRef = useRef<HTMLDivElement>(null)
  const visibleRef = useRef(false)
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => { visibleRef.current = e.isIntersecting }, { threshold: 0.1 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    if (paused || prefersReducedMotion || images.length < 2) return
    const id = setInterval(() => {
      if (!visibleRef.current) return
      setCurrent((i) => (i + 1) % images.length)
    }, 3500)
    return () => clearInterval(id)
  }, [paused, prefersReducedMotion, images.length])

  const focusClass = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-400'

  return (
    <div
      ref={areaRef}
      role="button"
      tabIndex={0}
      aria-label={t('products_page.catalog.gallery_open', { title })}
      className={`group/photo relative aspect-[16/10] shrink-0 overflow-hidden bg-navy-900 cursor-pointer ${focusClass}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { if (!prefersReducedMotion) setPaused(false) }}
      onFocus={() => setPaused(true)}
      onClick={() => onOpenGallery(current)}
      onKeyDown={(e) => {
        // Guard against bubbled keydowns from the nested prev/next/dot buttons.
        // Without the target check, pressing Enter on "Next photo" bubbled here,
        // this handler preventDefault()'d it (cancelling the button's own native
        // Enter-activates-click behavior) and opened the gallery instead of
        // advancing the photo — the reduced-motion arrows were unusable by
        // keyboard.
        if (e.target !== e.currentTarget) return
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpenGallery(current) }
      }}
    >
      <AnimatePresence mode="sync">
        <m.img
          key={current}
          src={images[current]}
          {...responsiveImg(images[current], '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px')}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.8 }}
        />
      </AnimatePresence>
      <span className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950/75 to-transparent pointer-events-none" />
      <span className="absolute bottom-3 end-3 inline-flex items-center gap-2 px-2.5 py-2 rounded-md bg-navy-950/85 text-xs text-white pointer-events-none">
        <Images size={14} aria-hidden="true" />{t('product_card.photo_count', { n: images.length, count: images.length })}
      </span>

      {/* Manual prev/next only for reduced-motion users — auto-rotation is off for
          them, so this is how they see the other photos at all. */}
      {prefersReducedMotion && images.length > 1 && (
        <div className="absolute inset-y-0 inset-x-0 flex items-center justify-between px-2 pointer-events-none z-10" dir="ltr">
          <button type="button"
            onClick={(e) => { e.stopPropagation(); setCurrent(i => (i - 1 + images.length) % images.length) }}
            aria-label={t('products_page.catalog.photo_previous')}
            className={`pointer-events-auto w-11 h-11 flex items-center justify-center rounded-full bg-black/60 border border-white/10 text-white/70 hover:text-white transition-colors ${focusClass}`}
          ><ChevronLeft size={16} aria-hidden="true" /></button>
          <button type="button"
            onClick={(e) => { e.stopPropagation(); setCurrent(i => (i + 1) % images.length) }}
            aria-label={t('products_page.catalog.photo_next')}
            className={`pointer-events-auto w-11 h-11 flex items-center justify-center rounded-full bg-black/60 border border-white/10 text-white/70 hover:text-white transition-colors ${focusClass}`}
          ><ChevronRight size={16} aria-hidden="true" /></button>
        </div>
      )}

      {/* Dot indicators — the primary way to jump to a photo when motion is on.
          44px touch target on the button; the visible dot itself is smaller. */}
      {images.length > 1 && (
        <div className="absolute bottom-0 start-1/2 -translate-x-1/2 flex z-10">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => { e.stopPropagation(); setPaused(true); setCurrent(i) }}
              aria-label={`Go to photo ${i + 1}`}
              className={`w-11 h-11 flex items-center justify-center ${focusClass}`}
            >
              <span className={`block rounded-full transition duration-300 ${
                i === current ? 'w-4 h-1.5 bg-gold-400' : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/60'
              }`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface ProductCardProps {
  cat: { id: string; title: string; subtitle: string; icon: string; items: string[] }
}

export default React.memo(function ProductCard({ cat }: ProductCardProps) {
  const { t } = useTranslation()
  const meta = PRODUCT_META[cat.id]
  const title = t(`products.${cat.id}.title`, cat.title)
  const subtitle = t(`products.${cat.id}.subtitle`, cat.subtitle)
  const items = t(`products.${cat.id}.items`, { returnObjects: true, defaultValue: cat.items }) as string[]
  const photos = meta.images?.length ? meta.images : meta.image ? [meta.image] : []
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [galleryStart, setGalleryStart] = useState(0)
  const galleryTriggerRef = useRef<HTMLElement | null>(null)
  const openGallery = (index: number) => {
    galleryTriggerRef.current = document.activeElement as HTMLElement
    setGalleryStart(index)
    setGalleryOpen(true)
  }
  const closeGallery = useCallback(() => setGalleryOpen(false), [])
  const linkFocus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-800'

  const Icon = iconMap[cat.icon] || Globe2
  const sectorCls = sectorColor[meta.sector] ?? 'text-gold-400 bg-gold-400/10 border-gold-400/20'
  const sectorLabel = t(`products_page.sectors.${meta.sector.toLowerCase()}`, { defaultValue: meta.sector })
  const demandVal = meta.demand

  // Cursor-follow spotlight, restored from the pre-token-collapse design.
  // rAF-throttled so the mousemove handler never runs more than once per frame.
  const cardRef = useRef<HTMLElement | null>(null)
  const rafRef = useRef(0)
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const node = cardRef.current
    if (!node) return
    const clientX = e.clientX
    const clientY = e.clientY
    cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      const rect = node.getBoundingClientRect()
      node.style.setProperty('--mouse-x', `${clientX - rect.left}px`)
      node.style.setProperty('--mouse-y', `${clientY - rect.top}px`)
    })
  }, [])
  const handleMouseLeave = useCallback(() => cancelAnimationFrame(rafRef.current), [])

  return (
    <>
      <article
        ref={cardRef as React.RefObject<HTMLElement>}
        aria-labelledby={`product-${cat.id}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative flex flex-col h-full min-w-0 rounded-2xl overflow-hidden bg-navy-800 border border-white/10 hover:border-gold-400/40 hover:shadow-[0_16px_50px_rgba(0,0,0,0.55)] transition-[border-color,box-shadow] duration-300"
      >
        {/* Cursor-follow spotlight */}
        <div
          className="pointer-events-none absolute -inset-px z-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'radial-gradient(420px circle at var(--mouse-x,50%) var(--mouse-y,50%), var(--gold-07), transparent 70%)' }}
        />

        {/* Sector accent strip */}
        <div
          className="absolute start-0 inset-y-6 w-[3px] rounded-full z-20 pointer-events-none"
          style={{ background: `rgba(${meta.accentRgb}, 0.55)`, boxShadow: `0 0 14px rgba(${meta.accentRgb}, 0.35)` }}
        />

        {/* Faint watermark icon */}
        <Icon size={120} strokeWidth={0.4} aria-hidden="true" className="absolute top-1 end-1 z-0 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity duration-700 pointer-events-none" />

        {photos.length > 0 && (
          <div className="relative">
            <PhotoCarousel images={photos} title={title} onOpenGallery={openGallery} />
            <span className={`absolute top-3 start-3 z-30 text-xs font-black uppercase tracking-[0.18em] border px-2 py-1 rounded-lg ${sectorCls}`}>
              {sectorLabel}
            </span>
          </div>
        )}

        {/* Trade data strip — restored from the pre-strip design. Sits right under
            the photo instead of buried at the bottom of the card, since min order
            and lead time are usually the first two numbers a buyer scans for. */}
        {photos.length > 0 && (
          <div className="relative z-10 flex items-stretch divide-x rtl:divide-x-reverse divide-white/[0.06] bg-navy-950/80 shrink-0 border-b border-white/[0.05]">
            <div className="flex-1 min-w-0 flex flex-col gap-0.5 px-2.5 py-2.5">
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.06em] text-white/60 truncate">{t('product_card.min_order')}</span>
              <span className="text-xs font-mono font-bold text-white/80 truncate">{meta.minOrder}</span>
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-0.5 px-2.5 py-2.5">
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.06em] text-white/60 truncate">{t('product_card.lead_time')}</span>
              <span className="text-xs font-mono font-bold text-white/80 truncate">{meta.leadTime}</span>
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-0.5 px-2.5 py-2.5">
              <span className="text-[0.6875rem] font-black uppercase tracking-[0.06em] text-white/60 truncate">{t('product_card.inspection')}</span>
              <span title={meta.inspection} className="text-xs font-mono font-bold text-emerald-400/70 truncate">{meta.inspection.split(' / ')[0]}</span>
            </div>
          </div>
        )}

        <div className="relative z-10 flex flex-col flex-1 p-5 lg:p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gold-400/15 to-gold-400/5 border border-gold-400/20 flex items-center justify-center text-gold-400 shrink-0 group-hover:border-gold-400/40 transition-colors duration-500">
              <Icon size={20} aria-hidden="true" />
            </div>
            {photos.length === 0 && (
              <p className="text-[0.6875rem] font-mono tracking-[0.12em] uppercase text-gold-400">{sectorLabel}</p>
            )}
            {demandVal != null && (
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-[0.65rem] font-black uppercase tracking-widest text-white/45">{t('products_page.market_demand')}</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-16"><Progress value={demandVal} className="h-1 bg-white/5 [&>div]:bg-gold-400" /></div>
                  <span className="text-xs font-mono font-bold text-gold-400/80 tabular-nums">{demandVal}%</span>
                </div>
              </div>
            )}
          </div>

          <h3 id={`product-${cat.id}`} className="font-display text-2xl font-semibold text-white leading-tight group-hover:text-gold-300 transition-colors duration-300">
            <Link to={`/products/${cat.id}`} className={`rounded-sm ${linkFocus}`}>{title}</Link>
          </h3>
          <p className="mt-2 text-sm text-white/65 leading-relaxed">{subtitle}</p>
          {Array.isArray(items) && <ul aria-label={t('products_page.modal.specs_label')} className="flex flex-wrap gap-1.5 mt-4 mb-5">
            {items.slice(0, 4).map(item => <li key={item} className="max-w-full px-2.5 py-1.5 rounded bg-white/[0.05] text-xs leading-relaxed text-white/80">{item}</li>)}
          </ul>}

          {/* Secondary thumbnail row — a second, always-visible way into the
              gallery besides the auto-rotating hero photo. Restored from the
              pre-strip design; only earns its keep when there is more than one
              photo to jump between. */}
          {photos.length > 1 && (
            <div className="flex gap-1.5 mb-5">
              {photos.slice(0, 4).map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => openGallery(i)}
                  aria-label={`View ${title} photo ${i + 1}`}
                  className="group/thumb relative flex-1 h-14 rounded-lg overflow-hidden border border-white/[0.06] hover:border-gold-400/40 transition-colors duration-300"
                >
                  <img src={src} {...responsiveImg(src, IMG_SIZES.thumb)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover brightness-75 group-hover/thumb:brightness-100 transition duration-300" />
                  {i === 3 && photos.length > 4 && (
                    <span className="absolute inset-0 bg-black/60 flex items-center justify-center text-xs font-black text-white/85">+{photos.length - 4}</span>
                  )}
                </button>
              ))}
            </div>
          )}

          <Separator className="bg-white/10 mt-auto mb-4" />

          {/* Sourcing + Incoterms, compact — min order/lead time/inspection already
              live in the strip above the fold, so this is the second-tier detail
              rather than a repeat of it. */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <MapPin size={9} aria-hidden="true" className="text-white/50 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-white/50">{t('product_card.sourcing')}</span>
              </div>
              <p className="text-xs font-mono text-white/70 truncate">{meta.origin.slice(0, 2).join(' · ')}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 mb-1">
                <Anchor size={9} aria-hidden="true" className="text-white/50 shrink-0" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-white/50">{t('products_page.modal.incoterms')}</span>
              </div>
              <p className="text-xs font-mono text-white/70 truncate">{meta.incoterms.slice(0, 3).join(' · ')}</p>
            </div>
          </div>

          {/* Request Quote takes the category's own accent color instead of a
              uniform gold everywhere — real per-category data (accentRgb),
              already defined in productData.ts, just never rendered. */}
          <div className="grid grid-cols-2 gap-3">
            <Link to={`/products/${cat.id}`} className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-2 py-2 rounded-md text-sm font-medium text-white/90 border border-white/20 hover:bg-white/5 hover:border-white/40 transition-colors ${linkFocus}`}>
              {t('products_page.full_spec')}<ArrowUpRight size={16} aria-hidden="true" className="shrink-0 rtl:-scale-x-100" />
            </Link>
            <Link
              to={`/contact?product=${cat.id}`}
              className={`inline-flex items-center justify-center min-h-11 px-2 py-2 rounded-md text-sm font-semibold transition-[filter] duration-300 hover:brightness-110 active:translate-y-px ${linkFocus}`}
              style={{ background: `rgba(${meta.accentRgb}, 0.16)`, border: `1px solid rgba(${meta.accentRgb}, 0.35)`, color: `rgb(${meta.accentRgb})` }}
            >
              {t('products_page.request_quote')}
            </Link>
          </div>
        </div>
      </article>
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence onExitComplete={() => galleryTriggerRef.current?.focus()}>
          {galleryOpen && <GalleryModal images={photos} startIndex={galleryStart} title={title} onClose={closeGallery} />}
        </AnimatePresence>, document.body,
      )}
    </>
  )
})
