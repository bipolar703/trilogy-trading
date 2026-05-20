import { collection, doc, setDoc, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { BlogCategory } from '@/types/blog'

/**
 * Standalone seed script for the `blogPosts` Firestore collection.
 * Call `seedBlogPosts()` once (e.g. from the browser console after import)
 * to populate the collection with sample MENA-focused articles.
 */

interface SeedPost {
  slug: string
  title: string
  excerpt: string
  body: string
  category: BlogCategory
  tags: string[]
  publishedAt: Date
  readTime: number
  featured: boolean
  imageUrl?: string
}

const SEED_POSTS: SeedPost[] = [
  {
    slug: 'urea-price-outlook-mena-2025',
    title: 'Urea Price Outlook for MENA in 2025',
    excerpt:
      'Granular urea benchmarks remain volatile heading into 2025 — here is how MENA buyers should position purchase windows, FOB origins, and freight cover.',
    body: `
      <p>Granular urea has spent the last twelve months caught between two opposing forces: weak Chinese export availability after Beijing tightened phosphate and nitrogen export licenses, and softer-than-expected demand from India&rsquo;s buying tenders. For MENA buyers, the practical effect has been a wider <strong>FOB Arab Gulf</strong> spread against benchmark Egypt, and a more crowded shoulder season around Q1 and Q3.</p>

      <h2>What is moving the price floor</h2>
      <p>Three structural factors are anchoring the floor near the mid-USD 300s/MT FOB:</p>
      <ul>
        <li>European gas hedges keeping ammonia margins thin but positive at most West-of-Suez producers.</li>
        <li>Persistent Red Sea routing premia, which add roughly USD 12&ndash;18/MT to Asia-origin freight into Aqaba and Jeddah.</li>
        <li>Iraqi and Egyptian agricultural ministries front-loading subsidised tonnage through Q2.</li>
      </ul>

      <h2>What buyers should watch in Q2</h2>
      <p>India&rsquo;s next RCF/IPL tender will set the tone. A clearing price north of <strong>USD 360/MT CFR</strong> would tighten Arab Gulf availability for MENA prills and granular alike. Buyers in Jordan, Iraq, and Algeria should consider locking 60&ndash;70% of Q3 demand on staggered LCs rather than waiting for a post-tender dip that may not materialise.</p>

      <h2>Freight and finance posture</h2>
      <p>For breakbulk lots into Aqaba and Umm Qasr, we are recommending clients hold a 14-day option on freight while tendering origin. Letters of credit should be structured with a <strong>quality-presentation tolerance of &plusmn;0.5%</strong> on biuret and moisture to avoid discharge-side disputes. As always, SGS at load and CIQ-equivalent at discharge remain non-negotiable for prilled Chinese origin material.</p>

      <p>The takeaway: 2025 is unlikely to deliver a clean trend in either direction. Disciplined buying windows and hedged freight are how MENA importers will protect margin.</p>
    `,
    category: 'market-insights',
    tags: ['urea', 'fertilizers', 'pricing', 'MENA'],
    publishedAt: new Date('2025-02-18T09:00:00Z'),
    readTime: 6,
    featured: true,
  },
  {
    slug: 'how-trade-finance-works-mena-imports',
    title: 'How Trade Finance Works for MENA Commodity Imports',
    excerpt:
      'Letters of credit, SBLCs, and documentary collections — a practical guide to structuring trade finance for cross-border commodity imports into MENA.',
    body: `
      <p>For most MENA importers, the choice of trade finance instrument has more impact on landed cost than the headline FOB negotiation. A poorly worded letter of credit can turn a 2% margin trade into a 6% loss before the cargo even discharges. This guide walks through the three most common instruments and when each one fits.</p>

      <h2>Letters of Credit (LC at sight or usance)</h2>
      <p>The default for first-time supplier relationships and any consignment over USD 250,000. A confirmed LC issued by a Tier-1 MENA bank and confirmed by a top European or Gulf bank gives the seller payment certainty against compliant documents. Key clauses to negotiate:</p>
      <ul>
        <li><strong>Latest shipment date</strong> aligned with realistic origin loading windows.</li>
        <li><strong>Document presentation period</strong> of at least 21 days after B/L date.</li>
        <li><strong>Tolerance of &plusmn;5%</strong> on quantity and amount for breakbulk and bulk cargoes.</li>
      </ul>

      <h2>Standby Letters of Credit (SBLC)</h2>
      <p>Used as a payment backstop on open-account or DA terms. SBLCs are typically priced at <strong>1.5&ndash;3.5%</strong> per annum depending on the issuing bank and the buyer&rsquo;s risk profile. They make sense for repeat suppliers where day-to-day payment runs on telegraphic transfer but the seller still wants a fall-back guarantee.</p>

      <h2>Documentary Collections (D/P or D/A)</h2>
      <p>Cheaper than an LC but offers the seller far less protection. Best reserved for established counterparty relationships and lower-risk commodities. The seller&rsquo;s bank releases shipping documents only against payment (D/P) or acceptance of a draft (D/A). For MENA buyers in Iraq, Libya, and Lebanon, banks often refuse to handle D/A on first-time exposures.</p>

      <h2>Picking the right instrument</h2>
      <p>Match the instrument to the relationship, the commodity volatility, and the discharge port. A confirmed LC remains the gold standard for new suppliers and any cargo entering a politically sensitive port. For routine flows of fertilizer or cement between vetted partners, an SBLC + TT pairing is faster and substantially cheaper.</p>
    `,
    category: 'trade-finance',
    tags: ['letter of credit', 'SBLC', 'finance', 'imports'],
    publishedAt: new Date('2025-01-22T10:30:00Z'),
    readTime: 7,
    featured: false,
  },
  {
    slug: 'logistics-routes-steel-jordan-iraq',
    title: 'Key Logistics Routes for Steel Imports into Jordan and Iraq',
    excerpt:
      'From Aqaba to Umm Qasr — the practical realities of shipping rebar, HRC, and structural steel into the Levant and Mesopotamia in 2025.',
    body: `
      <p>Steel is one of the heaviest, lowest-margin commodities a trader can move. Route selection alone can change landed cost by <strong>USD 25&ndash;55/MT</strong> on a Chinese rebar shipment. For buyers in Jordan and Iraq, three corridors dominate the picture in 2025.</p>

      <h2>Aqaba (Jordan)</h2>
      <p>Aqaba remains the Levant&rsquo;s most reliable steel gateway. The port handles breakbulk and containerised cargo at competitive rates, and the inland trucking network into Amman and onwards to Iraq via the Trebil border crossing has stabilised since 2023. Expect transit of 28&ndash;36 days from Tianjin to Aqaba on conference vessels, with discharge productivity of 4&ndash;6,000 MT/day on rebar.</p>

      <h2>Umm Qasr (Iraq)</h2>
      <p>Direct discharge into Iraq via Umm Qasr North or South Port avoids the Jordan transit but introduces other complexities: heavier port congestion in peak months, more variable customs clearance timelines, and a higher freight quote due to vessel scarcity. For large rebar parcels (above 25,000 MT), Umm Qasr is usually the cheaper landed option despite the operational headaches.</p>

      <h2>Mersin and Iskenderun (Turkey transit)</h2>
      <p>For Northern Iraq buyers in Erbil, Sulaymaniyah, and Duhok, Turkish Mediterranean ports combined with overland trucking via the Ibrahim Khalil border are increasingly competitive. Turkish HRC and rebar producers also offer short lead times — 12&ndash;18 days door-to-door — which matters for project tenders with tight delivery clauses.</p>

      <h2>What to specify in your contract</h2>
      <ul>
        <li><strong>Stowage and dunnage</strong> requirements for breakbulk rebar bundles.</li>
        <li>Pre-shipment inspection by SGS or Intertek with mill test certificates verified at origin.</li>
        <li>Demurrage and despatch language tied to realistic local discharge norms.</li>
      </ul>

      <p>Route selection is no longer just about lowest freight. In 2025, total landed cost — including financing, demurrage, and inland — is the only metric that matters.</p>
    `,
    category: 'logistics',
    tags: ['steel', 'logistics', 'Aqaba', 'Umm Qasr', 'Iraq'],
    publishedAt: new Date('2024-12-09T08:00:00Z'),
    readTime: 6,
    featured: false,
  },
]

/**
 * Writes the seed posts into the `blogPosts` Firestore collection.
 * Uses each post's slug as the document ID for idempotent re-runs.
 */
export async function seedBlogPosts(): Promise<void> {
  const postsCol = collection(db, 'blogPosts')
  for (const post of SEED_POSTS) {
    const ref = doc(postsCol, post.slug)
    await setDoc(ref, {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      body: post.body.trim(),
      category: post.category,
      tags: post.tags,
      publishedAt: Timestamp.fromDate(post.publishedAt),
      readTime: post.readTime,
      featured: post.featured,
      ...(post.imageUrl ? { imageUrl: post.imageUrl } : {}),
    })
  }
  // eslint-disable-next-line no-console
  console.log(`[seedBlog] Wrote ${SEED_POSTS.length} posts to Firestore.`)
}
