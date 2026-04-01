import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'

interface LogoProps {
  className?: string
  height?: number
}

export default function Logo({ className = '', height = 52 }: LogoProps) {
  const { i18n } = useTranslation()
  const isArabic = i18n.language === 'ar'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, filter: 'blur(8px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ scale: 1.05 }}
      style={{ display: 'inline-block' }}
    >
      <motion.img
        src={isArabic ? '/logo-ar.svg' : '/logo-en.svg'}
        alt={isArabic ? 'الثلاثية للتوريدات والوكالات التجارية' : 'Trilogy Supplies Commercial Agencies Trading LLC'}
        style={{ height: `${height}px`, width: 'auto', maxWidth: `${height * 4}px` }}
        className={`drop-shadow-lg transition-all duration-700 ${className} hover:brightness-110`}
        draggable={false}
        whileHover={{
          rotateY: 10,
          rotateX: -5,
          z: 50,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
    </motion.div>
  )
}
