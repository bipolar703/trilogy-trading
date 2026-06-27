/**
 * JSON-LD Structured Data for Trilogy Supplies Commercial Agencies Trading LLC
 *
 * IMPORTANT — JavaScript Rendering Warning:
 * This site is a client-side React SPA. JSON-LD injected after hydration is
 * invisible to AI crawlers (GPTBot, ClaudeBot, PerplexityBot) and faces delayed
 * processing by Googlebot. The recommended fix is to inject these schemas into
 * the static index.html <head> at build time (via Vite plugin or a pre-render
 * step), OR to move to SSR/SSG (Remix, Next.js, Astro). See implementation
 * notes at the bottom of this file.
 *
 * Usage (per-page injection into <head> via react-helmet or a useEffect):
 *   import { getSchema } from '@/data/structuredData'
 *   // Then inject the return value of the relevant getter as a
 *   // <script type="application/ld+json"> tag.
 */

const BASE_URL = 'https://www.trilogytradingllc.com'
const LOGO_URL = `${BASE_URL}/logo-en.png`

// ---------------------------------------------------------------------------
// 1. ORGANIZATION SCHEMA — Homepage
//    The primary entity identity block. sameAs is the most impactful GEO
//    property: it lets AI models link Trilogy's identity across platforms.
// ---------------------------------------------------------------------------

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${BASE_URL}/#organization`,
  name: 'Trilogy Supplies Commercial Agencies Trading LLC',
  alternateName: 'Trilogy Trading LLC',
  legalName: 'Trilogy Supplies Commercial Agencies Trading LLC',
  url: BASE_URL,
  logo: {
    '@type': 'ImageObject',
    url: LOGO_URL,
    width: 200,
    height: 60,
    caption: 'Trilogy Trading LLC logo',
  },
  image: `${BASE_URL}/hero/ship-side.webp`,
  description:
    'Trilogy Supplies Commercial Agencies Trading LLC is a Jordanian B2B commodity brokerage firm established in 2014, connecting verified commodity suppliers with institutional buyers of fertilizers, metals and steel, construction materials, energy products, solid recovered fuel (SRF/RDF), and elemental sulphur across the MENA region.',
  foundingDate: '2014',
  foundingLocation: {
    '@type': 'Place',
    name: 'Amman, Jordan',
  },
  numberOfEmployees: {
    '@type': 'QuantitativeValue',
    minValue: 10,
    maxValue: 49,
  },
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
      areaServed: [
        'JO', 'SA', 'EG', 'AE', 'IQ', 'KW', 'LY', 'MA',
        'DZ', 'TN', 'LB',
      ],
    },
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: '+962-79-656-4791',
      email: 'info@trilogytradingllc.com',
      availableLanguage: ['English', 'Arabic'],
    },
  ],
  email: 'info@trilogytradingllc.com',
  telephone: '+962-79-656-4791',
  areaServed: [
    {
      '@type': 'Place',
      name: 'MENA Region',
      description:
        'Middle East and North Africa including Jordan, Saudi Arabia, Egypt, UAE, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon',
    },
  ],
  // sameAs: cross-platform entity linking — the single most important GEO property.
  // Add/verify each URL once the profiles are live or confirmed.
  sameAs: [
    'https://www.linkedin.com/company/trilogy-trading-llc',
    // Add these once the external profiles are created:
    // 'https://www.wikidata.org/wiki/[QID]',        ← Create at wikidata.org/wiki/Special:NewItem
    // 'https://www.crunchbase.com/organization/trilogy-trading-llc',  ← Create free Crunchbase profile
    // 'https://www.facebook.com/trilogytradingllc',
    // 'https://twitter.com/trilogytradingllc',
    // 'https://www.youtube.com/@trilogytradingllc',
  ],
  hasCredential: [
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'ISO 9001:2015 Quality Management System Certification',
      credentialCategory: 'Quality Certification',
      recognizedBy: {
        '@type': 'Organization',
        name: 'International Organization for Standardization',
        url: 'https://www.iso.org',
      },
    },
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'SGS Inspection Certification',
      credentialCategory: 'Trade Inspection',
      recognizedBy: {
        '@type': 'Organization',
        name: 'SGS',
        url: 'https://www.sgs.com',
      },
    },
    {
      '@type': 'EducationalOccupationalCredential',
      name: 'Intertek Testing Certification',
      credentialCategory: 'Trade Inspection',
      recognizedBy: {
        '@type': 'Organization',
        name: 'Intertek',
        url: 'https://www.intertek.com',
      },
    },
  ],
  knowsAbout: [
    'Commodity Trading',
    'Fertilizer Trading',
    'Metals and Steel Trading',
    'Energy Products Trading',
    'Construction Materials Supply',
    'Solid Recovered Fuel (SRF)',
    'Elemental Sulphur',
    'Trade Finance',
    'Letters of Credit',
    'MENA Markets',
    'Incoterms 2020',
  ],
  slogan: 'Trusted B2B Commodity Trading for MENA Markets',
  naics: '424690', // Other Chemical and Allied Products Merchant Wholesalers
  isicV4: '4620',  // Wholesale of agricultural raw materials and live animals (proxy)
}

// ---------------------------------------------------------------------------
// 2. LOCAL BUSINESS SCHEMA — Homepage / Contact page
//    Combines location-specific signals with the Organization for local SEO
//    and AI geo-awareness.
// ---------------------------------------------------------------------------

export const localBusinessSchema = {
  '@context': 'https://schema.org',
  '@type': ['LocalBusiness', 'Organization'],
  '@id': `${BASE_URL}/#local-business`,
  name: 'Trilogy Supplies Commercial Agencies Trading LLC',
  alternateName: 'Trilogy Trading LLC',
  url: BASE_URL,
  logo: LOGO_URL,
  image: `${BASE_URL}/hero/ship-side.webp`,
  description:
    'B2B commodity brokerage in Amman, Jordan connecting verified suppliers with MENA buyers of fertilizers, metals, energy products, and construction materials. Established 2014. ISO 9001:2015 certified.',
  telephone: '+962-79-656-4791',
  email: 'info@trilogytradingllc.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Wasfi Al Tal Street',
    addressLocality: 'Amman',
    addressCountry: 'JO',
    addressRegion: 'Amman Governorate',
  },
  geo: {
    '@type': 'GeoCoordinates',
    // Wasfi Al Tal Street (Gardens Street), Amman, Jordan approximate coords.
    // Replace with exact pin if available.
    latitude: 31.9665,
    longitude: 35.8695,
  },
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
  priceRange: '$$$$',
  areaServed: [
    'Jordan', 'Saudi Arabia', 'Egypt', 'United Arab Emirates',
    'Iraq', 'Kuwait', 'Libya', 'Morocco', 'Algeria', 'Tunisia', 'Lebanon',
  ],
  sameAs: [
    'https://www.linkedin.com/company/trilogy-trading-llc',
  ],
}

// ---------------------------------------------------------------------------
// 3. WEBSITE + SEARCHACTION SCHEMA — Homepage
//    Enables Sitelinks Search Box in Google Search and signals site structure
//    to AI crawlers.
// ---------------------------------------------------------------------------

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${BASE_URL}/#website`,
  name: 'Trilogy Trading LLC',
  alternateName: 'Trilogy Supplies Commercial Agencies Trading LLC',
  url: BASE_URL,
  description:
    'Official website of Trilogy Supplies Commercial Agencies Trading LLC — B2B commodity trading for MENA markets.',
  publisher: {
    '@id': `${BASE_URL}/#organization`,
  },
  inLanguage: ['en', 'ar'],
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/products?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
}

// ---------------------------------------------------------------------------
// 4. PRODUCT SCHEMAS — one per category page
//    Each product is typed as Product with an Offer for B2B enquiry.
//    The offer uses "InStock" availability and omits price (negotiated B2B).
// ---------------------------------------------------------------------------

const makeOffer = (minOrder: string, currency = 'USD') => ({
  '@type': 'Offer',
  priceCurrency: currency,
  availability: 'https://schema.org/InStock',
  itemCondition: 'https://schema.org/NewCondition',
  seller: {
    '@id': `${BASE_URL}/#organization`,
  },
  description: `Minimum order: ${minOrder}. Price on request — contact for quote.`,
  priceSpecification: {
    '@type': 'PriceSpecification',
    priceCurrency: currency,
    description: 'Price on request (B2B). Contact for quotation.',
  },
})

export const productSchemas = {

  // ── 4a. Fertilizers ───────────────────────────────────────────────────────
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
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
    category: 'Agricultural Fertilizers',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Urea Grade',          value: '46%N Prilled / Granular' },
      { '@type': 'PropertyValue', name: 'DAP Grade',           value: '18-46-0' },
      { '@type': 'PropertyValue', name: 'MAP Grade',           value: '12-61-0' },
      { '@type': 'PropertyValue', name: 'Ammonium Sulphate',   value: '21%N' },
      { '@type': 'PropertyValue', name: 'Origins',             value: 'Jordan, Egypt, Syria' },
      { '@type': 'PropertyValue', name: 'Incoterms',           value: 'FOB, CIF, CFR' },
      { '@type': 'PropertyValue', name: 'Inspection',          value: 'SGS / Bureau Veritas' },
      { '@type': 'PropertyValue', name: 'Minimum Order',       value: '500 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',           value: '15–30 days' },
    ],
    offers: makeOffer('500 MT'),
    isSimilarTo: [
      { '@type': 'Product', name: 'Urea Fertilizer 46%N' },
      { '@type': 'Product', name: 'Diammonium Phosphate DAP' },
    ],
  },

  // ── 4b. Metals & Steel ────────────────────────────────────────────────────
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
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
    category: 'Metals and Steel',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Hot Rolled Coil/Plate Thickness', value: '0.8–25 mm' },
      { '@type': 'PropertyValue', name: 'Cold Rolled Coil Thickness',      value: '0.30–2.60 mm' },
      { '@type': 'PropertyValue', name: 'Wire Rod Diameter',               value: '5.5–25 mm' },
      { '@type': 'PropertyValue', name: 'Rebar Diameter',                  value: '6–50 mm' },
      { '@type': 'PropertyValue', name: 'H-Beam Size Range',               value: '100×100 – 900×300 mm' },
      { '@type': 'PropertyValue', name: 'Standards',                        value: 'GB, JIS, ASTM' },
      { '@type': 'PropertyValue', name: 'Origin',                           value: 'China (certified mills)' },
      { '@type': 'PropertyValue', name: 'Incoterms',                        value: 'FOB, CIF, CFR, EXW' },
      { '@type': 'PropertyValue', name: 'Inspection',                       value: 'SGS / Bureau Veritas' },
      { '@type': 'PropertyValue', name: 'Minimum Order',                    value: '100 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',                        value: '20–40 days' },
    ],
    offers: makeOffer('100 MT'),
  },

  // ── 4c. Construction Materials ────────────────────────────────────────────
  construction: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/construction#product`,
    name: 'Construction Materials — Cement OPC/SRC, Pozzolana, Steel Pipes',
    description:
      'Standard and specialty building materials for civil engineering and commercial development. Products: Cement OPC 42.5/52.5, Sulphate Resistant Cement (SRC), White Cement, Construction Pozzolana, and Steel Pipes. Origins include Jordan, Saudi Arabia, and Egypt. CPT/DAP/FOB terms.',
    url: `${BASE_URL}/products/construction`,
    image: [
      `${BASE_URL}/pozzolana/pozzolana-1.webp`,
      `${BASE_URL}/product-construction.webp`,
    ],
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
    category: 'Construction Materials',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Cement Grade',   value: 'OPC 42.5 / OPC 52.5 / SRC / White' },
      { '@type': 'PropertyValue', name: 'Pozzolana Type', value: 'Construction Pozzolana (volcanic)' },
      { '@type': 'PropertyValue', name: 'Origins',        value: 'Jordan, Saudi Arabia, Egypt' },
      { '@type': 'PropertyValue', name: 'Incoterms',      value: 'CPT, DAP, FOB' },
      { '@type': 'PropertyValue', name: 'Inspection',     value: 'Local Lab / SGS' },
      { '@type': 'PropertyValue', name: 'Minimum Order',  value: '1,000 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',      value: '7–15 days' },
    ],
    offers: makeOffer('1,000 MT'),
  },

  // ── 4d. Energy Products ───────────────────────────────────────────────────
  energy: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/energy#product`,
    name: 'Energy Products — Gas Oil EN590, Diesel, Fuel Oil, LPG, Bitumen',
    description:
      'Refined petroleum products and industrial fuels meeting international environmental standards. Products: Gas Oil 0.1% (Low Sulphur), Diesel EN590, Fuel Oil 180/380 CST, LPG (Propane/Butane), and Bitumen 60/70. Sourced from UAE, Iraq, Oman, and Kazakhstan. Inspection by Saybolt/SGS.',
    url: `${BASE_URL}/products/energy`,
    image: [
      `${BASE_URL}/product-energy.webp`,
    ],
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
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

  // ── 4e. SRF / RDF ─────────────────────────────────────────────────────────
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
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
    category: 'Alternative Fuels / Solid Recovered Fuel',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Certification',        value: 'EN 15359' },
      { '@type': 'PropertyValue', name: 'Net Calorific Value',  value: '17.1 MJ/kg' },
      { '@type': 'PropertyValue', name: 'Gross Calorific Value',value: '18.9 MJ/kg' },
      { '@type': 'PropertyValue', name: 'Chlorine Content',     value: '0.11%' },
      { '@type': 'PropertyValue', name: 'Biomass Fraction',     value: '64.4%' },
      { '@type': 'PropertyValue', name: 'Ash Content',          value: '5.4%' },
      { '@type': 'PropertyValue', name: 'Moisture',             value: '10.9%' },
      { '@type': 'PropertyValue', name: 'CO2 Reduction vs Coal',value: '~40%' },
      { '@type': 'PropertyValue', name: 'Origins',              value: 'UK, Europe, Turkey' },
      { '@type': 'PropertyValue', name: 'Incoterms',            value: 'CIF, CFR, DAP' },
      { '@type': 'PropertyValue', name: 'Inspection',           value: 'UKAS / ISO 17025' },
      { '@type': 'PropertyValue', name: 'Minimum Order',        value: '500 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',            value: '14–30 days' },
    ],
    offers: makeOffer('500 MT'),
    subjectOf: {
      '@type': 'CreativeWork',
      name: 'EN 15359 Solid Recovered Fuel Standard',
      url: 'https://www.en-standard.eu/csn-en-15359-solid-recovered-fuels-specifications-and-classes/',
    },
  },

  // ── 4f. Sulphur ───────────────────────────────────────────────────────────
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
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
    category: 'Industrial Chemicals / Elemental Sulphur',
    countryOfOrigin: {
      '@type': 'Country',
      name: 'Iraq',
    },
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

  // ── 4g. Silica Sand ───────────────────────────────────────────────────────
  silica: {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/silica#product`,
    name: 'Silica Sand — High-Purity SiO₂ for Glass, Foundry, Frac Sand & Filtration',
    description:
      'High-purity silica sand (silicon dioxide, SiO₂) graded from Special Grade (SiO₂ 99.5%+, Fe₂O₃ ≤0.05%) to Grade-3. Particle sizes from 30 µm to 12,000 µm. Used in glass manufacturing, foundry casting, water filtration, ceramics and refractories, paints and coatings, construction, abrasives, and oil & gas frac sand. Inspection by SGS/Intertek, FOB Aqaba.',
    url: `${BASE_URL}/products/silica`,
    image: [
      `${BASE_URL}/hero/mining.webp`,
    ],
    brand: {
      '@type': 'Brand',
      name: 'Trilogy Trading LLC',
    },
    manufacturer: {
      '@id': `${BASE_URL}/#organization`,
    },
    category: 'Industrial Minerals / Silica Sand',
    material: 'Silicon Dioxide (SiO₂)',
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'SiO₂ Purity (Special Grade)', value: '99.5%+' },
      { '@type': 'PropertyValue', name: 'Fe₂O₃ (Special Grade)',       value: '≤ 0.05%' },
      { '@type': 'PropertyValue', name: 'Grades',                       value: 'Special, Grade-1, Grade-2, Grade-3' },
      { '@type': 'PropertyValue', name: 'Particle Size Range',          value: '30 – 12,000 µm' },
      { '@type': 'PropertyValue', name: 'Origin',                       value: 'Jordan (Aqaba)' },
      { '@type': 'PropertyValue', name: 'Incoterms',                    value: 'FOB Aqaba, CIF, CFR' },
      { '@type': 'PropertyValue', name: 'Inspection',                   value: 'SGS / Intertek' },
      { '@type': 'PropertyValue', name: 'Minimum Order',                value: '1,000 MT' },
      { '@type': 'PropertyValue', name: 'Lead Time',                    value: '15–30 days' },
    ],
    offers: makeOffer('1,000 MT'),
    isSimilarTo: [
      { '@type': 'Product', name: 'Glass Grade Silica Sand' },
      { '@type': 'Product', name: 'Frac Sand Proppant' },
    ],
  },
}

// ---------------------------------------------------------------------------
// 5. BREADCRUMB LIST SCHEMAS — one per product category page
// ---------------------------------------------------------------------------

const makeBreadcrumb = (productName: string, productSlug: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: BASE_URL,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Products',
      item: `${BASE_URL}/products`,
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: productName,
      item: `${BASE_URL}/products/${productSlug}`,
    },
  ],
})

export const breadcrumbSchemas = {
  fertilizers:  makeBreadcrumb('Fertilizers', 'fertilizers'),
  metals:       makeBreadcrumb('Metals & Steel', 'metals'),
  construction: makeBreadcrumb('Construction Materials', 'construction'),
  energy:       makeBreadcrumb('Energy Products', 'energy'),
  srf:          makeBreadcrumb('Solid Recovered Fuel (SRF)', 'srf'),
  sulphur:      makeBreadcrumb('Sulphur', 'sulphur'),
  silica:       makeBreadcrumb('Silica Sand', 'silica'),
  // Generic breadcrumbs for non-product pages
  services: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',     item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Services', item: `${BASE_URL}/services` },
    ],
  },
  markets: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',    item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Markets', item: `${BASE_URL}/markets` },
    ],
  },
  about: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',  item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'About', item: `${BASE_URL}/about` },
    ],
  },
  contact: {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',    item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${BASE_URL}/contact` },
    ],
  },
}

// ---------------------------------------------------------------------------
// 6. FAQ PAGE SCHEMA — About / Contact page
//    Note: Since Aug 2023 Google restricts FAQPage rich results to government
//    and health authority sites only. For Trilogy, this schema provides no
//    Google rich result benefit but DOES help AI models (ChatGPT, Perplexity,
//    Claude) understand the Q&A structure and cite the answers.
// ---------------------------------------------------------------------------

export const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${BASE_URL}/contact#faq`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What products does Trilogy Trading supply?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading supplies six commodity categories: agricultural fertilizers (Urea 46%N, DAP, MAP, NPK Blends, Ammonium Sulphate), metals and steel (HR coil/plate, cold rolled, galvanized, PPGI, wire rod, rebar, H-beam), construction materials (OPC/SRC cement, pozzolana, steel pipes), energy products (Gas Oil EN590, diesel, fuel oil, LPG, bitumen), solid recovered fuel (SRF/RDF — EN 15359 certified), and elemental sulphur (99.5%+ purity, Iraqi origin, FOB Basrah).',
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
      name: 'What is the minimum order quantity for fertilizers?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The minimum order quantity for fertilizers is 500 metric tonnes (MT). Typical delivery lead time is 15–30 days from contract confirmation. FOB, CIF, and CFR Incoterms are available.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is Solid Recovered Fuel (SRF) and what industries use it?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Solid Recovered Fuel (SRF), also known as Refuse Derived Fuel (RDF), is a high-calorific fuel produced from non-hazardous waste and certified to EN 15359 standard. With a Net Calorific Value of 17.1 MJ/kg and a biomass fraction of 64.4%, it produces approximately 40% fewer CO₂ emissions than coal. It is primarily used in cement kilns, power plants, and heavy industrial furnaces as a coal substitute.',
      },
    },
    {
      '@type': 'Question',
      name: 'Where is Trilogy Trading LLC located?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Supplies Commercial Agencies Trading LLC is located on Wasfi Al Tal Street, Amman, Jordan. You can reach the team by phone at +962 79 656 4791, +962 79 687 2273, or +962 79 900 3707, or by email at info@trilogytradingllc.com.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long has Trilogy Trading been in business?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading was established in 2014 and has over 10 years of experience in B2B commodity brokerage across MENA markets. The company operates across 20 active markets and has facilitated 50+ verified transactions.',
      },
    },
    {
      '@type': 'Question',
      name: 'What Incoterms does Trilogy Trading use?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading transacts under Incoterms 2020. Available terms vary by product: FOB (Free On Board), CIF (Cost Insurance Freight), CFR (Cost and Freight), CPT (Carriage Paid To), DAP (Delivered At Place), and EXW (Ex Works) are all used depending on the commodity and the buyer\'s preference.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can Trilogy Trading arrange logistics to landlocked MENA countries?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Trilogy Trading provides end-to-end freight management including FCL/LCL containers, bulk cargo, break-bulk, and multimodal transport solutions. The team can arrange delivery to any MENA port and onward inland transport.',
      },
    },
    // ── Buyer-search-targeted Q&As (AEO/GEO) ───────────────────────────────
    {
      '@type': 'Question',
      name: 'What is DAP 18-46-0 fertilizer?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'DAP (Diammonium Phosphate) 18-46-0 is a high-analysis phosphate fertilizer containing 18% nitrogen and 46% P2O5. Trilogy Trading supplies DAP 18-46-0 sourced from GNFC and JPMC to buyers across MENA and global markets.',
      },
    },
    {
      '@type': 'Question',
      name: 'Where can I buy rock phosphate in bulk?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading LLC supplies rock phosphate in grades 73/75 BPL, 70-72% BPL, and 64-62% BPL in bulk quantities. We source from Jordan Phosphate Mines Company (JPMC) and GNFC for global delivery.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is pozzolana volcanic tuff used for?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Pozzolana volcanic tuff is a natural cement additive used in construction. Trilogy Trading sources natural pozzolana from Mafraq, Jordan with 14 certified parameters per NARC COA reference F18/12/12.',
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
  ],
}

// ---------------------------------------------------------------------------
// 6b. HOME FAQ SCHEMA — Homepage only
//     Subset of faqSchema targeting the highest-volume buyer searches.
//     Injected on '/' so AI models can answer product discovery questions
//     from the homepage context alone.
// ---------------------------------------------------------------------------

export const homeFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${BASE_URL}/#faq`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What commodities does Trilogy Trading supply?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Supplies Commercial Agencies Trading LLC supplies six commodity categories to B2B buyers across MENA: agricultural fertilizers (Urea 46%N prilled/granular, DAP 18-46-0, MAP 12-61-0, NPK blends, Ammonium Sulphate 21%N), metals and steel (HR coil, cold rolled, galvanized, rebar, H-beam), construction materials (OPC/SRC cement, pozzolana, ceramics), energy products (Gas Oil EN590, fuel oil, jet fuel, LPG), solid recovered fuel (SRF/RDF, EN 15359 certified, NCV 17.1 MJ/kg), and elemental sulphur (99.5%+ purity, Iraqi/Middle Eastern origin).',
      },
    },
    {
      '@type': 'Question',
      name: 'What trade finance terms does Trilogy Trading accept?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading supports Letters of Credit (LC at sight and deferred), Standby Letters of Credit (SBLC), and documentary collection under UCP 600. Payment is coordinated through MENA correspondent banks. Trade terms available under Incoterms 2020: FOB, CIF, CFR, DAP, and DDP.',
      },
    },
    {
      '@type': 'Question',
      name: 'Which countries does Trilogy Trading serve?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Trilogy Trading serves institutional buyers across 11 active MENA markets: Jordan, Saudi Arabia, Egypt, United Arab Emirates, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon. The company is headquartered in Amman, Jordan, established 2014.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does Trilogy Trading ensure commodity quality?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Every shipment undergoes third-party inspection by SGS or Intertek at point of loading. Trilogy Trading holds ISO 9001:2015 Quality Management System certification. All fertilizers include Certificate of Analysis (CoA), MSDS, and phytosanitary certificates where applicable. Steel products comply with GB, JIS, or ASTM standards as specified by the buyer.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the minimum order quantity for commodity purchases from Trilogy Trading?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Minimum order quantities: agricultural fertilizers (Urea, DAP, MAP) from 500 metric tonnes; metals and steel from 25 metric tonnes; construction materials (cement) from 500 metric tonnes; energy products from 500,000 litres; SRF (solid recovered fuel) from 1,000 metric tonnes; elemental sulphur from 500 metric tonnes. Smaller trial quantities may be available subject to prior arrangement.',
      },
    },
    {
      '@type': 'Question',
      name: 'How do I request a commodity price quotation from Trilogy Trading?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Submit an RFQ through the contact form at trilogytradingllc.com/contact or email info@trilogytradingllc.com. Include commodity type, required grade/specification, quantity in metric tonnes, destination port, and preferred Incoterms. Trilogy Trading responds within 24 business hours with indicative pricing, availability, and shipping schedule.',
      },
    },
  ],
}

// ---------------------------------------------------------------------------
// 7. SPEAKABLE SCHEMA EXTENSION
//    Added to Article/WebPage schemas to mark content sections suitable for
//    AI assistant reading and voice interfaces. Highly underused — a direct
//    AI discoverability signal.
// ---------------------------------------------------------------------------

export const speakableForHomepage = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${BASE_URL}/#webpage`,
  url: BASE_URL,
  name: 'Trilogy Trading LLC — Trusted B2B Commodity Trading for MENA Markets',
  description:
    'Trilogy Supplies Commercial Agencies Trading LLC connects MENA buyers with verified global suppliers of fertilizers, metals, energy products, construction materials, SRF/RDF, and sulphur.',
  isPartOf: {
    '@id': `${BASE_URL}/#website`,
  },
  about: {
    '@id': `${BASE_URL}/#organization`,
  },
  speakable: {
    '@type': 'SpeakableSpecification',
    cssSelector: [
      '.hero-headline',
      '.company-description',
      '.product-categories',
      '.stats-section',
      'h1',
      'h2',
      '[data-speakable]',
    ],
  },
  inLanguage: 'en',
}

// ---------------------------------------------------------------------------
// 8. SERVICE SCHEMAS — each service as an OfferCatalog entry
// ---------------------------------------------------------------------------

export const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${BASE_URL}/services#service`,
  name: 'B2B Commodity Trading Services — Trilogy Trading LLC',
  url: `${BASE_URL}/services`,
  description:
    'Comprehensive B2B commodity trading services for MENA buyers including global sourcing, trade finance (LC/SBLC), logistics and shipping, quality assurance (SGS/Intertek), market intelligence, and commercial agency representation.',
  provider: {
    '@id': `${BASE_URL}/#organization`,
  },
  areaServed: [
    'Jordan', 'Saudi Arabia', 'Egypt', 'United Arab Emirates',
    'Iraq', 'Kuwait', 'Libya', 'Morocco',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Trilogy Trading Services',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Global Sourcing',
          description:
            'Strategic procurement from verified suppliers across Asia, Europe, and the Americas ensuring competitive pricing and consistent quality.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Logistics & Shipping',
          description:
            'End-to-end freight management including FCL/LCL containers, bulk cargo, break-bulk, and multimodal solutions to any MENA port.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'FinancialProduct',
          name: 'Trade Finance — LC / SBLC',
          description:
            'Structured Letter of Credit (LC), Standby Letter of Credit (SBLC), and documentary collection solutions under UCP 600 and Incoterms 2020.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Quality Assurance',
          description:
            'Third-party inspection and SGS/Intertek certified testing at origin and destination to guarantee specification compliance.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Market Intelligence',
          description:
            'Real-time commodity price tracking, demand forecasting, and strategic advisory for MENA market entry.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Agency Representation',
          description:
            'Exclusive commercial agency services connecting international manufacturers with regional distributors and government tenders.',
        },
      },
    ],
  },
}

// ---------------------------------------------------------------------------
// 9. PER-PRODUCT FAQ SCHEMAS
//    Placed directly on each product sub-page so AI models can cite product-
//    specific answers (MOQ, specs, payment, Incoterms) from the page itself.
// ---------------------------------------------------------------------------

export const productFaqSchemas = {

  fertilizers: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/fertilizers#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What fertilizers does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies Urea 46%N (prilled and granular), DAP 18-46-0, MAP 12-61-0, custom NPK blends, and Ammonium Sulphate 21%N. All products are sourced from certified producers in Jordan, Egypt, Russia, and Morocco, inspected by SGS or Bureau Veritas.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the minimum order quantity for fertilizers?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The minimum order quantity for fertilizers is 500 metric tonnes (MT). Delivery lead time is typically 15–30 days from contract confirmation. FOB, CIF, and CFR Incoterms are available.',
        },
      },
      {
        '@type': 'Question',
        name: 'What payment terms are available for fertilizer purchases?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Fertilizer purchases are settled via Letter of Credit (LC at sight), Standby Letter of Credit (SBLC), or Telegraphic Transfer (TT), under UCP 600 banking rules. Price is confirmed at time of contract in USD.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which MENA countries receive fertilizer shipments from Trilogy Trading?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading delivers fertilizers to Jordan, Saudi Arabia, Egypt, UAE, Iraq, Kuwait, Libya, Morocco, Algeria, Tunisia, and Lebanon. Multimodal delivery to landlocked destinations is also available on request.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is urea 46% N fertilizer?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Urea 46%N is the most concentrated solid nitrogen fertilizer, containing 46% nitrogen. It is available in prilled and granular forms. Trilogy Trading supplies urea sourced from Jordan, Russia, and Egypt, delivered CIF or FOB to MENA ports.',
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
        name: 'What steel and metal products does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies hot-rolled coil/plate (0.8–25 mm), cold-rolled coil (0.30–2.60 mm), galvanized and aluzinc coil, PPGI/PPGL colour coated steel, wire rod (5.5–25 mm), deformed rebar (6–50 mm), H-beam (100×100–900×300 mm), steel angle, and channel. Origin: certified Chinese mills to GB, JIS, and ASTM standards.',
        },
      },
      {
        '@type': 'Question',
        name: 'What quality standards do your steel products meet?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'All steel products are sourced from mills certified to GB (Chinese National Standard), JIS (Japanese Industrial Standard), and ASTM (American Society for Testing and Materials) standards. Each shipment is accompanied by a Mill Test Certificate and can be independently inspected by SGS or Bureau Veritas at origin.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the minimum order quantity for steel products?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The minimum order quantity for steel and metals is 100 metric tonnes (MT). Delivery lead time is 20–40 days. Available Incoterms: FOB, CIF, CFR, and EXW.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can Trilogy Trading supply rebar to GCC construction standards?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Trilogy Trading supplies deformed rebar (6–50 mm diameter) to ASTM A615, BS 4449, and SASO standards, certified for use in GCC infrastructure and building projects. Mill Test Certificates and third-party inspection by SGS are included.',
        },
      },
    ],
  },

  construction: {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${BASE_URL}/products/construction#faq`,
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What construction materials does Trilogy Trading supply?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading supplies Portland cement OPC 42.5 and OPC 52.5, Sulphate Resistant Cement (SRC), White Cement, construction pozzolana (volcanic tuff from Mafraq, Jordan), and steel pipes. Available in 50 kg bags and bulk. Incoterms: CPT, DAP, FOB.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the difference between OPC 42.5 and OPC 52.5 cement?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'OPC 42.5 (Ordinary Portland Cement) reaches a compressive strength of 42.5 MPa at 28 days — suitable for standard construction. OPC 52.5 reaches 52.5 MPa and is used in high-strength structures, precast elements, and fast-track construction. Trilogy Trading supplies both grades from Jordanian, Saudi, and Egyptian producers.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is pozzolana and why is it used in cement?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Pozzolana is a natural volcanic ash that reacts with calcium hydroxide to form cementitious compounds. It improves concrete durability, reduces permeability, and lowers heat of hydration. Trilogy Trading sources natural pozzolana from Mafraq, Jordan, certified to 14 parameters per NARC COA reference F18/12/12.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the minimum order quantity for cement?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'The minimum order quantity for cement is 1,000 metric tonnes (MT). Delivery lead time is 7–15 days. Available in 50 kg bags, 1 MT big bags, and bulk vessel. Incoterms CPT, DAP, and FOB.',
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
          text: 'Trilogy Trading\'s Gas Oil has a maximum sulphur content of 0.1% (1,000 ppm), meeting the EN590 Low Sulphur Diesel standard. Ultra-low sulphur grades (10 ppm) are available on request from select Middle East origins.',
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
        name: 'What is the calorific value of Trilogy Trading\'s SRF?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Trilogy Trading\'s SRF has a Net Calorific Value (NCV) of 17.1 MJ/kg and a Gross Calorific Value (GCV) of 18.9 MJ/kg. Chlorine content is 0.11%, biomass fraction 64.4%, ash 5.4%, and moisture 10.9%. These figures are certified under UKAS-accredited ISO 17025 laboratory testing.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is Trilogy Trading\'s SRF certified to EN 15359?',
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
        name: 'What is the purity of Trilogy Trading\'s elemental sulphur?',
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
          text: 'Trilogy Trading supplies silica sand in a continuous particle size range from 30 µm (ultra-fine) up to 12,000 µm (gravel), sieved and graded to the customer\'s specification for glass, foundry, filtration, frac sand, and construction applications.',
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
      {
        '@type': 'Question',
        name: 'What is frac sand and does Trilogy Trading supply it?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Frac sand is a high-crush-strength silica sand used as a proppant in hydraulic fracturing to hold rock fractures open under reservoir pressure. Trilogy Trading supplies frac sand grades within its silica sand range, with particle sizes and crush resistance matched to oil & gas requirements.',
        },
      },
    ],
  },
}

// ---------------------------------------------------------------------------
// 10. SPEAKABLE SCHEMA — per product page
//     Marks key descriptive content for AI assistant extraction and voice interfaces.
// ---------------------------------------------------------------------------

function makeProductSpeakable(productPath: string, productId: string) {
  return {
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
  }
}

export const productSpeakableSchemas = {
  fertilizers:  makeProductSpeakable('/products/fertilizers',  'fertilizers'),
  metals:       makeProductSpeakable('/products/metals',       'metals'),
  construction: makeProductSpeakable('/products/construction', 'construction'),
  energy:       makeProductSpeakable('/products/energy',       'energy'),
  srf:          makeProductSpeakable('/products/srf',          'srf'),
  sulphur:      makeProductSpeakable('/products/sulphur',      'sulphur'),
  silica:       makeProductSpeakable('/products/silica',       'silica'),
}

// ---------------------------------------------------------------------------
// HELPERS — serialise any schema object to an injectable <script> tag string
// ---------------------------------------------------------------------------

/** Returns the raw JSON string for a given schema object. */
export function toJsonLd(schema: object): string {
  return JSON.stringify(schema, null, 2)
}

/**
 * Returns a complete <script type="application/ld+json"> HTML string.
 * Safe to inject via dangerouslySetInnerHTML or a Helmet component.
 */
export function toScriptTag(schema: object): string {
  return `<script type="application/ld+json">\n${toJsonLd(schema)}\n</script>`
}

// ---------------------------------------------------------------------------
// PAGE-LEVEL SCHEMA BUNDLES
// Each key corresponds to a route. Import and inject the matching array.
// ---------------------------------------------------------------------------

export const pageSchemas: Record<string, object[]> = {
  '/': [
    organizationSchema,
    localBusinessSchema,
    websiteSchema,
    speakableForHomepage,
    homeFaqSchema,
  ],
  '/products': [
    breadcrumbSchemas.services, // intentional: Products page gets its own crumb below
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home',     item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: 'Products', item: `${BASE_URL}/products` },
      ],
    },
  ],
  '/products/fertilizers':  [productSchemas.fertilizers,  breadcrumbSchemas.fertilizers,  productFaqSchemas.fertilizers,  productSpeakableSchemas.fertilizers],
  '/products/metals':       [productSchemas.metals,        breadcrumbSchemas.metals,        productFaqSchemas.metals,        productSpeakableSchemas.metals],
  '/products/construction': [productSchemas.construction,  breadcrumbSchemas.construction,  productFaqSchemas.construction,  productSpeakableSchemas.construction],
  '/products/energy':       [productSchemas.energy,        breadcrumbSchemas.energy,        productFaqSchemas.energy,        productSpeakableSchemas.energy],
  '/products/srf':          [productSchemas.srf,           breadcrumbSchemas.srf,           productFaqSchemas.srf,           productSpeakableSchemas.srf],
  '/products/sulphur':      [productSchemas.sulphur,       breadcrumbSchemas.sulphur,       productFaqSchemas.sulphur,       productSpeakableSchemas.sulphur],
  '/products/silica':       [productSchemas.silica,        breadcrumbSchemas.silica,        productFaqSchemas.silica,        productSpeakableSchemas.silica],
  '/projects': [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${BASE_URL}/projects#webpage`,
      url: `${BASE_URL}/projects`,
      name: 'EPC+F & BOT Strategic Projects | Trilogy Trading LLC',
      description:
        'Trilogy Trading LLC delivers integrated EPC+F and BOT project solutions across energy, water, infrastructure, telecom, and reconstruction in the Middle East, Africa, and global markets.',
      isPartOf: { '@id': `${BASE_URL}/#website` },
      about: { '@id': `${BASE_URL}/#organization` },
      inLanguage: 'en',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home',     item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${BASE_URL}/projects` },
      ],
    },
  ],
  '/services':              [serviceSchema,                breadcrumbSchemas.services],
  '/markets':               [breadcrumbSchemas.markets],
  '/about':                 [organizationSchema,           breadcrumbSchemas.about],
  '/contact':               [faqSchema,                    localBusinessSchema, breadcrumbSchemas.contact],
}
