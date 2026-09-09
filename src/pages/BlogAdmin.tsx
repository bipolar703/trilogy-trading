import { useMemo, useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { getAuthInstance } from '@/lib/firebase'
import { Helmet } from 'react-helmet-async'
import { m, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, CheckCircle2, Sparkles, Trash2,
  LogOut, Eye, EyeOff, Star, RotateCcw, ExternalLink,
  FileText, Clock,
} from 'lucide-react'
import PageTransition from '@/components/PageTransition'
import SEO from '@/components/SEO'
import {
  savePost, slugify, estimateReadTime, htmlWordCount, generateDraft,
  type BlogDraft, type FaqPair,
} from '@/lib/blogGenerator'
import { fetchPosts } from '@/lib/blog'
import { CATEGORY_COLORS, CATEGORY_LABELS, type BlogCategory, type BlogPost } from '@/types/blog'
import { sanitizeBlogHtml } from '@/utils/sanitizeHtml'

type Status = 'idle' | 'saving' | 'saved' | 'error'

const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABELS) as BlogCategory[]


export default function BlogAdmin() {
  const navigate = useNavigate()
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    let unsubscribe = () => {}
    let cancelled = false
    getAuthInstance().then((auth) => {
      if (cancelled) return
      // Signed-in is not sufficient: publishing needs the `admin` custom claim
      // (firestore.rules blogPosts create). Without this check a non-admin user
      // could compose an entire post and only hit permission-denied on save.
      // Mirrors the guard in AdminRFQ.tsx.
      unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!user) {
          navigate('/login', { replace: true, state: { from: '/blog/admin' } })
          return
        }
        const tokenResult = await user.getIdTokenResult()
        if (!tokenResult.claims['admin']) {
          await signOut(auth)
          navigate('/login', { replace: true, state: { from: '/blog/admin' } })
          return
        }
        setAuthChecked(true)
      })
    })
    return () => { cancelled = true; unsubscribe() }
  }, [navigate])

  // ── Draft fields ──────────────────────────────────────────────────────────
  const [category, setCategory] = useState<BlogCategory>('market-insights')
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [body, setBody] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  // Arabic is optional — firestore.rules requires the *Ar fields to be strings
  // but sets no minimum length, and BlogPost.tsx falls back to English when
  // bodyAr is blank. Leaving these empty publishes an English-only post.
  const [titleAr, setTitleAr] = useState('')
  const [excerptAr, setExcerptAr] = useState('')
  const [bodyAr, setBodyAr] = useState('')

  // ── Answer-engine fields ──────────────────────────────────────────────────
  // metaDescription is the <meta> tag, distinct from excerpt (the index card).
  // `answer` is the standalone paragraph answer engines quote; `faq` becomes
  // both a rendered section and FAQPage JSON-LD.
  const [metaDescription, setMetaDescription] = useState('')
  const [answer, setAnswer] = useState('')
  const [answerAr, setAnswerAr] = useState('')
  const [faq, setFaq] = useState<FaqPair[]>([])
  const [faqAr, setFaqAr] = useState<FaqPair[]>([])

  // ── AI drafting ───────────────────────────────────────────────────────────
  const [topic, setTopic] = useState('')
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)
  const [usage, setUsage] = useState<{ callsToday: number; dailyCap: number } | null>(null)

  // ── Publish state ─────────────────────────────────────────────────────────
  const [status, setStatus] = useState<Status>('idle')
  const [featured, setFeatured] = useState(false)
  const [showFullBody, setShowFullBody] = useState(false)
  const [savedSlug, setSavedSlug] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // ── Recent posts ──────────────────────────────────────────────────────────
  const [recentPosts, setRecentPosts] = useState<BlogPost[]>([])

  useEffect(() => {
    if (!authChecked) return
    fetchPosts(6).then(setRecentPosts).catch(() => {})
  }, [authChecked, savedSlug])

  const isBusy = status === 'saving'

  const slug = useMemo(() => slugify(title), [title])
  const readTime = useMemo(() => estimateReadTime(body), [body])
  const wordCount = useMemo(() => (body.trim() ? htmlWordCount(body) : 0), [body])
  const tags = useMemo(
    () => tagsInput.split(',').map(t => t.trim()).filter(Boolean).slice(0, 20),
    [tagsInput],
  )
  // Mirrors the rule predicates in firestore.rules isValidBlogPost(), so the
  // author sees the problem here instead of a permission-denied on save.
  const canPublish = Boolean(title.trim()) && Boolean(body.trim()) && Boolean(slug) && !isBusy

  // Preview object shaped like the published post, for the sanitized render below.
  const preview = useMemo(
    () => (title.trim() || body.trim() ? { title, slug, excerpt, body, tags, readTime } : null),
    [title, slug, excerpt, body, tags, readTime],
  )

  // ── Handlers ──────────────────────────────────────────────────────────────
  async function handleGenerate(): Promise<void> {
    if (!topic.trim() || generating) return
    setGenerating(true)
    setGenError(null)
    try {
      const d = await generateDraft({ topic, category })
      setTitle(d.title)
      setExcerpt(d.excerpt)
      setBody(d.body)
      setMetaDescription(d.metaDescription)
      setAnswer(d.answer)
      setFaq(d.faq)
      setTagsInput(d.tags.join(', '))
      setTitleAr(d.titleAr)
      setExcerptAr(d.excerptAr)
      setBodyAr(d.bodyAr)
      setAnswerAr(d.answerAr)
      setFaqAr(d.faqAr)
      if (d.usage) setUsage({ callsToday: d.usage.callsToday, dailyCap: d.usage.dailyCap })
      setStatus('idle')
      setSavedSlug(null)
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Generation failed.')
    } finally {
      setGenerating(false)
    }
  }

  async function handleSave(): Promise<void> {
    if (!canPublish) return
    setStatus('saving')
    setError(null)
    try {
      const draft: BlogDraft = {
        title: title.trim(),
        slug,
        excerpt: excerpt.trim(),
        body,
        tags,
        readTime,
        titleAr: titleAr.trim(),
        excerptAr: excerptAr.trim(),
        bodyAr: bodyAr.trim(),
        metaDescription: metaDescription.trim(),
        answer: answer.trim(),
        answerAr: answerAr.trim(),
        faq,
        faqAr,
      }
      const written = await savePost(draft, category, featured)
      setSavedSlug(written)
      setStatus('saved')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed.'
      setError(message)
      setStatus('error')
    }
  }

  function handleDiscard(): void {
    setTitle(''); setExcerpt(''); setBody(''); setTagsInput('')
    setTitleAr(''); setExcerptAr(''); setBodyAr('')
    setMetaDescription(''); setAnswer(''); setAnswerAr('')
    setFaq([]); setFaqAr([])
    setTopic(''); setGenError(null)
    setFeatured(false)
    setSavedSlug(null)
    setError(null)
    setStatus('idle')
    setShowFullBody(false)
  }

  async function handleSignOut() {
    await signOut(await getAuthInstance())
  }

  const previewRef = useRef<HTMLDivElement>(null)

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950">
        <div className="w-8 h-8 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-navy-950">
        <SEO title="Content Studio" description="Internal AI content generation studio." path="/blog/admin" />
        <Helmet>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>

        <div className="max-w-7xl mx-auto px-6 py-14">

          {/* ── Header ───────────────────────────────────────────── */}
          <header className="flex items-start justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 mb-4 px-3 py-1 rounded-full border border-gold-400/30 bg-gold-400/5">
                <Sparkles size={11} className="text-gold-400" />
                <span className="text-xs font-black uppercase tracking-[0.25em] text-gold-400">
                  Content Studio — Admin
                </span>
              </div>
              <h1 className="font-display font-semibold text-white text-4xl md:text-5xl tracking-tight leading-[1.05]">
                AI Content <span className="text-gold-400">Generator</span>
              </h1>
              <p className="text-white/60 text-base mt-2 font-light">
                Create market intelligence articles for the Trilogy blog.
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/55 text-xs font-black uppercase tracking-widest hover:border-white/30 hover:text-white/70 transition shrink-0 mt-1"
            >
              <LogOut size={13} />
              Sign out
            </button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 items-start">

            {/* ── Left: Controls ───────────────────────────────── */}
            <div className="space-y-7">

              {/* AI drafting — the key never touches this bundle; generate.php holds it */}
              <div className="rounded-2xl border border-gold-400/20 bg-gold-400/[0.03] p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <label htmlFor="gen-topic" className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-gold-400">
                    <Sparkles size={13} /> Draft with AI
                  </label>
                  {usage && (
                    <span className="text-xs font-mono text-white/55 tabular-nums">
                      {usage.callsToday}/{usage.dailyCap} today
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="gen-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleGenerate() } }}
                    disabled={generating || isBusy}
                    placeholder="e.g. How DAP pricing responds to sulphur costs"
                    className="flex-1 px-4 py-3 rounded-xl bg-navy-900 border border-white/[0.08] text-sm text-white placeholder:text-white/40 focus:border-gold-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/20 disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => void handleGenerate()}
                    disabled={!topic.trim() || generating || isBusy}
                    className="shrink-0 px-5 py-3 rounded-xl bg-gold-400 text-black text-xs font-black uppercase tracking-[0.2em] transition disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
                  >
                    {generating ? 'Drafting…' : 'Generate'}
                  </button>
                </div>

                <p className="mt-3 text-xs text-white/50 leading-relaxed">
                  Writes the article, meta description, direct answer, FAQ, tags, and the Arabic
                  translation into the fields below. Review every claim before publishing — the
                  model is instructed never to invent figures, but you are the last check.
                </p>

                {generating && (
                  <p role="status" className="mt-2 text-xs font-mono text-gold-400/80">
                    Generating. This takes 30–90 seconds.
                  </p>
                )}
                {genError && (
                  <p role="alert" className="mt-2 text-xs text-red-400 leading-relaxed">{genError}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      disabled={isBusy}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-[0.18em] transition duration-200 disabled:opacity-40 ${
                        category === cat
                          ? 'bg-gold-400 text-black'
                          : 'border border-white/10 text-white/50 hover:border-gold-400/30 hover:text-white/90'
                      }`}
                    >
                      {CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>


              {/* Title */}
              <div>
                <label htmlFor="post-title" className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Title <span className="text-gold-400/70">*</span>
                </label>
                <input
                  id="post-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={isBusy}
                  placeholder="e.g. DAP fertilizer demand outlook across North Africa"
                  className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                />
                {slug ? (
                  <p className="text-white/40 text-xs font-mono mt-2">/blog/{slug}</p>
                ) : title.trim() ? (
                  <p role="alert" className="text-amber-400/80 text-xs mt-2">
                    This title has no Latin characters to build a URL from, so publishing stays
                    disabled. Put the Arabic headline in the Arabic title field below.
                  </p>
                ) : null}
              </div>

              {/* Meta description — the <meta> tag, not the index-card excerpt */}
              <div>
                <label htmlFor="post-meta" className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Meta description
                </label>
                <textarea
                  id="post-meta"
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  disabled={isBusy}
                  placeholder="140–155 characters. States the takeaway, not a teaser."
                  className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60 resize-y"
                />
                <p className={`text-xs font-mono mt-2 tabular-nums ${
                  metaDescription.length > 155 ? 'text-red-400' : 'text-white/50'
                }`}>
                  {metaDescription.length}/155
                </p>
              </div>

              {/* Direct answer — the passage answer engines quote verbatim */}
              <div>
                <label htmlFor="post-answer" className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Direct answer
                </label>
                <textarea
                  id="post-answer"
                  rows={3}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={isBusy}
                  placeholder="40–60 words that answer the title on their own, with no pronoun depending on earlier text."
                  className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60 resize-y"
                />
                <p className="text-white/50 text-xs mt-2">
                  Rendered above the article and quoted by ChatGPT, Perplexity, and AI Overviews.
                </p>
              </div>

              {/* FAQ — rendered as a section and emitted as FAQPage JSON-LD */}
              {faq.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-black uppercase tracking-[0.25em] text-white/55">
                      FAQ ({faq.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => { setFaq([]); setFaqAr([]) }}
                      disabled={isBusy}
                      className="text-xs text-white/50 hover:text-red-400 transition-colors disabled:opacity-40"
                    >
                      Clear
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {faq.map((pair, i) => (
                      <li key={i} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <p className="text-sm font-semibold text-white/85 mb-1">{pair.q}</p>
                        <p className="text-xs text-white/60 leading-relaxed">{pair.a}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="text-white/50 text-xs mt-2">
                    Published as a FAQ section plus FAQPage structured data.
                  </p>
                </div>
              )}

              {/* Excerpt */}
              <div>
                <label htmlFor="post-excerpt" className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Excerpt
                </label>
                <textarea
                  id="post-excerpt"
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  disabled={isBusy}
                  placeholder="One or two sentences shown on the blog index."
                  className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white/80 text-sm font-light leading-relaxed resize-none focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                />
              </div>

              {/* Body */}
              <div>
                <label htmlFor="post-body" className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Body (HTML) <span className="text-gold-400/70">*</span>
                </label>
                <textarea
                  id="post-body"
                  rows={16}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  disabled={isBusy}
                  placeholder={'<h2>Section heading</h2>\n<p>Paragraph with <strong>emphasis</strong>.</p>\n<ul><li>Point</li></ul>'}
                  data-lenis-prevent
                  className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white/80 text-sm font-mono leading-relaxed resize-y focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                />
                <p className="text-white/40 text-xs mt-2">
                  Sanitized on render &mdash; only h2/h3/h4, p, ul/ol/li, strong, em, a, blockquote,
                  code and pre survive. {wordCount.toLocaleString()} words &middot; {readTime} min read
                </p>
              </div>

              {/* Tags */}
              <div>
                <label htmlFor="post-tags" className="block text-xs font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Tags <span className="text-white/30 normal-case tracking-normal font-normal">(comma separated, max 20)</span>
                </label>
                <input
                  id="post-tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  disabled={isBusy}
                  placeholder="fertilizer, DAP, north africa"
                  className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                />
              </div>

              {/* Arabic (optional) */}
              <details className="rounded-xl border border-white/[0.07] bg-white/[0.02]">
                <summary className="cursor-pointer select-none px-4 py-3 text-xs font-black uppercase tracking-[0.25em] text-white/55 hover:text-white/80 transition-colors">
                  Arabic (optional)
                </summary>
                <div className="px-4 pb-4 space-y-4">
                  <input
                    dir="rtl"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    disabled={isBusy}
                    aria-label="Arabic title"
                    className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                  />
                  <textarea
                    dir="rtl"
                    rows={2}
                    value={excerptAr}
                    onChange={(e) => setExcerptAr(e.target.value)}
                    disabled={isBusy}
                    aria-label="Arabic excerpt"
                    className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white/80 text-sm font-light resize-none focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                  />
                  <textarea
                    dir="rtl"
                    rows={10}
                    value={bodyAr}
                    onChange={(e) => setBodyAr(e.target.value)}
                    disabled={isBusy}
                    aria-label="Arabic body HTML"
                    data-lenis-prevent
                    className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white/80 text-sm font-mono leading-relaxed resize-y focus:outline-none focus:border-gold-400/30 transition-colors disabled:opacity-60"
                  />
                  <p className="text-white/40 text-xs">
                    Leave blank to publish English-only &mdash; Arabic readers fall back to the English body.
                  </p>
                </div>
              </details>

              {/* Featured */}
              <button
                type="button"
                onClick={() => setFeatured(v => !v)}
                disabled={isBusy}
                aria-pressed={featured}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-black uppercase tracking-[0.18em] transition disabled:opacity-40 ${
                  featured
                    ? 'border-gold-400/60 bg-gold-400/10 text-gold-300'
                    : 'border-white/[0.07] text-white/50 hover:border-white/20'
                }`}
              >
                <Star size={13} className={featured ? 'fill-gold-400 text-gold-400' : ''} />
                {featured ? 'Featured' : 'Mark as featured'}
              </button>

              {/* Publish */}
              <button
                type="button"
                onClick={handleSave}
                disabled={!canPublish}
                className="w-full flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-black font-black text-xs uppercase tracking-[0.3em] transition shadow-[0_16px_40px_rgba(212,175,55,0.2)] disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_16px_60px_rgba(212,175,55,0.35)] active:scale-[0.98]"
                style={{ background: isBusy ? '#8a6f20' : 'var(--gradient-gold-cta)' }}
              >
                {isBusy ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Publishing&hellip;
                  </>
                ) : (
                  <>
                    <FileText size={14} />
                    Publish Article
                  </>
                )}
              </button>

              {!canPublish && !isBusy && (
                <p className="text-white/40 text-xs -mt-2">
                  Title and body are required before publishing.
                </p>
              )}

              {error && status === 'error' && (
                <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/[0.04]">
                  <p className="text-sm text-red-300/90">{error}</p>
                </div>
              )}
            </div>

            {/* ── Right: Preview ────────────────────────────────── */}
            <div ref={previewRef} className="lg:sticky lg:top-32 lg:self-start">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-white/55">Preview</p>
                {preview && status !== 'saved' && (
                  <div className="flex items-center gap-3">
                    <span className="text-[0.625rem] text-white/30 font-mono">{wordCount.toLocaleString()} words</span>
                    <span className="text-[0.625rem] text-white/30 font-mono">{preview.readTime} min read</span>
                  </div>
                )}
              </div>

              <div className="rounded-3xl border border-white/[0.06] bg-navy-900/50 overflow-hidden relative">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />

                <AnimatePresence mode="wait">

                  {/* Empty */}
                  {!preview && (
                    <m.div
                      key="empty"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-center py-20 px-8"
                    >
                      <div className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center mb-4">
                        <FileText size={18} className="text-white/20" />
                      </div>
                      <p className="text-white/30 text-sm font-light">Compose your article on the left. It renders here as you type.</p>
                    </m.div>
                  )}

                  {/* Saved */}
                  {status === 'saved' && savedSlug && (
                    <m.div
                      key="saved"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-center py-20 px-8"
                    >
                      <CheckCircle2 size={32} className="text-green-400 mb-4" />
                      <p className="text-white/80 text-sm mb-1">Published.</p>
                      <p className="text-white/40 text-xs font-mono mb-6">/blog/{savedSlug}</p>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <Link
                          to={`/blog/${savedSlug}`}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-400 text-black text-xs font-black uppercase tracking-[0.2em] hover:bg-gold-300 transition-colors"
                        >
                          View <ExternalLink size={12} />
                        </Link>
                        <button
                          type="button"
                          onClick={handleDiscard}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-white/55 text-xs font-black uppercase tracking-[0.2em] hover:border-white/30 hover:text-white transition-colors"
                        >
                          <RotateCcw size={12} />
                          Write another
                        </button>
                      </div>
                    </m.div>
                  )}

                  {/* Live preview — read-only. Every field is edited on the left,
                      so nothing here is an input; this shows what readers get,
                      through the same sanitizer BlogPost.tsx uses. */}
                  {preview && status !== 'saved' && (
                    <m.div
                      key="preview"
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="p-7"
                    >
                      <div className="flex items-center gap-3 mb-5">
                        <span
                          className="px-2.5 py-1 rounded-full text-[0.625rem] font-black uppercase tracking-widest border"
                          style={{
                            color: CATEGORY_COLORS[category],
                            borderColor: `${CATEGORY_COLORS[category]}40`,
                            background: `${CATEGORY_COLORS[category]}10`,
                          }}
                        >
                          {CATEGORY_LABELS[category]}
                        </span>
                        {featured && (
                          <span className="flex items-center gap-1 text-[0.625rem] font-black uppercase tracking-widest text-amber-300">
                            <Star size={10} className="fill-amber-300" /> Featured
                          </span>
                        )}
                        <div className="flex items-center gap-1.5 ml-auto text-white/30">
                          <Clock size={10} />
                          <span className="text-[0.625rem] font-mono">{preview.readTime} min</span>
                          <span className="mx-1">&middot;</span>
                          <span className="text-[0.625rem] font-mono">{wordCount.toLocaleString()} words</span>
                        </div>
                      </div>

                      <h2 className="text-white font-display font-semibold text-xl md:text-2xl tracking-tight leading-snug mb-1">
                        {preview.title || <span className="text-white/25">Untitled</span>}
                      </h2>
                      <p className="text-white/50 text-xs font-mono mb-4">/blog/{preview.slug || '…'}</p>

                      {preview.excerpt && (
                        <p className="text-white/70 text-sm font-light leading-relaxed mb-5">{preview.excerpt}</p>
                      )}

                      {preview.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {preview.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md border border-white/[0.08] text-[0.625rem] text-white/55 font-mono"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setShowFullBody(!showFullBody)}
                        className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-white/55 hover:text-white/60 transition-colors mb-4"
                      >
                        {showFullBody ? <EyeOff size={12} /> : <Eye size={12} />}
                        {showFullBody ? 'Hide rendered body' : 'Show rendered body'}
                      </button>

                      <AnimatePresence>
                        {showFullBody && (
                          <m.div
                            initial={{ gridTemplateRows: '0fr', opacity: 0 }}
                            animate={{ gridTemplateRows: '1fr', opacity: 1 }}
                            exit={{ gridTemplateRows: '0fr', opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="grid overflow-hidden mb-5"
                          >
                            <div className="min-h-0 overflow-hidden">
                              <div
                                data-lenis-prevent
                                className="rounded-xl border border-white/[0.06] bg-black/30 px-6 py-5 prose prose-sm prose-invert prose-headings:text-white/90 prose-p:text-white/60 prose-strong:text-white/80 prose-li:text-white/60 max-w-none max-h-96 overflow-y-auto"
                                dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(preview.body) }}
                              />
                            </div>
                          </m.div>
                        )}
                      </AnimatePresence>

                      <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-white/[0.05]">
                        <button
                          type="button"
                          onClick={handleDiscard}
                          disabled={isBusy}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-white/55 text-xs font-black uppercase tracking-[0.2em] hover:border-red-500/30 hover:text-red-400 transition-colors disabled:opacity-50"
                        >
                          <Trash2 size={12} />
                          Clear draft
                        </button>
                      </div>
                    </m.div>
                  )}

                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* ── Recent posts ──────────────────────────────────────── */}
          {recentPosts.length > 0 && (
            <div className="mt-16 pt-10 border-t border-white/[0.05]">
              <div className="flex items-center justify-between mb-6">
                <p className="text-xs font-black uppercase tracking-[0.25em] text-white/55">
                  Published Articles
                </p>
                <Link
                  to="/blog"
                  className="text-xs font-black uppercase tracking-widest text-gold-400/70 hover:text-gold-400 transition-colors flex items-center gap-1"
                >
                  View all <ArrowRight size={11} />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug}`}
                    className="group flex flex-col p-5 rounded-2xl border border-white/[0.05] bg-white/[0.015] hover:border-gold-400/20 hover:bg-white/[0.03] transition duration-300"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span
                        className="text-[0.625rem] font-black uppercase tracking-widest"
                        style={{ color: CATEGORY_COLORS[post.category] }}
                      >
                        {CATEGORY_LABELS[post.category]}
                      </span>
                      {post.featured && <Star size={9} className="text-amber-400 fill-amber-400 ml-auto" />}
                    </div>
                    <h3 className="text-white/80 text-sm font-semibold leading-snug mb-2 group-hover:text-white transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <div className="flex items-center gap-2 text-white/50 text-xs font-mono mt-auto pt-3 border-t border-white/[0.04]">
                      <Clock size={9} />
                      <span>{post.readTime} min</span>
                      <span>·</span>
                      <span>{post.publishedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </PageTransition>
  )
}
