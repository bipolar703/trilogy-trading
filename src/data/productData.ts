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
  image?: string; // We'll add our generated images here
}

export const PRODUCT_META: Record<string, ProductMeta> = {
  fertilizers: {
    description: 'Macro and micro crop nutrition formulations sourced from certified producers across Eastern Europe, Middle East, and SE Asia.',
    specs: ['Urea 46%N Prilled/Granular', 'DAP 18-46-0', 'MAP 12-61-0', 'NPK Blends Custom', 'Ammonium Sulphate 21%N'],
    origin: ['Egypt', 'UAE', 'Oman', 'Saudi Arabia'],
    incoterms: ['FOB', 'CIF', 'CFR'],
    inspection: 'SGS / Bureau Veritas',
    minOrder: '500 MT',
    leadTime: '15–30 days',
    demand: 92,
    accentRgb: '16,185,129',
    sector: 'Agriculture',
    image: '/product_fertilizers_hero_1774961471636.png'
  },
  metals: {
    description: 'High-grade structural steel and base metals sourced for major infrastructure projects across the GCC and Levant regions.',
    specs: ['Steel Rebar (ASTM A615)', 'Hot Rolled Coils (HRC)', 'Aluminum Billets', 'Copper Cathodes (Grade A)'],
    origin: ['Turkey', 'Oman', 'UAE', 'India'],
    incoterms: ['FOB', 'CIF', 'EXW'],
    inspection: 'Bureau Veritas / Lloyd\'s Reg',
    minOrder: '100 MT',
    leadTime: '20–40 days',
    demand: 85,
    accentRgb: '212,175,55',
    sector: 'Construction',
    image: '/product_metals_construction_1774960719463.png'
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
    image: '/product_metals_construction_1774960719463.png'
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
    image: '/product_energy_petrochem_1774960749502.png'
  },
  petrochemicals: {
    description: 'Polymer resins and liquid chemical feedstocks for regional manufacturing, packaging, and industrial processing hubs.',
    specs: ['HDPE (Film/Injection)', 'LDPE (General Purpose)', 'PP Raffia/BOPP', 'PVC Resin (S-65)', 'Bitumen 60/70'],
    origin: ['Saudi Arabia', 'Qatar', 'UAE'],
    incoterms: ['CIF', 'FOB', 'EXW'],
    inspection: 'Intertek / SGS',
    minOrder: '2 FCL',
    leadTime: '14–28 days',
    demand: 82,
    accentRgb: '148,163,184',
    sector: 'Energy',
    image: '/product_energy_petrochem_1774960749502.png'
  },
};

export const SECTORS = [
  { id: null, labelKey: 'products_page.sectors.all', count: 5 },
  { id: 'Agriculture', labelKey: 'products_page.sectors.agriculture', count: 1 },
  { id: 'Construction', labelKey: 'products_page.sectors.construction', count: 2 },
  { id: 'Energy', labelKey: 'products_page.sectors.energy', count: 2 },
];
