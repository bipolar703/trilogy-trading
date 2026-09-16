/**
 * One-off migration: shorten six blog titles and repair the slugs that the old
 * slugify() severed mid-word.
 *
 * Why this exists as a script rather than six edits in /blog/admin: the admin UI
 * creates posts, it does not edit them, and until the accompanying change to
 * firestore.rules there was no path that could update a published post at all.
 *
 * DRY RUN BY DEFAULT. It prints the exact before/after and writes nothing.
 * Pass --commit to apply.
 *
 *   node scripts/migrate-blog-slugs.mjs            # show the diff
 *   node scripts/migrate-blog-slugs.mjs --commit   # apply it
 *
 * Requires, in this order:
 *   1. firebase deploy --only firestore:rules
 *      blogPosts denied `update` outright before that change; a write here fails
 *      with PERMISSION_DENIED until the new rules are live.
 *   2. Admin credentials. The rule requires an admin custom claim, so this needs
 *      the Admin SDK with either GOOGLE_APPLICATION_CREDENTIALS pointing at a
 *      service-account key, or `gcloud auth application-default login`.
 *      The Admin SDK bypasses rules, but step 1 still matters: /blog/admin and
 *      any future client-side edit go through them.
 *
 * After a successful --commit run:
 *   3. npm run build      — confirm dist/blog/<new-slug>/index.html exists for all six
 *   4. uncomment the six redirects in public/.htaccess, rebuild, deploy
 *
 * Steps 3 and 4 are not optional. Every old slug is a live indexed URL; changing
 * the slug without landing its 301 in the same deploy turns an article that
 * currently ranks into a hard 404.
 */

import { readFileSync } from 'node:fs'
import { initializeApp, applicationDefault, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

/**
 * Keyed by the CURRENT slug in Firestore. Targets are duplicated in
 * public/.htaccess; the two must stay in step or the redirects point nowhere.
 *
 * Titles are cut to fit Google's ~60-character limit. buildTitle() in SEO.tsx
 * now drops the " | Trilogy Trading" suffix rather than overflow, so these
 * render at their own length. The leading "Navigating..." was filler in every
 * case — the keyword now comes first.
 */
const MIGRATIONS = [
  {
    from: 'dap-fertilizer-demand-outlook-navigating-north-africas-agric',
    slug: 'dap-fertilizer-demand-outlook-north-africa',
    title: 'DAP Fertilizer Demand Outlook for North Africa',
    metaDescription:
      'DAP procurement outlook for North Africa: demand drivers, price benchmarks and the strategic considerations facing fertilizer buyers.',
  },
  {
    from: 'how-to-evaluate-sulphur-suppliers-for-mena-markets-a-data-dr',
    slug: 'how-to-evaluate-sulphur-suppliers-for-mena-markets',
    title: 'How to Evaluate Sulphur Suppliers for MENA Markets',
    metaDescription:
      'How MENA procurement teams evaluate sulphur suppliers: market dynamics, price benchmarks, logistics and the quality assurance that matters.',
  },
  {
    from: 'navigating-epcf-a-strategic-imperative-for-mena-industrial-p',
    slug: 'epcf-financing-mena-industrial-projects',
    title: 'EPC+F Financing for MENA Industrial Projects',
    metaDescription:
      'How the EPC+F model reshapes MENA industrial procurement — its effect on commodity sourcing, risk allocation and capital project cost control.',
  },
  {
    from: 'navigating-steel-rebar-import-costs-iraq-and-jordan-market-a',
    slug: 'steel-rebar-import-costs-iraq-jordan',
    title: 'Steel Rebar Import Costs: Iraq and Jordan',
    metaDescription:
      'Steel rebar import costs in Iraq and Jordan: price benchmarks, supply origins, demand drivers and procurement strategy for MENA construction.',
  },
  {
    from: 'navigating-indias-dap-fertilizer-demand-a-strategic-outlook',
    slug: 'india-dap-demand-outlook-mena-suppliers',
    title: "India's DAP Demand: Outlook for MENA Suppliers",
    metaDescription:
      "India's DAP demand and the Kharif season: how global supply dynamics and price benchmarks shape sourcing decisions for MENA fertilizer buyers.",
  },
  {
    from: 'red-sea-shipping-disruptions-unpacking-the-impact-on-mena-co',
    slug: 'red-sea-disruptions-mena-commodity-prices',
    title: 'Red Sea Disruptions and MENA Commodity Prices',
    metaDescription:
      'Red Sea shipping disruption and MENA procurement: freight cost surges, longer lead times, and price pressure on grains, metals and chemicals.',
  },
]

/**
 * Fields isValidBlogPost() requires that these six posts never had — they were
 * written before the schema grew its bilingual and AEO columns, so they carry
 * 9 of the 17 required keys.
 *
 * Two consequences, both live today. BlogPost.tsx prefers metaDescription and
 * falls back to excerpt, so six articles ship a 285-383 character excerpt cut to
 * 158 with an ellipsis — visibly machine-made next to the one post that has a
 * real metaDescription. And hasAll(requiredKeys) fails on them, so /blog/admin
 * could never save an edit to these posts even after firestore.rules started
 * allowing update at all.
 *
 * Empty is a valid value for every one of these: the rules enforce type and an
 * upper bound, nothing more, precisely so a hand-authored post can leave the
 * generator's columns blank. Arabic translations of the article bodies are a
 * content job, not a migration — the fields are created empty so the posts
 * become schema-valid and editable, and the Arabic can be filled in from the
 * admin afterwards.
 */
const BACKFILL = {
  titleAr: '',
  excerptAr: '',
  bodyAr: '',
  answer: '',
  answerAr: '',
  faq: [],
  faqAr: [],
}

/** Every key isValidBlogPost() demands, used to report what a post still lacks. */
const REQUIRED_KEYS = [
  'slug', 'title', 'excerpt', 'body',
  'titleAr', 'excerptAr', 'bodyAr',
  'metaDescription', 'answer', 'faq', 'answerAr', 'faqAr',
  'category', 'tags', 'publishedAt', 'readTime', 'featured',
]

const TITLE_MAX = 60
const COMMIT = process.argv.includes('--commit')

function projectId() {
  for (const file of ['.env.local', '.env.production', '.env']) {
    try {
      const m = readFileSync(file, 'utf8').match(/VITE_FIREBASE_PROJECT_ID=(.+)/)
      if (m) return m[1].trim()
    } catch { /* next candidate */ }
  }
  throw new Error('VITE_FIREBASE_PROJECT_ID not found in .env.local / .env.production / .env')
}

function credential() {
  const key = process.env.GOOGLE_APPLICATION_CREDENTIALS
  if (key) return cert(JSON.parse(readFileSync(key, 'utf8')))
  return applicationDefault()
}

const DESC_MIN = 120
const DESC_MAX = 158

// Fail before touching Firestore if a target would reintroduce the defect.
for (const m of MIGRATIONS) {
  if (m.title.length > TITLE_MAX) {
    throw new Error(`title too long (${m.title.length} > ${TITLE_MAX}): ${m.title}`)
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.slug)) {
    throw new Error(`slug is not clean kebab-case: ${m.slug}`)
  }
  // A description outside this band is the defect being fixed, not a fix.
  const d = m.metaDescription
  if (typeof d !== 'string' || d.length < DESC_MIN || d.length > DESC_MAX) {
    throw new Error(`metaDescription must be ${DESC_MIN}-${DESC_MAX} chars, got ${d?.length}: ${m.slug}`)
  }
}

initializeApp({ credential: credential(), projectId: projectId() })
const db = getFirestore()

const snap = await db.collection('blogPosts').get()
const bySlug = new Map()
for (const doc of snap.docs) bySlug.set(doc.get('slug'), doc)

console.log(`${snap.size} posts in Firestore; ${MIGRATIONS.length} to migrate\n`)

const planned = []
let missing = 0

for (const m of MIGRATIONS) {
  const doc = bySlug.get(m.from)
  if (!doc) {
    console.log(`!! NOT FOUND  ${m.from}`)
    console.log('   already migrated, or the slug changed underneath this script\n')
    missing++
    continue
  }
  const data = doc.data()
  const oldTitle = data.title
  const oldDesc = data.metaDescription

  // Only create the schema columns this post is actually missing. Writing the
  // whole BACKFILL blindly would wipe a field a later post already filled in.
  const patch = { slug: m.slug, title: m.title, metaDescription: m.metaDescription }
  const added = []
  for (const [k, v] of Object.entries(BACKFILL)) {
    if (data[k] === undefined) {
      patch[k] = v
      added.push(k)
    }
  }

  console.log(`   ${doc.id}`)
  console.log(`   slug   ${m.from}  (${m.from.length})`)
  console.log(`       ->  ${m.slug}  (${m.slug.length})`)
  console.log(`   title  ${oldTitle}  (${oldTitle.length})`)
  console.log(`       ->  ${m.title}  (${m.title.length})`)
  console.log(`   desc   ${oldDesc === undefined ? '(field missing — SERP falls back to the clamped excerpt)' : `${oldDesc.length} chars`}`)
  console.log(`       ->  ${m.metaDescription.length} chars`)
  if (added.length) console.log(`   +schema fields: ${added.join(', ')}`)

  const stillMissing = REQUIRED_KEYS.filter((k) => data[k] === undefined && patch[k] === undefined)
  if (stillMissing.length) {
    console.log(`   !! still missing after patch: ${stillMissing.join(', ')}`)
  } else {
    console.log('   schema: complete after patch — editable from /blog/admin')
  }
  console.log()

  planned.push({ ref: doc.ref, patch })
}

if (missing) {
  console.log(`${missing} post(s) not found — resolve before committing.`)
  if (COMMIT) {
    console.log('Refusing to write a partial migration: the .htaccess redirects assume all six.')
    process.exit(1)
  }
}

if (!COMMIT) {
  console.log('Dry run. Nothing written. Re-run with --commit to apply.')
  process.exit(0)
}

// One batch: a half-applied migration leaves some articles 404ing and others fine.
const batch = db.batch()
for (const p of planned) batch.update(p.ref, p.patch)
await batch.commit()

console.log(`Committed ${planned.length} post(s).`)
console.log('Next: npm run build, confirm dist/blog/<new-slug>/ for all six,')
console.log('then uncomment the redirects in public/.htaccess and deploy.')
