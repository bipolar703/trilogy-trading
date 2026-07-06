import { useEffect, useMemo, useRef, useState } from 'react'
import { m, useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import BlogCard from '@/components/blog/BlogCard'
import BlogCategoryFilter from '@/components/blog/BlogCategoryFilter'
import { fetchPosts } from '@/lib/blog'
import { CATEGORY_LABELS, CATEGORY_COLORS, type BlogPost, type BlogCategory } from '@/types/blog'
import { generateBreadcrumbSchema } from '@/utils/schema'

export default function Blog() {
  const { t } = useTranslation()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('all')

  const heroRef = useRef<HTMLDivElement>(null)
  const heroInView = useInView(heroRef, { once: true })

  useEffect(() => {
    // During build-time prerender, scripts/prerender.ts injects posts via
    // window.__PRERENDER_BLOG_POSTS__ to bypass the App-Check-gated Firestore call.
    const prerendered = (window as unknown as Record<string, unknown>).__PRERENDER_BLOG_POSTS__
    if (Array.isArray(prerendered) && prerendered.length > 0) {
      setPosts(
        (prerendered as Array<Record<string, unknown>>).map((p) => ({
          ...(p as object),
          publishedAt: new Date(p.publishedAt as string),
        })) as import('@/types/blog').BlogPost[]
      )
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    fetchPosts()
      .then((res) => {
        if (cancelled) return
        setPosts(res)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Failed to load blog posts', err)
        setError(t('blog_page.error'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const items = [
      { name: 'Home', url: 'https://www.trilogytradingllc.com' },
      { name: 'Blog', url: 'https://www.trilogytradingllc.com/blog' },
    ]
    const schema = generateBreadcrumbSchema(items)
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-blog-breadcrumb', 'true')
    script.textContent = JSON.stringify(schema)
    document.head.appendChild(script)
    return () => { script.remove() }
  }, [])

  const featuredPost = useMemo(() => posts.find((p) => p.featured) ?? null, [posts])

  const visiblePosts = useMemo(() => {
    const nonFeatured = featuredPost ? posts.filter((p) => p.id !== featuredPost.id) : posts
    if (activeCategory === 'all') return nonFeatured
    return nonFeatured.filter((p) => p.category === activeCategory)
  }, [posts, featuredPost, activeCategory])

  const showFeatured = featuredPost && (activeCategory === 'all' || featuredPost.category === activeCategory)

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<BlogCategory, number>
    for (const cat of Object.keys(CATEGORY_LABELS) as BlogCategory[]) counts[cat] = 0
    for (const p of posts) counts[p.category] = (counts[p.category] ?? 0) + 1
    return counts
  }, [posts])

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950">
        <SEO
          title="Blog"
          description="Market insights, trade finance, and logistics intelligence for MENA commodity buyers."
          path="/blog"
        />

        {/* ── Hero ─────────────────────────────────────────────── */}
        <div
          ref={heroRef}
          className="relative overflow-hidden border-b border-white/[0.05]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--gold-07),transparent_55%)] pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-16 grid lg:grid-cols-[1.3fr_1fr] gap-12 lg:gap-16 items-center">
            <div>
              <m.span
                initial={{ opacity: 0, y: 8 }}
                animate={heroInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5 }}
                className="inline-block text-gold-400 text-xs font-bold uppercase tracking-[0.35em] mb-6"
              >
                {t('blog_page.eyebrow')}
              </m.span>

              <m.h1
                initial={{ opacity: 0, y: 16 }}
                animate={heroInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-display font-semibold text-white text-4xl md:text-6xl tracking-tight leading-[1.05] mb-6"
              >
                {t('blog_page.hero_h1')}
              </m.h1>

              <m.p
                initial={{ opacity: 0, y: 12 }}
                animate={heroInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-white/50 max-w-xl text-base md:text-lg leading-relaxed font-light"
              >
                {t('blog_page.hero_desc')}
              </m.p>
            </div>

            <m.div
              initial={{ opacity: 0, y: 16 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="hidden lg:block rounded-2xl border border-white/[0.08] bg-navy-900/60 p-6"
            >
              <p className="text-white/40 text-[11px] font-bold uppercase tracking-[0.25em] mb-4">
                {t('blog_page.coverage')}
              </p>
              <ul className="space-y-3">
                {(Object.keys(CATEGORY_LABELS) as BlogCategory[]).map((cat) => (
                  <li key={cat} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2.5 text-white/70">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                        aria-hidden
                      />
                      {t(`blog_page.categories.${cat}`)}
                    </span>
                    <span className="font-mono text-white/35 text-xs">
                      {String(categoryCounts[cat] ?? 0).padStart(2, '0')}
                    </span>
                  </li>
                ))}
              </ul>
            </m.div>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-6 py-16">
          {/* Category filter */}
          <div className="mb-12">
            <BlogCategoryFilter active={activeCategory} onChange={setActiveCategory} />
          </div>

          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden>
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="rounded-2xl border border-white/5 bg-navy-800/50 overflow-hidden animate-pulse">
                  <div className="aspect-[16/9] bg-navy-900" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-24 rounded bg-white/[0.06]" />
                    <div className="h-5 w-4/5 rounded bg-white/[0.08]" />
                    <div className="h-4 w-full rounded bg-white/[0.05]" />
                    <div className="h-3 w-32 rounded bg-white/[0.05]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="text-center py-24">
              <p className="text-white/60 text-sm">{error}</p>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="text-center py-24">
              <p className="text-white/50 text-base font-light">{t('blog_page.empty')}</p>
            </div>
          )}

          {!loading && !error && posts.length > 0 && (
            <>
              {showFeatured && featuredPost && (
                <div className="mb-10">
                  <BlogCard post={featuredPost} featured />
                </div>
              )}

              {visiblePosts.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-white/50 text-sm">{t('blog_page.empty_category')}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visiblePosts.map((post, i) => (
                    <m.div
                      key={post.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ duration: 0.55, delay: (i % 3) * 0.07, ease: [0.16, 1, 0.3, 1] }}
                      className={i % 5 === 0 ? 'md:col-span-2 lg:col-span-2' : ''}
                    >
                      <BlogCard post={post} />
                    </m.div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </PageTransition>
  )
}
