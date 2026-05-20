// ─── Site metadata ───────────────────────────────────────
export const SITE = {
  name: 'Trilogy Supplies Commercial Agencies Trading LLC',
  tagline: 'Trusted B2B Commodity Trading for MENA Markets',
  email: 'info@trilogytradingllc.com',
  phone: '+962796564791',
  phones: ['+962796564791', '+962796872273', '+962799003707'],
  address: 'Amman, Jordan',
  linkedin: 'https://linkedin.com/company/trilogy-trading',
}

// ─── Navigation links ────────────────────────────────────
export const NAV_LINKS = [
  { label: 'Home',     href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Markets',  href: '/markets' },
  { label: 'Blog',     href: '/blog' },
  { label: 'About',    href: '/about' },
  { label: 'Contact',  href: '/contact' },
]

// ─── Products data ────────────────────────────────────────
export const PRODUCT_CATEGORIES = [
  {
    id: 'fertilizers',
    icon: '🌱',
    title: 'Fertilizers',
    subtitle: 'Crop nutrition solutions',
    items: ['Urea (46%N)', 'DAP', 'MAP', 'NPK Blends', 'Ammonium Sulphate'],
    application: 'Agriculture' as const,
  },
  {
    id: 'metals',
    icon: '⚙️',
    title: 'Metals & Steel',
    subtitle: 'Chinese mill supply — GB/JIS/ASTM',
    items: ['HR Coil/Plate', 'Cold Rolled Coil', 'Galvanized/Aluzinc', 'PPGI/PPGL', 'Wire Rod', 'Deformed Bar', 'H-Beam', 'Angle & Channel'],
    application: 'Construction' as const,
  },
  {
    id: 'construction',
    icon: '🏗️',
    title: 'Construction Materials',
    subtitle: 'Quality infrastructure inputs',
    items: ['Cement (OPC / SRC)', 'Pozzolana', 'Ready Mix', 'Steel Pipes'],
    application: 'Construction' as const,
  },
  {
    id: 'energy',
    icon: '⚡',
    title: 'Energy Products',
    subtitle: 'Power & fuel solutions',
    items: ['Gas Oil 0.1%', 'Diesel', 'Fuel Oil', 'LPG'],
    application: 'Energy' as const,
  },
  {
    id: 'srf',
    icon: '⚡',
    title: 'Solid Recovered Fuel',
    subtitle: 'SRF / RDF — EN 15359',
    items: ['NCV 17.1 MJ/kg', 'Chlorine 0.11%', 'Biomass 64.4%', 'Ash 5.4%'],
    application: 'Energy' as const,
  },
  {
    id: 'sulphur',
    icon: '🟡',
    title: 'Sulphur',
    subtitle: 'Elemental — Iraqi origin',
    items: ['Purity 99.5%+', 'Granular / Lump', 'Powder 200 mesh', 'FOB Basrah'],
    application: 'Chemicals' as const,
  },
]

// ─── Services data ────────────────────────────────────────
export const SERVICES = [
  {
    id: 'sourcing',
    icon: '🌍',
    title: 'Global Sourcing',
    description:
      'Strategic procurement from verified suppliers across Asia, Europe, and the Americas ensuring competitive pricing and consistent quality.',
  },
  {
    id: 'logistics',
    icon: '🚢',
    title: 'Logistics & Shipping',
    description:
      'End-to-end freight management including FCL/LCL containers, bulk cargo, break-bulk, and multimodal solutions to any MENA port.',
  },
  {
    id: 'finance',
    icon: '📋',
    title: 'Trade Finance',
    description:
      'Structured LC, SBLC, and documentary collection solutions to de-risk cross-border transactions for buyers and sellers.',
  },
  {
    id: 'quality',
    icon: '🔬',
    title: 'Quality Assurance',
    description:
      'Third-party inspection and SGS/Intertek certified testing at origin and destination to guarantee specification compliance.',
  },
  {
    id: 'intelligence',
    icon: '📊',
    title: 'Market Intelligence',
    description:
      'Real-time commodity price tracking, demand forecasting, and strategic advisory for MENA market entry.',
  },
  {
    id: 'agency',
    icon: '🤝',
    title: 'Agency Representation',
    description:
      'Exclusive commercial agency services connecting international manufacturers with regional distributors and government tenders.',
  },
]

// ─── Stats ────────────────────────────────────────────────
export const STATS = [
  { value: '15+', label: 'Years Experience' },
  { value: '40+', label: 'Countries Sourced' },
  { value: '500+', label: 'Projects Delivered' },
  { value: '98%', label: 'Client Satisfaction' },
]

export const MENA_MARKETS = [
  {
    id: 'jordan',
    name: 'Jordan',
    flag: 'JO',
    region: 'Levant',
    gdp: '$50B',
    population: '10M',
    keyProducts: ['Fertilizers', 'Cement', 'Steel Rebar', 'Fuel Oil'],
    highlight: 'Strategic Aqaba port hub for regional re-export. Strong infrastructure demand.',
    tradeVolume: 'High',
    currency: 'JOD',
    status: 'active',
  },
  {
    id: 'iraq',
    name: 'Iraq',
    flag: 'IQ',
    region: 'Gulf',
    gdp: '$264B',
    population: '42M',
    keyProducts: ['Steel Rebar', 'Cement', 'HDPE', 'NPK Blends'],
    highlight: 'Largest reconstruction market in MENA. Massive infrastructure pipeline through 2030.',
    tradeVolume: 'Very High',
    currency: 'IQD',
    status: 'active',
  },
  {
    id: 'saudi',
    name: 'Saudi Arabia',
    flag: 'SA',
    region: 'Gulf',
    gdp: '$1.1T',
    population: '36M',
    keyProducts: ['Petrochemicals', 'Steel', 'LPG'],
    highlight: 'Vision 2030 driving unprecedented demand for construction and industrial inputs.',
    tradeVolume: 'Very High',
    currency: 'SAR',
    status: 'active',
  },
  {
    id: 'egypt',
    name: 'Egypt',
    flag: 'EG',
    region: 'North Africa',
    gdp: '$476B',
    population: '104M',
    keyProducts: ['Urea', 'DAP', 'Gas Oil', 'Bitumen'],
    highlight: 'Largest Arab economy. Major agricultural buyer and energy transit corridor.',
    tradeVolume: 'High',
    currency: 'EGP',
    status: 'active',
  },
  {
    id: 'uae',
    name: 'UAE',
    flag: 'AE',
    region: 'Gulf',
    gdp: '$507B',
    population: '10M',
    keyProducts: ['Petrochemicals', 'Metals', 'Energy Products'],
    highlight: 'Regional trade and finance hub. Jebel Ali port as primary distribution gateway.',
    tradeVolume: 'High',
    currency: 'AED',
    status: 'active',
  },
  {
    id: 'libya',
    name: 'Libya',
    flag: 'LY',
    region: 'North Africa',
    gdp: '$53B',
    population: '7M',
    keyProducts: ['Cement', 'Steel Rebar', 'Fuel Oil', 'Construction Materials'],
    highlight: 'Post-conflict reconstruction creating significant demand for building materials.',
    tradeVolume: 'Medium',
    currency: 'LYD',
    status: 'emerging',
  },
  {
    id: 'algeria',
    name: 'Algeria',
    flag: 'DZ',
    region: 'North Africa',
    gdp: '$239B',
    population: '46M',
    keyProducts: ['Fertilizers', 'Steel'],
    highlight: 'Large domestic market with growing agricultural and infrastructure spend.',
    tradeVolume: 'Medium',
    currency: 'DZD',
    status: 'active',
  },
  {
    id: 'lebanon',
    name: 'Lebanon',
    flag: 'LB',
    region: 'Levant',
    gdp: '$23B',
    population: '5M',
    keyProducts: ['Fuel Oil', 'Gas Oil'],
    highlight: 'Port of Beirut as historic Levant gateway. Recovery-phase demand for essentials.',
    tradeVolume: 'Low',
    currency: 'LBP',
    status: 'emerging',
  },
  {
    id: 'tunisia',
    name: 'Tunisia',
    flag: 'TN',
    region: 'North Africa',
    gdp: '$46B',
    population: '12M',
    keyProducts: ['Fertilizers', 'Cement'],
    highlight: 'Active agricultural sector with strong fertilizer and crop protection demand.',
    tradeVolume: 'Medium',
    currency: 'TND',
    status: 'active',
  },
  {
    id: 'kuwait',
    name: 'Kuwait',
    flag: 'KW',
    region: 'Gulf',
    gdp: '$161B',
    population: '4.3M',
    keyProducts: ['Petrochemicals', 'Steel', 'Construction Materials'],
    highlight: 'Ongoing urban development projects sustaining demand for building materials.',
    tradeVolume: 'Medium',
    currency: 'KWD',
    status: 'active',
  },
]

export const siteData = { SITE, NAV_LINKS, PRODUCT_CATEGORIES, SERVICES, STATS, MENA_MARKETS };
