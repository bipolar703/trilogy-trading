import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { m, useScroll, useSpring } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, Calendar, Check, Clock, Link2, Linkedin } from 'lucide-react'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import MagneticButton from '@/components/MagneticButton'
import BlogCard from '@/components/blog/BlogCard'
import { fetchPostBySlug, fetchPosts, readPrerenderedPosts } from '@/lib/blog'
import type { BlogPost as BlogPostType } from '@/types/blog'
import { CATEGORY_COLORS } from '@/types/blog'
import { generateArticleSchema, generateBreadcrumbSchema, toSafeJsonLd } from '@/utils/schema'
import { sanitizeBlogHtml } from '@/utils/sanitizeHtml'

const SITE = 'https://www.trilogytradingllc.com'

/**
 * Arabic uses the `-u-nu-latn` extension so figures stay in Latin numerals.
 * Arabic-Indic digits are correct Arabic, but this is a trade publication whose
 * prices, grades, and tonnages are quoted in Latin digits everywhere else on the
 * site; mixing the two inside one article reads as a rendering fault.
 */
function formatDate(date: Date, lang: string): string {
  const locale = lang.startsWith('ar') ? 'ar-u-nu-latn' : 'en-GB'
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
}

interface Heading {
  id: string
  text: string
  level: 2 | 3
}

/**
 * Stamp anchor ids onto the body's headings and return the table of contents.
 *
 * Ids are positional (`s-0`, `s-1`) rather than slugified from the heading text
 * on purpose: the English and Arabic bodies of one post share a structure but
 * not their words, so a text slug would give the same section a different anchor
 * per locale and break any deep link the moment the reader switches language.
 *
 * Runs on already-sanitized HTML, so the parse cannot reintroduce anything the
 * DOMPurify pass removed.
 */
function withAnchors(sanitized: string): { html: string; headings: Heading[] } {
  if (typeof DOMParser === 'undefined') return { html: sanitized, headings: [] }
  const doc = new DOMParser().parseFromString(sanitized, 'text/html')
  const headings: Heading[] = []
  doc.body.querySelectorAll('h2, h3').forEach((el) => {
    const text = el.textContent?.trim() ?? ''
    if (!text) return
    const id = `s-${headings.length}`
    el.setAttribute('id', id)
    headings.push({ id, text, level: el.tagName === 'H3' ? 3 : 2 })
  })
  return { html: doc.body.innerHTML, headings }
}

const PROSE = [
  'font-body text-base',
  '[&_h2]:font-display [&_h2]:font-semibold [&_h2]:text-2xl [&_h2]:tracking-tight [&_h2]:text-white [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:scroll-mt-28',
  '[&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-lg [&_h3]:text-white/90 [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:scroll-mt-28',
  '[&_p]:text-white/70 [&_p]:leading-[1.75] [&_p]:mb-6',
  '[&_ul]:text-white/70 [&_ul]:list-disc [&_ul]:ps-6 [&_ul]:mb-6',
  '[&_ol]:text-white/70 [&_ol]:list-decimal [&_ol]:ps-6 [&_ol]:mb-6',
  '[&_li]:mb-2 [&_li]:leading-[1.7] [&_li]:marker:text-gold-400/50',
  '[&_strong]:text-gold-400 [&_strong]:font-semibold',
  '[&_a]:text-gold-400 [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-gold-400/40 hover:[&_a]:decoration-gold-400',
  '[&_blockquote]:border [&_blockquote]:border-gold-400/20 [&_blockquote]:bg-gold-400/[0.03] [&_blockquote]:rounded-2xl [&_blockquote]:p-5 [&_blockquote]:text-white/75 [&_blockquote]:my-8',
  '[&_code]:font-mono [&_code]:text-sm [&_code]:text-gold-300 [&_code]:bg-white/5 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded',
  '[&_hr]:border-white/10 [&_hr]:my-10',
  // generate.php instructs the model to use a table for any comparison.
  // `display:block` is what lets a wide table scroll inside itself instead of
  // widening the page — the article column is only ~42rem.
  '[&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:my-8 [&_table]:border-collapse [&_table]:text-sm',
  '[&_th]:text-start [&_th]:font-display [&_th]:text-[0.6875rem] [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-[0.14em] [&_th]:text-white/55 [&_th]:py-3 [&_th]:px-4 [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-white/15',
  '[&_td]:py-3 [&_td]:px-4 [&_td]:align-top [&_td]:text-white/70 [&_td]:border-b [&_td]:border-white/[0.06]',
].join(' ')

/**
 * A floated first letter assumes the glyph can be detached from the word.
 * Arabic script is cursive — its letters join — so a drop cap severs the first
 * letter from its ligature and renders the opening word as nonsense. English only.
 */
const DROP_CAP = [
  '[&>p:first-of-type]:first-letter:[float:inline-start]',
  '[&>p:first-of-type]:first-letter:font-display',
  '[&>p:first-of-type]:first-letter:font-semibold',
  '[&>p:first-of-type]:first-letter:text-gold-400',
  '[&>p:first-of-type]:first-letter:text-5xl',
  '[&>p:first-of-type]:first-letter:leading-[0.8]',
  '[&>p:first-of-type]:first-letter:me-3',
  '[&>p:first-of-type]:first-letter:mt-1',
].join(' ')

function TableOfContents({
  headings,
  activeId,
  label,
}: {
  headings: Heading[]
  activeId: string
  label: string
}) {
  return (
    <nav aria-label={label}>
      <p className="text-white/40 text-[0.6875rem] font-bold uppercase tracking-[0.22em] mb-4">{label}</p>
      <ul className="space-y-1 border-s border-white/10">
        {headings.map((h) => {
          const isActive = h.id === activeId
          return (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`block -ms-px border-s py-1.5 text-sm leading-snug transition-colors duration-300 ${
                  h.level === 3 ? 'ps-7 text-[0.8125rem]' : 'ps-4'
                } ${
                  isActive
                    ? 'border-gold-400 text-gold-400'
                    : 'border-transparent text-white/50 hover:text-white/80'
                }`}
              >
                {h.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const { t, i18n } = useTranslation()
  const isAr = i18n.language.startsWith('ar')
  const [post, setPost] = useState<BlogPostType | null>(null)
  const [related, setRelated] = useState<BlogPostType[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [activeId, setActiveId] = useState('')
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { scrollYProgress } = useScroll()
  const readProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 20 })

  useEffect(() => {
    let cancelled = false
    if (!slug) {
      setNotFound(true)
      setLoading(false)
      return
    }

    // Prerender first. The Firestore client SDK is App Check gated and fails in
    // the headless Chrome that captures the snapshot, so without this branch
    // every article ships static HTML reading "Article not found" — which is
    // exactly what crawlers and answer engines index.
    const prerendered = readPrerenderedPosts()?.find((p) => p.slug === slug)
    if (prerendered) {
      setPost(prerendered)
      setNotFound(false)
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

  // Related posts: same category first, topped up with the next most recent so
  // the reader never hits a dead end on a thinly-populated category.
  useEffect(() => {
    if (!post) return
    let cancelled = false

    const pick = (all: BlogPostType[]) => {
      const others = all.filter((p) => p.slug !== post.slug)
      const sameCategory = others.filter((p) => p.category === post.category)
      const rest = others.filter((p) => p.category !== post.category)
      return [...sameCategory, ...rest].slice(0, 3)
    }

    const prerendered = readPrerenderedPosts()
    if (prerendered) {
      setRelated(pick(prerendered))
      return
    }

    fetchPosts(12)
      .then((all) => {
        if (!cancelled) setRelated(pick(all))
      })
      .catch(() => {
        // A failed sidebar fetch must not take down the article; the section
        // simply does not render.
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on slug/category (the only fields read) so related posts refetch per article, not per post object
  }, [post?.slug, post?.category])

  const arContent = isAr && Boolean(post?.bodyAr)
  const rawBody = arContent ? post!.bodyAr! : post?.body ?? ''
  const { html: bodyHtml, headings } = useMemo(
    () => withAnchors(sanitizeBlogHtml(rawBody)),
    [rawBody]
  )

  // Scroll spy for the table of contents. The bottom margin keeps the active
  // entry on the heading the reader is actually under, not the one just entering
  // from below.
  useEffect(() => {
    if (headings.length === 0) return
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null)
    if (els.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-112px 0px -65% 0px' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [headings])

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    },
    []
  )

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      if (copyTimer.current) clearTimeout(copyTimer.current)
      copyTimer.current = setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard access is denied outside a secure context and in some embedded
      // webviews. Nothing to recover — the label just stays "Copy link".
    }
  }, [])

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
      { name: 'Home', url: SITE },
      { name: 'Blog', url: `${SITE}/blog` },
      { name: post.title, url: `${SITE}/blog/${post.slug}` },
    ])

    const articleScript = document.createElement('script')
    articleScript.type = 'application/ld+json'
    articleScript.setAttribute('data-article-schema', 'true')
    articleScript.textContent = toSafeJsonLd(articleSchema)
    document.head.appendChild(articleScript)

    const breadcrumbScript = document.createElement('script')
    breadcrumbScript.type = 'application/ld+json'
    breadcrumbScript.setAttribute('data-article-schema', 'true')
    breadcrumbScript.textContent = toSafeJsonLd(breadcrumbSchema)
    document.head.appendChild(breadcrumbScript)

    // FAQPage — the single highest-leverage schema for answer-engine citation.
    // Only emitted when the post actually carries pairs; an empty mainEntity is
    // invalid structured data and worse than none.
    const faqPairs = (isAr && post.faqAr?.length ? post.faqAr : post.faq) ?? []
    let faqScript: HTMLScriptElement | null = null
    if (faqPairs.length > 0) {
      faqScript = document.createElement('script')
      faqScript.type = 'application/ld+json'
      faqScript.setAttribute('data-article-schema', 'true')
      faqScript.textContent = toSafeJsonLd({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqPairs.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      })
      document.head.appendChild(faqScript)
    }

    return () => {
      articleScript.remove()
      breadcrumbScript.remove()
      faqScript?.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed on slug + language: post only changes when slug does, so this swaps JSON-LD exactly once per article
  }, [post?.slug, isAr])

  const displayTitle = post ? (isAr && post.titleAr ? post.titleAr : post.title) : ''
  const directAnswer = post ? (isAr && post.answerAr ? post.answerAr : post.answer) : ''
  const faqList = post ? (isAr && post.faqAr?.length ? post.faqAr : post.faq) ?? [] : []
  const showToc = headings.length >= 3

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
          description={post ? post.metaDescription || post.excerpt : 'Trilogy Supplies blog article.'}
          path={post ? `/blog/${post.slug}` : '/blog'}
          ogType="article"
          dateModified={post ? post.publishedAt.toISOString() : undefined}
          keywords={post ? post.tags.join(', ') : undefined}
        />

        <div className="max-w-5xl mx-auto px-6 py-16">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-white/50 hover:text-gold-400 text-xs font-bold uppercase tracking-[0.25em] transition-colors duration-300 mb-12"
          >
            <ArrowLeft size={14} className="rtl:rotate-180" />
            {t('blog_post.back')}
          </Link>

          {loading && (
            <div className="flex items-center justify-center py-24" role="status" aria-live="polite">
              <div className="w-8 h-8 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
              <span className="sr-only">{t('blog_page.loading')}</span>
            </div>
          )}

          {!loading && notFound && (
            <div className="text-center py-20">
              <h1 className="font-display font-semibold text-white text-3xl mb-4">
                {t('blog_post.not_found_title')}
              </h1>
              <p className="text-white/55 text-base mb-8 font-light">{t('blog_post.not_found_desc')}</p>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-gold-400 hover:text-gold-300 text-sm font-bold uppercase tracking-[0.2em] transition-colors"
              >
                <ArrowLeft size={14} className="rtl:rotate-180" />
                {t('blog_post.not_found_cta')}
              </Link>
            </div>
          )}

          {!loading && post && (
            <>
              {/* items-start, or the short sidebar column stretches to the
                  article's full height and the sticky TOC never sticks. */}
              <div
                className={`lg:grid lg:gap-14 lg:items-start lg:justify-center ${
                  showToc ? 'lg:grid-cols-[minmax(0,42rem)_1fr]' : 'lg:grid-cols-[minmax(0,42rem)]'
                }`}
              >
                <article className="min-w-0">
                  <m.header
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-10"
                  >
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

                    <h1 className="font-display font-semibold text-white text-4xl md:text-5xl tracking-tight leading-[1.1] mb-6 text-balance">
                      {displayTitle}
                    </h1>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-white/55 text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={14} className="text-white/40" />
                        <time dateTime={post.publishedAt.toISOString()}>
                          {formatDate(post.publishedAt, i18n.language)}
                        </time>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={14} className="text-white/40" />
                        {post.readTime} {t('blog_page.min_read')}
                      </span>
                    </div>

                    {/* Author byline — E-E-A-T signal for AI crawlers and readers */}
                    <div className="flex items-center gap-3 mt-5 pt-5 border-t border-white/[0.06]">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-black flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg,var(--color-gold-400),var(--color-gold-500))' }}
                        aria-hidden
                      >
                        {post.author
                          ? post.author
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()
                          : 'TT'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-white/85 text-sm font-semibold leading-tight">
                          {post.author ?? 'Trilogy Trading Editorial Team'}
                        </p>
                        <p className="text-white/55 text-xs leading-tight mt-0.5">
                          {post.authorTitle ??
                            'Market Intelligence · Trilogy Supplies Commercial Agencies Trading LLC'}
                        </p>
                      </div>
                    </div>

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-5">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md border border-white/10 text-xs text-white/55 font-mono"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </m.header>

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

                  {/* The UI chrome follows the interface language, but the prose
                      follows the language it is actually written in — an English
                      fallback body inside an RTL document would right-align every
                      paragraph. */}
                  <div dir={arContent ? 'rtl' : 'ltr'}>
                    {/* Direct answer — placed above the body because answer engines
                        weight early, self-contained passages. Also the first thing a
                        skimming buyer reads. */}
                    {directAnswer && (
                      <m.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mb-10 ps-5 border-s-2 border-gold-400/50"
                      >
                        <p className="text-lg text-white/85 leading-relaxed font-body">{directAnswer}</p>
                      </m.div>
                    )}

                    {showToc && (
                      <details className="lg:hidden mb-10 rounded-2xl border border-white/[0.08] bg-navy-900/50 px-5 py-4 group">
                        <summary className="flex items-center justify-between cursor-pointer list-none text-white/70 text-[0.6875rem] font-bold uppercase tracking-[0.22em]">
                          {t('blog_post.contents')}
                          <span
                            aria-hidden
                            className="text-gold-400/60 text-xl leading-none transition-transform duration-200 group-open:rotate-45"
                          >
                            +
                          </span>
                        </summary>
                        <ul className="mt-4 space-y-1 border-s border-white/10">
                          {headings.map((h) => (
                            <li key={h.id}>
                              <a
                                href={`#${h.id}`}
                                className={`block border-s border-transparent -ms-px py-1.5 text-sm text-white/60 hover:text-gold-400 transition-colors ${
                                  h.level === 3 ? 'ps-7 text-[0.8125rem]' : 'ps-4'
                                }`}
                              >
                                {h.text}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}

                    <m.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                      className={`${PROSE} ${arContent ? '' : DROP_CAP}`}
                      dangerouslySetInnerHTML={{ __html: bodyHtml }}
                    />

                    {/* FAQ — static HTML so non-JS crawlers see it, mirrored by the
                        FAQPage JSON-LD injected above. */}
                    {faqList.length > 0 && (
                      <section
                        aria-label={t('blog_post.faq_title')}
                        className="mt-14 pt-10 border-t border-white/[0.06]"
                      >
                        <h2 className="font-display font-semibold text-2xl text-white mb-6 tracking-tight">
                          {t('blog_post.faq_title')}
                        </h2>
                        <div className="divide-y divide-white/[0.06]">
                          {faqList.map((pair, i) => (
                            <details key={pair.q} className="group py-4" {...(i === 0 ? { open: true } : {})}>
                              <summary className="flex items-start justify-between cursor-pointer list-none gap-4">
                                <h3 className="text-base font-display font-semibold text-white/90 group-hover:text-white transition-colors">
                                  {pair.q}
                                </h3>
                                <span
                                  aria-hidden="true"
                                  className="flex-shrink-0 text-gold-400/60 group-open:rotate-45 transition-transform duration-200 text-xl leading-none mt-0.5"
                                >
                                  +
                                </span>
                              </summary>
                              <p className="mt-3 text-sm text-white/70 leading-relaxed">{pair.a}</p>
                            </details>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  <div className="mt-12 pt-8 border-t border-white/[0.06] flex flex-wrap items-center gap-3">
                    <span className="text-white/40 text-[0.6875rem] font-bold uppercase tracking-[0.22em] me-1">
                      {t('blog_post.share')}
                    </span>
                    <button
                      type="button"
                      onClick={copyLink}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 hover:border-gold-400/40 px-4 py-2 text-xs text-white/65 hover:text-white transition-colors duration-300"
                    >
                      {copied ? <Check size={13} className="text-gold-400" /> : <Link2 size={13} />}
                      {copied ? t('blog_post.link_copied') : t('blog_post.copy_link')}
                    </button>
                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                        `${SITE}/blog/${post.slug}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 hover:border-gold-400/40 px-4 py-2 text-xs text-white/65 hover:text-white transition-colors duration-300"
                    >
                      <Linkedin size={13} />
                      LinkedIn
                    </a>
                  </div>

                  <p className="mt-8 text-xs text-white/45 leading-relaxed">{t('blog_post.disclaimer')}</p>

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
                        {t('blog_post.cta_title')}
                      </h2>
                      <p className="text-white/55 max-w-md mx-auto text-sm md:text-base font-light leading-relaxed">
                        {t('blog_post.cta_desc')}
                      </p>
                      <div className="pt-2">
                        <MagneticButton>
                          <Link
                            to="/contact"
                            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl text-black font-bold text-xs uppercase tracking-[0.25em] hover:scale-105 active:scale-95 transition-transform shadow-[0_16px_40px_var(--gold-20)]"
                            style={{ background: 'var(--gradient-gold-cta)' }}
                          >
                            {t('blog_post.cta_button')}
                            <ArrowRight size={14} className="rtl:rotate-180" />
                          </Link>
                        </MagneticButton>
                      </div>
                    </div>
                  </m.section>
                </article>

                {showToc && (
                  <aside className="hidden lg:block">
                    {/* data-lenis-prevent — Lenis owns the wheel on desktop, so an
                        inner scroller is dead to the mouse without it. */}
                    <div
                      className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto"
                      data-lenis-prevent
                    >
                      <TableOfContents headings={headings} activeId={activeId} label={t('blog_post.contents')} />
                    </div>
                  </aside>
                )}
              </div>

              {related.length > 0 && (
                <section
                  className="mt-24 pt-12 border-t border-white/[0.06]"
                  aria-label={t('blog_post.related_title')}
                >
                  <h2 className="font-display font-semibold text-white text-2xl tracking-tight mb-8">
                    {t('blog_post.related_title')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {related.map((r) => (
                      <BlogCard key={r.id} post={r} compact />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </PageTransition>
  )
}
