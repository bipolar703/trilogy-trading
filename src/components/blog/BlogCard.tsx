import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Calendar, Clock } from 'lucide-react'
import type { BlogPost } from '@/types/blog'
import { CATEGORY_COLORS } from '@/types/blog'
import type { BlogCategory } from '@/types/blog'

interface BlogCardProps {
  post: BlogPost
  featured?: boolean
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function BlogCard({ post, featured = false }: BlogCardProps) {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'
  const categoryColor = CATEGORY_COLORS[post.category]
  const categoryLabel = t(`blog_page.categories.${post.category as BlogCategory}`)
  const displayTitle = (isAr && post.titleAr) ? post.titleAr : post.title
  const displayExcerpt = (isAr && post.excerptAr) ? post.excerptAr : post.excerpt

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={featured ? 'col-span-full' : ''}
    >
      <Link
        to={`/blog/${post.slug}`}
        className={`group block h-full rounded-2xl bg-navy-800/50 border border-white/5 hover:border-gold-400/20 transition duration-500 overflow-hidden ${
          featured ? 'md:flex md:items-stretch' : ''
        }`}
      >
        {post.imageUrl && (
          <div
            className={`relative overflow-hidden bg-navy-900 ${
              featured ? 'md:w-1/2 aspect-[16/10] md:aspect-auto' : 'aspect-[16/9]'
            }`}
          >
            <img
              src={post.imageUrl}
              alt={post.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent pointer-events-none" />
          </div>
        )}

        <div className={`flex flex-col ${featured ? 'md:w-1/2 p-8 md:p-10' : 'p-6'}`}>
          {/* Category badge */}
          <div className="flex items-center gap-2 mb-4">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ backgroundColor: categoryColor }}
              aria-hidden
            />
            <span
              className="text-[0.6875rem] font-bold uppercase tracking-[0.2em]"
              style={{ color: categoryColor }}
            >
              {categoryLabel}
            </span>
          </div>

          {/* Title */}
          <h3
            className={`font-display font-semibold text-white leading-tight mb-3 ${
              featured ? 'text-2xl md:text-3xl' : 'text-xl'
            }`}
          >
            <span className="relative inline-block">
              {displayTitle}
              <span className="absolute left-0 -bottom-0.5 h-px w-0 bg-gold-400 transition duration-500 group-hover:w-full" />
            </span>
          </h3>

          {/* Excerpt */}
          <p
            className="text-white/60 text-sm leading-relaxed mb-5 overflow-hidden"
            style={{
              display: '-webkit-box',
              WebkitLineClamp: featured ? 3 : 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {displayExcerpt}
          </p>

          {/* Date + read time */}
          <div className="flex items-center gap-4 text-white/40 text-xs mb-4 mt-auto">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} />
              {formatDate(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} />
              {post.readTime} {t('blog_page.min_read')}
            </span>
          </div>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.slice(0, featured ? 4 : 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md border border-white/10 text-[0.6875rem] text-white/50 font-mono"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  )
}
