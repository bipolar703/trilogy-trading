import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import BlogCard from '@/components/blog/BlogCard'
import BlogCategoryFilter from '@/components/blog/BlogCategoryFilter'
import { fetchPosts } from '@/lib/blog'
import type { BlogPost } from '@/types/blog'
import { generateBreadcrumbSchema } from '@/utils/schema'

export default function Blog() {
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
        setError('Unable to load articles right now. Please try again shortly.')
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

          <div className="relative max-w-5xl mx-auto px-6 pt-24 pb-20 text-center">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5 }}
              className="inline-block text-gold-400 text-xs font-bold uppercase tracking-[0.35em] mb-6"
            >
              Insights
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display font-semibold text-white text-4xl md:text-6xl tracking-tight leading-[1.05] mb-6"
            >
              Market Intelligence
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={heroInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-white/50 max-w-2xl mx-auto text-base md:text-lg leading-relaxed font-light"
            >
              Strategic analysis on commodities, trade finance, and logistics for buyers operating across MENA.
            </motion.p>
          </div>
        </div>

        <main className="max-w-7xl mx-auto px-6 py-16">
          {/* Category filter */}
          <div className="mb-12">
            <BlogCategoryFilter active={activeCategory} onChange={setActiveCategory} />
          </div>

          {loading && (
            <div className="flex items-center justify-center py-24">
              <div className="w-8 h-8 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
            </div>
          )}

          {!loading && error && (
            <div className="text-center py-24">
              <p className="text-white/60 text-sm">{error}</p>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="text-center py-24">
              <p className="text-white/50 text-base font-light">No articles yet. Check back soon.</p>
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
                  <p className="text-white/50 text-sm">No articles in this category yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visiblePosts.map((post) => (
                    <BlogCard key={post.id} post={post} />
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
