import { Link } from 'react-router-dom'
import { m } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Calendar, Clock } from 'lucide-react'
import type { BlogPost, BlogCategory } from '@/types/blog'
import { CATEGORY_COLORS } from '@/types/blog'

interface BlogCardProps {
  post: BlogPost
  /** Full-width hero treatment: image and text side by side. */
  featured?: boolean
  /** Denser variant for the related-posts rail — no tags, smaller type. */
  compact?: boolean
}

/**
 * Matches the article page: Arabic keeps Latin numerals via `-u-nu-latn`, since
 * every other figure on this site is quoted in Latin digits.
 */
function formatDate(date: Date, lang: string): string {
  const locale = lang.startsWith('ar') ? 'ar-u-nu-latn' : 'en-GB'
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
}

export default function BlogCard({ post, featured = false, compact = false }: BlogCardProps) {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language.startsWith('ar')
  const categoryColor = CATEGORY_COLORS[post.category]
  const categoryLabel = t(`blog_page.categories.${post.category as BlogCategory}`)
  // A post with no Arabic translation still shows its English text while the
  // document is RTL. Without an explicit dir that text flows right-to-left:
  // it right-aligns and the line-clamp ellipsis lands at the start of the
  // sentence instead of the end. Direction follows the text, not the interface.
  const titleIsAr = isAr && Boolean(post.titleAr)
  const excerptIsAr = isAr && Boolean(post.excerptAr)
  const displayTitle = titleIsAr ? post.titleAr : post.title
  const displayExcerpt = excerptIsAr ? post.excerptAr : post.excerpt

  return (
    <m.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`h-full ${featured ? 'col-span-full' : ''}`}
    >
      <Link
        to={`/blog/${post.slug}`}
        className={`group flex h-full rounded-2xl bg-navy-800/50 border border-white/5 hover:border-gold-400/25 transition-colors duration-500 overflow-hidden ${
          featured ? 'flex-col md:flex-row md:items-stretch' : 'flex-col'
        }`}
      >
        {post.imageUrl && (
          <div
            className={`relative overflow-hidden bg-navy-900 shrink-0 ${
              featured ? 'md:w-1/2 aspect-[16/10] md:aspect-auto' : 'aspect-[16/9]'
            }`}
          >
            {/* alt="" — the heading immediately below already names the article,
                so describing the image again just doubles the announcement. */}
            <img
              src={post.imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent pointer-events-none" />
            {featured && (
              <span className="absolute top-4 start-4 rounded-full bg-navy-950/80 backdrop-blur-sm px-3 py-1 text-[0.625rem] font-bold uppercase tracking-[0.2em] text-gold-400">
                {t('blog_page.featured')}
              </span>
            )}
          </div>
        )}

        <div
          className={`flex flex-col flex-1 min-w-0 ${
            featured ? 'md:w-1/2 p-8 md:p-10' : compact ? 'p-5' : 'p-6'
          }`}
        >
          <div className="flex items-center gap-2 mb-4">
            <span
              className="inline-block w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: categoryColor }}
              aria-hidden
            />
            <span
              className="text-[0.625rem] font-bold uppercase tracking-[0.2em]"
              style={{ color: categoryColor }}
            >
              {categoryLabel}
            </span>
            {featured && !post.imageUrl && (
              <span className="ms-auto text-[0.625rem] font-bold uppercase tracking-[0.2em] text-gold-400">
                {t('blog_page.featured')}
              </span>
            )}
          </div>

          <h3
            dir={titleIsAr ? 'rtl' : 'ltr'}
            className={`font-display font-semibold text-white leading-tight mb-3 text-balance ${
              featured ? 'text-2xl md:text-3xl' : compact ? 'text-base' : 'text-xl'
            }`}
          >
            {/* Scaled rather than animated width: a width transition on an inline
                span reflows the wrapped title on every hover frame. */}
            <span className="relative inline">
              {displayTitle}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left rtl:origin-right scale-x-0 bg-gold-400 transition-transform duration-500 group-hover:scale-x-100" />
            </span>
          </h3>

          <p
            dir={excerptIsAr ? 'rtl' : 'ltr'}
            className={`text-white/60 leading-relaxed mb-5 overflow-hidden ${
              compact ? 'text-[0.8125rem]' : 'text-sm'
            }`}
            style={{
              display: '-webkit-box',
              WebkitLineClamp: featured ? 3 : 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {displayExcerpt}
          </p>

          <div className="flex items-center gap-4 text-white/55 text-xs mt-auto">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} className="text-white/40" />
              <time dateTime={post.publishedAt.toISOString()}>
                {formatDate(post.publishedAt, i18n.language)}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} className="text-white/40" />
              {post.readTime} {t('blog_page.min_read')}
            </span>
          </div>

          {!compact && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {post.tags.slice(0, featured ? 4 : 3).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md border border-white/10 text-xs text-white/55 font-mono"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </m.div>
  )
}
