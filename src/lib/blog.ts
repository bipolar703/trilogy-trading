import {
  collection,
  query,
  where,
  orderBy,
  limit as firestoreLimit,
  getDocs,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
  type QueryConstraint,
} from 'firebase/firestore'
import { db, initAppCheck } from '@/lib/firebase'
import type { BlogPost, BlogCategory } from '@/types/blog'

const COLLECTION = 'blogPosts'

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return value
  if (typeof value === 'string' || typeof value === 'number') return new Date(value)
  return new Date()
}

/** Narrow an untrusted Firestore array into {q,a} pairs, dropping anything malformed. */
function faqPairs(value: unknown): { q: string; a: string }[] | undefined {
  if (!Array.isArray(value)) return undefined
  const pairs = value.flatMap((item) =>
    item && typeof item === 'object' &&
    typeof (item as { q?: unknown }).q === 'string' &&
    typeof (item as { a?: unknown }).a === 'string'
      ? [{ q: (item as { q: string }).q, a: (item as { a: string }).a }]
      : []
  )
  return pairs.length > 0 ? pairs : undefined
}

function mapDoc(snap: QueryDocumentSnapshot<DocumentData>): BlogPost {
  const data = snap.data()
  return {
    id: snap.id,
    slug: String(data.slug ?? ''),
    title: String(data.title ?? ''),
    excerpt: String(data.excerpt ?? ''),
    body: String(data.body ?? ''),
    titleAr: typeof data.titleAr === 'string' ? data.titleAr : undefined,
    excerptAr: typeof data.excerptAr === 'string' ? data.excerptAr : undefined,
    bodyAr: typeof data.bodyAr === 'string' ? data.bodyAr : undefined,
    metaDescription: typeof data.metaDescription === 'string' ? data.metaDescription : undefined,
    answer: typeof data.answer === 'string' ? data.answer : undefined,
    answerAr: typeof data.answerAr === 'string' ? data.answerAr : undefined,
    faq: faqPairs(data.faq),
    faqAr: faqPairs(data.faqAr),
    category: (data.category ?? 'market-insights') as BlogCategory,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    publishedAt: toDate(data.publishedAt),
    readTime: typeof data.readTime === 'number' ? data.readTime : 5,
    featured: Boolean(data.featured),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    author: typeof data.author === 'string' ? data.author : undefined,
    authorTitle: typeof data.authorTitle === 'string' ? data.authorTitle : undefined,
  }
}

/**
 * Posts injected by scripts/prerender.ts as window.__PRERENDER_BLOG_POSTS__.
 *
 * The Firestore client SDK is App Check gated and unusable in the headless
 * Chrome that captures the static snapshot, so the prerenderer fetches posts
 * over the REST API and hands them to the page instead. Both /blog and
 * /blog/<slug> read from here first; without it an article page snapshots as
 * "Article not found" and that is the HTML crawlers receive.
 *
 * Returns null (not []) when absent, so callers can tell "not prerendering"
 * apart from "prerendering with zero posts".
 */
export function readPrerenderedPosts(): BlogPost[] | null {
  const raw = (globalThis as Record<string, unknown>).__PRERENDER_BLOG_POSTS__
  if (!Array.isArray(raw) || raw.length === 0) return null
  return (raw as Array<Record<string, unknown>>).map((p) => ({
    id: String(p.id ?? ''),
    slug: String(p.slug ?? ''),
    title: String(p.title ?? ''),
    excerpt: String(p.excerpt ?? ''),
    body: String(p.body ?? ''),
    titleAr: typeof p.titleAr === 'string' ? p.titleAr : undefined,
    excerptAr: typeof p.excerptAr === 'string' ? p.excerptAr : undefined,
    bodyAr: typeof p.bodyAr === 'string' ? p.bodyAr : undefined,
    metaDescription: typeof p.metaDescription === 'string' ? p.metaDescription : undefined,
    answer: typeof p.answer === 'string' ? p.answer : undefined,
    answerAr: typeof p.answerAr === 'string' ? p.answerAr : undefined,
    faq: faqPairs(p.faq),
    faqAr: faqPairs(p.faqAr),
    category: (p.category ?? 'market-insights') as BlogCategory,
    tags: Array.isArray(p.tags) ? p.tags.map(String) : [],
    publishedAt: toDate(p.publishedAt),
    readTime: typeof p.readTime === 'number' ? p.readTime : 5,
    featured: Boolean(p.featured),
    imageUrl: typeof p.imageUrl === 'string' ? p.imageUrl : undefined,
    author: typeof p.author === 'string' ? p.author : undefined,
    authorTitle: typeof p.authorTitle === 'string' ? p.authorTitle : undefined,
  }))
}

/**
 * Fetch published blog posts ordered by publishedAt desc.
 * Defaults to the 24 most-recent posts so an unbounded full-collection scan can
 * never happen by accident; pass an explicit `limitN` to override (use 0/negative
 * intentionally only if a true "fetch all" is ever required).
 */
export async function fetchPosts(limitN = 24): Promise<BlogPost[]> {
  initAppCheck()
  const ref = collection(db, COLLECTION)
  const constraints: QueryConstraint[] = [orderBy('publishedAt', 'desc')]
  if (typeof limitN === 'number' && limitN > 0) {
    constraints.push(firestoreLimit(limitN))
  }
  const q = query(ref, ...constraints)
  const snap = await getDocs(q)
  return snap.docs.map(mapDoc)
}

/**
 * Fetch a single blog post by its `slug` field.
 * Returns null if no post matches.
 */
export async function fetchPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!slug) return null
  initAppCheck()
  const ref = collection(db, COLLECTION)
  const q = query(ref, where('slug', '==', slug), firestoreLimit(1))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return mapDoc(snap.docs[0])
}
