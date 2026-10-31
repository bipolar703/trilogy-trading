import { m, useIsPresent, useReducedMotion } from 'framer-motion'
import { ReactNode, useEffect, useState } from 'react'

// The first page React renders over a prerendered snapshot (data-prerendered,
// see CLAUDE.md) mounts at its settled state instead of fading in from
// opacity 0. The snapshot is already on screen fully opaque, so the fade only
// added a flash, and Chrome ignores image paints under an opacity-0 ancestor
// for LCP: on slow mobile, where createRoot replaces the snapshot before its
// first frame, the hero image never registered and LCP fell to a carousel
// slide ~10 s later. Consumed once; client-side navigations still animate.
let skipFirstEntrance =
  typeof document !== 'undefined' && document.documentElement.hasAttribute('data-prerendered')

const EXPO_OUT = [0.16, 1, 0.3, 1] as const
const EXPO_IN  = [0.7, 0, 0.84, 0] as const

// Variants when the user prefers reduced m — opacity only, instant.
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

// Amber sweep-line variants — hoisted so the object isn't recreated on every
// route change (this component renders on every navigation).
// Not `as const`: keyframe arrays must stay mutable to satisfy framer's Variants type.
const SWEEP_VARIANTS = {
  hidden: { scaleX: 0, opacity: 1 },
  show:   { scaleX: [0, 1, 1], opacity: [1, 1, 0],
            transition: { duration: 0.3, times: [0, 0.58, 1], ease: 'easeInOut' } },
  out:    { opacity: 0, transition: { duration: 0.08 } },
}

export default function PageTransition({ children }: { children: ReactNode }) {
  // useIsPresent (not usePresence): usePresence hands over unmount control and
  // requires calling safeToRemove() — without it AnimatePresence never removes
  // the exiting page, leaving every previous page in the DOM overflowing past
  // the footer (huge blank gap below footer after client-side navigation).
  const isPresent             = useIsPresent()
  const prefersReducedMotion  = useReducedMotion()
  const contentVariants       = prefersReducedMotion ? REDUCED_VARIANTS : FULL_VARIANTS
  // Read in render, cleared only after commit: the first mount suspends on
  // lazy children, and React discards and re-runs a suspended first render.
  const [skipEntrance] = useState(() => skipFirstEntrance)
  useEffect(() => { skipFirstEntrance = false }, [])

  return (
    <m.div
      initial={skipEntrance ? false : 'hidden'}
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
      {/* Amber sweep line — suppressed for reduced-m users */}
      {!prefersReducedMotion && (
        <m.div
          aria-hidden
          className="fixed top-0 left-0 right-0 h-[2px] z-[200] pointer-events-none origin-left
                     bg-gradient-to-r from-amber-500/0 via-amber-400 to-amber-500/0"
          variants={SWEEP_VARIANTS}
        />
      )}

      <m.div variants={contentVariants}>
        {children}
      </m.div>
    </m.div>
  )
}
