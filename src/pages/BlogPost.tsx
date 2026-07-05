import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { m, useScroll, useSpring } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import MagneticButton from '@/components/MagneticButton'
import { fetchPostBySlug } from '@/lib/blog'
import type { BlogPost as BlogPostType } from '@/types/blog'
import { CATEGORY_COLORS } from '@/types/blog'
import { generateArticleSchema, generateBreadcrumbSchema } from '@/utils/schema'
import { sanitizeBlogHtml } from '@/utils/sanitizeHtml'

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'
  const [post, setPost] = useState<BlogPostType | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const { scrollYProgress } = useScroll()
  const readProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 20 })

  useEffect(() => {
    let cancelled = false
    if (!slug) {
      setNotFound(true)
      setLoading(false)
      return
    }
    setLoading(true)
    setNotFound(false)
    fetchPostBySlug(slug)
      .then((res) => {
        if (cancelled) return
        if (!res) {
          setNotFound(true)
          setPost(null)
        } else {
          setPost(res)
        }
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Failed to load post', err)
        setNotFound(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  // Inject Article + Breadcrumb JSON-LD once the post has loaded.
  // Keyed on post.slug so navigating between posts cleanly swaps schemas.
  useEffect(() => {
    if (!post) return

    const articleSchema = generateArticleSchema({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      tags: post.tags,
      publishedAt: post.publishedAt,
      category: post.category,
      authorName: post.author ?? 'Trilogy Trading Editorial Team',
      authorTitle: post.authorTitle ?? 'Market Intelligence, Trilogy Trading LLC',
    })

    const breadcrumbSchema = generateBreadcrumbSchema([
      { name: 'Home', url: 'https://www.trilogytradingllc.com' },
      { name: 'Blog', url: 'https://www.trilogytradingllc.com/blog' },
      { name: post.title, url: `https://www.trilogytradingllc.com/blog/${post.slug}` },
    ])

    const articleScript = document.createElement('script')
    articleScript.type = 'application/ld+json'
    articleScript.setAttribute('data-article-schema', 'true')
    articleScript.textContent = JSON.stringify(articleSchema)
    document.head.appendChild(articleScript)

    const breadcrumbScript = document.createElement('script')
    breadcrumbScript.type = 'application/ld+json'
    breadcrumbScript.setAttribute('data-article-schema', 'true')
    breadcrumbScript.textContent = JSON.stringify(breadcrumbSchema)
    document.head.appendChild(breadcrumbScript)

    return () => {
      articleScript.remove()
      breadcrumbScript.remove()
    }
  }, [post?.slug])

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950">
        {!loading && post && (
          <m.div
            className="fixed top-0 inset-x-0 h-0.5 bg-gold-400 origin-left rtl:origin-right z-50"
            style={{ scaleX: readProgress }}
            aria-hidden
          />
        )}
        <SEO
          title={post ? post.title : 'Article'}
          description={post ? post.excerpt : 'Trilogy Supplies blog article.'}
          path={post ? `/blog/${post.slug}` : '/blog'}
          ogType="article"
          dateModified={post ? post.publishedAt.toISOString() : undefined}
          keywords={post ? post.tags.join(', ') : undefined}
        />

        <article className="max-w-3xl mx-auto px-6 py-16">
          {/* Back link */}
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-white/50 hover:text-gold-400 text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-300 mb-12"
          >
            <ArrowLeft size={14} />
            Back to Insights
          </Link>

          {loading && (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
            </div>
          )}

          {!loading && notFound && (
            <div className="text-center py-20">
              <h1 className="font-display font-semibold text-white text-3xl mb-4">Article Not Found</h1>
              <p className="text-white/50 text-base mb-8 font-light">
                The article you&rsquo;re looking for may have been moved or unpublished.
              </p>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-gold-400 hover:text-gold-300 text-sm font-bold uppercase tracking-[0.2em] transition-colors"
              >
                <ArrowLeft size={14} />
                View all articles
              </Link>
            </div>
          )}

          {!loading && post && (
            <>
              {/* Header */}
              <m.header
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-10"
              >
                {/* Category */}
                <div className="flex items-center gap-2 mb-6">
                  <span
                    className="inline-block w-2 h-2 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[post.category] }}
                    aria-hidden
                  />
                  <span
                    className="text-xs font-bold uppercase tracking-[0.25em]"
                    style={{ color: CATEGORY_COLORS[post.category] }}
                  >
                    {t(`blog_page.categories.${post.category}`)}
                  </span>
                </div>

                <h1 className="font-display font-semibold text-white text-4xl md:text-5xl tracking-tighter leading-[1.1] mb-6">
                  {(isAr && post.titleAr) ? post.titleAr : post.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-white/55 text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} />
                    <time dateTime={post.publishedAt.toISOString()}>{formatDate(post.publishedAt)}</time>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} />
                    {post.readTime} {t('blog_page.min_read')}
                  </span>
                </div>

                {/* Author byline — E-E-A-T signal for AI crawlers and readers */}
                <div className="flex items-center gap-3 mt-5 pt-5 border-t border-white/[0.06]">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-black flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,var(--color-gold-400),var(--color-gold-500))' }}
                    aria-hidden
                  >
                    {post.author ? post.author.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : 'TT'}
                  </div>
                  <div>
                    <p className="text-white/80 text-sm font-semibold leading-none mb-0.5">
                      {post.author ?? 'Trilogy Trading Editorial Team'}
                    </p>
                    <p className="text-white/55 text-xs leading-none">
                      {post.authorTitle ?? 'Market Intelligence · Trilogy Supplies Commercial Agencies Trading LLC'}
                    </p>
                  </div>
                </div>

                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md border border-white/10 text-xs text-white/50 font-mono"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </m.header>

              {/* Gold separator */}
              <div className="h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent mb-10" />

              {post.imageUrl && (
                <div className="mb-10 rounded-2xl overflow-hidden bg-navy-800 border border-white/5">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {/* Body */}
              <m.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="font-body text-base [&>p:first-of-type]:first-letter:[float:inline-start] [&>p:first-of-type]:first-letter:font-display [&>p:first-of-type]:first-letter:font-semibold [&>p:first-of-type]:first-letter:text-gold-400 [&>p:first-of-type]:first-letter:text-5xl [&>p:first-of-type]:first-letter:leading-[0.8] [&>p:first-of-type]:first-letter:me-3 [&>p:first-of-type]:first-letter:mt-1 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-white [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:font-display [&_h3]:text-xl [&_h3]:text-white [&_h3]:mt-8 [&_h3]:mb-3 [&_p]:text-white/70 [&_p]:leading-relaxed [&_p]:mb-6 [&_ul]:text-white/70 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-6 [&_ol]:text-white/70 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-6 [&_li]:mb-2 [&_strong]:text-gold-400 [&_strong]:font-semibold [&_a]:text-gold-400 [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:border [&_blockquote]:border-gold-400/20 [&_blockquote]:bg-gold-400/[0.03] [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-white/60 [&_blockquote]:my-6 [&_code]:font-mono [&_code]:text-sm [&_code]:text-gold-300 [&_code]:bg-white/5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded"
                dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml((isAr && post.bodyAr) ? post.bodyAr : post.body) }}
              />

              {/* Source attribution — improves AI citability */}
              <div className="mt-12 pt-8 border-t border-white/[0.06]">
                <p className="text-xs text-white/55 leading-relaxed">
                  Market data and statistics referenced in this article are sourced from publicly available commodity market reports, trade databases, and industry publications. Figures are indicative and subject to market conditions at time of writing.
                </p>
              </div>

              {/* CTA */}
              <m.section
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mt-16 p-10 md:p-12 rounded-3xl border border-white/[0.06] bg-navy-800/40 text-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(212,175,55,0.06),transparent_60%)] pointer-events-none" />
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />

                <div className="relative z-10 space-y-5">
                  <h2 className="font-display font-semibold text-white text-2xl md:text-3xl tracking-tight">
                    Ready to trade?
                  </h2>
                  <p className="text-white/55 max-w-md mx-auto text-sm md:text-base font-light leading-relaxed">
                    Get a tailored quote from our MENA trading desk. We&rsquo;ll match your spec, route, and Incoterms.
                  </p>
                  <div className="pt-2">
                    <MagneticButton>
                      <Link
                        to="/contact"
                        className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-black font-bold text-xs uppercase tracking-[0.25em] hover:scale-105 active:scale-95 transition-transform shadow-[0_16px_40px_var(--gold-20)]"
                        style={{ background: 'var(--gradient-gold-cta)' }}
                      >
                        Request a Quote
                        <ArrowRight size={14} />
                      </Link>
                    </MagneticButton>
                  </div>
                </div>
              </m.section>
            </>
          )}
        </article>
      </div>
    </PageTransition>
  )
}
