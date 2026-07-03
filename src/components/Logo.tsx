import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { m, useAnimation } from 'framer-motion'

// SVG natural dimensions for stable layout (no CLS).
// en/ar share the same viewport ratio.
const LOGO_ASPECT = 1776.9 / 489.5

// The geometric mark occupies the leftmost ~33 % of the SVG width.
// The glow should live behind that region only, not bleed across the wordmark.
const MARK_FRACTION = 0.38

// ── Hover variants (module-level — defined once, never recreated per render) ──
const LOGO_LIFT_VARIANTS = { hover: { y: -3 } } as const
const LOGO_GLOW_VARIANTS = {
  hover: {
    filter:
      'drop-shadow(0 5px 32px oklch(0.82 0.16 75 / 0.58)) brightness(1.07)',
  },
} as const

interface LogoProps {
  className?: string
  height?: number
}

export default function Logo({ className = '', height = 52 }: LogoProps) {
  const { i18n } = useTranslation()
  const isArabic = i18n.language === 'ar'
  const intrinsicWidth = Math.round(height * LOGO_ASPECT)
  const shimmer = useAnimation()

  // Single-pass light sweep across the mark, 1 s after mount.
  // Mimics how a camera resolves precious metal — once, deliberate, unrepeated.
  useEffect(() => {
    const id = setTimeout(() => {
      void shimmer.start({
        x: ['-115%', '175%'],
        transition: { duration: 1.7, ease: [0.22, 0.61, 0.36, 1] },
      })
    }, 1000)
    return () => clearTimeout(id)
  }, [shimmer])

  return (
    <m.div
      style={{ display: 'inline-flex', position: 'relative', alignItems: 'center' }}
      whileHover="hover"
    >
      {/* Ambient gold radiance — aligned to the geometric mark, breathes at rest */}
      <m.div
        style={{
          position: 'absolute',
          left: 0,
          top: '50%',
          width: `${intrinsicWidth * MARK_FRACTION}px`,
          height: `${height * 1.8}px`,
          transform: 'translateY(-50%)',
          background:
            'radial-gradient(ellipse at 35% 55%, oklch(0.82 0.16 75 / 0.35) 0%, oklch(0.72 0.12 60 / 0.1) 50%, transparent 72%)',
          filter: 'blur(24px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
        animate={{ opacity: [0.38, 1, 0.38] }}
        transition={{
          duration: 5.5,
          ease: 'easeInOut',
          repeat: Infinity,
          repeatType: 'mirror',
        }}
      />

      {/* Logo image — lifts precisely on hover; shimmer clips within bounds */}
      <m.div
        variants={LOGO_LIFT_VARIANTS}
        transition={{ type: 'spring', stiffness: 340, damping: 24 }}
        style={{ position: 'relative', zIndex: 1, overflow: 'hidden' }}
      >
        <m.img
          src={isArabic ? '/logo-ar.svg' : '/logo-en.svg'}
          alt={
            isArabic
              ? 'الثلاثية للتوريدات والوكالات التجارية'
              : 'Trilogy Supplies Commercial Agencies Trading LLC'
          }
          width={intrinsicWidth}
          height={height}
          draggable={false}
          // Matching filter-function counts between states keeps browser interpolation smooth.
          initial={{ filter: 'drop-shadow(0 2px 18px oklch(0.82 0.16 75 / 0.26)) brightness(1)' }}
          variants={LOGO_GLOW_VARIANTS}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{
            height: `${height}px`,
            width: 'auto',
            maxWidth: `${height * 4}px`,
            display: 'block',
          }}
          className={className}
        />

        {/* Light-plane shimmer — single pass on mount, never repeats */}
        <m.div
          initial={{ x: '-115%' }}
          animate={shimmer}
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(110deg, transparent 26%, rgba(255,255,255,0.14) 50%, transparent 74%)',
            pointerEvents: 'none',
          }}
        />
      </m.div>
    </m.div>
  )
}
