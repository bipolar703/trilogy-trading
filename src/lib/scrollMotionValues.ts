import { motionValue } from 'framer-motion'

// Module-level singletons — Lenis (or native scroll on touch) writes here on
// every scroll frame; Framer Motion transforms read them directly, giving
// scroll-linked animations the same RAF tick as Lenis (no 1-frame lag).
export const scrollY = motionValue(0)
export const scrollProgress = motionValue(0)
