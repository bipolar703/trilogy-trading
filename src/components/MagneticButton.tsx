import React, { useRef } from 'react'
import { motion, useSpring, useMotionValue } from 'framer-motion'
import { useTouchDevice } from '@/hooks/useTouchDevice'

type Props = {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

// ─── Magnetic Button ────────────────────────────────────────
// Wraps children in an inline-block div that tracks mouse position,
// then applies a spring transform to the inner motion.div.
// getBoundingClientRect is cached on mouseenter to avoid forced layout
// recalculation on every mousemove tick.
export default function MagneticButton({ children, className, onClick }: Props) {
  const isTouch = useTouchDevice()
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springConfig = { stiffness: 150, damping: 15, mass: 0.1 }
  const sx = useSpring(x, springConfig)
  const sy = useSpring(y, springConfig)

  // Hooks above must always run — conditional rendering goes below them.
  // On touch devices skip the motion.div wrapper: no mouse events fire and
  // the spring machinery wastes memory for zero visible benefit.
  if (isTouch) {
    return (
      <div onClick={onClick} style={{ display: 'inline-block' }} className={className}>
        {children}
      </div>
    )
  }

  const handleEnter = () => {
    rectRef.current = ref.current?.getBoundingClientRect() ?? null
  }
  const handleMove = (e: React.MouseEvent) => {
    const r = rectRef.current
    if (!r) return
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3)
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3)
  }
  const handleLeave = () => { x.set(0); y.set(0); rectRef.current = null }

  return (
    <div
      ref={ref}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      style={{ display: 'inline-block' }}
      className={className}
    >
      <motion.div style={{ x: sx, y: sy, display: 'inline-block' }}>
        {children}
      </motion.div>
    </div>
  )
}
