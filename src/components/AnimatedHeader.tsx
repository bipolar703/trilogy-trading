import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useInView } from 'framer-motion'
import TextReveal from './TextReveal'

interface AnimatedHeaderProps {
  title: ReactNode
  subtitle?: string
  badge?: string
  minHeight?: string
  children?: ReactNode
}

export default function AnimatedHeader({
  title,
  subtitle,
  badge,
  minHeight = '340px',
  children,
}: AnimatedHeaderProps) {
  const headerRef = useRef<HTMLElement>(null)
  const prefersReducedMotion = useReducedMotion()
  const inView = useInView(headerRef)
  const shouldAnimate = !prefersReducedMotion && inView

  return (
    <header
      ref={headerRef}
      className="relative flex flex-col items-center justify-center text-center px-6 py-24 overflow-hidden bg-navy-850"
      style={{ minHeight }}
    >
      {/* Fine grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(var(--gold-50) 1px, transparent 1px), linear-gradient(90deg, var(--gold-50) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      {/* Gold centre glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[600px] w-full h-[300px] bg-[radial-gradient(ellipse_at_center,var(--gold-07),transparent_70%)] blur-[60px] pointer-events-none" />

      {/* Corner accent brackets — static, brand-specific replacement for rotating rings */}
      <div className="absolute top-4 left-4 w-8 h-8 border-t border-l border-gold-500/[0.14] pointer-events-none" />
      <div className="absolute top-4 right-4 w-8 h-8 border-t border-r border-gold-500/[0.14] pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b border-l border-gold-500/[0.08] pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b border-r border-gold-500/[0.08] pointer-events-none" />

      {/* Pulsing ambient orbs — paused when off-screen or reduced-motion */}
      <motion.div
        initial={{ scale: 1, opacity: 0.06 }}
        animate={shouldAnimate ? { scale: [1, 1.2, 1], opacity: [0.06, 0.1, 0.06] } : false}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-[30%] left-[30%] w-64 h-64 bg-gold-500/10 rounded-full blur-[100px] pointer-events-none"
      />
      <motion.div
        initial={{ scale: 1, opacity: 0.04 }}
        animate={shouldAnimate ? { scale: [1, 1.3, 1], opacity: [0.04, 0.08, 0.04] } : false}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: -3 }}
        className="absolute top-[20%] right-[25%] w-80 h-80 bg-white/5 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Top accent line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
      {/* Bottom accent line */}
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/5 to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        {badge && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full text-xs font-black tracking-[0.3em] uppercase border border-gold-500/25 bg-gold-950/30 text-gold-400/80 shadow-[0_0_20px_var(--gold-05)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gold-500" />
            {badge}
          </motion.div>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: badge ? 0.2 : 0, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-4xl md:text-5xl lg:text-7xl font-bold leading-[0.9] tracking-tighter text-white"
        >
          {typeof title === 'string' ? <TextReveal>{title}</TextReveal> : title}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto leading-relaxed font-light"
          >
            {subtitle}
          </motion.p>
        )}

        {children && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="pt-2"
          >
            {children}
          </motion.div>
        )}
      </div>
    </header>
  )
}
