import { motion, usePresence, useReducedMotion } from 'framer-motion'
import { ReactNode } from 'react'

const EXPO_OUT = [0.16, 1, 0.3, 1] as const
const EXPO_IN  = [0.7, 0, 0.84, 0] as const

// Variants when the user prefers reduced motion — opacity only, instant.
const REDUCED_VARIANTS = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.15 } },
  out:    { opacity: 0, transition: { duration: 0.1  } },
} as const

// Full variants — opacity + translateY only. Scale intentionally removed:
// scale() on the entire page forces the browser to rasterize every child into
// a single GPU texture on every navigation, which is expensive on mobile.
// opacity + translateY use the compositor only — no rasterisation cost.
const FULL_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  show:   { opacity: 1, y: 0,  transition: { duration: 0.22, ease: EXPO_OUT } },
  out:    { opacity: 0, y: -6, transition: { duration: 0.14, ease: EXPO_IN  } },
} as const

export default function PageTransition({ children }: { children: ReactNode }) {
  const [isPresent]           = usePresence()
  const prefersReducedMotion  = useReducedMotion()
  const contentVariants       = prefersReducedMotion ? REDUCED_VARIANTS : FULL_VARIANTS

  return (
    <motion.div
      initial="hidden"
      animate="show"
      exit="out"
      className="relative"
      style={{
        pointerEvents: isPresent ? 'auto' : 'none',
        // Absolutely position the exiting page so the entering page
        // takes full layout space immediately — no double-height flash.
        ...(isPresent ? {} : { position: 'absolute', inset: 0, zIndex: 0 }),
      }}
    >
      {/* Amber sweep line — suppressed for reduced-motion users */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden
          className="fixed top-0 left-0 right-0 h-[2px] z-[200] pointer-events-none origin-left
                     bg-gradient-to-r from-amber-500/0 via-amber-400 to-amber-500/0"
          variants={{
            hidden: { scaleX: 0, opacity: 1 },
            show:   { scaleX: [0, 1, 1], opacity: [1, 1, 0],
                      transition: { duration: 0.3, times: [0, 0.58, 1], ease: 'easeInOut' } },
            out:    { opacity: 0, transition: { duration: 0.08 } },
          }}
        />
      )}

      <motion.div variants={contentVariants}>
        {children}
      </motion.div>
    </motion.div>
  )
}
