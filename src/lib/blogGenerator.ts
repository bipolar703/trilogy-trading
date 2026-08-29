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
 * Posts are now authored by hand in the studio, Arabic included. If AI drafting
 * returns, it belongs behind a server-side proxy that keeps the key off the client.
 *
 * The filename is kept so this module's history stays contiguous.
 */
import { addDoc, collection, Timestamp } from 'firebase/firestore'
import { db, initAppCheck } from '@/lib/firebase'
import { fetchPostBySlug } from '@/lib/blog'
import type { BlogCategory } from '@/types/blog'

const COLLECTION = 'blogPosts'

/**
 * A post as composed in the studio, before it gets a unique slug.
 *
 * The Arabic fields may be empty strings — firestore.rules requires them to be
 * strings but sets no minimum length, and BlogPost.tsx falls back to the English
 * body when `bodyAr` is blank. So an English-only post publishes fine.
 */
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
    .replace(/[^a-z0-9\s-]/g, '')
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
  await addDoc(collection(db, COLLECTION), {
    slug: finalSlug,
    title: draft.title,
    excerpt: draft.excerpt,
    body: draft.body,
    titleAr: draft.titleAr,
    excerptAr: draft.excerptAr,
    bodyAr: draft.bodyAr,
    category,
    tags: draft.tags,
    publishedAt: Timestamp.fromDate(new Date()),
    readTime: draft.readTime,
    featured,
  })

  return finalSlug
}
