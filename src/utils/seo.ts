import { stripLocale } from '@/utils/localePath'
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
    title: 'Trilogy Trading — Fertilizer, Steel & Energy Supplier MENA',
    description:
      'Jordan-based B2B commodity broker connecting verified suppliers with institutional buyers of phosphates, DAP 18-46-0 fertilizers, metals, and agricultural goods across 20 active MENA markets. Established 2014.',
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
    title: 'EPC+F & BOT Projects — MENA & Africa',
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
    title: 'Commodity Products — Fertilizers, Metals',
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
    title: 'Fertilizers — DAP 18-46-0, Urea 46%N Bulk',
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
    title: 'Metals & Steel — Rebar, HR Coil, Wire Rod',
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

  // ── Energy ───────────────────────────────────────────────────────────────────
  '/products/energy': {
    title: 'Energy Products — Gas Oil EN590, Diesel',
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
    title: 'Solid Recovered Fuel (SRF/RDF) — EN 15359',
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
    title: 'Elemental Sulphur 99.5% — Iraqi Origin',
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

  // ── Silica Sand ──────────────────────────────────────────────────────────────
  '/products/silica': {
    title: 'Silica Sand — SiO2 99.5%+, Glass & Foundry',
    description:
      'High-purity silica sand (silicon dioxide) from Trilogy Trading. Special Grade to Grade-3 (SiO₂ 99.5%+, Fe₂O₃ ≤0.05%), particle sizes 30–12,000 µm for glass, water filtration, foundry casting, frac sand, ceramics, and construction. FOB Aqaba.',
    keywords: [
      'silica sand supplier',
      'silica sand SiO2 99.5',
      'frac sand proppant supplier',
      'glass grade silica sand',
      'foundry sand supplier MENA',
      'water filtration silica sand',
      'silicon dioxide sand Jordan',
      'industrial silica sand Aqaba',
      'silica sand grades specification',
      'silica sand particle size',
    ],
    ogImage: `${BASE_URL}/hero/mining.webp`,
    canonical: `${BASE_URL}/products/silica`,
  },

  // ── Services ─────────────────────────────────────────────────────────────────
  // ── Pozzolana ────────────────────────────────────────────────────────────────
  '/products/pozzolana': {
    title: 'Natural Pozzolana — ASTM C618 Class N Tuff',
    description:
      'Natural pozzolana (volcanic tuff) from Azraq, Jordan. ASTM C618 Class N, SGS-certified. Replaces 15-35% of cement clinker and cuts CO2 per tonne.',
    keywords: [
      'natural pozzolana supplier',
      'volcanic tuff Jordan',
      'ASTM C618 Class N pozzolan',
      'supplementary cementitious material',
      'cement clinker replacement',
      'pozzolana Azraq Jordan',
      'low carbon cement additive MENA',
    ],
    ogImage: `${BASE_URL}/product-construction.webp`,
    canonical: `${BASE_URL}/products/pozzolana`,
  },

  // ── Rock Phosphate ───────────────────────────────────────────────────────────
  '/products/rock-phosphate': {
    title: 'Rock Phosphate — 54-60 TCP & 64-66 BPL',
    description:
      'Rock phosphate on TCP and BPL bases. Grade 54-60: P2O5 24.7-27.46%. Grade 64-66: P2O5 29.29-30.20%, CaO 47-49%. Full chemical assay and Tyler-mesh sizing.',
    keywords: [
      'rock phosphate supplier',
      'phosphate rock 64-66 BPL',
      'rock phosphate 54-60 TCP',
      'P2O5 30 percent phosphate rock',
      'bone phosphate of lime BPL 64',
      'phosphate rock fertilizer feedstock',
      'rock phosphate Tyler mesh grading',
      'phosphate rock bulk exporter MENA',
    ],
    ogImage: `${BASE_URL}/product-agriculture.webp`,
    canonical: `${BASE_URL}/products/rock-phosphate`,
  },

  // ── Blog index ───────────────────────────────────────────────────────────────
  '/blog': {
    title: 'Market Intelligence — MENA Commodities',
    description:
      'Market insights, trade finance, and logistics intelligence for MENA commodity buyers. Pricing outlooks, freight analysis, and supplier due diligence.',
    keywords: [
      'MENA commodity market analysis',
      'fertilizer price outlook',
      'steel rebar import costs',
      'trade finance MENA',
      'commodity logistics Red Sea',
      'commodity market intelligence',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/blog`,
  },

  '/services': {
    title: 'Trade Services — Finance, Logistics, SGS',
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
    title: 'MENA Markets — Jordan, Iraq, Saudi, Egypt',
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

  // ── Prices ───────────────────────────────────────────────────────────────────
  '/prices': {
    title: 'Commodity Prices — Brent, Urea, Steel',
    description:
      'Daily indicative prices for Brent Crude, WTI, Natural Gas, Aluminium, Copper, and fertilizer indices — reference data for MENA buyers.',
    keywords: [
      'commodity prices MENA',
      'brent crude price today',
      'urea price index',
      'fertilizer price daily',
      'aluminium price today',
      'commodity market MENA',
      'commodity price tracker Jordan',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/prices`,
  },

  // ── About ────────────────────────────────────────────────────────────────────
  '/about': {
    title: 'About — B2B Commodity Broker Since 2014',
    description:
      'Trilogy Supplies Commercial Agencies Trading LLC is a B2B commodity broker established in Amman, Jordan in 2014. ISO 9001:2015 certified, connecting verified suppliers with institutional buyers across 20 active MENA markets. SGS and Intertek inspected.',
    keywords: [
      'Trilogy Trading LLC Amman Jordan',
      'B2B commodity broker MENA',
      'commodity broker Jordan',
      'ISO 9001 commodity broker',
      'B2B brokerage company Jordan',
      'MENA commodity brokerage',
    ],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/about`,
  },

  // ── Contact ──────────────────────────────────────────────────────────────────
  '/contact': {
    title: 'Request a Quote — 24h RFQ Response',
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

  // ── Landing Pages ────────────────────────────────────────────────────────────
  '/buy-urea-jordan': {
    title: 'Buy Urea 46%N Bulk — Jordan & MENA',
    description: 'Trilogy Trading supplies Urea 46%N (prilled and granular) to buyers across Jordan, Iraq, Egypt, and the Gulf. SGS-inspected, FOB/CIF, min 500 MT. 24h quote.',
    keywords: ['buy urea Jordan', 'urea 46N supplier MENA', 'urea prilled granular bulk', 'nitrogen fertilizer Jordan', 'urea importer Jordan', 'fertilizer supplier MENA'],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/buy-urea-jordan`,
  },

  '/steel-rebar-supplier-mena': {
    title: 'Steel Rebar Supplier MENA — Deformed Bar',
    description: 'Buy deformed steel rebar (6–50mm), wire rod (5.5–25mm), and H-beam from certified Chinese mills. GB/JIS/ASTM. SGS inspected. FOB/CIF to any MENA port. Min 100 MT.',
    keywords: ['steel rebar supplier MENA', 'deformed bar Iraq', 'rebar supplier Jordan', 'steel wire rod MENA', 'H-beam steel Jordan', 'construction steel MENA bulk'],
    ogImage: `${BASE_URL}/product-metals.webp`,
    canonical: `${BASE_URL}/steel-rebar-supplier-mena`,
  },

  '/dap-fertilizer-supplier': {
    title: 'DAP 18-46-0 Fertilizer Supplier, MENA',
    description: 'Buy DAP 18-46-0 (diammonium phosphate) in bulk. Trilogy Trading sources from JPMC Jordan and GNFC India with SGS inspection. FOB/CIF, min 500 MT, 24h quote.',
    keywords: ['DAP 18-46-0 supplier', 'diammonium phosphate bulk', 'DAP fertilizer MENA', 'buy DAP Jordan', 'JPMC DAP supplier', 'phosphate fertilizer bulk MENA'],
    ogImage: `${BASE_URL}/product-fertilizers.webp`,
    canonical: `${BASE_URL}/dap-fertilizer-supplier`,
  },

  '/hdpe-supplier-mena': {
    title: 'HDPE Pellets Supplier MENA — Pipe & Film',
    description: 'Buy HDPE (High-Density Polyethylene) pellets in bulk for pipe, film, and injection moulding. Trilogy Trading supplies HDPE to MENA manufacturers. Min 50 MT. 24h quote.',
    keywords: ['HDPE supplier MENA', 'HDPE pellets Jordan', 'polyethylene supplier', 'HDPE pipe grade bulk', 'high density polyethylene MENA', 'plastic resin supplier Jordan'],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/hdpe-supplier-mena`,
  },

  '/jordan-pozzolana-egypt': {
    title: 'Jordan Natural Pozzolana Supply to Egypt',
    description: 'Jordanian natural pozzolana (volcanic tuff) supply to Egyptian cement producers. SGS-certified XRF analysis, ASTM C618 Class N chemistry. FOB/CFR/CIF/DAP, min 500 MT.',
    keywords: ['pozzolana supplier Egypt', 'Jordan pozzolana Egypt', 'natural pozzolana Egypt', 'Jordan natural pozzolana supplier Egypt', 'pozzolana for Egyptian cement plants', 'volcanic tuff Egypt supplier'],
    ogImage: `${BASE_URL}/product-construction.webp`,
    canonical: `${BASE_URL}/jordan-pozzolana-egypt`,
  },

  '/commodity-broker-jordan': {
    title: 'Commodity Broker Jordan — B2B Trading Desk',
    description: 'Trilogy Trading LLC is a B2B commodity broker based in Amman, Jordan. We connect verified suppliers with institutional buyers across MENA for fertilizers, metals, energy products, and petrochemicals.',
    keywords: ['commodity broker Jordan', 'B2B commodity trading Jordan', 'trading company Amman', 'commodity broker MENA', 'B2B commodity brokerage Jordan', 'commodity supplier Jordan'],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/commodity-broker-jordan`,
  },
}

// ─── Public API ────────────────────────────────────────────────────────────────

/**
 * Returns the PageSEO object for a given pathname.
 * Falls back to home SEO if the route is not registered.
 */
export function getSEO(pathname: string): PageSEO {
  // Arabic routes share the English SEO entries; the /ar prefix is a routing
  // concern, not a separate page. Without stripping it every /ar/* URL would
  // silently inherit the home page's title and keywords.
  return SEO_DATA[stripLocale(pathname)] ?? SEO_DATA['/']
}

