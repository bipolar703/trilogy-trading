import { m } from 'framer-motion'
import { responsiveImg, IMG_SIZES } from '@/utils/responsiveImage'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] as const },
})

interface ShowcaseFrameProps {
  src: string
  label: string
  tag: string
  delay?: number
  className?: string
}

export default function ShowcaseFrame({ src, label, tag, delay = 0, className = '' }: ShowcaseFrameProps) {
  return (
    <m.div
      {...fadeUp(delay)}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.06] group cursor-default ${className}`}
    >
      <img
        src={src}
        {...responsiveImg(src, IMG_SIZES.card)}
        alt={label}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-navy-950/55 group-hover:bg-navy-950/35 transition-colors duration-500" />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.5) 2px, rgba(0,0,0,0.5) 3px)' }}
      />
      {['top-3 left-3 border-t border-l', 'top-3 right-3 border-t border-r', 'bottom-3 left-3 border-b border-l', 'bottom-3 right-3 border-b border-r'].map((cls, i) => (
        <div key={i} aria-hidden="true" className={`absolute w-4 h-4 ${cls}`} style={{ borderColor: 'var(--gold-30)' }} />
      ))}
      <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-1 group-hover:translate-y-0 transition-transform duration-300 ease-out">
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <p className="text-[0.6875rem] font-black uppercase tracking-[0.4em] text-gold-400/70 mb-1">{tag}</p>
          <p className="text-sm font-black text-white/85 tracking-tight leading-tight">{label}</p>
        </div>
      </div>
    </m.div>
  )
}
