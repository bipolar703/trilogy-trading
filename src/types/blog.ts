export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  body: string        // HTML string
  titleAr?: string
  excerptAr?: string
  bodyAr?: string
  /** <meta name="description">; falls back to excerpt when absent. */
  metaDescription?: string
  /** Standalone 40-60 word answer rendered above the body. Optional: pre-AEO posts have none. */
  answer?: string
  answerAr?: string
  /** Rendered as a FAQ section and emitted as FAQPage JSON-LD. */
  faq?: { q: string; a: string }[]
  faqAr?: { q: string; a: string }[]
  category: BlogCategory
  tags: string[]
  publishedAt: Date
  readTime: number    // minutes
  featured: boolean
  imageUrl?: string
  author?: string       // e.g. "Ziad Shneikat"
  authorTitle?: string  // e.g. "Managing Director, Trilogy Trading LLC"
}

export type BlogCategory =
  | 'market-insights'
  | 'trade-finance'
  | 'logistics'
  | 'commodities'
  | 'mena-markets'

export const CATEGORY_LABELS: Record<BlogCategory, string> = {
  'market-insights': 'Market Insights',
  'trade-finance': 'Trade Finance',
  'logistics': 'Logistics',
  'commodities': 'Commodities',
  'mena-markets': 'MENA Markets',
}

export const CATEGORY_COLORS: Record<BlogCategory, string> = {
  'market-insights': '#d4af37',
  'trade-finance': '#60a5fa',
  'logistics': '#34d399',
  'commodities': '#f472b6',
  'mena-markets': '#a78bfa',
}
