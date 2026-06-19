// Generates responsive -768/-1200 webp variants for every large image under
// public/ and writes a manifest (src/data/imageVariants.json) listing which
// variants actually exist on disk. Components read that manifest via
// src/utils/responsiveImage.ts to build a `srcSet` with zero 404 risk —
// an image that is too small to have a given variant simply isn't listed.
//
// Idempotent: existing variants (including the hand-tuned public/hero/* set)
// are recorded but never regenerated. Run with `npm run images:variants`.
import sharp from 'sharp'
import { readdirSync, statSync, existsSync, writeFileSync } from 'fs'
import { join, resolve, basename, relative, sep } from 'path'

const PUBLIC = resolve(process.cwd(), 'public')
const MANIFEST = resolve(process.cwd(), 'src/data/imageVariants.json')
const WIDTHS = [768, 1200]
const VARIANT_RE = /-(?:768|1200)\.webp$/i

/** Recursively collect base .webp files (skipping already-generated variants). */
function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (entry.isFile() && entry.name.endsWith('.webp') && !VARIANT_RE.test(entry.name)) out.push(full)
  }
  return out
}

const files = walk(PUBLIC).sort()
const manifest = {}
let generated = 0
let skipped = 0

for (const src of files) {
  let width = 0
  try {
    width = (await sharp(src).metadata()).width ?? 0
  } catch (e) {
    console.error(`metadata FAILED ${basename(src)}: ${e.message}`)
    continue
  }

  const base = src.slice(0, -'.webp'.length)

  for (const w of WIDTHS) {
    if (width <= w) continue // never upscale
    const out = `${base}-${w}.webp`
    if (existsSync(out)) {
      skipped++
      continue
    }
    try {
      await sharp(src)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 72, effort: 6, smartSubsample: true })
        .toFile(out)
      console.log(`${basename(out)} (${w}w) -> ${Math.round(statSync(out).size / 1024)} KB`)
      generated++
    } catch (e) {
      console.error(`FAILED ${basename(out)}: ${e.message}`)
    }
  }

  // Record only variants that actually exist on disk — guarantees the srcSet
  // helper never emits a URL that 404s.
  const have = WIDTHS.filter((w) => existsSync(`${base}-${w}.webp`))
  if (have.length) {
    const url = '/' + relative(PUBLIC, src).split(sep).join('/')
    manifest[url] = { widths: have, full: width }
  }
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + '\n')

console.log(`\nGenerated ${generated} variant(s), skipped ${skipped} existing.`)
console.log(`Manifest: ${Object.keys(sorted).length} base image(s) -> ${relative(process.cwd(), MANIFEST)}`)
