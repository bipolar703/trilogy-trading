/**
 * inject-schemas.mjs
 *
 * Post-prerender script that injects per-route JSON-LD structured data blocks
 * into the static dist HTML files produced by scripts/prerender.ts.
 *
 * Run order:
 *   tsc && vite build          → dist/ + Vite plugin injects homepage schemas
 *   vite-node scripts/prerender.ts  → dist/<route>/index.html files created
 *   node scripts/inject-schemas.mjs → this script adds per-route schemas
 *
 * The Vite plugin (vite-plugin-jsonld) already injects Organization, LocalBusiness,
 * WebSite, and WebPage/speakable into the root index.html. The prerender step
 * copies that HTML to every route. This script adds the route-specific schemas
 * (Product, FAQPage, BreadcrumbList) that are currently only injected client-side
 * via useEffect, making them invisible to AI crawlers.
 */

import { readFile, writeFile, access, readdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BASE_URL = 'https://www.trilogytradingllc.com'
const DIST = resolve(process.cwd(), 'dist')

// ---------------------------------------------------------------------------
// Schema helpers
// ---------------------------------------------------------------------------

const makeOffer = (minOrder, currency = 'USD') => ({
  '@type': 'Offer',
  priceCurrency: currency,
  availability: 'https://schema.org/InStock',
  itemCondition: 'https://schema.org/NewCondition',
  seller: { '@id': `${BASE_URL}/#organization` },
  description: `Minimum order: ${minOrder}. Price on request — contact for quote.`,
  priceSpecification: {
    '@type': 'PriceSpecification',
    priceCurrency: currency,
    description: 'Price on request (B2B). Contact for quotation.',
  },
})

const makeBreadcrumb = (productName, productSlug) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home',     item: BASE_URL },
    { '@type': 'ListItem', position: 2, name: 'Products', item: `${BASE_URL}/products` },
    { '@type': 'ListItem', position: 3, name: productName, item: `${BASE_URL}/products/${productSlug}` },
  ],
})

const makePageBreadcrumb = (pageName, pageSlug) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home',    item: BASE_URL },
    { '@type': 'ListItem', position: 2, name: pageName, item: `${BASE_URL}/${pageSlug}` },
  ],
})

// ---------------------------------------------------------------------------
// Schema definitions — mirrors structuredData.ts (serialized inline)
// ---------------------------------------------------------------------------

// ── Product schemas ─────────────────────────────────────────────────────────

const productSchemas = {
  fertilizers: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/fertilizers#product`,
    name: 'Agricultural Fertilizers — Urea, DAP, MAP, NPK, Ammonium Sulphate',
    description:
      'Macro and micro crop nutrition formulations sourced from certified producers. Available grades: Urea 46%N Prilled/Granular, DAP 18-46-0, MAP 12-61-0, custom NPK blends, and Ammonium Sulphate 21%N. Inspection by SGS or Bureau Veritas. FOB/CIF/CFR terms.',
    url: `${BASE_URL}/products/fertilizers`,
    image: [
      `${BASE_URL}/fertilizers/fertilizers-1.webp`,
      `${BASE_URL}/fertilizers/fertilizers-2.webp`,
      `${BASE_URL}/product-fertilizers.webp`,
    ],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Agricultural Fertilizers',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Urea Grade',        value: '46%N Prilled / Granular' },
      { '@type': 'PropertyValue', name: 'DAP Grade',         value: '18-46-0' },
      { '@type': 'PropertyValue', name: 'MAP Grade',         value: '12-61-0' },
      { '@type': 'PropertyValue', name: 'Ammonium Sulphate', value: '21%N' },
      { '@type': 'PropertyValue', name: 'Origins',           value: 'Jordan, Egypt, Syria' },
      { '@type': 'PropertyValue', name: 'Incoterms',         value: 'FOB, CIF, CFR' },
      { '@type': 'PropertyValue', name: 'Inspection',        value: 'SGS / Bureau Veritas' },
      { '@type': 'PropertyValue', name: 'Minimum Order',     value: '500 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',         value: '15–30 days' },
    ],
    offers: makeOffer('500 MT'),
    isSimilarTo: [
      { '@type': 'Product', name: 'Urea Fertilizer 46%N' },
      { '@type': 'Product', name: 'Diammonium Phosphate DAP' },
    ],
  },

  metals: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/metals#product`,
    name: 'Metals & Steel Products — HR Coil, Cold Rolled, Galvanized, PPGI, Wire Rod, Rebar, H-Beam',
    description:
      'Full-range structural and flat steel products sourced from certified Chinese mills to GB, JIS, and ASTM standards. Products include hot rolled coil/plate (0.8–25 mm), cold rolled coil (0.30–2.60 mm), galvanized/aluzinc coil, PPGI/PPGL, wire rod (5.5–25 mm), deformed rebar (6–50 mm), H-beam (100×100–900×300 mm), steel angle, and channel.',
    url: `${BASE_URL}/products/metals`,
    image: [
      `${BASE_URL}/metals/aluminum-a7-premium.webp`,
      `${BASE_URL}/product-metals.webp`,
    ],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Metals and Steel',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Hot Rolled Coil/Plate Thickness', value: '0.8–25 mm' },
      { '@type': 'PropertyValue', name: 'Cold Rolled Coil Thickness',      value: '0.30–2.60 mm' },
      { '@type': 'PropertyValue', name: 'Wire Rod Diameter',               value: '5.5–25 mm' },
      { '@type': 'PropertyValue', name: 'Rebar Diameter',                  value: '6–50 mm' },
      { '@type': 'PropertyValue', name: 'H-Beam Size Range',               value: '100×100 – 900×300 mm' },
      { '@type': 'PropertyValue', name: 'Standards',                       value: 'GB, JIS, ASTM' },
      { '@type': 'PropertyValue', name: 'Origin',                          value: 'China (certified mills)' },
      { '@type': 'PropertyValue', name: 'Incoterms',                       value: 'FOB, CIF, CFR, EXW' },
      { '@type': 'PropertyValue', name: 'Inspection',                      value: 'SGS / Bureau Veritas' },
      { '@type': 'PropertyValue', name: 'Minimum Order',                   value: '100 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',                       value: '20–40 days' },
    ],
    offers: makeOffer('100 MT'),
  },

  energy: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/energy#product`,
    name: 'Energy Products — Gas Oil EN590, Diesel, Fuel Oil, LPG, Bitumen',
    description:
      'Refined petroleum products and industrial fuels meeting international environmental standards. Products: Gas Oil 0.1% (Low Sulphur), Diesel EN590, Fuel Oil 180/380 CST, LPG (Propane/Butane), and Bitumen 60/70. Sourced from UAE, Iraq, Oman, and Kazakhstan. Inspection by Saybolt/SGS.',
    url: `${BASE_URL}/products/energy`,
    image: [`${BASE_URL}/product-energy.webp`],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Energy and Petroleum Products',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Gas Oil Sulphur Content', value: '0.1% (Low Sulphur)' },
      { '@type': 'PropertyValue', name: 'Diesel Standard',         value: 'EN590' },
      { '@type': 'PropertyValue', name: 'Fuel Oil Viscosity',      value: '180 CST / 380 CST' },
      { '@type': 'PropertyValue', name: 'LPG Grades',              value: 'Propane, Butane' },
      { '@type': 'PropertyValue', name: 'Bitumen Grade',           value: '60/70' },
      { '@type': 'PropertyValue', name: 'Origins',                 value: 'UAE, Iraq, Oman, Kazakhstan' },
      { '@type': 'PropertyValue', name: 'Incoterms',               value: 'CIF, FOB (ASWP)' },
      { '@type': 'PropertyValue', name: 'Inspection',              value: 'Saybolt / SGS' },
      { '@type': 'PropertyValue', name: 'Minimum Order',           value: '5,000 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',               value: '25–45 days' },
    ],
    offers: makeOffer('5,000 MT'),
  },

  srf: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/srf#product`,
    name: 'Solid Recovered Fuel (SRF/RDF) — EN 15359 Certified, NCV 17.1 MJ/kg',
    description:
      'EN 15359-certified Solid Recovered Fuel (SRF/RDF) — a high-calorific alternative to coal for cement kilns and heavy industry. Net Calorific Value 17.1 MJ/kg, Gross 18.9 MJ/kg, chlorine 0.11%, biomass fraction 64.4%, ash 5.4%, moisture 10.9%. 40% lower CO₂ emissions vs coal. Sourced from UK, Europe, and Turkey. UKAS/ISO 17025 inspection.',
    url: `${BASE_URL}/products/srf`,
    image: [
      `${BASE_URL}/srf/srf-1.webp`,
      `${BASE_URL}/product-srf.webp`,
    ],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Alternative Fuels / Solid Recovered Fuel',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Certification',         value: 'EN 15359' },
      { '@type': 'PropertyValue', name: 'Net Calorific Value',   value: '17.1 MJ/kg' },
      { '@type': 'PropertyValue', name: 'Gross Calorific Value', value: '18.9 MJ/kg' },
      { '@type': 'PropertyValue', name: 'Chlorine Content',      value: '0.11%' },
      { '@type': 'PropertyValue', name: 'Biomass Fraction',      value: '64.4%' },
      { '@type': 'PropertyValue', name: 'Ash Content',           value: '5.4%' },
      { '@type': 'PropertyValue', name: 'Moisture',              value: '10.9%' },
      { '@type': 'PropertyValue', name: 'CO2 Reduction vs Coal', value: '~40%' },
      { '@type': 'PropertyValue', name: 'Origins',               value: 'UK, Europe, Turkey' },
      { '@type': 'PropertyValue', name: 'Incoterms',             value: 'CIF, CFR, DAP' },
      { '@type': 'PropertyValue', name: 'Inspection',            value: 'UKAS / ISO 17025' },
      { '@type': 'PropertyValue', name: 'Minimum Order',         value: '500 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',             value: '14–30 days' },
    ],
    offers: makeOffer('500 MT'),
    subjectOf: {
      '@type': 'CreativeWork',
      name: 'EN 15359 Solid Recovered Fuel Standard',
      url: 'https://www.en-standard.eu/csn-en-15359-solid-recovered-fuels-specifications-and-classes/',
    },
  },

  sulphur: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/sulphur#product`,
    name: 'Elemental Sulphur — 99.5%+ Purity, Iraqi Origin, FOB Basrah',
    description:
      'Premium-grade elemental sulphur sourced from Iraqi oil refineries and natural deposits — Mishraq and Kirkuk fields. Purity 99.5%+, moisture <0.5%, ash <0.03%. Available in granular (2–6 mm), lump/crushed, and powder (200 mesh) forms. Used in fertilizer manufacturing, chemical processing, and industrial applications. Inspection by SGS/Intertek.',
    url: `${BASE_URL}/products/sulphur`,
    image: [
      `${BASE_URL}/sulphur/sulphur-6.webp`,
      `${BASE_URL}/sulphur.webp`,
    ],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Industrial Chemicals / Elemental Sulphur',
    countryOfOrigin: { '@type': 'Country', name: 'Iraq' },
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Purity',          value: '99.5%+ Elemental S' },
      { '@type': 'PropertyValue', name: 'Form (Granular)', value: '2–6 mm' },
      { '@type': 'PropertyValue', name: 'Form (Powder)',   value: '200 mesh' },
      { '@type': 'PropertyValue', name: 'Moisture',        value: '<0.5%' },
      { '@type': 'PropertyValue', name: 'Ash Content',     value: '<0.03%' },
      { '@type': 'PropertyValue', name: 'Origin',          value: 'Iraq (Mishraq, Kirkuk fields)' },
      { '@type': 'PropertyValue', name: 'Loading Port',    value: 'FOB Basrah' },
      { '@type': 'PropertyValue', name: 'Incoterms',       value: 'FOB, CIF, CFR, DAP' },
      { '@type': 'PropertyValue', name: 'Inspection',      value: 'SGS / Intertek' },
      { '@type': 'PropertyValue', name: 'Minimum Order',   value: '1,000 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',       value: '20–35 days' },
    ],
    offers: makeOffer('1,000 MT'),
  },

  silica: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/silica#product`,
    name: 'Silica Sand — High-Purity SiO₂ for Glass, Foundry, Frac Sand & Filtration',
    description:
      'High-purity silica sand (silicon dioxide, SiO₂) graded from Special Grade (SiO₂ 99.5%+, Fe₂O₃ ≤0.05%) to Grade-3. Particle sizes from 30 µm to 12,000 µm. Used in glass manufacturing, foundry casting, water filtration, ceramics and refractories, paints and coatings, construction, abrasives, and oil & gas frac sand. Inspection by SGS/Intertek, FOB Aqaba.',
    url: `${BASE_URL}/products/silica`,
    image: [`${BASE_URL}/hero/mining.webp`],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Industrial Minerals / Silica Sand',
    material: 'Silicon Dioxide (SiO₂)',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'SiO₂ Purity (Special Grade)', value: '99.5%+' },
      { '@type': 'PropertyValue', name: 'Fe₂O₃ (Special Grade)',       value: '≤ 0.05%' },
      { '@type': 'PropertyValue', name: 'Grades',                      value: 'Special, Grade-1, Grade-2, Grade-3' },
      { '@type': 'PropertyValue', name: 'Particle Size Range',         value: '30 – 12,000 µm' },
      { '@type': 'PropertyValue', name: 'Origin',                      value: 'Jordan (Aqaba)' },
      { '@type': 'PropertyValue', name: 'Incoterms',                   value: 'FOB Aqaba, CIF, CFR' },
      { '@type': 'PropertyValue', name: 'Inspection',                  value: 'SGS / Intertek' },
      { '@type': 'PropertyValue', name: 'Minimum Order',               value: '1,000 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',                   value: '15–30 days' },
    ],
    offers: makeOffer('1,000 MT'),
    isSimilarTo: [
      { '@type': 'Product', name: 'Glass Grade Silica Sand' },
      { '@type': 'Product', name: 'Frac Sand Proppant' },
    ],
  },

  // Pozzolana and rock phosphate were missing from this map, so neither page
  // shipped a static Product schema. Pozzolana picked one up from the
  // client-side injector during prerender; rock phosphate picked up nothing.
  pozzolana: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/pozzolana#product`,
    name: "Natural Pozzolana (Volcanic Tuff) — ASTM C618 Class N, Azraq Jordan",
    description:
      "Natural pozzolana (volcanic tuff) quarried at Azraq, Jordan. Active oxides (SiO2 + Al2O3 + Fe2O3) 72.80%, above the 70% minimum ASTM C618 sets for Class N natural pozzolan. SGS-certified by X-ray spectrometric analysis to BS EN 15309:2007. Used as a supplementary cementitious material to reduce clinker factor in blended cement and concrete. MOQ 500 MT, lead time 7-21 days.",
    url: `${BASE_URL}/products/pozzolana`,
    image: [`${BASE_URL}/hero/mining.webp`],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Industrial Minerals / Supplementary Cementitious Materials',
    material: 'Natural Pozzolan (Volcanic Tuff)',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Active Oxides (SiO2+Al2O3+Fe2O3)', value: '72.80%' },
      { '@type': 'PropertyValue', name: 'Standard Compliance', value: 'ASTM C618 Class N' },
      { '@type': 'PropertyValue', name: 'Test Method', value: 'X-Ray Spectrometry, BS EN 15309:2007' },
      { '@type': 'PropertyValue', name: 'Origin', value: 'Azraq, Jordan' },
      { '@type': 'PropertyValue', name: 'Inspection', value: 'SGS' },
      { '@type': 'PropertyValue', name: 'Incoterms', value: 'FOB, CIF, CFR, DAP' },
      { '@type': 'PropertyValue', name: 'Minimum Order', value: '500 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time', value: '7-21 days' },
    ],
    offers: makeOffer('500 MT'),
    isSimilarTo: [
      { '@type': 'Product', name: 'Fly Ash Class F' },
      { '@type': 'Product', name: 'Ground Granulated Blast Furnace Slag' },
    ],
  },
  'rock-phosphate': {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/rock-phosphate#product`,
    name: "Rock Phosphate — BPL 64-66 and TCP 54-60, JPMC Jordan",
    description:
      "Phosphate rock from Jordan Phosphate Mines Company (JPMC) in two commercial grades: 64-66 on BPL basis carrying P2O5 29.29-30.20%, and 54-60 on TCP basis carrying P2O5 24.7-27.46%. Feedstock for phosphoric acid and DAP/MAP fertilizer production, direct soil application, and animal feed phosphate. SGS-inspected at load port, FOB Aqaba.",
    url: `${BASE_URL}/products/rock-phosphate`,
    image: [`${BASE_URL}/hero/mining.webp`],
    brand: { '@type': 'Brand', name: 'Trilogy Trading LLC' },
    manufacturer: { '@id': `${BASE_URL}/#organization` },
    category: 'Fertilizer Raw Materials / Phosphate Rock',
    material: 'Phosphate Rock',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Grade (BPL basis)', value: '64-66, P2O5 29.29-30.20%' },
      { '@type': 'PropertyValue', name: 'Grade (TCP basis)', value: '54-60, P2O5 24.7-27.46%' },
      { '@type': 'PropertyValue', name: 'Producer', value: 'Jordan Phosphate Mines Company (JPMC)' },
      { '@type': 'PropertyValue', name: 'Origin', value: 'Jordan' },
      { '@type': 'PropertyValue', name: 'Inspection', value: 'SGS' },
      { '@type': 'PropertyValue', name: 'Incoterms', value: 'FOB Aqaba, CIF, CFR' },
    ],
    offers: makeOffer('1,000 MT'),
    isSimilarTo: [
      { '@type': 'Product', name: 'DAP 18-46-0' },
      { '@type': 'Product', name: 'Phosphoric Acid' },
    ],
  },
}

// ── Product FAQ schemas ──────────────────────────────────────────────────────

const productFaqSchemas = {
  fertilizers: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/fertilizers#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What fertilizer grades does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies Urea 46%N (prilled and granular), DAP 18-46-0 (Diammonium Phosphate), MAP 12-61-0 (Monoammonium Phosphate), custom NPK blends, and Ammonium Sulphate 21%N. All grades are sourced from certified producers and inspected by SGS or Bureau Veritas. Minimum order: 500 metric tonnes. Incoterms: FOB, CIF, or CFR.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is DAP 18-46-0 fertilizer and where does Trilogy source it?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'DAP (Diammonium Phosphate) 18-46-0 is a high-phosphate fertilizer containing 18% nitrogen and 46% P₂O₅, widely used for pre-planting soil enrichment. Trilogy Trading sources DAP 18-46-0 from Jordan Phosphate Mines Company (JPMC) and GNFC with SGS or Intertek third-party inspection at origin.',
        },
      },
    ],
  },

  metals: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/metals#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What steel products does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies hot-rolled coil and plate (0.8–25 mm), cold-rolled coil (0.30–2.60 mm), galvanized steel (aluzinc coil, PPGI/PPGL), wire rod (5.5–25 mm), deformed rebar (6–50 mm), H-beam (100×100 to 900×300 mm), angle, and channel. All products are sourced from certified Chinese mills to GB, JIS, and ASTM standards.',
        },
      },
      {
        '@type': 'Question',
        name: 'What steel standards does Trilogy Trading supply to?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Steel products are supplied to GB (Chinese National Standard), JIS (Japanese Industrial Standard), and ASTM (American Society for Testing and Materials) standards as specified by the buyer. Mill certificates (MTC) and pre-shipment inspection reports by SGS or Intertek are included with every shipment.',
        },
      },
    ],
  },

  energy: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/energy#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What energy and petroleum products does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies Gas Oil 0.1% Low Sulphur (EN590 equivalent), standard diesel, Fuel Oil 180 CST and 380 CST, LPG (propane and butane), and Bitumen 60/70. Sourced from UAE, Iraq, Oman, and Kazakhstan, inspected by Saybolt or SGS.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the sulphur content of your Gas Oil?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Trilogy Trading's Gas Oil has a maximum sulphur content of 0.1% (1,000 ppm), meeting the EN590 Low Sulphur Diesel standard. Ultra-low sulphur grades (10 ppm) are available on request from select Middle East origins.",
        },
      },
      {
        '@type': 'Question',
        name: 'What Incoterms are available for petroleum product deliveries?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Petroleum products are traded CIF (Cost, Insurance, Freight) and FOB ASWP (Any Safe World Port). Vessel sizes range from coastal tankers to Aframax, depending on quantity. Minimum order is 5,000 MT.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can Trilogy Trading supply bitumen for road construction?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Trilogy Trading supplies Bitumen 60/70 penetration grade, the most widely used bitumen for road asphalt and waterproofing in MENA markets. Supplied in bulk tankers, drums, or poly-bags from UAE and Iraqi origins.',
        },
      },
    ],
  },

  srf: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/srf#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is Solid Recovered Fuel (SRF) and what is it used for?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Solid Recovered Fuel (SRF), also known as Refuse Derived Fuel (RDF), is a high-calorific alternative fuel produced from non-hazardous industrial and municipal waste. Certified to EN 15359, it is used as a coal substitute in cement kilns, power plants, and industrial furnaces. It produces approximately 40% fewer CO₂ emissions than coal.',
        },
      },
      {
        '@type': 'Question',
        name: "What is the calorific value of Trilogy Trading's SRF?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Trilogy Trading's SRF has a Net Calorific Value (NCV) of 17.1 MJ/kg and a Gross Calorific Value (GCV) of 18.9 MJ/kg. Chlorine content is 0.11%, biomass fraction 64.4%, ash 5.4%, and moisture 10.9%. These figures are certified under UKAS-accredited ISO 17025 laboratory testing.",
        },
      },
      {
        '@type': 'Question',
        name: "Is Trilogy Trading's SRF certified to EN 15359?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. All SRF supplied by Trilogy Trading is certified to EN 15359, the European standard for Solid Recovered Fuels. Inspection and certification are conducted by UKAS-accredited laboratories to ISO 17025 standard. Full certificate of analysis and test reports are provided with each shipment.',
        },
      },
      {
        '@type': 'Question',
        name: 'Where does Trilogy Trading source its SRF from?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading sources SRF/RDF from licensed waste processing facilities in the United Kingdom, Germany, the Netherlands, Austria, and Turkey. All origin facilities hold valid waste export licences and Waste Framework Directive compliance documentation.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the minimum order quantity for SRF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The minimum order quantity for SRF is 500 metric tonnes (MT). Typical delivery lead time is 14–30 days. Available Incoterms: CIF, CFR, and DAP.',
        },
      },
    ],
  },

  sulphur: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/sulphur#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: "What is the purity of Trilogy Trading's elemental sulphur?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies elemental sulphur with 99.5%+ purity, moisture below 0.5%, and ash below 0.03%. Available in granular (2–6 mm), lump/crushed, and powder (200 mesh) forms, sourced from Iraqi oil refineries (Mishraq and Kirkuk fields).',
        },
      },
      {
        '@type': 'Question',
        name: 'What are the applications of elemental sulphur?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Elemental sulphur is used primarily in the production of sulphuric acid for fertilizer manufacturing (converting phosphate rock to superphosphate). Secondary uses include rubber vulcanization, chemical processing, pharmaceutical manufacturing, and fungicide production in agriculture.',
        },
      },
      {
        '@type': 'Question',
        name: 'Where does Trilogy Trading source its sulphur?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading sources elemental sulphur primarily from Iraqi oil refineries — Mishraq Sulphur State Company and Kirkuk fields — with loading at FOB Basrah. Additional origins include Middle East, Kazakhstan, and Russia depending on availability and buyer preference.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the minimum order for sulphur and what Incoterms apply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The minimum order quantity for elemental sulphur is 1,000 metric tonnes. Available Incoterms: FOB Basrah, CIF, CFR, and DAP. Delivery lead time is 20–35 days. Inspection by SGS or Intertek at loading port.',
        },
      },
    ],
  },

  silica: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/silica#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is silica sand and what is it made of?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Silica sand is a granular form of silicon dioxide (SiO₂), one of the most abundant minerals on earth. Its high chemical purity, very high melting point (around 1,700 °C), and low thermal expansion make it essential for glass, foundry casting, water filtration, ceramics, and frac sand. Trilogy Trading supplies silica sand with SiO₂ purity up to 99.5%+.',
        },
      },
      {
        '@type': 'Question',
        name: 'What grades of silica sand does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies four grades: Special Grade (SiO₂ ≥99.5%, Fe₂O₃ ≤0.05%), Grade-1 (SiO₂ ≥99.0%), Grade-2 (SiO₂ ≥98.5%), and Grade-3 (SiO₂ ≥97.5%). Each shipment is supplied with a Certificate of Analysis, with chemistry verified by SGS or Intertek.',
        },
      },
      {
        '@type': 'Question',
        name: 'What particle sizes of silica sand are available?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Trilogy Trading supplies silica sand in a continuous particle size range from 30 µm (ultra-fine) up to 12,000 µm (gravel), sieved and graded to the customer's specification for glass, foundry, filtration, frac sand, and construction applications.",
        },
      },
      {
        '@type': 'Question',
        name: 'Which industries use silica sand?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Silica sand is used across 11 industries: glass manufacturing, sports fields and golf courses, calcium silicate bricks, water filtration, metal casting and production, paints and coatings, construction, ceramics and refractories, industrial abrasives, kaolin applications, and oil & gas (frac sand).',
        },
      },
    ],
  },
  pozzolana: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/pozzolana#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: "Does your pozzolana meet ASTM C618 Class N?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Yes. Active oxides - SiO2 plus Al2O3 plus Fe2O3 - measure 72.80%, against the 70% minimum that ASTM C618 sets for Class N natural pozzolan. The figure is established by X-ray spectrometric analysis, not estimated.",
        },
      },
      {
        '@type': 'Question',
        name: "Where is the material quarried?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Azraq, Jordan. It is natural volcanic tuff from a single quarry source, which is why the chemistry stays consistent between consignments rather than varying with blending.",
        },
      },
      {
        '@type': 'Question',
        name: "What certification accompanies the material?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "SGS certification by X-ray spectrometric analysis to BS EN 15309:2007. Each shipment carries a certificate of analysis stating the active oxide content and loss on ignition.",
        },
      },
      {
        '@type': 'Question',
        name: "What is the minimum order and lead time?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Minimum 500 MT, with a lead time of 7-21 days from confirmed order. The short lead time reflects the quarry's proximity to Aqaba port.",
        },
      },
      {
        '@type': 'Question',
        name: "How is pozzolana used in cement production?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "As a supplementary cementitious material, replacing a portion of clinker in blended cement and concrete. It reduces the clinker factor - lowering both cost per tonne and embodied CO2 - while contributing to long-term strength development and sulphate resistance.",
        },
      },
      {
        '@type': 'Question',
        name: "Which delivery terms do you offer?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "FOB, CIF, CFR and DAP. For Egyptian cement producers, CIF to Alexandria or Damietta is the most common structure, with the short Aqaba sea leg keeping freight competitive against more distant sources.",
        },
      },
    ],
  },
  'rock-phosphate': {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/rock-phosphate#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: "Which phosphate rock grades do you supply?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Two commercial grades. The 54-60 grade on TCP basis, carrying P2O5 of 24.7-27.46%, and the 64-66 grade on BPL basis, carrying P2O5 of 29.29-30.20%. Always confirm which basis a quotation refers to - TCP and BPL are not interchangeable figures.",
        },
      },
      {
        '@type': 'Question',
        name: "What is the difference between TCP and BPL basis?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "BPL - bone phosphate of lime - is the traditional trading basis and equals roughly 2.185 times the P2O5 percentage. TCP expresses tricalcium phosphate content. A grade quoted without its basis is ambiguous, which is why every offer we issue states it explicitly.",
        },
      },
      {
        '@type': 'Question',
        name: "Where is the rock sourced?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Jordan Phosphate Mines Company (JPMC), one of the region's established producers. Single-source supply means the chemical profile stays consistent across shipments.",
        },
      },
      {
        '@type': 'Question',
        name: "What are the main applications?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "Phosphoric acid and DAP/MAP fertilizer production, direct application in acidic soils, and animal feed phosphate manufacturing. The grade required differs markedly between these uses.",
        },
      },
      {
        '@type': 'Question',
        name: "What inspection accompanies a shipment?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "SGS inspection at load port with certificate of analysis covering P2O5 content on the agreed basis, moisture, and the cadmium and heavy metal profile that EU-bound cargo requires.",
        },
      },
      {
        '@type': 'Question',
        name: "What delivery terms are available?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "FOB Aqaba, or CIF and CFR to the destination port. Aqaba loading gives a short sea leg to Red Sea, East African and South Asian destinations.",
        },
      },
    ],
  },
}

// ── Homepage FAQ schema (6 Q&A pairs targeting highest-volume buyer searches) ──

const homeFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${BASE_URL}/#faq`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What commodities does Trilogy Trading supply?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading supplies six commodity categories: (1) Agricultural fertilizers — Urea 46%N prilled/granular, DAP 18-46-0, MAP 12-61-0, custom NPK blends, Ammonium Sulphate 21%N; (2) Metals & steel — HR coil/plate (0.8–25 mm), cold rolled coil, galvanized/aluzinc, PPGI, wire rod (5.5–25 mm), rebar (6–50 mm), H-beam; (3) Construction materials — OPC 42.5/52.5 cement, SRC, White Cement, pozzolana (volcanic tuff), steel pipes; (4) Energy products — Gas Oil 0.1% (EN590), Fuel Oil 180/380 CST, LPG (propane/butane), Bitumen 60/70; (5) Solid Recovered Fuel (SRF/RDF) — EN 15359 certified, NCV 17.1 MJ/kg; (6) Elemental sulphur — 99.5%+ purity, granular/powder, FOB Basrah.',
      },
    },
    {
      '@type': 'Question',
      name: 'What trade finance terms does Trilogy Trading accept?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading accepts Letters of Credit (LC at sight), Standby Letters of Credit (SBLC), and documentary collection payment terms structured under UCP 600 and ICC Incoterms 2020. These instruments de-risk cross-border B2B transactions for both buyers and sellers, with pricing confirmed in USD at time of contract.',
      },
    },
    {
      '@type': 'Question',
      name: 'Which countries does Trilogy Trading serve?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading serves institutional buyers across 11 MENA countries: Jordan, Saudi Arabia, Egypt, United Arab Emirates, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon. The company is headquartered in Amman, Jordan and maintains active trade lanes to all major MENA ports including Aqaba, Jeddah, Port Said, Jebel Ali, Umm Qasr, Shuwaikh, Tripoli, Casablanca, Algiers, Rades, and Beirut.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does Trilogy Trading ensure commodity quality?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading is ISO 9001:2015 certified. All shipments are inspected at origin and destination by internationally recognised third-party inspection bodies: SGS, Intertek, Bureau Veritas, and Saybolt (for petroleum products). SRF/RDF products are tested under UKAS-accredited ISO 17025 laboratories. Mill Test Certificates (MTCs) are provided for all steel products. Full certificates of analysis accompany every commodity shipment.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the minimum order quantity?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Minimum order quantities by commodity: Fertilizers (Urea, DAP, MAP, NPK) — 500 MT; Metals & steel (HR coil, rebar, H-beam) — 100 MT; Energy products (gas oil, diesel, LPG, fuel oil) — 5,000 MT; Solid Recovered Fuel (SRF/RDF) — 500 MT; Elemental sulphur — 1,000 MT; Silica sand — 1,000 MT. All quantities are in metric tonnes (MT). Contact us for spot cargo availability at lower quantities.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I request a price quotation?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Submit an RFQ through the contact form at www.trilogytradingllc.com/contact, or email info@trilogytradingllc.com directly. Include the commodity name, required grade/specification, destination port, Incoterm preference, and estimated quantity. Trilogy Trading responds within 24 hours with indicative pricing, availability, and shipping terms. You can also call +962-79-656-4791 during business hours (Sunday–Thursday, 08:30–17:30 Amman time).',
      },
    },
  ],
}

// ── Contact page FAQ schema ──────────────────────────────────────────────────

const contactFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${BASE_URL}/contact#faq`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What products does Trilogy Trading supply?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading supplies these commodity categories: agricultural fertilizers (Urea 46%N, DAP, MAP, NPK Blends, Ammonium Sulphate), metals and steel (HR coil/plate, cold rolled, galvanized, PPGI, wire rod, rebar, H-beam), energy products (Gas Oil EN590, diesel, fuel oil, LPG, bitumen), solid recovered fuel (SRF/RDF — EN 15359 certified), natural pozzolana (Jordanian volcanic tuff), silica sand, and elemental sulphur (99.5%+ purity, Iraqi origin, FOB Basrah).',
      },
    },
    {
      '@type': 'Question',
      name: 'Which countries does Trilogy Trading serve?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading serves buyers across the MENA region, including Jordan, Saudi Arabia, Egypt, UAE, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon. The company is headquartered in Amman, Jordan and has active trade lanes to all major MENA ports.',
      },
    },
    {
      '@type': 'Question',
      name: 'What trade finance options does Trilogy Trading support?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading supports Letters of Credit (LC), Standby Letters of Credit (SBLC), and documentary collection payment terms in accordance with UCP 600 and Incoterms 2020. These structures de-risk cross-border transactions for both buyers and sellers.',
      },
    },
    {
      '@type': 'Question',
      name: 'What quality certifications does Trilogy Trading hold?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading is ISO 9001:2015 certified. All shipments are inspected by internationally recognised third parties including SGS, Intertek, Bureau Veritas, and Saybolt, depending on the product. SRF products are tested under UKAS-accredited ISO 17025 labs.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I request a commodity quote from Trilogy Trading?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Submit an RFQ through www.trilogytradingllc.com/contact. Trilogy Trading responds within 24 hours with pricing, availability, and shipping terms for phosphates, fertilizers, metals, and agricultural commodities.',
      },
    },
    {
      '@type': 'Question',
      name: 'Where is Trilogy Trading LLC located?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Supplies Commercial Agencies Trading LLC is located on Wasfi Al Tal Street, Amman, Jordan. You can reach the team by phone at +962 79 656 4791 or by email at info@trilogytradingllc.com.',
      },
    },
  ],
}

// ── Organization schema (for /about page) ───────────────────────────────────

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${BASE_URL}/#organization`,
  name: 'Trilogy Supplies Commercial Agencies Trading LLC',
  alternateName: 'Trilogy Trading LLC',
  legalName: 'Trilogy Supplies Commercial Agencies Trading LLC',
  url: BASE_URL,
  logo: {
    '@type': 'ImageObject',
    url: `${BASE_URL}/logo-en.png`,
    width: 200,
    height: 60,
    caption: 'Trilogy Trading LLC logo',
  },
  image: `${BASE_URL}/hero/ship-side.webp`,
  description:
    'Trilogy Supplies Commercial Agencies Trading LLC is a Jordanian B2B commodity brokerage firm established in 2014, connecting verified commodity suppliers with institutional buyers of fertilizers, metals and steel, energy products, solid recovered fuel (SRF/RDF), natural pozzolana, silica sand, and elemental sulphur across the MENA region.',
  foundingDate: '2014',
  foundingLocation: { '@type': 'Place', name: 'Amman, Jordan' },
  numberOfEmployees: { '@type': 'QuantitativeValue', minValue: 10, maxValue: 49 },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Wasfi Al Tal Street',
    addressLocality: 'Amman',
    addressCountry: 'JO',
    addressRegion: 'Amman Governorate',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+962-79-656-4791',
      email: 'info@trilogytradingllc.com',
      availableLanguage: ['English', 'Arabic'],
      areaServed: ['JO', 'SA', 'EG', 'AE', 'IQ', 'KW', 'LY', 'MA', 'DZ', 'TN', 'LB'],
    },
  ],
  email: 'info@trilogytradingllc.com',
  telephone: '+962-79-656-4791',
  sameAs: ['https://www.linkedin.com/company/trilogy-trading-llc'],
  hasCredential: [
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'ISO 9001:2015 Quality Management System Certification',
      credentialCategory: 'Quality Certification',
      recognizedBy: { '@type': 'Organization', name: 'International Organization for Standardization', url: 'https://www.iso.org' },
    },
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'SGS Inspection Certification',
      credentialCategory: 'Trade Inspection',
      recognizedBy: { '@type': 'Organization', name: 'SGS', url: 'https://www.sgs.com' },
    },
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'Intertek Testing Certification',
      credentialCategory: 'Trade Inspection',
      recognizedBy: { '@type': 'Organization', name: 'Intertek', url: 'https://www.intertek.com' },
    },
  ],
  knowsAbout: [
    'Commodity Trading', 'Fertilizer Trading', 'Metals and Steel Trading',
    'Energy Products Trading',
    'Solid Recovered Fuel (SRF)', 'Elemental Sulphur',
    'Trade Finance', 'Letters of Credit', 'MENA Markets', 'Incoterms 2020',
  ],
  slogan: 'Trusted B2B Commodity Trading for MENA Markets',
  naics: '424690',
  isicV4: '4620',
}

// ── LocalBusiness schema (for /contact page) ────────────────────────────────

const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': ['LocalBusiness', 'Organization'],
  '@id': `${BASE_URL}/#local-business`,
  name: 'Trilogy Supplies Commercial Agencies Trading LLC',
  alternateName: 'Trilogy Trading LLC',
  url: BASE_URL,
  logo: `${BASE_URL}/logo-en.png`,
  image: `${BASE_URL}/hero/ship-side.webp`,
  description:
    'B2B commodity brokerage in Amman, Jordan connecting verified suppliers with MENA buyers of fertilizers, metals, energy products, and industrial minerals. Established 2014. ISO 9001:2015 certified.',
  telephone: '+962-79-656-4791',
  email: 'info@trilogytradingllc.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Wasfi Al Tal Street',
    addressLocality: 'Amman',
    addressCountry: 'JO',
    addressRegion: 'Amman Governorate',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 31.9665, longitude: 35.8695 },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      opens: '08:30',
      closes: '17:30',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Sunday'],
      opens: '09:00',
      closes: '14:00',
    },
  ],
  currenciesAccepted: 'USD, EUR, JOD',
  paymentAccepted: 'Letter of Credit, Bank Transfer, SBLC',
  priceRange: '$$',
  areaServed: ['Jordan', 'Saudi Arabia', 'Egypt', 'United Arab Emirates', 'Iraq', 'Kuwait', 'Libya', 'Morocco', 'Algeria', 'Tunisia', 'Lebanon'],
  sameAs: ['https://www.linkedin.com/company/trilogy-trading-llc'],
}

// ── Blog WebPage schema ──────────────────────────────────────────────────────

const blogWebPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'Blog',
  '@id': `${BASE_URL}/blog#blog`,
  name: 'Trilogy Trading LLC — Commodity Market Insights',
  description:
    'Expert analysis and market intelligence for B2B commodity buyers and sellers across MENA markets. Covers fertilizers, metals, energy, SRF, and sulphur trade.',
  url: `${BASE_URL}/blog`,
  publisher: { '@id': `${BASE_URL}/#organization` },
  inLanguage: 'en',
}

// ── Speakable schemas per product page ──────────────────────────────────────

const makeProductSpeakable = (productPath, productId) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${BASE_URL}${productPath}#webpage`,
  url: `${BASE_URL}${productPath}`,
  isPartOf: { '@id': `${BASE_URL}/#website` },
  about: { '@id': `${BASE_URL}/#organization` },
  inLanguage: 'en',
  speakable: {
    '@type': 'SpeakableSpecification',
    cssSelector: ['h1', 'h2', '[data-speakable]', `#${productId}-description`, `#${productId}-specs`],
  },
})

// ---------------------------------------------------------------------------
// Route map: route → list of schema objects to inject
// ---------------------------------------------------------------------------

const ROUTE_SCHEMAS = {
  // Homepage: only the FAQPage is added here.
  // Organization, LocalBusiness, WebSite, and speakable are already in index.html
  // via the static <script> blocks in the source index.html AND the Vite plugin.
  '/': [homeFaqSchema],

  // Product pages: Product + FAQPage + BreadcrumbList + speakable
  '/products/fertilizers': [
    productSchemas.fertilizers,
    productFaqSchemas.fertilizers,
    makeBreadcrumb('Fertilizers', 'fertilizers'),
    makeProductSpeakable('/products/fertilizers', 'fertilizers'),
  ],
  '/products/metals': [
    productSchemas.metals,
    productFaqSchemas.metals,
    makeBreadcrumb('Metals & Steel', 'metals'),
    makeProductSpeakable('/products/metals', 'metals'),
  ],
  '/products/energy': [
    productSchemas.energy,
    productFaqSchemas.energy,
    makeBreadcrumb('Energy Products', 'energy'),
    makeProductSpeakable('/products/energy', 'energy'),
  ],
  '/products/srf': [
    productSchemas.srf,
    productFaqSchemas.srf,
    makeBreadcrumb('Solid Recovered Fuel (SRF)', 'srf'),
    makeProductSpeakable('/products/srf', 'srf'),
  ],
  '/products/sulphur': [
    productSchemas.sulphur,
    productFaqSchemas.sulphur,
    makeBreadcrumb('Sulphur', 'sulphur'),
    makeProductSpeakable('/products/sulphur', 'sulphur'),
  ],
  '/products/silica': [
    productSchemas.silica,
    productFaqSchemas.silica,
    makeBreadcrumb('Silica Sand', 'silica'),
    makeProductSpeakable('/products/silica', 'silica'),
  ],
  '/products/pozzolana': [
    productSchemas.pozzolana,
    productFaqSchemas.pozzolana,
    makeBreadcrumb('Natural Pozzolana', 'pozzolana'),
    makeProductSpeakable('/products/pozzolana', 'pozzolana'),
  ],
  '/products/rock-phosphate': [
    productSchemas['rock-phosphate'],
    productFaqSchemas['rock-phosphate'],
    makeBreadcrumb('Rock Phosphate', 'rock-phosphate'),
    makeProductSpeakable('/products/rock-phosphate', 'rock-phosphate'),
  ],

  // About: Organization entity block + BreadcrumbList
  '/about': [
    organizationSchema,
    makePageBreadcrumb('About', 'about'),
  ],

  // Contact: LocalBusiness + FAQPage + BreadcrumbList
  '/contact': [
    localBusinessSchema,
    contactFaqSchema,
    makePageBreadcrumb('Contact', 'contact'),
  ],

  // Blog listing page
  '/blog': [
    blogWebPageSchema,
    makePageBreadcrumb('Blog', 'blog'),
  ],

  // Prices and the commercial landing pages. The client-side injector in
  // App.tsx covers these at runtime, but it runs in a useEffect and the
  // prerender snapshot does not reliably catch it — /projects landed one,
  // /prices did not. Static injection is deterministic, so these routes ship
  // their BreadcrumbList the same way /about and /contact already do.
  '/prices': [
    makePageBreadcrumb('Commodity Prices', 'prices'),
  ],
  '/buy-urea-jordan': [
    makePageBreadcrumb('Buy Urea 46%N', 'buy-urea-jordan'),
  ],
  '/dap-fertilizer-supplier': [
    makePageBreadcrumb('DAP 18-46-0 Supply', 'dap-fertilizer-supplier'),
  ],
  '/steel-rebar-supplier-mena': [
    makePageBreadcrumb('Steel Rebar Supply', 'steel-rebar-supplier-mena'),
  ],
  '/hdpe-supplier-mena': [
    makePageBreadcrumb('HDPE Pellets Supply', 'hdpe-supplier-mena'),
  ],
  '/jordan-pozzolana-egypt': [
    makePageBreadcrumb('Jordanian Pozzolana for Egypt', 'jordan-pozzolana-egypt'),
  ],
  '/commodity-broker-jordan': [
    makePageBreadcrumb('Commodity Broker, Amman', 'commodity-broker-jordan'),
  ],
}

// ---------------------------------------------------------------------------
// Performance fixes (applied to every prerendered HTML file)
// ---------------------------------------------------------------------------

/**
 * Find the self-hosted Barlow Condensed 900 woff2 file produced by Vite.
 * The filename includes a content hash so we must scan /assets/ at build time.
 */
async function findBarlowCondensed900(distDir) {
  try {
    const assetsDir = join(distDir, 'assets')
    const entries = await readdir(assetsDir)
    const font = entries.find(f => /barlow-condensed.*900.*\.woff2/.test(f))
    return font ? `/assets/${font}` : null
  } catch {
    return null
  }
}

/**
 * Prerender captures the live DOM via Playwright after page.waitForLoadState('networkidle').
 * By that point the CSS <link>'s onload has fired, flipping rel from "preload" back to
 * "stylesheet".
 *
 * Keep it that way — render-blocking. Beasties' inline critical CSS is computed from the
 * EMPTY SPA shell (before prerender), so it contains no Tailwind layout utilities
 * (.fixed/.pt-20/.flex-1 are all missing). Restoring the async-preload pattern on
 * content-full prerendered pages painted the whole page unstyled for ~1 RTT, then snapped
 * to styled when the CSS arrived: measured CLS 0.319 (#main-content y=427→0) on PSI and
 * any real-latency connection. A single blocking stylesheet paints once, styled, CLS 0.
 * Strip the now-dead onload/as attributes and the duplicate captured link.
 */
function fixRenderBlockingCss(html) {
  html = html.replace(
    /(<link[^>]*?)\s*onload="this\.rel='stylesheet'"([^>]*>)/g,
    '$1$2'
  )
  html = html.replace(
    /(<link[^>]*rel="stylesheet"[^>]*?)\s*as="style"([^>]*>)/g,
    '$1$2'
  )
  // Remove the duplicate plain blocking link (noscript fallback captured by prerender DOM)
  html = html.replace(
    /<link rel="stylesheet" crossorigin href="\/assets\/[^"]+\.css">/g,
    ''
  )
  return html
}

/**
 * Remove runtime-injected scripts that Playwright captures but should not appear in
 * static HTML:
 *
 * 1. reCAPTCHA api.js — ReCaptchaV3Provider injects this synchronously (no defer/async)
 *    when App Check initialises via requestIdleCallback during prerender. It blocks the
 *    parser and is the primary cause of 6+ s FCP. At runtime it re-loads via the idle
 *    callback — no user-facing impact from removing it here.
 *
 * 2. reCAPTCHA instance script (gstatic.com) — loaded dynamically by api.js.
 *
 * 3. Breadcrumb JSON-LD — injected by App.tsx useEffect on every route change; re-added
 *    at runtime so removing the prerender copy prevents duplication.
 */
function removePrerenderedRuntimeScripts(html) {
  // Synchronous reCAPTCHA loader — render-blocking, no defer/async on the injected tag
  html = html.replace(
    /<script src="https:\/\/www\.google\.com\/recaptcha\/api\.js"[^>]*><\/script>/g,
    ''
  )
  // Dynamic reCAPTCHA instance script loaded by api.js
  html = html.replace(
    /<script[^>]*src="https:\/\/www\.gstatic\.com\/recaptcha\/releases\/[^"]*"[^>]*><\/script>/g,
    ''
  )
  // Breadcrumb schema added by App.tsx useEffect — re-added at runtime
  html = html.replace(
    /<script type="application\/ld\+json" data-breadcrumb="global">[\s\S]*?<\/script>/g,
    ''
  )
  // App Check's reCAPTCHA container (fire_app_check_[DEFAULT]) — injected during
  // capture with the full grecaptcha badge DOM inside (including a localhost
  // iframe URL). Shipping it non-empty makes the real visit's App Check init
  // throw "reCAPTCHA placeholder element must be empty". Nested divs, so walk
  // tag depth instead of regexing.
  const acStart = html.indexOf('<div id="fire_app_check_')
  if (acStart !== -1) {
    const tagRe = /<div\b|<\/div>/g
    tagRe.lastIndex = acStart
    let depth = 0
    let match
    while ((match = tagRe.exec(html))) {
      depth += match[0] === '<div' ? 1 : -1
      if (depth === 0) {
        html = html.slice(0, acStart) + html.slice(match.index + '</div>'.length)
        break
      }
    }
  }
  return html
}

/**
 * The static index.html template ships homepage-specific <meta name="description">
 * and <link rel="canonical"> tags (needed so crawlers that don't run JS still see
 * something on "/"). react-helmet-async's <SEO> component then adds its own
 * route-correct versions (marked data-rh="true") during prerender capture — but
 * Helmet only manages tags it rendered itself, so it never removes the static
 * template's tags. Every non-home route ends up shipping BOTH: the homepage's
 * description/canonical from the template, and the correct per-route one right
 * after it. A crawler reading raw HTML sequentially could easily pick the first
 * (wrong) one. This affects every Helmet-managed tag, not just those two: og:*,
 * twitter:*, geo.*, and all three <link rel="alternate" hreflang> siblings ship
 * twice. Duplicate hreflang pairs are the worst of them — a page advertising both
 * hreflang="en" -> / and hreflang="en" -> /products is self-contradictory and can
 * make Google drop the annotations entirely. Keep only the data-rh="true" tag
 * whenever a static twin with the same identity exists.
 */
function dedupeHeadTags(html) {
  const head = html.slice(0, html.indexOf('</head>'))
  const tags = head.match(/<(?:meta|link)\s[^>]*>/g) || []

  // Identity of a head tag = its name/property/rel (+ hreflang, which distinguishes
  // the three <link rel="alternate"> siblings from each other).
  const identity = (tag) =>
    ['name', 'property', 'rel', 'hreflang']
      .map((attr) => {
        const m = tag.match(new RegExp(`${attr}="([^"]+)"`))
        return m ? `${attr}=${m[1]}` : ''
      })
      .filter(Boolean)
      .join('|')

  const byIdentity = new Map()
  for (const tag of tags) {
    const key = identity(tag)
    if (!key) continue // charset/viewport and friends carry no identity — leave them
    if (!byIdentity.has(key)) byIdentity.set(key, [])
    byIdentity.get(key).push(tag)
  }

  for (const group of byIdentity.values()) {
    if (group.length < 2) continue
    const rhVersion = group.find((t) => t.includes('data-rh="true"'))
    if (!rhVersion) continue // no Helmet twin (modulepreload, dns-prefetch) — keep all
    for (const tag of group) {
      if (tag !== rhVersion) html = html.replace(tag, '')
    }
  }

  // Same for <title>. React 18's Helmet rewrote the template's title in place; React
  // 19 hoists <SEO>'s as a new element ahead of it, so the homepage title from
  // index.html would ship as a second <title> on every page. Scoped to <head>
  // because inline SVG icons in <body> carry bare <title> elements of their own.
  const headEnd = html.indexOf('</head>')
  const finalHead = html.slice(0, headEnd)
  if (finalHead.includes('<title data-rh="true">')) {
    html = finalHead.replace(/<title>[^<]*<\/title>\s*/g, '') + html.slice(headEnd)
  }
  return html
}

/**
 * Drop hreflang links the static index.html template contributed to a page that
 * did not emit its own.
 *
 * The template's trio points at the home page (en -> /, ar -> /ar). Copied onto a
 * blog post it claims that post's Arabic version is the home page, which is false.
 * Routes with a real Arabic twin overwrite the trio via Helmet and are handled by
 * dedupeHeadTags; what reaches here is a page that deliberately advertises no
 * alternate — an English-only article — so the leftovers must go rather than be
 * corrected. Home and /ar keep them: there the template's trio is the correct one.
 * That is detected from the canonical rather than the file path because React 19
 * can adopt static tags that match <SEO>'s exactly instead of adding a data-rh
 * twin; on /ar the trio would then arrive unmarked, and stripping it would leave
 * /ar with no hreflang at all.
 */
function stripTemplateHreflang(html) {
  const unmarked = /<link rel="alternate" hreflang="[^"]*"(?![^>]*data-rh)[^>]*>\s*/g
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  const describesThisPage = (html.match(unmarked) || []).some((tag) =>
    tag.includes(`href="${canonical}"`),
  )
  return describesThisPage ? html : html.replace(unmarked, '')
}

/** Recursively collect all index.html files under a directory. */
async function findAllHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await findAllHtmlFiles(full)))
    else if (entry.name === 'index.html') files.push(full)
  }
  return files
}

// ---------------------------------------------------------------------------
// Core injection logic
// ---------------------------------------------------------------------------

/**
 * Checks whether a file exists without throwing.
 */
async function fileExists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

/**
 * Serialises an array of schema objects into a block of <script> tags.
 * Each schema gets its own tag so validators can parse them independently.
 */
function buildScriptBlock(schemas) {
  return schemas
    .map((schema) => `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`)
    .join('\n  ')
}

/**
 * Injects schema <script> tags into the HTML string immediately before </head>.
 * If the HTML already contains the schema's @id we skip injection to avoid
 * duplicating schemas that the Vite plugin or static index.html already added.
 */
function injectSchemas(html, schemas) {
  // Filter out any schema whose @id already appears verbatim in the HTML.
  // This prevents doubling up Organization/LocalBusiness/WebSite that the
  // Vite plugin already injects into every page via the copied index.html.
  const filteredSchemas = schemas.filter((schema) => {
    const id = schema['@id']
    if (!id) return true // no @id — always inject
    // Check for the @id string inside any existing ld+json block
    return !html.includes(`"${id}"`)
  })

  if (filteredSchemas.length === 0) return html

  const scriptBlock = buildScriptBlock(filteredSchemas)
  const injection = `  <!-- GEO: per-route JSON-LD injected by inject-schemas.mjs -->\n  ${scriptBlock}\n`

  if (!html.includes('</head>')) {
    console.warn('[inject-schemas] Warning: no </head> tag found in HTML — schemas not injected')
    return html
  }

  return html.replace('</head>', `${injection}</head>`)
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('[inject-schemas] Starting per-route schema injection...')
  console.log(`[inject-schemas] dist directory: ${DIST}`)

  // ── Step 1: Performance fixes on ALL prerendered HTML files ──────────────
  const allHtmlFiles = await findAllHtmlFiles(DIST)
  const fontPath = await findBarlowCondensed900(DIST)
  if (fontPath) {
    console.log(`[inject-schemas] Barlow Condensed 900 font: ${fontPath}`)
  } else {
    console.warn('[inject-schemas] Warning: Barlow Condensed 900 woff2 not found in assets/')
  }

  const homeHtmlPath = join(DIST, 'index.html')

  let cssFixed = 0
  for (const htmlPath of allHtmlFiles) {
    try {
      let html = await readFile(htmlPath, 'utf8')
      const before = html

      // CSS async restore + reCAPTCHA cleanup
      html = fixRenderBlockingCss(html)
      html = removePrerenderedRuntimeScripts(html)
      html = dedupeHeadTags(html)
      if (htmlPath !== homeHtmlPath) html = stripTemplateHreflang(html)

      // The #lcp-bg placeholder + its fetchpriority=high preload exist in the
      // shared index.html shell for every route, but only Home's TrilogyHeroVideo
      // ever fades/uses it. Every other route was shipping a permanently-visible,
      // high-priority hero image it doesn't need — wasted bytes, a stray LCP
      // candidate, and (per Lighthouse) the actual mobile LCP bottleneck on
      // non-Home pages. Strip both for every route except Home.
      if (htmlPath !== homeHtmlPath) {
        html = html.replace(
          /<link rel="preload" as="image" href="\/hero\/ship-side\.webp"[^>]*>\n?/,
          ''
        )
        html = html.replace(
          /<div id="lcp-bg"[\s\S]*?<\/div>\n?/,
          ''
        )
      }

      // Stamp data-prerendered on <html> so CinematicHero can detect hydration
      // and skip framer-motion initial states (fixes LCP 13s → ~1s on mobile).
      if (!html.includes('data-prerendered')) {
        html = html.replace(/<html([^>]*)>/, '<html$1 data-prerendered="1">')
      }

      // Preload Barlow Condensed 900 so the font is ready before first paint.
      // Without this, font-swap on the 128px H1 causes CLS ~1.0 on mobile.
      if (fontPath && !html.includes(`href="${fontPath}"`)) {
        html = html.replace(
          '</head>',
          `  <link rel="preload" as="font" type="font/woff2" crossorigin href="${fontPath}">\n</head>`
        )
      }

      // Restore #lcp-bg visibility: TrilogyHeroVideo.useEffect fires during prerender
      // and sets opacity:0 on the inline hero placeholder (so the React component can
      // take over cleanly). This bakes opacity:0 into the prerendered HTML.
      // PSI then sees the hero image as invisible → no early LCP candidate → LCP ~10s.
      // Resetting to 1 here means the prerendered HTML shows the image immediately,
      // and TrilogyHeroVideo fades it to 0 again when React mounts (correct behavior).
      html = html.replace(
        /(id="lcp-bg"[^>]*?style="[^"]*?)opacity:\s*0;?\s*/,
        '$1opacity: 1; '
      )

      if (html !== before) {
        await writeFile(htmlPath, html, 'utf8')
        cssFixed++
      }
    } catch { /* skip unreadable files */ }
  }
  console.log(`[inject-schemas] CSS async-restore + runtime script cleanup: ${cssFixed}/${allHtmlFiles.length} files updated`)

  // ── Step 2: Per-route JSON-LD schema injection ────────────────────────────
  let processed = 0
  let skipped = 0
  let duplicatesDropped = 0

  // Mirror every route onto its /ar twin. Arabic pages used to receive schemas
  // only from the client-side injector in App.tsx, which runs in a useEffect —
  // the prerender snapshot caught it inconsistently, so /ar/products/pozzolana
  // shipped without a BreadcrumbList and /ar/products/rock-phosphate without
  // either that or its FAQPage, while their English twins had both. Schema
  // values are language-neutral (grades, standards, incoterms, @id URLs), so
  // the same objects apply; what matters is that injection is deterministic.
  const ROUTE_SCHEMAS_ALL = { ...ROUTE_SCHEMAS }
  for (const [route, schemas] of Object.entries(ROUTE_SCHEMAS)) {
    ROUTE_SCHEMAS_ALL[route === '/' ? '/ar' : `/ar${route}`] = schemas
  }

  for (const [route, schemas] of Object.entries(ROUTE_SCHEMAS_ALL)) {
    // Determine the HTML file path for this route
    const htmlPath = route === '/'
      ? join(DIST, 'index.html')
      : join(DIST, route, 'index.html')

    // Skip routes whose HTML file doesn't exist yet (prerender may have skipped them)
    if (!(await fileExists(htmlPath))) {
      console.log(`[inject-schemas] — ${route.padEnd(32)} skipped (file not found: ${htmlPath})`)
      skipped++
      continue
    }

    let html
    try {
      html = await readFile(htmlPath, 'utf8')
    } catch (err) {
      console.error(`[inject-schemas] Error reading ${htmlPath}: ${err.message}`)
      skipped++
      continue
    }

    // Count how many schemas will actually be injected vs deduplicated
    const schemaBefore = schemas.length
    const modifiedHtml = injectSchemas(html, schemas)

    if (modifiedHtml === html) {
      // All schemas were already present (deduplication dropped them all)
      console.log(`[inject-schemas] ~ ${route.padEnd(32)} (all schemas already present)`)
      duplicatesDropped += schemaBefore
      continue
    }

    try {
      await writeFile(htmlPath, modifiedHtml, 'utf8')
      console.log(`[inject-schemas] ✓ ${route}`)
      processed++
    } catch (err) {
      console.error(`[inject-schemas] Error writing ${htmlPath}: ${err.message}`)
      skipped++
    }
  }

  const total = Object.keys(ROUTE_SCHEMAS_ALL).length
  console.log(
    `[inject-schemas] Done — ${processed}/${total} routes patched, ` +
    `${skipped} skipped, ${duplicatesDropped} schema(s) deduplicated`
  )
}

main().catch((err) => {
  console.error('[inject-schemas] Fatal error:', err)
  process.exit(1)
})
