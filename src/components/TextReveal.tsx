import React, { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface TextRevealProps {
  children: string
  className?: string
  delay?: number
}

const container = {
  hidden: { opacity: 0 },
  visible: (delay: number) => ({
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: delay },
  }),
}

const word = {
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', damping: 25, stiffness: 120 },
  },
  hidden: {
    opacity: 0,
    y: '50%',
    transition: { type: 'spring', damping: 25, stiffness: 120 },
  },
}

const TextReveal = React.forwardRef<HTMLSpanElement, TextRevealProps>(
  function TextReveal({ children, className = '', delay = 0 }, ref) {
    const prefersReducedMotion = useReducedMotion()
    const words = useMemo(() => String(children || '').split(' '), [children])

    if (prefersReducedMotion) {
      return (
        <span ref={ref} className={className} style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: '0.25em', font: 'inherit', color: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', lineHeight: 'inherit', overflow: 'visible' }}>
          {words.map((w, i) => <span key={i} style={{ display: 'inline-block', font: 'inherit', color: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', lineHeight: 'inherit', whiteSpace: 'nowrap' }}>{w}</span>)}
        </span>
      )
    }

    return (
      <motion.span
        ref={ref}
        className={className}
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          columnGap: '0.25em',
          font: 'inherit',
          color: 'inherit',
          letterSpacing: 'inherit',
          textTransform: 'inherit',
          lineHeight: 'inherit',
          overflow: 'visible',
        }}
        custom={delay}
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '0px' }}
      >
        {words.map((w, i) => (
          <motion.span
            key={i}
            variants={word}
            style={{
              display: 'inline-block',
              font: 'inherit',
              color: 'inherit',
              letterSpacing: 'inherit',
              textTransform: 'inherit',
              lineHeight: 'inherit',
              whiteSpace: 'nowrap',

            }}
          >
            {w}
          </motion.span>
        ))}
      </motion.span>
    )
  }
)

export default TextReveal
