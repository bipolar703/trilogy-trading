import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'

// Interactive elements that should expand the cursor ring.
// Checked via DOM properties — no getComputedStyle() forced-layout cost.
function isInteractive(el: Element): boolean {
  return !!el.closest('a, button, select, textarea, [role="button"], [tabindex], [data-cursor="pointer"]')
}

export default function CustomCursor() {
  const [isVisible, setIsVisible]   = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const visibleRef = useRef(false)
  const prefersReducedMotion = useReducedMotion()

  const cursorX = useMotionValue(-100)
  const cursorY = useMotionValue(-100)

  const springConfig   = prefersReducedMotion
    ? { damping: 100, stiffness: 1000, mass: 1 }
    : { damping: 32, stiffness: 600, mass: 0.3 }
  const cursorXSpring  = useSpring(cursorX, springConfig)
  const cursorYSpring  = useSpring(cursorY, springConfig)

  useEffect(() => {
    let rafId = 0
    let pendingX = -100
    let pendingY = -100
    let rafScheduled = false

    const flush = () => {
      rafScheduled = false
      cursorX.set(pendingX)
      cursorY.set(pendingY)
    }

    const moveCursor = (e: MouseEvent) => {
      pendingX = e.clientX - 10
      pendingY = e.clientY - 10
      if (!rafScheduled) {
        rafScheduled = true
        rafId = requestAnimationFrame(flush)
      }
      if (!visibleRef.current) {
        visibleRef.current = true
        setIsVisible(true)
      }
    }

    const handleMouseOver = (e: MouseEvent) => {
      setIsHovering(isInteractive(e.target as Element))
    }

    const handleMouseLeave = () => { visibleRef.current = false; setIsVisible(false) }
    const handleMouseEnter = () => { visibleRef.current = true;  setIsVisible(true)  }

    window.addEventListener('mousemove',   moveCursor,       { passive: true })
    window.addEventListener('mouseover',   handleMouseOver,  { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', moveCursor)
      window.removeEventListener('mouseover', handleMouseOver)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
    }
  // cursorX/cursorY are Framer Motion MotionValues — stable object references
  // that never change, so they are safe to omit from deps. The rule is suppressed
  // intentionally; adding them as deps would cause unnecessary re-registrations.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <style>{`
        @media (min-width: 768px) {
          body * { cursor: none !important; }
          body input, body textarea, body select { cursor: text !important; }
          body input[type="submit"], body input[type="button"], body input[type="reset"],
          body input[type="checkbox"], body input[type="radio"],
          body button, body [role="button"], body a { cursor: none !important; }
          body [disabled], body [aria-disabled="true"] { cursor: not-allowed !important; }
        }
      `}</style>
      <motion.div
        className="fixed top-0 left-0 w-5 h-5 rounded-full border border-gold-400/30 pointer-events-none z-[9999] hidden md:flex items-center justify-center mix-blend-screen"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          opacity: isVisible ? 1 : 0,
        }}
        animate={{
          scale:           isHovering ? 1.8 : 1,
          borderColor:     isHovering ? 'var(--gold-10)' : 'var(--gold-40)',
          backgroundColor: isHovering ? 'var(--gold-15)' : 'rgba(212, 175, 55, 0)',
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      >
        <motion.div
          className="w-1.5 h-1.5 bg-gold-400 rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"
          animate={{ scale: isHovering ? 0 : 1, opacity: isHovering ? 0 : 1 }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>
    </>
  )
}
