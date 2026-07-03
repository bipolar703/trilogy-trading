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
import { db } from '@/lib/firebase'
import type { BlogPost, BlogCategory } from '@/types/blog'

const COLLECTION = 'blogPosts'

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return value
  if (typeof value === 'string' || typeof value === 'number') return new Date(value)
  return new Date()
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
 * Fetch published blog posts ordered by publishedAt desc.
 * Defaults to the 24 most-recent posts so an unbounded full-collection scan can
 * never happen by accident; pass an explicit `limitN` to override (use 0/negative
 * intentionally only if a true "fetch all" is ever required).
 */
export async function fetchPosts(limitN = 24): Promise<BlogPost[]> {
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
  const ref = collection(db, COLLECTION)
  const q = query(ref, where('slug', '==', slug), firestoreLimit(1))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return mapDoc(snap.docs[0])
}

/**
 * Fetch the first post flagged `featured: true`, ordered by publishedAt desc.
 * Returns null if none.
 */
export async function fetchFeaturedPost(): Promise<BlogPost | null> {
  const ref = collection(db, COLLECTION)
  const q = query(
    ref,
    where('featured', '==', true),
    orderBy('publishedAt', 'desc'),
    firestoreLimit(1),
  )
  const snap = await getDocs(q)
  if (snap.empty) return null
  return mapDoc(snap.docs[0])
}
