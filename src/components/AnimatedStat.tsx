import { useRef, useEffect, useMemo } from 'react'
import { motionValue, useInView, animate, useReducedMotion } from 'framer-motion'

function parseStat(value: string): { num: number; prefix: string; suffix: string } {
  const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)([^0-9]*)$/)
  if (!match) return { num: 0, prefix: '', suffix: value }
  return { num: parseFloat(match[2]), prefix: match[1], suffix: match[3] }
}

export function AnimatedStat({
  value,
  className = '',
}: {
  value: string
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionVal = useMemo(() => motionValue(0), [])
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const prefersReduced = useReducedMotion()
  const { num, prefix, suffix } = parseStat(value)

  useEffect(() => {
    if (!inView) return
    if (prefersReduced) {
      if (ref.current) ref.current.textContent = value
      return
    }
    const controls = animate(motionVal, num, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(v) {
        if (ref.current) {
          ref.current.textContent = prefix + Math.floor(v) + suffix
        }
      },
    })
    return controls.stop
  }, [inView, num, prefix, suffix, value, motionVal, prefersReduced])

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {prefix}0{suffix}
    </span>
  )
}
