import sharp from 'sharp'
import { readdirSync, statSync } from 'fs'
import { writeFile, readFile } from 'fs/promises'
import { join, resolve } from 'path'

const HERO = resolve(process.cwd(), 'public/hero')
const files = readdirSync(HERO).filter(f => f.endsWith('.webp'))

let saved = 0
for (const file of files) {
  const src = join(HERO, file)
  const before = statSync(src).size
  try {
    // Write directly (no rename) — avoids Windows EPERM on rename
    await sharp(src).webp({ quality: 72, effort: 6, smartSubsample: true }).toFile(src + '.out')
    const after = statSync(src + '.out').size
    if (after < before) {
      await writeFile(src, await readFile(src + '.out'))
      const kb = (before - after) / 1024
      saved += kb
      console.log(`${file}: ${Math.round(before/1024)} KB -> ${Math.round(after/1024)} KB (saved ${Math.round(kb)} KB)`)
    } else {
      console.log(`${file}: already optimal, skipped`)
    }
    import('fs/promises').then(fsp => fsp.unlink(src + '.out').catch(() => {}))
  } catch (e) {
    console.error(`${file}: FAILED - ${e.message}`)
  }
}
console.log(`\nTotal saved: ${Math.round(saved)} KB`)
