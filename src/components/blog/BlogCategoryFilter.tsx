import { m } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { BlogCategory } from '@/types/blog'
import { CATEGORY_LABELS } from '@/types/blog'

interface BlogCategoryFilterProps {
  active: string
  onChange: (cat: string) => void
  /** Post count per category. Categories with zero posts are not rendered. */
  counts: Record<BlogCategory, number>
  total: number
}

const CATEGORY_VALUES = Object.keys(CATEGORY_LABELS) as BlogCategory[]

export default function BlogCategoryFilter({ active, onChange, counts, total }: BlogCategoryFilterProps) {
  const { t } = useTranslation()

  // An empty category is a dead end — the reader taps it and gets "no articles".
  // Hiding it keeps every filter a promise the page can keep.
  const allCategories = [
    { value: 'all', label: t('blog_page.all'), count: total },
    ...CATEGORY_VALUES.filter((value) => (counts[value] ?? 0) > 0).map((value) => ({
      value,
      label: t(`blog_page.categories.${value}`),
      count: counts[value] ?? 0,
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
              aria-pressed={isActive}
              className={`relative px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.16em] transition-colors duration-300 whitespace-nowrap ${
                isActive
                  ? 'text-black'
                  : 'border border-white/10 text-white/55 hover:border-gold-400/30 hover:text-white/85'
              }`}
            >
              {isActive && (
                <m.span
                  layoutId="blog-category-pill"
                  className="absolute inset-0 rounded-full bg-gold-400"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {cat.label}
                <span
                  className={`font-mono text-[0.625rem] tabular-nums ${
                    isActive ? 'text-black/55' : 'text-white/35'
                  }`}
                >
                  {String(cat.count).padStart(2, '0')}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
