import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { BlogCategory } from '@/types/blog'
import { CATEGORY_LABELS } from '@/types/blog'

interface BlogCategoryFilterProps {
  active: string
  onChange: (cat: string) => void
}

const CATEGORY_VALUES = Object.keys(CATEGORY_LABELS) as BlogCategory[]

export default function BlogCategoryFilter({ active, onChange }: BlogCategoryFilterProps) {
  const { t } = useTranslation()

  const allCategories = [
    { value: 'all', label: t('blog_page.all') },
    ...CATEGORY_VALUES.map((value) => ({
      value,
      label: t(`blog_page.categories.${value}`),
    })),
  ]

  return (
    <div
      className="w-full overflow-x-auto -mx-6 px-6 [&::-webkit-scrollbar]:hidden"
      style={{ scrollbarWidth: 'none' }}
    >
      <div className="flex items-center gap-2 min-w-max pb-2">
        {allCategories.map((cat) => {
          const isActive = active === cat.value
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => onChange(cat.value)}
              className={`relative px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.18em] transition duration-300 whitespace-nowrap ${
                isActive
                  ? 'text-black'
                  : 'border border-white/10 text-white/50 hover:border-gold-400/30 hover:text-white/80'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="blog-category-pill"
                  className="absolute inset-0 rounded-full bg-gold-400"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10">{cat.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
