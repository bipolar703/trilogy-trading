/**
 * Centralized SEO metadata for all Trilogy Trading pages.
 *
 * Designed for AEO (Answer Engine Optimization) and Google AI Overviews:
 * - Titles are concise, entity-rich, and front-loaded with primary keyword
 * - Descriptions are written as direct answers to buyer search queries
 * - Keywords target real commercial intent searches (not vanity terms)
 * - ogImage points to high-quality, representative images for social sharing
 *
 * Usage:
 *   import { getSEO } from '@/utils/seo'
 *   const meta = getSEO('/products/fertilizers')
 *   <SEO title={meta.title} description={meta.description} ... />
 */

const BASE_URL = 'https://www.trilogytradingllc.com'

export interface PageSEO {
  title: string
  description: string
  keywords: string[]
  /** Absolute URL to the OG share image */
  ogImage: string
  /** Absolute canonical URL */
  canonical: string
}

// ─── Per-page SEO data ─────────────────────────────────────────────────────────
// Descriptions are written to directly answer "what is this page about?" for AI
// models that generate snippets. Max ~155 chars for display; no hard truncation.

const SEO_DATA: Record<string, PageSEO> = {

  // ── Home ─────────────────────────────────────────────────────────────────────
  '/': {
    title: 'Trilogy Trading LLC — B2B Commodity Trading | Phosphates, Fertilizers, Metals',
    description:
      'Jordan-based B2B commodity trading company supplying phosphates, DAP 18-46-0 fertilizers, rock phosphate, metals, and agricultural goods to MENA and global markets. 500+ clients, 30+ countries since 2009.',
    keywords: [
      'DAP 18-46-0 supplier',
      'rock phosphate exporter Jordan',
      'commodity trading MENA',
      'phosphate fertilizer bulk',
      'JPMC supplier',
      'B2B fertilizer trading',
      'commodity trader Jordan',
      'GNFC fertilizer distributor',
      'Trilogy Trading LLC',
      'Amman commodity company',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/`,
  },

  // ── EPC+F & BOT Projects ──────────────────────────────────────────────────────
  '/projects': {
    title: 'EPC+F & BOT Strategic Projects | Trilogy Trading LLC',
    description:
      'Trilogy Trading LLC delivers integrated EPC+F (Engineering, Procurement, Construction + Finance) and BOT project solutions across energy, water, infrastructure, telecom, and reconstruction in the Middle East, Africa, and global markets.',
    keywords: [
      'EPC+F projects Middle East',
      'BOT infrastructure Jordan',
      'project finance MENA',
      'engineering procurement construction',
      'turnkey infrastructure projects',
      'desalination plant BOT',
      'renewable energy EPC',
      'reconstruction infrastructure Africa',
      'Trilogy Trading projects',
      'international infrastructure development',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/projects`,
  },

  // ── Products listing ─────────────────────────────────────────────────────────
  '/products': {
    title: 'Products — Phosphates, Fertilizers, Metals | Trilogy Trading',
    description:
      "Browse Trilogy Trading's commodity portfolio: DAP 18-46-0, Rock Phosphate 73/75 BPL, 70–72% BPL, 64–62% BPL, Pozzolana volcanic tuff, structural steel, energy products, and elemental sulphur.",
    keywords: [
      'DAP 18-46-0 price',
      'rock phosphate 73 BPL',
      'rock phosphate 70 72 BPL',
      'pozzolana volcanic tuff Jordan',
      'commodity products MENA',
      'phosphate fertilizer grades',
      'bulk commodity supplier',
      'fertilizer bulk purchase',
    ],
    ogImage: `${BASE_URL}/product-fertilizers.webp`,
    canonical: `${BASE_URL}/products`,
  },

  // ── Fertilizers ──────────────────────────────────────────────────────────────
  '/products/fertilizers': {
    title: 'Fertilizers — DAP 18-46-0, Urea 46%, Rock Phosphate | Trilogy Trading',
    description:
      'Buy DAP 18-46-0, Urea 46%N, MAP 12-61-0, and NPK blends in bulk. Trilogy Trading sources from JPMC (Jordan) and GNFC (India) with SGS inspection and full COA. Min 500 MT, FOB/CIF/CFR available.',
    keywords: [
      'buy DAP 18-46-0 bulk',
      'diammonium phosphate supplier',
      'urea 46%N prilled granular',
      'MAP 12-61-0 fertilizer',
      'JPMC rock phosphate',
      'GNFC DAP supplier',
      'fertilizer MENA import',
      'bulk fertilizer Jordan',
      'NPK blends MENA',
      'ammonium sulphate 21N',
    ],
    ogImage: `${BASE_URL}/product-fertilizers.webp`,
    canonical: `${BASE_URL}/products/fertilizers`,
  },

  // ── Metals ───────────────────────────────────────────────────────────────────
  '/products/metals': {
    title: 'Metals & Steel — HR Coil, Rebar, Wire Rod, H-Beam | Trilogy Trading',
    description:
      'Structural and flat steel products: hot-rolled coil/plate, cold-rolled coil, galvanized sheet, PPGI, wire rod 5.5–25 mm, deformed rebar 6–50 mm, H-beam. GB/JIS/ASTM certified Chinese mills. Min 100 MT.',
    keywords: [
      'hot rolled coil MENA supplier',
      'steel rebar importer Jordan',
      'wire rod 5.5mm supplier',
      'H-beam steel MENA',
      'galvanized coil supplier',
      'steel import MENA',
      'Chinese steel certified mills',
      'PPGI steel sheet supplier',
      'structural steel bulk',
    ],
    ogImage: `${BASE_URL}/product-metals.webp`,
    canonical: `${BASE_URL}/products/metals`,
  },

  // ── Construction ─────────────────────────────────────────────────────────────
  '/products/construction': {
    title: 'Construction Materials — Cement OPC/SRC, Pozzolana Tuff | Trilogy Trading',
    description:
      'Cement OPC 42.5/52.5, sulphate resistant cement (SRC), white cement, and natural pozzolana volcanic tuff from Mafraq, Jordan (NARC COA F18/12/12). Construction materials for MENA infrastructure projects.',
    keywords: [
      'pozzolana volcanic tuff supplier',
      'cement OPC 42.5 MENA',
      'sulphate resistant cement Jordan',
      'natural pozzolana Mafraq',
      'construction materials bulk MENA',
      'white cement supplier',
      'NARC pozzolana certification',
      'cement bulk import Jordan',
    ],
    ogImage: `${BASE_URL}/product-construction.webp`,
    canonical: `${BASE_URL}/products/construction`,
  },

  // ── Energy ───────────────────────────────────────────────────────────────────
  '/products/energy': {
    title: 'Energy Products — Gas Oil EN590, Diesel, Fuel Oil, LPG | Trilogy Trading',
    description:
      'Refined petroleum products for MENA markets: Gas Oil 0.1% low sulphur, Diesel EN590, Fuel Oil 180/380 CST, LPG propane/butane, Bitumen 60/70. UAE, Iraq, Oman, Kazakhstan origin. Saybolt/SGS inspection.',
    keywords: [
      'gas oil EN590 supplier MENA',
      'diesel fuel oil bulk',
      'LPG propane butane importer',
      'fuel oil 380 CST MENA',
      'bitumen 60/70 supplier',
      'petroleum products Jordan',
      'low sulphur diesel supplier',
      'Saybolt inspected fuel',
    ],
    ogImage: `${BASE_URL}/product-energy.webp`,
    canonical: `${BASE_URL}/products/energy`,
  },

  // ── SRF ──────────────────────────────────────────────────────────────────────
  '/products/srf': {
    title: 'Solid Recovered Fuel (SRF/RDF) — EN 15359, NCV 17.1 MJ/kg | Trilogy Trading',
    description:
      'EN 15359-certified Solid Recovered Fuel (SRF/RDF). NCV 17.1 MJ/kg, 64.4% biomass, chlorine 0.11%. Coal substitute for cement kilns — 40% lower CO₂ vs coal. UK and European origin. UKAS/ISO 17025 inspection.',
    keywords: [
      'SRF solid recovered fuel supplier',
      'RDF refuse derived fuel MENA',
      'EN 15359 certified SRF',
      'coal substitute cement kilns',
      'solid recovered fuel bulk',
      'alternative fuel cement industry',
      'SRF 17 MJ/kg NCV',
      'waste derived fuel supplier',
    ],
    ogImage: `${BASE_URL}/product-srf.webp`,
    canonical: `${BASE_URL}/products/srf`,
  },

  // ── Sulphur ──────────────────────────────────────────────────────────────────
  '/products/sulphur': {
    title: 'Elemental Sulphur 99.5% — Iraqi Origin, FOB Basrah | Trilogy Trading',
    description:
      'Elemental sulphur 99.5%+ purity from Iraq (Mishraq and Kirkuk fields). Granular 2–6 mm, lump/crushed, powder 200 mesh. Moisture <0.5%, ash <0.03%. FOB Basrah. Min 1,000 MT. SGS/Intertek inspection.',
    keywords: [
      'elemental sulphur 99.5 purity',
      'sulphur FOB Basrah supplier',
      'Iraqi sulphur exporter',
      'granular sulphur 2-6mm',
      'sulphur fertilizer production',
      'sulphur bulk importer MENA',
      'Mishraq sulphur Iraq',
      'sulphur powder 200 mesh',
    ],
    ogImage: `${BASE_URL}/sulphur.webp`,
    canonical: `${BASE_URL}/products/sulphur`,
  },

  // ── Services ─────────────────────────────────────────────────────────────────
  '/services': {
    title: 'Services — Trade Finance, Logistics, Quality Assurance | Trilogy Trading',
    description:
      'Trilogy Trading offers end-to-end commodity trade services: global sourcing, LC/SBLC trade finance (UCP 600), FCL/LCL logistics to any MENA port, SGS/Intertek quality inspection, and market intelligence.',
    keywords: [
      'commodity trade finance LC SBLC',
      'letter of credit UCP 600',
      'commodity logistics MENA',
      'SGS inspection commodity',
      'B2B sourcing service Jordan',
      'trade finance commodity',
      'FCL LCL bulk cargo MENA',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/services`,
  },

  // ── Markets ──────────────────────────────────────────────────────────────────
  '/markets': {
    title: 'Markets — MENA Commodity Import Markets | Trilogy Trading',
    description:
      'Trilogy Trading serves commodity buyers across the MENA region: Jordan, Saudi Arabia, Egypt, UAE, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon. Key ports: Aqaba, Jeddah, Port Said, Jebel Ali.',
    keywords: [
      'MENA commodity import markets',
      'commodity buyer Jordan',
      'commodity importer Saudi Arabia',
      'fertilizer importer Egypt',
      'commodity trading Iraq',
      'MENA fertilizer market',
      'commodity market analysis',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/markets`,
  },

  // ── About ────────────────────────────────────────────────────────────────────
  '/about': {
    title: 'About Trilogy Trading LLC — Founded 2009, Amman Jordan | B2B Commodity Trader',
    description:
      'Trilogy Trading LLC was founded in 2009 in Amman, Jordan. ISO 9001:2015 certified B2B commodity trader serving 30+ countries with fertilizers, metals, energy, and construction materials. SGS and Intertek inspected.',
    keywords: [
      'Trilogy Trading LLC Amman Jordan',
      'commodity trading company founded 2009',
      'ISO 9001 commodity trader',
      'B2B trading company Jordan',
      'MENA commodity company history',
      'Jordan commodity exporter',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/about`,
  },

  // ── Contact ──────────────────────────────────────────────────────────────────
  '/contact': {
    title: 'Request a Quote — Trilogy Trading LLC | RFQ for Phosphates, Fertilizers, Metals',
    description:
      'Submit an RFQ for phosphates, fertilizers, metals, or agricultural commodities. Trilogy Trading responds within 24 hours with pricing, availability, and shipping terms. Email: info@trilogytradingllc.com.',
    keywords: [
      'commodity RFQ Jordan',
      'request fertilizer quote',
      'phosphate price inquiry',
      'bulk commodity quote MENA',
      'contact Trilogy Trading',
      'commodity supplier contact',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/contact`,
  },
}

// ─── Public API ────────────────────────────────────────────────────────────────

/**
 * Returns the PageSEO object for a given pathname.
 * Falls back to home SEO if the route is not registered.
 */
export function getSEO(pathname: string): PageSEO {
  return SEO_DATA[pathname] ?? SEO_DATA['/']
}

/**
 * Returns the keywords string for a page (comma-separated).
 * Drop-in for the `keywords` prop on the SEO component.
 */
export function getKeywords(pathname: string): string {
  return getSEO(pathname).keywords.join(', ')
}

/** Typed record of all registered SEO entries, keyed by pathname. */
export const ALL_SEO = SEO_DATA
