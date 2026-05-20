import { useRef, useEffect } from 'react'
import { useMotionValue, useInView, animate } from 'framer-motion'

/* ─── Stagger helpers ────────────────────────────────────── */
export const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] as const },
})

/* ─── AnimatedNumber ─────────────────────────────────────── */
export function AnimatedNumber({
  to,
  decimals = 0,
  suffix = '',
  className = '',
}: {
  to: number
  decimals?: number
  suffix?: string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionVal = useMotionValue(0)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  useEffect(() => {
    if (!inView) return
    const controls = animate(motionVal, to, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (ref.current) {
          ref.current.textContent = v.toFixed(decimals) + suffix
        }
      },
    })
    return controls.stop
  }, [inView, to, decimals, suffix, motionVal])

  return (
    <span ref={ref} role="status" aria-live="polite" aria-atomic="true" className={className}>
      {(0).toFixed(decimals) + suffix}
    </span>
  )
}
