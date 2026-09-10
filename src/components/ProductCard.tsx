import React, { useRef, useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { m, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, X, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRODUCT_META } from '@/data/productData'
import { responsiveImg, IMG_SIZES } from '@/utils/responsiveImage'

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

// Product photos stay still until the buyer chooses another image.
function PhotoCarousel({ images, title, onOpenGallery }: {
  images: string[]; title: string; onOpenGallery: (index: number) => void
}) {
  const { t } = useTranslation()
  const [current, setCurrent] = useState(0)
  const focusClass = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold-400'
  return (
    <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-navy-900">
      <button type="button" onClick={() => onOpenGallery(current)} aria-label={t('products_page.catalog.gallery_open', { title })}
        className={`group/photo absolute inset-0 w-full h-full ${focusClass}`}>
        <img src={images[current]} {...responsiveImg(images[current], '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 400px')}
          alt={title} loading="lazy" decoding="async" className="w-full h-full object-cover transition-transform duration-500 motion-safe:group-hover/photo:scale-[1.03]" />
        <span className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950/75 to-transparent pointer-events-none" />
        <span className="absolute bottom-3 end-3 inline-flex items-center gap-2 px-2.5 py-2 rounded-md bg-navy-950/85 text-xs text-white">
          <Images size={14} aria-hidden="true" />{t('product_card.photo_count', { n: images.length, count: images.length })}
        </span>
      </button>
      {images.length > 1 && <div className="absolute bottom-2 start-2 flex items-center gap-1" dir="ltr">
        <button type="button" onClick={() => setCurrent(i => (i - 1 + images.length) % images.length)} aria-label={t('products_page.catalog.photo_previous')}
          className={`w-11 h-11 flex items-center justify-center rounded-md bg-navy-950/85 text-white hover:bg-navy-800 transition-colors ${focusClass}`}><ChevronLeft size={18} aria-hidden="true" /></button>
        <span className="text-xs font-mono text-white px-1 tabular-nums bg-navy-950/85 rounded py-1">{current + 1}/{images.length}</span>
        <button type="button" onClick={() => setCurrent(i => (i + 1) % images.length)} aria-label={t('products_page.catalog.photo_next')}
          className={`w-11 h-11 flex items-center justify-center rounded-md bg-navy-950/85 text-white hover:bg-navy-800 transition-colors ${focusClass}`}><ChevronRight size={18} aria-hidden="true" /></button>
      </div>}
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

  return (
    <>
      <article aria-labelledby={`product-${cat.id}`} className="group flex flex-col h-full min-w-0 rounded-xl overflow-hidden bg-navy-800 border border-white/10 hover:border-gold-400/40 transition-colors duration-200">
        {photos.length > 0 && <PhotoCarousel images={photos} title={title} onOpenGallery={openGallery} />}
        <div className="flex flex-col flex-1 p-5 lg:p-6">
          <p className="text-[0.6875rem] font-mono tracking-[0.12em] uppercase text-gold-400 mb-2">
            {t(`products_page.sectors.${meta.sector.toLowerCase()}`, { defaultValue: meta.sector })}
          </p>
          <h3 id={`product-${cat.id}`} className="font-display text-3xl font-semibold text-white leading-tight">
            <Link to={`/products/${cat.id}`} className={`rounded-sm hover:text-gold-300 transition-colors ${linkFocus}`}>{title}</Link>
          </h3>
          <p className="mt-2 text-sm text-white/65 leading-relaxed">{subtitle}</p>
          {Array.isArray(items) && <ul aria-label={t('products_page.modal.specs_label')} className="flex flex-wrap gap-1.5 mt-4 mb-5">
            {items.slice(0, 4).map(item => <li key={item} className="max-w-full px-2.5 py-1.5 rounded bg-white/[0.05] text-xs leading-relaxed text-white/80">{item}</li>)}
          </ul>}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 mt-auto pt-5 border-t border-white/10 text-sm">
            <div><dt className="text-white/55 text-xs mb-1">{t('product_card.min_order')}</dt><dd className="font-mono text-white/90 tabular-nums">{meta.minOrder}</dd></div>
            <div><dt className="text-white/55 text-xs mb-1">{t('product_card.lead_time')}</dt><dd className="font-mono text-white/90 tabular-nums">{meta.leadTime}</dd></div>
            <div><dt className="text-white/55 text-xs mb-1">{t('product_card.sourcing')}</dt><dd className="text-white/80 leading-relaxed min-h-[2.75rem]">{meta.origin.join(' · ')}</dd></div>
            <div><dt className="text-white/55 text-xs mb-1">{t('products_page.modal.incoterms')}</dt><dd className="text-white/80 leading-relaxed min-h-[2.75rem]">{meta.incoterms.join(' · ')}</dd></div>
          </dl>
          <p className="mt-4 min-h-8 text-xs leading-relaxed text-white/60"><span>{t('product_card.inspection')}: </span>{meta.inspection}</p>
          <div className="grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-white/10">
            <Link to={`/products/${cat.id}`} className={`inline-flex items-center justify-center gap-1.5 min-h-11 px-2 py-2 rounded-md text-sm font-medium text-white/90 border border-white/20 hover:bg-white/5 hover:border-white/40 transition-colors ${linkFocus}`}>
              {t('products_page.full_spec')}<ArrowUpRight size={16} aria-hidden="true" className="shrink-0 rtl:-scale-x-100" />
            </Link>
            <Link to={`/contact?product=${cat.id}`} className={`inline-flex items-center justify-center min-h-11 px-2 py-2 rounded-md text-sm font-semibold text-navy-950 bg-gold-400 hover:bg-gold-300 transition-colors active:translate-y-px ${linkFocus}`}>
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
