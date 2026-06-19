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
  generateBlogPost, saveGeneratedPost,
  type GeneratedPost, type Tone, type Length,
} from '@/lib/blogGenerator'
import { fetchPosts } from '@/lib/blog'
import { CATEGORY_COLORS, CATEGORY_LABELS, type BlogCategory, type BlogPost } from '@/types/blog'
import { sanitizeBlogHtml } from '@/utils/sanitizeHtml'

type Status = 'idle' | 'generating' | 'previewing' | 'saving' | 'saved' | 'error'

const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABELS) as BlogCategory[]

const TONE_OPTIONS: { value: Tone; label: string; desc: string }[] = [
  { value: 'analytical', label: 'Analytical', desc: 'Data-driven, benchmarks, structured' },
  { value: 'advisory',   label: 'Advisory',   desc: 'Expert guidance, what to act on' },
  { value: 'news',       label: 'News Brief',  desc: 'Concise, who/what/when/why' },
]

const LENGTH_OPTIONS: { value: Length; label: string; words: string }[] = [
  { value: 'short',    label: 'Short',    words: '~400w' },
  { value: 'standard', label: 'Standard', words: '~700w' },
  { value: 'long',     label: 'Long',     words: '~1000w' },
]

const SUGGESTED_TOPICS: string[] = [
  'What is EPC+F? Engineering, Procurement, Construction + Finance explained for MENA buyers',
  'BOT projects in the Middle East: how Build-Operate-Transfer works in practice',
  'Steel rebar import costs into Iraq and Jordan',
  'How to evaluate sulphur suppliers for MENA markets',
  'DAP fertilizer demand outlook across North Africa',
  'LPG supply chain challenges for Jordan and Lebanon',
  'Trade finance letters of credit for commodity imports',
  'Red Sea shipping disruptions: impact on MENA commodity prices',
  'HDPE and polypropylene market trends in GCC 2026',
  'How MENA buyers can reduce FX risk in commodity contracts',
  'Desalination BOT projects: financing models and key success factors',
  'Export Credit Agencies (ECAs): how they finance infrastructure in emerging markets',
  'EBC model explained: Engineering, Business & Construction as a unified project delivery framework',
  'Chinese EPC contractors in MENA: state-owned giants, conglomerates, and what to know before partnering',
]

const DEFAULT_AUDIENCE = 'B2B commodity buyers and procurement managers in MENA'

export default function BlogAdmin() {
  const navigate = useNavigate()
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    let unsubscribe = () => {}
    let cancelled = false
    getAuthInstance().then((auth) => {
      if (cancelled) return
      unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user) {
          navigate('/login', { replace: true, state: { from: '/blog/admin' } })
        } else {
          setAuthChecked(true)
        }
      })
    })
    return () => { cancelled = true; unsubscribe() }
  }, [navigate])

  // ── Controls ──────────────────────────────────────────────────────────────
  const [category, setCategory] = useState<BlogCategory>('market-insights')
  const [tone, setTone] = useState<Tone>('analytical')
  const [length, setLength] = useState<Length>('standard')
  const [audience, setAudience] = useState(DEFAULT_AUDIENCE)
  const [showAudience, setShowAudience] = useState(false)
  const [topic, setTopic] = useState('')

  // ── Generation state ──────────────────────────────────────────────────────
  const [status, setStatus] = useState<Status>('idle')
  const [preview, setPreview] = useState<GeneratedPost | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editExcerpt, setEditExcerpt] = useState('')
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

  const isBusy = status === 'generating' || status === 'saving'

  const wordCount = useMemo(() => {
    if (!preview) return 0
    return preview.body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').length
  }, [preview])

  // ── Handlers ──────────────────────────────────────────────────────────────
  async function handleGenerate(): Promise<void> {
    if (!topic.trim() || isBusy) return
    setStatus('generating')
    setError(null)
    setSavedSlug(null)
    setPreview(null)
    setShowFullBody(false)
    try {
      const result = await generateBlogPost({
        topic: topic.trim(),
        category,
        tone,
        length,
        targetAudience: audience.trim() || DEFAULT_AUDIENCE,
      })
      setPreview(result)
      setEditTitle(result.title)
      setEditExcerpt(result.excerpt)
      setFeatured(false)
      setStatus('previewing')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Generation failed.'
      setError(message)
      setStatus('error')
    }
  }

  async function handleSave(): Promise<void> {
    if (!preview || isBusy) return
    setStatus('saving')
    setError(null)
    try {
      const draftToSave = {
        ...preview,
        title: editTitle.trim() || preview.title,
        excerpt: editExcerpt.trim() || preview.excerpt,
      }
      const slug = await saveGeneratedPost(draftToSave, category, featured)
      setSavedSlug(slug)
      setStatus('saved')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed.'
      setError(message)
      setStatus('error')
    }
  }

  function handleDiscard(): void {
    setPreview(null)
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
                <span className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-gold-400">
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

              {/* Category */}
              <div>
                <label className="block text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      disabled={isBusy}
                      className={`px-3.5 py-1.5 rounded-full text-[0.6875rem] font-black uppercase tracking-[0.18em] transition duration-200 disabled:opacity-40 ${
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

              {/* Tone */}
              <div>
                <label className="block text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Tone
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TONE_OPTIONS.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setTone(t.value)}
                      disabled={isBusy}
                      className={`p-3 rounded-xl text-left transition duration-200 disabled:opacity-40 border ${
                        tone === t.value
                          ? 'border-gold-400/60 bg-gold-400/8'
                          : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      <span className={`block text-[0.6875rem] font-black uppercase tracking-[0.15em] mb-0.5 ${tone === t.value ? 'text-gold-300' : 'text-white/70'}`}>
                        {t.label}
                      </span>
                      <span className="block text-[0.6875rem] text-white/55 leading-snug">{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Length */}
              <div>
                <label className="block text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Length
                </label>
                <div className="flex gap-2">
                  {LENGTH_OPTIONS.map((l) => (
                    <button
                      key={l.value}
                      type="button"
                      onClick={() => setLength(l.value)}
                      disabled={isBusy}
                      className={`flex-1 py-2.5 rounded-xl text-center transition duration-200 disabled:opacity-40 border ${
                        length === l.value
                          ? 'border-gold-400/60 bg-gold-400/8'
                          : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      <span className={`block text-[0.6875rem] font-black uppercase tracking-[0.15em] ${length === l.value ? 'text-gold-300' : 'text-white/60'}`}>
                        {l.label}
                      </span>
                      <span className="block text-[0.625rem] text-white/30 mt-0.5">{l.words}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Audience (collapsible) */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowAudience(!showAudience)}
                  className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 hover:text-white/60 transition-colors mb-2"
                >
                  <span>Target Audience</span>
                  <span className="text-white/25">{showAudience ? '▲' : '▼'}</span>
                </button>
                <AnimatePresence>
                  {showAudience && (
                    <m.div
                      initial={{ gridTemplateRows: '0fr', opacity: 0 }}
                      animate={{ gridTemplateRows: '1fr', opacity: 1 }}
                      exit={{ gridTemplateRows: '0fr', opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="grid overflow-hidden"
                    >
                      <div className="min-h-0 overflow-hidden">
                        <input
                          type="text"
                          value={audience}
                          onChange={e => setAudience(e.target.value)}
                          disabled={isBusy}
                          className="w-full px-4 py-2.5 rounded-xl bg-navy-900 border border-white/10 text-white/80 text-sm focus:outline-none focus:border-gold-400/50 transition-colors disabled:opacity-50"
                        />
                      </div>
                    </m.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Topic */}
              <div>
                <label
                  htmlFor="topic-input"
                  className="block text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 mb-3"
                >
                  Topic
                </label>
                <textarea
                  id="topic-input"
                  rows={3}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={isBusy}
                  placeholder="e.g. Urea price trends in MENA Q2 2026"
                  className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-white/10 text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-gold-400/50 focus:ring-1 focus:ring-gold-400/20 transition-colors resize-none disabled:opacity-50"
                />
              </div>

              {/* Suggested topics */}
              <div>
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55 mb-3">
                  Suggested Topics
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SUGGESTED_TOPICS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setTopic(s)}
                      disabled={isBusy}
                      className="text-left px-3.5 py-2.5 rounded-xl border border-white/[0.07] bg-white/[0.015] text-[0.6875rem] text-white/50 hover:border-gold-400/25 hover:text-white hover:bg-white/[0.04] transition duration-200 disabled:opacity-40 leading-snug"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate button */}
              <button
                type="button"
                onClick={handleGenerate}
                disabled={!topic.trim() || isBusy}
                className="w-full flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl text-black font-black text-[0.6875rem] uppercase tracking-[0.3em] transition shadow-[0_16px_40px_rgba(212,175,55,0.2)] disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_16px_60px_rgba(212,175,55,0.35)] active:scale-[0.98]"
                style={{ background: status === 'generating' ? '#8a6f20' : 'linear-gradient(135deg,#f2ea79,#d9981e)' }}
              >
                {status === 'generating' ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Sparkles size={14} />
                    Generate Article
                  </>
                )}
              </button>

              {error && status === 'error' && !preview && (
                <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/[0.04]">
                  <p className="text-sm text-red-300/90">{error}</p>
                </div>
              )}
            </div>

            {/* ── Right: Preview ────────────────────────────────── */}
            <div ref={previewRef} className="lg:sticky lg:top-32 lg:self-start">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55">Preview</p>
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
                  {!preview && status !== 'generating' && (
                    <m.div
                      key="empty"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-center py-20 px-8"
                    >
                      <div className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center mb-4">
                        <FileText size={18} className="text-white/20" />
                      </div>
                      <p className="text-white/30 text-sm font-light">Configure your article above, then click Generate.</p>
                    </m.div>
                  )}

                  {/* Generating */}
                  {status === 'generating' && (
                    <m.div
                      key="generating"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center text-center py-20 px-8"
                    >
                      <div className="w-10 h-10 border-2 border-gold-500/20 border-t-gold-500 rounded-full animate-spin mb-5" />
                      <p className="text-white/60 text-sm mb-1">Drafting your article…</p>
                      <p className="text-white/30 text-xs">Usually 8–20 seconds.</p>
                    </m.div>
                  )}

                  {/* Saved */}
                  {status === 'saved' && savedSlug && (
                    <m.div
                      key="saved"
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="text-center py-14 px-8"
                    >
                      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-400/30 mb-5">
                        <CheckCircle2 size={26} className="text-emerald-400" />
                      </div>
                      <h3 className="font-display text-white text-2xl mb-2">Published</h3>
                      <p className="text-white/50 text-sm mb-6">
                        Saved as{' '}
                        <code className="text-gold-300 font-mono text-xs bg-white/5 px-1.5 py-0.5 rounded">
                          /blog/{savedSlug}
                        </code>
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <Link
                          to={`/blog/${savedSlug}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-400 text-black text-[0.6875rem] font-black uppercase tracking-[0.2em] hover:bg-gold-300 transition-colors"
                        >
                          View post <ExternalLink size={12} />
                        </Link>
                        <button
                          type="button"
                          onClick={handleDiscard}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 text-white/60 text-[0.6875rem] font-black uppercase tracking-[0.2em] hover:border-white/30 hover:text-white transition-colors"
                        >
                          New article
                        </button>
                      </div>
                    </m.div>
                  )}

                  {/* Preview */}
                  {preview && (status === 'previewing' || status === 'saving' || status === 'error') && (
                    <m.div
                      key="preview"
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="p-7"
                    >
                      {/* Category + meta row */}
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
                        <div className="flex items-center gap-1.5 ml-auto text-white/30">
                          <Clock size={10} />
                          <span className="text-[0.625rem] font-mono">{preview.readTime} min</span>
                          <span className="mx-1">·</span>
                          <span className="text-[0.625rem] font-mono">{wordCount.toLocaleString()} words</span>
                        </div>
                      </div>

                      {/* Editable title */}
                      <input
                        type="text"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        disabled={isBusy}
                        className="w-full bg-transparent text-white font-display font-semibold text-xl md:text-2xl tracking-tight leading-snug mb-1 focus:outline-none border-b border-transparent focus:border-white/20 transition-colors pb-1 disabled:opacity-60"
                      />
                      <p className="text-white/25 text-[0.625rem] font-mono mb-4">/blog/{preview.slug}</p>

                      {/* Editable excerpt */}
                      <textarea
                        rows={3}
                        value={editExcerpt}
                        onChange={e => setEditExcerpt(e.target.value)}
                        disabled={isBusy}
                        className="w-full bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3 text-white/70 text-sm font-light leading-relaxed resize-none focus:outline-none focus:border-gold-400/30 transition-colors mb-5 disabled:opacity-60"
                      />

                      {/* Featured toggle */}
                      <button
                        type="button"
                        onClick={() => setFeatured(!featured)}
                        disabled={isBusy}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[0.6875rem] font-black uppercase tracking-widest transition mb-5 border ${
                          featured
                            ? 'border-amber-400/50 bg-amber-400/10 text-amber-300'
                            : 'border-white/10 text-white/30 hover:border-white/20 hover:text-white/50'
                        }`}
                      >
                        <Star size={11} className={featured ? 'fill-amber-300' : ''} />
                        {featured ? 'Featured' : 'Mark as featured'}
                      </button>

                      {/* Tags */}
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

                      {/* Full body toggle */}
                      <button
                        type="button"
                        onClick={() => setShowFullBody(!showFullBody)}
                        className="flex items-center gap-2 text-[0.6875rem] font-black uppercase tracking-widest text-white/55 hover:text-white/60 transition-colors mb-4"
                      >
                        {showFullBody ? <EyeOff size={12} /> : <Eye size={12} />}
                        {showFullBody ? 'Hide full body' : 'Preview full body'}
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
                                className="rounded-xl border border-white/[0.06] bg-black/30 px-6 py-5 prose prose-sm prose-invert prose-headings:text-white/90 prose-p:text-white/60 prose-strong:text-white/80 prose-li:text-white/60 max-w-none max-h-96 overflow-y-auto"
                                dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(preview.body) }}
                              />
                            </div>
                          </m.div>
                        )}
                      </AnimatePresence>

                      {/* Error */}
                      {error && status === 'error' && (
                        <div className="mb-5 p-3 rounded-lg border border-red-500/20 bg-red-500/[0.04]">
                          <p className="text-xs text-red-300/90">{error}</p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-white/[0.05]">
                        <button
                          type="button"
                          onClick={handleSave}
                          disabled={isBusy}
                          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gold-400 text-black text-[0.6875rem] font-black uppercase tracking-[0.2em] hover:bg-gold-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {status === 'saving' ? (
                            <>
                              <span className="w-3 h-3 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                              Translating & Publishing…
                            </>
                          ) : (
                            <>
                              Publish <ArrowRight size={13} />
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleGenerate}
                          disabled={isBusy}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-white/50 text-[0.6875rem] font-black uppercase tracking-[0.2em] hover:border-white/30 hover:text-white transition-colors disabled:opacity-50"
                        >
                          <RotateCcw size={12} />
                          Regenerate
                        </button>
                        <button
                          type="button"
                          onClick={handleDiscard}
                          disabled={isBusy}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-white/55 text-[0.6875rem] font-black uppercase tracking-[0.2em] hover:border-red-500/30 hover:text-red-400 transition-colors disabled:opacity-50"
                        >
                          <Trash2 size={12} />
                          Discard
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
                <p className="text-[0.6875rem] font-black uppercase tracking-[0.25em] text-white/55">
                  Published Articles
                </p>
                <Link
                  to="/blog"
                  className="text-[0.6875rem] font-black uppercase tracking-widest text-gold-400/70 hover:text-gold-400 transition-colors flex items-center gap-1"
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
                    <div className="flex items-center gap-2 text-white/25 text-[0.625rem] font-mono mt-auto pt-3 border-t border-white/[0.04]">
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
