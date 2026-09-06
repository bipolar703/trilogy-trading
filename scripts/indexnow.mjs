/**
 * Ping IndexNow (Bing, Yandex, Seznam, Naver) with the URLs that changed in
 * this deploy.
 *
 * "Changed" is read straight off dist/sitemap.xml: generate-sitemap.ts already
 * derives each route's <lastmod> from `git log` on its source file, so an
 * entry dated today is exactly a route this push touched. No second
 * route-to-file mapping to keep in sync.
 *
 * A search-engine ping is not worth failing a deploy over, so every failure
 * here is logged loudly and exits 0. Errors are never swallowed silently.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const KEY = '10c55ff36406e6c3dc9f6295143ee20b'
const HOST = 'www.trilogytradingllc.com'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const SITEMAP_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../dist/sitemap.xml',
)

/** Today in UTC as YYYY-MM-DD — the same format generate-sitemap.ts emits. */
export function todayUtc(now = new Date()) {
  return now.toISOString().slice(0, 10)
}

/**
 * Pull <loc> values whose sibling <lastmod> matches `day`.
 * Regex rather than an XML parser: this reads one file we generate ourselves,
 * in a shape fixed by scripts/generate-sitemap.ts.
 */
export function changedUrls(xml, day) {
  const urls = []
  for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1]
    const lastmod = block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1]
    if (loc && lastmod === day) urls.push(loc)
  }
  return urls
}

async function main() {
  let xml
  try {
    xml = await fs.readFile(SITEMAP_PATH, 'utf8')
  } catch (err) {
    console.error(`[indexnow] Cannot read ${SITEMAP_PATH} — skipping ping.`, err.message)
    return
  }

  const day = todayUtc()
  const urlList = changedUrls(xml, day)

  if (urlList.length === 0) {
    console.log(`[indexnow] No sitemap entries dated ${day}. Nothing to submit.`)
    return
  }

  console.log(`[indexnow] Submitting ${urlList.length} URL(s) changed on ${day}:`)
  for (const url of urlList) console.log(`  ${url}`)

  let res
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
    })
  } catch (err) {
    console.error('[indexnow] Request failed — deploy is unaffected.', err.message)
    return
  }

  // 200 accepted, 202 accepted but key validation still pending.
  if (res.ok) {
    console.log(`[indexnow] Accepted (HTTP ${res.status}).`)
  } else {
    console.error(
      `[indexnow] Rejected with HTTP ${res.status}: ${await res.text()}`,
      '\n[indexnow] Deploy is unaffected. Check that',
      KEY_LOCATION,
      'is publicly reachable and serves exactly the key.',
    )
  }
}

/** Self-check: `node scripts/indexnow.mjs --selftest` */
function selftest() {
  const assert = (cond, msg) => {
    if (!cond) throw new Error(`selftest: ${msg}`)
  }
  const xml = `<?xml version="1.0"?><urlset>
    <url><loc>https://x/a</loc><lastmod>2026-09-06</lastmod></url>
    <url><loc>https://x/b</loc><lastmod>2026-08-30</lastmod></url>
    <url><loc>https://x/c</loc><lastmod>2026-09-06</lastmod></url>
  </urlset>`

  assert(
    JSON.stringify(changedUrls(xml, '2026-09-06')) ===
      JSON.stringify(['https://x/a', 'https://x/c']),
    'should return only entries matching the day, in document order',
  )
  assert(changedUrls(xml, '2026-01-01').length === 0, 'no match should return empty')
  assert(changedUrls('', '2026-09-06').length === 0, 'empty sitemap should return empty')
  assert(
    changedUrls('<url><lastmod>2026-09-06</lastmod></url>', '2026-09-06').length === 0,
    'a block with no <loc> must not be submitted',
  )
  assert(todayUtc(new Date('2026-09-06T23:59:59Z')) === '2026-09-06', 'todayUtc formats UTC date')

  console.log('[indexnow] selftest passed')
}

// Only act when run directly. Importing this module (the selftest, or any
// future caller reusing changedUrls) must never fire a live submission.
const runDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (runDirectly) {
  if (process.argv.includes('--selftest')) selftest()
  else await main()
}
