import { useState, useCallback, useEffect } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { fadeUp } from './srfUtils'
import { responsiveImg, IMG_SIZES } from '@/utils/responsiveImage'

const SRF_PHOTOS = [
  '/srf/srf-1.webp',
  '/srf/srf-2.webp',
  '/srf/srf-3.webp',
  '/srf/srf-4.webp',
  '/srf/srf-5.webp',
  '/srf/srf-6.webp',
  '/srf/srf-7.webp',
  '/srf/srf-8.webp',
  '/srf/srf-9.webp',
]

export default function SRFGallery() {
  const [lightbox, setLightbox] = useState<number | null>(null)
  const close = useCallback(() => setLightbox(null), [])
  const prev = useCallback(() => setLightbox(i => i != null ? (i - 1 + SRF_PHOTOS.length) % SRF_PHOTOS.length : 0), [])
  const next = useCallback(() => setLightbox(i => i != null ? (i + 1) % SRF_PHOTOS.length : 0), [])

  useEffect(() => {
    if (lightbox == null) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [lightbox, close, prev, next])

  useEffect(() => {
    document.body.style.overflow = lightbox != null ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [lightbox])

  return (
    <section aria-label="SRF/RDF product photo gallery" className="max-w-7xl mx-auto px-6 py-20">
      <m.div {...fadeUp(0)} className="text-center mb-10">
        <span className="text-[0.6875rem] font-black uppercase tracking-[0.5em] text-emerald-400/70 block mb-3">Real Product Photos</span>
        <h2 className="text-3xl md:text-4xl font-black text-white/80 uppercase tracking-tight flex items-center justify-center gap-3">
          <Images size={28} className="text-emerald-400/60" />
          Photo Gallery
        </h2>
      </m.div>

      {/* Grid: 1 large + 8 small */}
      <m.div {...fadeUp(0.1)} className="grid grid-cols-4 grid-rows-3 gap-2 h-[520px]">
        {/* Hero photo — spans 2 cols × 2 rows */}
        <button
          className="col-span-2 row-span-2 relative overflow-hidden rounded-2xl group"
          onClick={() => setLightbox(0)}
        >
          <img src={SRF_PHOTOS[0]} {...responsiveImg(SRF_PHOTOS[0], IMG_SIZES.gridTile)} alt="Solid Recovered Fuel bales stored in processing facility" loading="lazy" decoding="async" className="w-full h-full object-cover brightness-80 group-hover:brightness-100 group-hover:scale-105 transition duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </button>

        {/* Photos 2–5 — each 1 col × 1 row */}
        {SRF_PHOTOS.slice(1, 5).map((src, i) => (
          <button
            key={i}
            className="relative overflow-hidden rounded-2xl group"
            onClick={() => setLightbox(i + 1)}
          >
            <img src={src} {...responsiveImg(src, IMG_SIZES.gridTile)} alt={`Solid Recovered Fuel product — photo ${i + 2}`} loading="lazy" decoding="async" className="w-full h-full object-cover brightness-70 group-hover:brightness-100 group-hover:scale-105 transition duration-500" />
          </button>
        ))}

        {/* Photos 6–9 — bottom row, 1 col each */}
        {SRF_PHOTOS.slice(5, 9).map((src, i) => (
          <button
            key={i}
            className={`relative overflow-hidden rounded-2xl group ${i === 3 ? 'relative' : ''}`}
            onClick={() => setLightbox(i + 5)}
          >
            <img src={src} {...responsiveImg(src, IMG_SIZES.gridTile)} alt={`Solid Recovered Fuel product — photo ${i + 6}`} loading="lazy" decoding="async" className="w-full h-full object-cover brightness-70 group-hover:brightness-100 group-hover:scale-105 transition duration-500" />
            {i === 3 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white font-black text-lg">+{SRF_PHOTOS.length - 8} more</span>
              </div>
            )}
          </button>
        ))}
      </m.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox != null && (
          <m.div
            className="fixed inset-0 z-[9999] flex flex-col bg-black/95 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 shrink-0">
              <span className="text-xs font-mono text-white/55">{lightbox + 1} / {SRF_PHOTOS.length}</span>
              <button onClick={close} aria-label="Close gallery" className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white/50 hover:text-white transition">
                <X size={16} />
              </button>
            </div>

            {/* Main image */}
            <div className="relative flex-1 flex items-center justify-center px-14 min-h-0">
              <AnimatePresence mode="wait">
                <m.img
                  key={lightbox}
                  src={SRF_PHOTOS[lightbox]}
                  {...responsiveImg(SRF_PHOTOS[lightbox], IMG_SIZES.full)}
                  alt={`SRF photo ${lightbox + 1}`}
                  decoding="async"
                  className="max-w-full max-h-full rounded-2xl object-contain"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                />
              </AnimatePresence>
              <button onClick={prev} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition">
                <ChevronLeft size={20} />
              </button>
              <button onClick={next} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/50 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition">
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Thumbnails */}
            <div className="flex gap-2 justify-center px-6 py-4 shrink-0 overflow-x-auto">
              {SRF_PHOTOS.map((src, i) => (
                <button key={i} onClick={() => setLightbox(i)} className={`shrink-0 w-14 h-10 rounded-lg overflow-hidden border-2 transition ${i === lightbox ? 'border-emerald-400 opacity-100' : 'border-transparent opacity-40 hover:opacity-70'}`}>
                  <img src={src} {...responsiveImg(src, IMG_SIZES.thumb)} alt={`SRF photo ${i + 1}`} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  )
}
