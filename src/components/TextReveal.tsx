import { motion } from 'framer-motion'

interface TextRevealProps {
  children: string
  className?: string
  delay?: number
}

// Splitting text by words for a staggered reveal
// Enhanced with visibility fixes for gradient text and tight line-heights
export default function TextReveal({ children, className = '', delay = 0 }: TextRevealProps) {
  const text = String(children || '')
  const words = text.split(' ')

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.04, delayChildren: delay },
    },
  }

  const child = {
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: 'spring',
        damping: 25,
        stiffness: 120,
      },
    },
    hidden: {
      opacity: 0,
      y: '50%', // Use percentage for safer entry relative to container
      scale: 0.95,
      transition: {
        type: 'spring',
        damping: 25,
        stiffness: 120,
      },
    },
  }

  return (
    <motion.span
      className={className}
      style={{
        display: 'inline',
        perspective: 'none',
        color: 'inherit',
        overflow: 'visible' // Prevent clipping during entry animation
      }}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '0px' }}
    >
      {words.map((word, index) => (
        <motion.span
          variants={child}
          style={{
            display: 'inline-block',
            marginInlineEnd: '0.25em',
            transformOrigin: 'center center',
            color: 'inherit',
            whiteSpace: 'nowrap',
            // Critical for gradient text support
            WebkitBackgroundClip: 'inherit',
            backgroundClip: 'inherit',
            WebkitTextFillColor: 'inherit'
          }}
          key={index}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  )
}
