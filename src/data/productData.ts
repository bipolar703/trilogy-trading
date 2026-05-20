export interface ProductMeta {
  description: string;
  specs: string[];
  origin: string[];
  incoterms: string[];
  inspection: string;
  minOrder: string;
  leadTime: string;
  demand: number;
  accentRgb: string;
  sector: string;
  image?: string;
  images?: string[]; // multiple photos for carousel + gallery
}

export const PRODUCT_META: Record<string, ProductMeta> = {
  fertilizers: {
    description: 'Macro and micro crop nutrition formulations sourced from certified producers across Eastern Europe, Middle East, and SE Asia.',
    specs: ['Urea 46%N Prilled/Granular', 'DAP 18-46-0', 'MAP 12-61-0', 'NPK Blends Custom', 'Ammonium Sulphate 21%N'],
    origin: ['Jordan', 'Egypt', 'Syria'],
    incoterms: ['FOB', 'CIF', 'CFR'],
    inspection: 'SGS / Bureau Veritas',
    minOrder: '500 MT',
    leadTime: '15–30 days',
    demand: 92,
    accentRgb: '16,185,129',
    sector: 'Agriculture',
    image: '/fertilizers/fertilizers-1.webp',
    images: [
      '/fertilizers/fertilizers-1.webp',
      '/fertilizers/fertilizers-2.webp',
      '/fertilizers/fertilizers-3.webp',
      '/fertilizers/fertilizers-4.webp',
      '/fertilizers/fertilizers-5.webp',
      '/fertilizers/fertilizers-6.webp',
      '/fertilizers/fertilizers-7.webp',
      '/fertilizers/fertilizers-8.webp',
      '/fertilizers/fertilizers-9.webp',
    ],
  },
  metals: {
    description: 'Full-range structural and flat steel products — hot/cold rolled coils, galvanized sheet, PPGI, wire rod, deformed bar, H-beam, angle, and channel — sourced from certified Chinese mills to GB, JIS, and ASTM standards.',
    specs: [
      'Hot Rolled Coil/Sheet (0.8–25mm × 900–2000mm)',
      'Teardrop (Checkered) Coil/Sheet',
      'Hot Rolled Plate (6–100mm × 1000–4500mm × 2000–12000mm)',
      'Cold Rolled Coil/Sheet (0.30–2.60mm × 800–1500mm)',
      'Galvanized / Aluzinc Coil & Sheet (0.11–6mm × 750–1500mm)',
      'PPGI / PPGL (0.10–2.0mm × 750–1500mm)',
      'Wire Rod (5.5–25mm)',
      'Deformed Bar / Rebar (6–50mm × 6000–12000mm)',
      'H-Beam (100×100 – 900×300mm) — GB / JIS / ASTM',
      'Steel Angle (25×25 – 200×200mm)',
      'Steel Channel (50×25 – 300×90mm) — GB / JIS',
    ],
    origin: ['China'],
    incoterms: ['FOB', 'CIF', 'CFR', 'EXW'],
    inspection: 'SGS / Bureau Veritas',
    minOrder: '100 MT',
    leadTime: '20–40 days',
    demand: 87,
    accentRgb: '212,175,55',
    sector: 'Construction',
    image: '/metals/aluminum-a7-premium.webp',
    images: [
      '/metals/aluminum-a7-premium.webp',
      '/metals/aluminum-a7.webp',
      '/metals/copper-cathode-high-quality.webp',
    ],
  },
  construction: {
    description: 'Standard and specialty building materials for civil engineering, commercial development, and post-conflict reconstruction.',
    specs: ['Cement OPC 42.5 / 52.5', 'SRC (Sulphate Resistant)', 'White Cement', 'Construction Pozzolana'],
    origin: ['Jordan', 'Saudi Arabia', 'Egypt'],
    incoterms: ['CPT', 'DAP', 'FOB'],
    inspection: 'Local Lab / SGS',
    minOrder: '1,000 MT',
    leadTime: '7–15 days',
    demand: 89,
    accentRgb: '249,115,22',
    sector: 'Construction',
    image: '/pozzolana/pozzolana-1.webp',
    images: [
      '/pozzolana/pozzolana-1.webp',
      '/pozzolana/pozzolana-2.webp',
      '/pozzolana/pozzolana-3.webp',
      '/pozzolana/pozzolana-4.webp',
      '/pozzolana/pozzolana-5.webp',
      '/pozzolana/pozzolana-6.webp',
      '/pozzolana/pozzolana-7.webp',
    ],
  },
  energy: {
    description: 'Refined petroleum products and industrial fuels meeting international environmental standards for power generation and transit.',
    specs: ['Gas Oil 0.1% (Low Sulphur)', 'Diesel EN590', 'Fuel Oil 180/380 CST', 'LPG (Propane/Butane)'],
    origin: ['UAE', 'Iraq', 'Oman', 'Kazakhstan'],
    incoterms: ['CIF', 'FOB (ASWP)'],
    inspection: 'Saybolt / SGS',
    minOrder: '5,000 MT',
    leadTime: '25–45 days',
    demand: 95,
    accentRgb: '236,72,153',
    sector: 'Energy',
    image: '/product-energy.webp'
  },
  srf: {
    description: 'Solid Recovered Fuel (SRF/RDF) — a high-calorific, EN 15359-certified alternative to coal for cement kilns and heavy industry. 40% lower CO₂ emissions, 0.11% chlorine content, 64.4% biomass fraction.',
    specs: ['NCV 17.1 MJ/kg', 'GCV 18.9 MJ/kg', 'Chlorine 0.11%', 'Biomass 64.4%', 'Ash 5.4%', 'Moisture 10.9%'],
    origin: ['UK', 'Europe', 'Turkey'],
    incoterms: ['CIF', 'CFR', 'DAP'],
    inspection: 'UKAS / ISO 17025',
    minOrder: '500 MT',
    leadTime: '14–30 days',
    demand: 88,
    accentRgb: '34,197,94',
    sector: 'Energy',
    image: '/srf/srf-1.webp',
    images: [
      '/srf/srf-1.webp',
      '/srf/srf-2.webp',
      '/srf/srf-3.webp',
      '/srf/srf-4.webp',
      '/srf/srf-5.webp',
      '/srf/srf-6.webp',
      '/srf/srf-7.webp',
      '/srf/srf-8.webp',
      '/srf/srf-9.webp',
    ],
  },
  sulphur: {
    description: 'Premium-grade elemental sulphur sourced from Iraqi oil refineries and natural deposits — Mishraq and Kirkuk fields. Available in granular, lump, and powder forms for fertilizer manufacturing, chemical processing, and industrial applications.',
    specs: ['Purity 99.5%+ (Elemental S)', 'Granular (2–6mm)', 'Lump / Crushed', 'Powder (200 mesh)', 'Moisture <0.5%', 'Ash <0.03%'],
    origin: ['Iraq'],
    incoterms: ['FOB', 'CIF', 'CFR', 'DAP'],
    inspection: 'SGS / Intertek',
    minOrder: '1,000 MT',
    leadTime: '20–35 days',
    demand: 87,
    accentRgb: '234,179,8',
    sector: 'Chemicals',
    image: '/sulphur/sulphur-6.webp',
    images: [
      '/sulphur/sulphur-6.webp',
      '/sulphur/sulphur-7.webp',
      '/sulphur/sulphur-5.webp',
      '/sulphur/sulphur-1.webp',
      '/sulphur/sulphur-3.webp',
      '/sulphur/sulphur-4.webp',
    ],
  },
};

export const SECTORS = [
  { id: null,           labelKey: 'products_page.sectors.all',         count: 6 },
  { id: 'Agriculture',  labelKey: 'products_page.sectors.agriculture',  count: 1 },
  { id: 'Construction', labelKey: 'products_page.sectors.construction', count: 2 },
  { id: 'Energy',       labelKey: 'products_page.sectors.energy',       count: 2 },
  { id: 'Chemicals',    labelKey: 'products_page.sectors.chemicals',    count: 1 },
];
