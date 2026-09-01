export interface ProductMeta {
  description: string;
  /** Short (<=155 char) summary for <meta name="description"> — kept distinct from the long-form body `description` above, which stays full-length as visible page content. */
  seoDescription: string;
  specs: string[];
  origin: string[];
  incoterms: string[];
  inspection: string;
  minOrder: string;
  leadTime: string;
  /** Omit when no figure is on file — the UI hides the indicator rather than showing an invented one. */
  demand?: number;
  accentRgb: string;
  sector: string;
  image?: string;
  images?: string[]; // multiple photos for carousel + gallery
}

export const PRODUCT_META: Record<string, ProductMeta> = {
  fertilizers: {
    description: 'Macro and micro crop nutrition formulations sourced from certified producers across Eastern Europe, Middle East, and SE Asia.',
    seoDescription: 'Bulk Urea 46%N, DAP 18-46-0, MAP 12-61-0 and NPK blends — SGS-inspected, sourced from Jordan, Egypt, Russia. FOB/CIF/CFR, min 500 MT.',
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
    seoDescription: 'Structural & flat steel from certified Chinese mills — HR/CR coil, rebar, H-beam. GB/JIS/ASTM, SGS-inspected, FOB/CIF to any MENA port.',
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
  energy: {
    description: 'Refined petroleum products and industrial fuels meeting international environmental standards for power generation and transit.',
    seoDescription: 'Refined petroleum products for MENA: Gas Oil, diesel, fuel oil, LPG, bitumen. Sourced from UAE, Iraq, Oman. Saybolt/SGS inspected.',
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
    seoDescription: 'EN 15359-certified Solid Recovered Fuel — NCV 17.1 MJ/kg, chlorine 0.11%. Coal substitute for cement kilns, ~40% lower CO2.',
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
    seoDescription: 'Elemental sulphur 99.5%+ purity from Iraqi refineries (Mishraq, Kirkuk). Granular, lump or powder. SGS/Intertek inspected, min 1,000 MT.',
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
  silica: {
    description: 'High-purity silica sand (silicon dioxide, SiO₂) graded for glass manufacturing, foundry casting, water filtration, ceramics, hydraulic fracturing (frac sand), and construction. Supplied from Special Grade (SiO₂ 99.5%+) to Grade-3 with particle sizes from 30 µm to 12,000 µm.',
    seoDescription: 'High-purity silica sand (SiO2 99.5%+) for glass, foundry, filtration, frac sand. Grades Special to Grade-3, 30 to 12,000 µm. FOB Aqaba.',
    specs: ['SiO₂ 99.5%+ (Special Grade)', 'Fe₂O₃ ≤ 0.05%', 'Special / Grade-1 / Grade-2 / Grade-3', 'Particle size 30–12,000 µm', 'Glass · Foundry · Frac · Filtration'],
    origin: ['Jordan'],
    incoterms: ['FOB', 'CIF', 'CFR'],
    inspection: 'SGS / Intertek',
    minOrder: '1,000 MT',
    leadTime: '15–30 days',
    demand: 85,
    accentRgb: '202,164,92',
    sector: 'Construction',
    // Hero parallax uses the real mining photo; the gallery + card carousel use
    // the silica-branded photo set below.
    image: '/hero/mining.webp',
    images: [
      '/silica/silica-1.webp',
      '/silica/silica-2.webp',
      '/silica/silica-3.webp',
      '/silica/silica-4.webp',
      '/silica/silica-5.webp',
      '/silica/silica-6.webp',
    ],
  },
  pozzolana: {
    description: 'Natural volcanic tuff (pozzolana) from Azraq, Jordan — SGS-certified by X-Ray Spectrometric analysis (BS EN 15309:2007, Report No. 00247/09/2025-CH-001-093). Supplied to cement manufacturers, concrete producers, and infrastructure contractors across MENA as a reactive supplementary cementitious material (SCM).',
    seoDescription: 'Natural pozzolana (volcanic tuff) from Azraq, Jordan. ASTM C618 Class N, SGS-certified. Replaces 15-40% clinker in cement production.',
    specs: [
      'SiO₂ 43.80 Wt.%',
      'Al₂O₃ 16.70 Wt.%',
      'Fe₂O₃ 12.30 Wt.%',
      'CaO 10.40 Wt.%',
      'MgO 5.07 Wt.%',
      'Na₂O 4.00 Wt.%',
      'TiO₂ 2.96 Wt.%',
      'K₂O 1.24 Wt.%',
      'P₂O₅ 0.94 Wt.%',
      'MnO 0.15 Wt.%',
      'SO₃ 0.066 Wt.%',
      'Cl 0.060 Wt.%',
      'L.O.I 1.94 Wt.%',
      'Method: BS EN 15309:2007 — X-Ray Spectrometry',
      'Lab: Ministry of Energy & Mineral Resources, Jordan',
    ],
    origin: ['Jordan'],
    incoterms: ['FOB', 'CIF', 'CFR', 'DAP'],
    inspection: 'SGS — XRF BS EN 15309:2007',
    minOrder: '500 MT',
    leadTime: '7–21 days',
    demand: 82,
    accentRgb: '180,120,60',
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
  'rock-phosphate': {
    description:
      'Phosphate rock supplied on two commercial bases — Grade 54-60 quoted on tricalcium phosphate (TCP) and Grade 64-66 quoted on bone phosphate of lime (BPL). Full chemical assays and Tyler-mesh particle-size distributions are published for preliminary buyer evaluation, ahead of a written offer.',
    seoDescription:
      'Rock phosphate grades 54-60 TCP and 64-66 BPL — P₂O₅ 24.7–30.20%, CaO 38.0–49.0%. Full chemical and Tyler-mesh specifications for buyer evaluation.',
    specs: [
      'Grade 54-60 (TCP basis) — P₂O₅ 24.7–27.46%',
      'Grade 64-66 (BPL basis) — P₂O₅ 29.29–30.20%',
      'CaO 38.0–49.0% across both grades',
      'Tyler-mesh graded, +4 through +270',
      'Moisture 5–6% max depending on grade',
    ],
    origin: ['On request'],
    incoterms: ['On request'],
    inspection: 'On request',
    minOrder: 'On request',
    leadTime: 'On request',
    accentRgb: '16,185,129',
    sector: 'Agriculture',
  },
};

export const SECTORS = [
  { id: null,           labelKey: 'products_page.sectors.all',         count: 8 },
  { id: 'Agriculture',  labelKey: 'products_page.sectors.agriculture',  count: 2 },
  { id: 'Construction', labelKey: 'products_page.sectors.construction', count: 3 },
  { id: 'Energy',       labelKey: 'products_page.sectors.energy',       count: 2 },
  { id: 'Chemicals',    labelKey: 'products_page.sectors.chemicals',    count: 1 },
];
