import { GoogleGenAI } from '@google/genai'
import { addDoc, collection, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { fetchPostBySlug } from '@/lib/blog'
import type { BlogCategory } from '@/types/blog'

// ─── Types ────────────────────────────────────────────────────────────────────
export type Tone = 'analytical' | 'advisory' | 'news'
export type Length = 'short' | 'standard' | 'long'

export interface GenerateOptions {
  topic: string
  category: BlogCategory
  /** Default: "B2B commodity buyers and procurement managers in MENA" */
  targetAudience?: string
  tone?: Tone
  length?: Length
}

export interface GeneratedPost {
  title: string
  slug: string
  excerpt: string
  body: string
  tags: string[]
  readTime: number
}

// ─── Config ───────────────────────────────────────────────────────────────────
const MODEL = 'gemini-2.5-flash'
const COLLECTION = 'blogPosts'
const DEFAULT_AUDIENCE = 'B2B commodity buyers and procurement managers in MENA'

const SYSTEM_PROMPT = `You are an expert B2B commodity trading analyst writing for Trilogy Supplies, a MENA-focused commodity trading company. Write authoritative, data-informed articles targeting procurement managers and buyers at industrial companies in MENA countries (Jordan, Iraq, Saudi Arabia, Egypt, UAE, Libya, Algeria). Write in professional English. Never use fluff or generic filler. Every paragraph must provide actionable market intelligence.`

const TONE_INSTRUCTIONS: Record<Tone, string> = {
  analytical: 'Use a data-driven analytical tone. Lead with statistics, cite price benchmarks, trade volumes, and supply/demand dynamics. Structured with clear h2 sections.',
  advisory:   'Use a practical advisory tone. Write like a trusted expert advising a client. Focus on what the reader should do, watch out for, and act on.',
  news:       'Use a concise news-brief tone. Lead with the most important development, answer who/what/where/when/why quickly. Short paragraphs, punchy.',
}

const LENGTH_WORDS: Record<Length, string> = {
  short:    '350–450 words',
  standard: '600–750 words',
  long:     '900–1100 words',
}

// ─── Lazy SDK client ──────────────────────────────────────────────────────────
let genAIInstance: GoogleGenAI | null = null

function getClient(): GoogleGenAI {
  if (!genAIInstance) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY
    if (!apiKey) {
      throw new Error('VITE_GEMINI_API_KEY is not set in your .env.local file.')
    }
    genAIInstance = new GoogleGenAI({ apiKey })
  }
  return genAIInstance
}

// ─── Slug helper ──────────────────────────────────────────────────────────────
function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

// ─── JSON parsing ─────────────────────────────────────────────────────────────
interface RawGenerated {
  title?: unknown
  excerpt?: unknown
  body?: unknown
  tags?: unknown
  readTime?: unknown
}

function stripCodeFences(text: string): string {
  // Strip ```json ... ``` or ``` ... ``` wrappers if the model emitted them.
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)
  if (fenceMatch) return fenceMatch[1].trim()
  return text.trim()
}

function extractJson(raw: string): unknown {
  const cleaned = stripCodeFences(raw)
  try {
    return JSON.parse(cleaned)
  } catch {
    // Fallback: grab the first balanced-looking object substring.
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      return JSON.parse(match[0])
    }
    throw new Error('Gemini response did not contain valid JSON.')
  }
}

function asString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Generated post is missing the required "${field}" field.`)
  }
  return value
}

function asStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value)) {
    throw new Error(`Generated post field "${field}" must be an array.`)
  }
  return value.map((v) => String(v)).filter((v) => v.trim() !== '')
}

function htmlWordCount(html: string): number {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (!text) return 0
  return text.split(' ').length
}

// ─── Arabic translation ───────────────────────────────────────────────────────
interface ArabicTranslation {
  titleAr: string
  excerptAr: string
  bodyAr: string
}

async function translateToArabic(post: GeneratedPost): Promise<ArabicTranslation> {
  const client = getClient()
  const prompt = `Translate the following blog post fields into Modern Standard Arabic (فصحى).
Preserve all HTML tags in the body exactly as-is — only translate the visible text between the tags.
Return ONLY valid JSON with this exact shape:
{
  "titleAr": string,
  "excerptAr": string,
  "bodyAr": string
}

Title: ${post.title}
Excerpt: ${post.excerpt}
Body: ${post.body}`

  const response = await client.models.generateContent({
    model: MODEL,
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    config: {
      temperature: 0.2,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
    },
  })

  const raw = response.text ?? ''
  if (!raw.trim()) throw new Error('Arabic translation returned an empty response.')
  const parsed = extractJson(raw) as { titleAr?: unknown; excerptAr?: unknown; bodyAr?: unknown }
  return {
    titleAr: asString(parsed.titleAr, 'titleAr'),
    excerptAr: asString(parsed.excerptAr, 'excerptAr'),
    bodyAr: asString(parsed.bodyAr, 'bodyAr'),
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────
/**
 * Generate a complete blog post draft using Gemini. Returns the parsed JSON
 * payload plus a derived slug and read-time estimate.
 *
 * Does NOT persist anything — call `generateAndSave` for end-to-end flow.
 */
export async function generateBlogPost(options: GenerateOptions): Promise<GeneratedPost> {
  const {
    topic,
    category,
    targetAudience = DEFAULT_AUDIENCE,
    tone = 'analytical',
    length = 'standard',
  } = options

  if (!topic.trim()) {
    throw new Error('Topic is required.')
  }

  const wordRange = LENGTH_WORDS[length]
  const toneInstruction = TONE_INSTRUCTIONS[tone]

  const userPrompt = `Generate a blog article about: ${topic}.
Category: ${category}.
Target audience: ${targetAudience}.
Tone: ${toneInstruction}
Length: body must be ${wordRange}.

Return ONLY valid JSON with this exact shape (no markdown, no commentary):
{
  "title": string,
  "excerpt": string,
  "body": string (HTML with h2/p/ul/strong tags),
  "tags": string[] (4-6 tags),
  "readTime": number
}`

  const client = getClient()
  const response = await client.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.7,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
    },
  })

  const raw = response.text ?? ''
if (!raw.trim()) {
    throw new Error('Gemini returned an empty response.')
  }

  const parsed = extractJson(raw) as RawGenerated

  const title = asString(parsed.title, 'title')
  const excerpt = asString(parsed.excerpt, 'excerpt')
  const body = asString(parsed.body, 'body')
  const tags = asStringArray(parsed.tags, 'tags')

  // Derive a safer read time from body length, falling back to model output.
  const wordCount = htmlWordCount(body)
  const computed = Math.max(3, Math.round(wordCount / 200))
  const modelReadTime = typeof parsed.readTime === 'number' && parsed.readTime > 0
    ? Math.round(parsed.readTime)
    : null
  const readTime = modelReadTime ?? computed

  const slug = slugify(title)
  if (!slug) {
    throw new Error('Could not derive a slug from the generated title.')
  }

  return { title, slug, excerpt, body, tags, readTime }
}

/**
 * Persist an already-generated post to Firestore. Ensures slug uniqueness.
 * Returns the final slug.
 */
export async function saveGeneratedPost(
  draft: GeneratedPost,
  category: BlogCategory,
  featured = false,
): Promise<string> {
  let finalSlug = draft.slug
  let suffix = 2
  while (await fetchPostBySlug(finalSlug)) {
    finalSlug = `${draft.slug}-${suffix}`
    suffix += 1
  }

  const arabic = await translateToArabic(draft)

  await addDoc(collection(db, COLLECTION), {
    slug: finalSlug,
    title: draft.title,
    excerpt: draft.excerpt,
    body: draft.body,
    titleAr: arabic.titleAr,
    excerptAr: arabic.excerptAr,
    bodyAr: arabic.bodyAr,
    category,
    tags: draft.tags,
    publishedAt: Timestamp.fromDate(new Date()),
    readTime: draft.readTime,
    featured,
  })

  return finalSlug
}

/**
 * Generate a post and persist it to Firestore. Ensures slug uniqueness by
 * appending `-2`, `-3`, ... suffixes when collisions exist.
 *
 * Returns the final slug (which may differ from the generated one).
 */
export async function generateAndSave(options: GenerateOptions): Promise<string> {
  const draft = await generateBlogPost(options)

  // Resolve a unique slug.
  let finalSlug = draft.slug
  let suffix = 2
  while (await fetchPostBySlug(finalSlug)) {
    finalSlug = `${draft.slug}-${suffix}`
    suffix += 1
  }

  await addDoc(collection(db, COLLECTION), {
    slug: finalSlug,
    title: draft.title,
    excerpt: draft.excerpt,
    body: draft.body,
    category: options.category,
    tags: draft.tags,
    publishedAt: Timestamp.fromDate(new Date()),
    readTime: draft.readTime,
    featured: false,
  })

  return finalSlug
}
