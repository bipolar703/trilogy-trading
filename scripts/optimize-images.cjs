const sharp = require('../node_modules/sharp')
const path = require('path')
const fs = require('fs')

const HERO_DIR = path.join(__dirname, '../public/hero')
const PUBLIC_DIR = path.join(__dirname, '../public')
const PRODUCT_IMAGES = [
  'product-construction',
  'product-energy',
  'product-fertilizers',
  'product-metals',
  'product-petrochemicals',
  'product-srf',
  'world-map',
  'sulphur',
]

function kb(filePath) {
  return (fs.statSync(filePath).size / 1024).toFixed(1) + ' KB'
}

async function processWebp(srcPath, opts = {}) {
  const inputBuf = fs.readFileSync(srcPath)
  const outputBuf = await sharp(inputBuf)
    .webp({ quality: opts.quality ?? 72, effort: 6 })
    .toBuffer()
  fs.writeFileSync(srcPath, outputBuf)
}

async function resizeWebp(srcPath, destPath, width, quality = 75) {
  const inputBuf = fs.readFileSync(srcPath)
  const outputBuf = await sharp(inputBuf)
    .resize(width, null, { withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toBuffer()
  fs.writeFileSync(destPath, outputBuf)
}

async function compressHero() {
  const files = fs.readdirSync(HERO_DIR)
    .filter(f => f.endsWith('.webp') && !f.includes('-768') && !f.includes('-1200'))
  console.log(`\nCompressing ${files.length} hero images at quality 72...\n`)

  for (const file of files) {
    const src = path.join(HERO_DIR, file)
    const before = kb(src)
    await processWebp(src)
    const after = kb(src)
    console.log(`  ${file.padEnd(22)} ${before.padStart(8)} → ${after.padStart(8)}`)
  }
}

async function generateResponsive() {
  const files = fs.readdirSync(HERO_DIR)
    .filter(f => f.endsWith('.webp') && !f.includes('-768') && !f.includes('-1200'))
  console.log(`\nGenerating responsive variants (768px, 1200px) for ${files.length} hero images...\n`)

  for (const file of files) {
    const base = file.replace('.webp', '')
    const src = path.join(HERO_DIR, file)

    for (const width of [768, 1200]) {
      const dest = path.join(HERO_DIR, `${base}-${width}.webp`)
      await resizeWebp(src, dest, width)
      console.log(`  ${base}-${width}.webp  →  ${kb(dest)}`)
    }
  }
}

async function compressProductImages() {
  console.log(`\nCompressing ${PRODUCT_IMAGES.length} product images at quality 72...\n`)

  for (const name of PRODUCT_IMAGES) {
    const src = path.join(PUBLIC_DIR, `${name}.webp`)
    if (!fs.existsSync(src)) { console.log(`  ${name}.webp not found, skipping`); continue }
    const before = kb(src)
    await processWebp(src)
    const after = kb(src)
    console.log(`  ${(name + '.webp').padEnd(32)} ${before.padStart(8)} → ${after.padStart(8)}`)
  }
}

;(async () => {
  try {
    await compressHero()
    await generateResponsive()
    await compressProductImages()
    console.log('\nAll done.\n')
  } catch (err) {
    console.error('Error:', err.message)
    process.exit(1)
  }
})()
