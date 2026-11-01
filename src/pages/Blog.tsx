import { useEffect, useMemo, useRef, useState } from 'react'
import { m, useInView } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Search, X } from 'lucide-react'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import { getSEO } from '@/utils/seo'
import BlogCard from '@/components/blog/BlogCard'
import BlogCategoryFilter from '@/components/blog/BlogCategoryFilter'
import { fetchPosts, readPrerenderedPosts } from '@/lib/blog'
import { CATEGORY_LABELS, type BlogPost, type BlogCategory } from '@/types/blog'
import { generateBreadcrumbSchema } from '@/utils/schema'

export default function Blog() {
  const { t } = useTranslation()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [search, setSearch] = useState('')

  const heroRef = useRef<HTMLDivElement>(null)
  const heroInView = useInView(heroRef, { once: true })

  useEffect(() => {
    // scripts/prerender.ts injects posts so the static snapshot ships real content
    // — the Firestore client SDK is App Check gated and unusable in headless Chrome.
    const prerendered = readPrerenderedPosts()
    if (prerendered) {
      setPosts(prerendered)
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
    const schema = generateBreadcrumbSchema([
      { name: 'Home', url: 'https://www.trilogytradingllc.com' },
      { name: 'Blog', url: 'https://www.trilogytradingllc.com/blog' },
    ])
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-blog-breadcrumb', 'true')
    script.textContent = JSON.stringify(schema)
    document.head.appendChild(script)
    return () => {
      script.remove()
    }
  }, [])

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<BlogCategory, number>
    for (const cat of Object.keys(CATEGORY_LABELS) as BlogCategory[]) counts[cat] = 0
    for (const p of posts) counts[p.category] = (counts[p.category] ?? 0) + 1
    return counts
  }, [posts])

  const query = search.trim().toLowerCase()

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false
      if (!query) return true
      // Both locales are searched regardless of interface language: a buyer who
      // reads the site in Arabic still knows the English commodity names.
      return [p.title, p.titleAr, p.excerpt, p.excerptAr, ...p.tags].some(
        (v) => typeof v === 'string' && v.toLowerCase().includes(query)
      )
    })
  }, [posts, activeCategory, query])

  // While searching, every match is peer content — promoting one to a hero would
  // hide the ranking the reader is actually scanning.
  const featuredPost = query ? null : filtered.find((p) => p.featured) ?? null
  const gridPosts = featuredPost ? filtered.filter((p) => p.id !== featuredPost.id) : filtered

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950">
        <SEO title={getSEO('/blog').title} description={getSEO('/blog').description} path="/blog" />

        {/* ── Hero ─────────────────────────────────────────────── */}
        <div ref={heroRef} className="relative overflow-hidden border-b border-white/5">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--gold-07),transparent_55%)] pointer-events-none" />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.025) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-14">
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
              className="font-display font-semibold text-white text-4xl md:text-6xl/none tracking-tight leading-[1.05] mb-6 max-w-3xl text-balance"
            >
              {t('blog_page.hero_h1')}
            </m.h1>

            <m.p
              initial={{ opacity: 0, y: 12 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-white/55 max-w-2xl text-base md:text-lg/7 leading-relaxed font-light"
            >
              {t('blog_page.hero_desc')}
            </m.p>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-6 py-14">
          {/* Toolbar: filters lead, search trails. The per-category counts now live
              on the pills, so the hero no longer repeats them in a side panel. */}
          {!loading && !error && posts.length > 0 && (
            <div className="mb-12 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="lg:flex-1 lg:min-w-0">
                <BlogCategoryFilter
                  active={activeCategory}
                  onChange={setActiveCategory}
                  counts={categoryCounts}
                  total={posts.length}
                />
              </div>

              <div className="relative lg:w-72 shrink-0">
                <Search
                  size={15}
                  className="pointer-events-none absolute inset-s-4 top-1/2 -translate-y-1/2 text-white/35"
                  aria-hidden
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={t('blog_page.search_label')}
                  placeholder={t('blog_page.search_placeholder')}
                  className="w-full rounded-full border border-white/10 bg-navy-900/60 ps-11 pe-10 py-2.5 text-sm text-white placeholder:text-white/40 transition-colors duration-300 hover:border-white/20 focus:border-gold-400/50 focus:outline-hidden [&::-webkit-search-cancel-button]:hidden"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label={t('blog_page.clear_search')}
                    className="absolute inset-e-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:text-white transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          )}

          {loading && (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              role="status"
              aria-live="polite"
              aria-busy="true"
            >
              <span className="sr-only">{t('blog_page.loading')}</span>
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-white/5 bg-navy-800/50 overflow-hidden animate-pulse"
                  aria-hidden
                >
                  <div className="aspect-video bg-navy-900" />
                  <div className="p-6 space-y-3">
                    <div className="h-3 w-24 rounded-sm bg-white/6" />
                    <div className="h-5 w-4/5 rounded-sm bg-white/8" />
                    <div className="h-4 w-full rounded-sm bg-white/5" />
                    <div className="h-3 w-32 rounded-sm bg-white/5" />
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
              <p className="text-white/55 text-base font-light">{t('blog_page.empty')}</p>
            </div>
          )}

          {!loading && !error && posts.length > 0 && (
            <>
              {/* Result count carries the live region: filtering and searching both
                  change the list silently for a screen reader otherwise. */}
              <p role="status" aria-live="polite" className="sr-only">
                {filtered.length} {t('blog_page.results')}
              </p>

              {filtered.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-white/55 text-base font-light mb-5">
                    {query ? t('blog_page.empty_search') : t('blog_page.empty_category')}
                  </p>
                  {query && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 hover:border-gold-400/40 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white/70 hover:text-white transition-colors"
                    >
                      <X size={13} />
                      {t('blog_page.clear_search')}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {featuredPost && (
                    <div className="mb-10">
                      <BlogCard post={featuredPost} featured />
                    </div>
                  )}

                  {gridPosts.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {gridPosts.map((post, i) => (
                        <m.div
                          key={post.id}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-40px' }}
                          transition={{ duration: 0.55, delay: (i % 3) * 0.07, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <BlogCard post={post} />
                        </m.div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>
    </PageTransition>
  )
}
