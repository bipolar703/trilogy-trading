/**
 * Blog post persistence for the /blog/admin content studio.
 *
 * This module used to wrap the Gemini SDK and generate posts (and their Arabic
 * translations) in the browser. That was removed: a statically-hosted site has
 * no server to hold VITE_GEMINI_API_KEY, so the key shipped inside the public
 * JS bundle where anyone could read it out of the chunk. The generator had
 * already been stubbed to throw, which left the studio unable to publish at
 * all — `getClient()` was reached from BOTH the generate path and the save
 * path, the latter via the Arabic translation step.
 *
 * AI drafting is back, on those terms: generateDraft() posts to public/api/generate.php,
 * which holds DEEPSEEK_API_KEY server-side and refuses any caller whose Firebase ID
 * token lacks the admin claim. Nothing secret reaches this bundle.
 *
 * The filename is kept so this module's history stays contiguous.
 */
// Lite, matching blog.ts: /blog/admin must not load both Firestore SDKs.
import { addDoc, collection, getFirestore, Timestamp } from 'firebase/firestore/lite'
import { app, initAppCheck, getAuthInstance } from '@/lib/firebase'
import { fetchPostBySlug } from '@/lib/blog'
import type { BlogCategory } from '@/types/blog'

const COLLECTION = 'blogPosts'
const GENERATE_ENDPOINT = '/api/generate.php'

/**
 * A post as composed in the studio, before it gets a unique slug.
 *
 * The Arabic fields may be empty strings — firestore.rules requires them to be
 * strings but sets no minimum length, and BlogPost.tsx falls back to the English
 * body when `bodyAr` is blank. So an English-only post publishes fine.
 */
export interface FaqPair {
  q: string
  a: string
}

export interface BlogDraft {
  title: string
  slug: string
  excerpt: string
  body: string
  tags: string[]
  readTime: number
  titleAr: string
  excerptAr: string
  bodyAr: string
  /** <meta name="description">. Distinct from `excerpt`, which is the index-card blurb. */
  metaDescription: string
  /** 40-60 word standalone paragraph. This is the passage answer engines quote. */
  answer: string
  /** Rendered as a FAQ section and emitted as FAQPage JSON-LD. */
  faq: FaqPair[]
  answerAr: string
  faqAr: FaqPair[]
}

/** What the studio asks the model for. */
export interface GenerationBrief {
  topic: string
  category: BlogCategory
  audience?: string
  arabic?: boolean
}

/** Everything generate.php returns, before a slug is derived. */
export type GeneratedDraft = Omit<BlogDraft, 'slug'> & {
  usage?: { callsToday: number; dailyCap: number; tokens: number | null }
}

/**
 * Draft a post with DeepSeek.
 *
 * The key is NOT here — the request carries the caller's Firebase ID token and
 * generate.php verifies it (RS256 against Google's certs, admin claim required)
 * before spending anything.
 *
 * Only works against a PHP host. `vite dev` serves no PHP, so this throws
 * locally; test it on the deployed Hostinger site.
 */
export async function generateDraft(brief: GenerationBrief): Promise<GeneratedDraft> {
  if (!brief.topic.trim()) throw new Error('A topic is required.')

  const auth = await getAuthInstance()
  const user = auth.currentUser
  if (!user) throw new Error('Sign in before generating.')

  const token = await user.getIdToken()

  let res: Response
  try {
    res = await fetch(GENERATE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        topic: brief.topic.trim(),
        category: brief.category,
        audience: brief.audience,
        arabic: brief.arabic ?? true,
      }),
    })
  } catch {
    throw new Error('Could not reach the generator. Is the site running on a PHP host?')
  }

  const payload = await res.json().catch(() => null)

  if (!res.ok) {
    const message = (payload as { error?: string } | null)?.error ?? `Generator failed (HTTP ${res.status}).`
    const detail = (payload as { detail?: string } | null)?.detail
    throw new Error(detail ? `${message} ${detail}` : message)
  }
  if (!payload || typeof payload !== 'object') {
    throw new Error('Generator returned an unreadable response.')
  }

  const d = payload as Record<string, unknown>
  const str = (k: string) => (typeof d[k] === 'string' ? (d[k] as string) : '')
  const list = (k: string): FaqPair[] =>
    Array.isArray(d[k])
      ? (d[k] as unknown[])
          .filter((x): x is FaqPair =>
            typeof x === 'object' && x !== null &&
            typeof (x as FaqPair).q === 'string' && typeof (x as FaqPair).a === 'string')
          .map(({ q, a }) => ({ q, a }))
      : []

  const body = str('body')
  if (!body) throw new Error('Generator returned an empty body.')

  return {
    title: str('title'),
    excerpt: str('excerpt'),
    body,
    metaDescription: str('metaDescription'),
    answer: str('answer'),
    faq: list('faq'),
    tags: Array.isArray(d.tags) ? (d.tags as unknown[]).filter((t): t is string => typeof t === 'string') : [],
    readTime: typeof d.readTime === 'number' && d.readTime > 0 ? d.readTime : estimateReadTime(body),
    titleAr: str('titleAr'),
    excerptAr: str('excerptAr'),
    bodyAr: str('bodyAr'),
    answerAr: str('answerAr'),
    faqAr: list('faqAr'),
    usage: (d.usage as GeneratedDraft['usage']) ?? undefined,
  }
}

/**
 * URL-safe slug derived from a title. Capped at 60 chars, well under the 200 the rules allow.
 * The cap lands on a word boundary — a blind .slice(0, 60) produced live URLs ending
 * mid-word (…north-africas-agric, …a-data-dr), which read as broken, drop the trailing
 * keyword, and let two titles sharing a 60-char prefix collide on one slug.
 */
export function slugify(input: string): string {
  const full = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

  if (full.length <= 60) return full

  // Take 61 chars: if char 60 is the separator, chars 0-59 are already a whole word.
  const cut = full.slice(0, 61)
  const lastSep = cut.lastIndexOf('-')
  // No separator in the first 61 chars means one very long word — hard-cut it.
  return lastSep > 0 ? cut.slice(0, lastSep) : full.slice(0, 60)
}

/** Word count of HTML prose, tags stripped. */
export function htmlWordCount(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (!text) return 0
  return text.split(' ').length
}

/** Reading time in minutes at ~200 wpm, floored at 1 so it satisfies the rules' `readTime > 0`. */
export function estimateReadTime(html: string): number {
  return Math.max(1, Math.round(htmlWordCount(html) / 200))
}

/**
 * Persist a draft to Firestore, ensuring the slug is unique.
 * Returns the slug actually written.
 *
 * Requires the caller to hold the `admin` custom claim — see firestore.rules,
 * which also enforces the full field schema this writes.
 */
export async function savePost(
  draft: BlogDraft,
  category: BlogCategory,
  featured = false,
): Promise<string> {
  if (!draft.title.trim()) throw new Error('Title is required.')
  if (!draft.body.trim()) throw new Error('Body is required.')
  if (!draft.slug) throw new Error('Could not derive a slug from the title.')

  let finalSlug = draft.slug
  let suffix = 2
  while (await fetchPostBySlug(finalSlug)) {
    finalSlug = `${draft.slug}-${suffix}`
    suffix += 1
  }

  initAppCheck()
  await addDoc(collection(getFirestore(app), COLLECTION), {
    slug: finalSlug,
    title: draft.title,
    excerpt: draft.excerpt,
    body: draft.body,
    titleAr: draft.titleAr,
    excerptAr: draft.excerptAr,
    bodyAr: draft.bodyAr,
    // AEO fields. firestore.rules uses hasOnly(), so these must be listed there
    // too or the whole write is rejected.
    metaDescription: draft.metaDescription ?? '',
    answer: draft.answer ?? '',
    faq: draft.faq ?? [],
    answerAr: draft.answerAr ?? '',
    faqAr: draft.faqAr ?? [],
    category,
    tags: draft.tags,
    publishedAt: Timestamp.fromDate(new Date()),
    readTime: draft.readTime,
    featured,
  })

  return finalSlug
}
