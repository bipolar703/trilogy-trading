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
  /**
   * Arabic title and description for the /ar twin of this route. Without them the
   * Arabic page renders Arabic body copy under an English title and snippet, which
   * is what a searcher sees in the SERP — the half of the page that decides the
   * click. Optional so a new route can ship English-only rather than blocking.
   */
  titleAr?: string
  descriptionAr?: string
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
    titleAr: 'ترايلوجي — مورّد الأسمدة والحديد ومنتجات الطاقة',
    descriptionAr:
      'وسيط سلع أردني بين الشركات منذ 2014. أسمدة وفوسفات وحديد ومنتجات طاقة للمشترين المؤسسيين في 11 سوقاً بالشرق الأوسط وشمال أفريقيا.',
    description:
      'Jordan-based B2B commodity broker since 2014. Fertilizers, phosphates, steel and energy supplied to institutional buyers across 11 MENA markets.',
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
    titleAr: 'مشاريع EPC+F و BOT — الشرق الأوسط وأفريقيا',
    descriptionAr:
      'تنفيذ مشاريع EPC+F وBOT في المنطقة وأفريقيا: طاقة ومياه وبنية تحتية وإعادة إعمار، مع هيكلة التمويل ضمن العقد.',
    description:
      'EPC+F and BOT project delivery across MENA and Africa: energy, water, infrastructure and reconstruction, with the financing structured alongside.',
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
    titleAr: 'منتجات السلع — أسمدة ومعادن ومواد بناء',
    descriptionAr:
      'سلع بالجملة من مصدر واحد: أسمدة، معادن وحديد، منتجات طاقة، بوزولانا، سيليكا، كبريت، وفوسفات. فحص SGS لكل شحنة.',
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
    titleAr: 'الأسمدة — DAP 18-46-0 ويوريا 46%N بالجملة',
    descriptionAr:
      'شراء DAP 18-46-0 ويوريا 46%N وMAP 12-61-0 وخلطات NPK بالجملة. منشأ JPMC الأردن، فحص SGS. الحد الأدنى 500 طن.',
    description:
      'Buy DAP 18-46-0, Urea 46%N, MAP 12-61-0 and NPK blends in bulk. Sourced from JPMC Jordan and GNFC India, SGS-inspected. Min 500 MT, FOB/CIF/CFR.',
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
    titleAr: 'المعادن والحديد — تسليح ولفائف وسلك',
    descriptionAr:
      'حديد إنشائي ومسطح من مصانع معتمدة GB/JIS/ASTM: لفائف، تسليح 6-50 مم، سلك، كمرات H. الحد الأدنى 100 طن.',
    description:
      'Structural and flat steel from GB/JIS/ASTM-certified mills: HR coil, rebar 6-50 mm, wire rod, H-beam. SGS-inspected, min 100 MT to any MENA port.',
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
    titleAr: 'منتجات الطاقة — غاز أويل EN590 وديزل',
    descriptionAr:
      'منتجات بترولية مكررة: زيت غاز 0.1%، ديزل 10 ppm وفق ASTM D975، زيت وقود IFO 180/380، Jet A-1، وغاز مسال. فحص مستقل.',
    description:
      'Refined petroleum for MENA: gas oil 0.1%, ULSD 10 ppm to ASTM D975, fuel oil IFO 180/380, Jet A-1 and LPG. Saybolt or SGS inspected at load port.',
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
    titleAr: 'الوقود الصلب المسترد SRF/RDF — معيار EN 15359',
    descriptionAr:
      'وقود صلب مسترد معتمد EN 15359 لأفران الأسمنت. قيمة حرارية 14-22 ميغاجول/كغ، كلور دون 0.5%، رماد دون 15%.',
    description:
      'EN 15359-certified Solid Recovered Fuel for cement kilns. NCV 14-22 MJ/kg, chlorine below 0.5%, ash below 15%. Supplied from EU processing plants.',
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
    titleAr: 'كبريت خام بنقاء 99.5% — منشأ عراقي',
    descriptionAr:
      'كبريت عنصري بنقاوة 99.5%، محبب أو كتلي مجروش. منشأ الشرق الأوسط وكازاخستان وروسيا، مع فحص SGS لكل شحنة.',
    description:
      'Elemental sulphur at 99.5% purity, granular or crushed lump. Middle East, Kazakhstan and Russia origin. SGS-inspected, for sulphuric acid producers.',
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
    titleAr: 'رمل السيليكا — SiO2 بنقاء 99.5%+ للزجاج والسبك',
    descriptionAr:
      'رمل سيليكا عالي النقاوة SiO2 99.5%+ من العقبة. درجة خاصة حتى الثالثة، مقاسات 30-12,000 ميكرون للزجاج والمسابك.',
    description:
      'High-purity silica sand, SiO2 99.5%+ from Aqaba, Jordan. Special Grade to Grade-3, 30-12,000 micron sizing for glass, foundry and filtration use.',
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
    titleAr: 'البوزولانا الطبيعية — توف بركاني ASTM C618',
    descriptionAr:
      'بوزولانا طبيعية (توف بركاني) من الأزرق في الأردن. مطابقة لمعيار ASTM C618 صنف N ومعتمدة من SGS. تحل محل 15-35% من كلنكر الأسمنت وتخفض انبعاثات الكربون لكل طن.',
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
    titleAr: 'صخر الفوسفات — 54-60 TCP و64-66 BPL',
    descriptionAr:
      'صخر فوسفات من JPMC الأردن بدرجتين: 64-66 على أساس BPL و 54-60 على أساس TCP. فحص SGS في ميناء التحميل.',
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
    titleAr: 'تحليلات السوق — سلع الشرق الأوسط',
    descriptionAr:
      'رؤى السوق وتمويل التجارة وتحليلات الخدمات اللوجستية لمشتري السلع في الشرق الأوسط. توقعات الأسعار وتحليل الشحن وتدقيق الموردين.',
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
    titleAr: 'خدمات التجارة — تمويل ولوجستيات وفحص SGS',
    descriptionAr:
      'خدمات تجارة متكاملة: توريد عالمي، هيكلة اعتمادات مستندية، شحن وتخليص جمركي، فحص SGS، وتوثيق تصدير.',
    description:
      'End-to-end commodity trade services: global sourcing, LC and SBLC structuring, freight and customs, SGS inspection, and export documentation.',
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
    titleAr: 'أسواق المنطقة — الأردن والعراق والسعودية ومصر',
    descriptionAr:
      'توريد سلع إلى 11 سوقاً في المنطقة — الأردن والسعودية ومصر والإمارات والعراق، عبر العقبة وجدة وبورسعيد.',
    description:
      'Commodity supply across 11 MENA markets - Jordan, Saudi Arabia, Egypt, UAE and Iraq. Delivered through Aqaba, Jeddah, Port Said and Jebel Ali.',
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
    titleAr: 'أسعار السلع — برنت واليوريا والحديد',
    descriptionAr:
      'أسعار استرشادية يومية لخام برنت وغرب تكساس والغاز الطبيعي والألمنيوم والنحاس ومؤشرات الأسمدة — بيانات مرجعية لمشتري المنطقة.',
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
    titleAr: 'من نحن — وسيط سلع B2B منذ عام 2014',
    descriptionAr:
      'شركة ترايلوجي للتوريدات والوكالات التجارية: وسيط سلع أردني تأسس 2014. معتمد ISO 9001:2015 وSGS وIntertek.',
    description:
      'Trilogy Supplies Commercial Agencies Trading LLC: a Jordan-based B2B commodity broker established 2014. ISO 9001:2015, SGS and Intertek inspected.',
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
    titleAr: 'اطلب عرض سعر — رد خلال 24 ساعة',
    descriptionAr:
      'اطلب عرض سعر للأسمدة أو الفوسفات أو المعادن أو منتجات الطاقة. أرسل المواصفة والكمية وميناء الوجهة.',
    description:
      'Request a quotation for fertilizers, phosphates, metals or energy products. Send your specification, quantity and destination port for a 24h reply.',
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
    titleAr: 'شراء يوريا 46%N بالجملة — الأردن والمنطقة',
    descriptionAr:
      'شراء يوريا 46%N محببة أو منشورة بالجملة. توريد للأردن والمنطقة مع فحص SGS. الحد الأدنى 500 طن، عرض خلال 24 ساعة.',
    description: 'Trilogy Trading supplies Urea 46%N (prilled and granular) to buyers across Jordan, Iraq, Egypt, and the Gulf. SGS-inspected, FOB/CIF, min 500 MT. 24h quote.',
    keywords: ['buy urea Jordan', 'urea 46N supplier MENA', 'urea prilled granular bulk', 'nitrogen fertilizer Jordan', 'urea importer Jordan', 'fertilizer supplier MENA'],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/buy-urea-jordan`,
  },

  '/steel-rebar-supplier-mena': {
    title: 'Steel Rebar Supplier MENA — Deformed Bar',
    titleAr: 'مورّد حديد التسليح في الشرق الأوسط',
    descriptionAr:
      'حديد تسليح مضلع 6-50 مم وقضبان سلك وكمرات H من مصانع GB/JIS/ASTM. فحص SGS، تسليم لأي ميناء في المنطقة.',
    description: 'Buy deformed rebar 6-50 mm, wire rod 5.5-25 mm and H-beam from GB/JIS/ASTM mills. SGS-inspected, FOB or CIF to any MENA port. Minimum 100 MT.',
    keywords: ['steel rebar supplier MENA', 'deformed bar Iraq', 'rebar supplier Jordan', 'steel wire rod MENA', 'H-beam steel Jordan', 'construction steel MENA bulk'],
    ogImage: `${BASE_URL}/product-metals.webp`,
    canonical: `${BASE_URL}/steel-rebar-supplier-mena`,
  },

  '/dap-fertilizer-supplier': {
    title: 'DAP 18-46-0 Fertilizer Supplier, MENA',
    titleAr: 'مورّد سماد DAP 18-46-0 في الشرق الأوسط',
    descriptionAr:
      'فوسفات ثنائي الأمونيوم DAP 18-46-0 بالجملة. سائب أو أكياس 50 كغ أو جامبو طن. فحص SGS، اعتماد مستندي عند الاطلاع.',
    description: 'Buy DAP 18-46-0 (diammonium phosphate) in bulk. Trilogy Trading sources from JPMC Jordan and GNFC India with SGS inspection. FOB/CIF, min 500 MT, 24h quote.',
    keywords: ['DAP 18-46-0 supplier', 'diammonium phosphate bulk', 'DAP fertilizer MENA', 'buy DAP Jordan', 'JPMC DAP supplier', 'phosphate fertilizer bulk MENA'],
    ogImage: `${BASE_URL}/product-fertilizers.webp`,
    canonical: `${BASE_URL}/dap-fertilizer-supplier`,
  },

  '/hdpe-supplier-mena': {
    title: 'HDPE Pellets Supplier MENA — Pipe & Film',
    titleAr: 'مورّد حبيبات HDPE — للأنابيب والأفلام',
    descriptionAr:
      'حبيبات HDPE بالجملة للأنابيب والأفلام والحقن. درجة بكر أولى لمصانع المنطقة. الحد الأدنى 50 طناً.',
    description: 'Buy HDPE pellets in bulk for pipe, film and injection moulding. Prime virgin grade supplied to MENA manufacturers. Minimum 50 MT, quotation in 24h.',
    keywords: ['HDPE supplier MENA', 'HDPE pellets Jordan', 'polyethylene supplier', 'HDPE pipe grade bulk', 'high density polyethylene MENA', 'plastic resin supplier Jordan'],
    ogImage: `${BASE_URL}/hero/ship-side.webp`,
    canonical: `${BASE_URL}/hdpe-supplier-mena`,
  },

  '/jordan-pozzolana-egypt': {
    title: 'Jordan Natural Pozzolana Supply to Egypt',
    titleAr: 'توريد البوزولانا الأردنية إلى مصر',
    descriptionAr:
      'بوزولانا طبيعية أردنية لمنتجي الأسمنت في مصر. أكاسيد فعّالة 72.80%، مطابقة ASTM C618 الصنف N، اعتماد SGS.',
    description: 'Jordanian natural pozzolana for Egyptian cement producers. Active oxides 72.80%, ASTM C618 Class N, SGS-certified. Min 500 MT, CIF Alexandria.',
    keywords: ['pozzolana supplier Egypt', 'Jordan pozzolana Egypt', 'natural pozzolana Egypt', 'Jordan natural pozzolana supplier Egypt', 'pozzolana for Egyptian cement plants', 'volcanic tuff Egypt supplier'],
    ogImage: `${BASE_URL}/product-construction.webp`,
    canonical: `${BASE_URL}/jordan-pozzolana-egypt`,
  },

  '/commodity-broker-jordan': {
    title: 'Commodity Broker Jordan — B2B Trading Desk',
    titleAr: 'وسيط سلع في الأردن — مكتب تداول B2B',
    descriptionAr:
      'وسيط سلع بين الشركات في عمّان منذ 2014. نربط المنتجين المؤهّلين بالمشترين المؤسسيين مع فحص SGS وIntertek.',
    description: 'B2B commodity broker in Amman, Jordan since 2014. Connecting verified producers with institutional buyers across MENA. SGS and Intertek inspection.',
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
  return getSEOEntry(pathname) ?? SEO_DATA['/']
}

/**
 * Like getSEO, but undefined for a route with no entry instead of falling back to
 * the home page. Needed wherever the fallback would be actively wrong: an unlisted
 * route (a blog post slug) must not inherit the home page's Arabic title.
 *
 * Arabic routes share the English entries; the /ar prefix is a routing concern,
 * not a separate page. Without stripping it every /ar/* URL would miss its entry.
 */
export function getSEOEntry(pathname: string): PageSEO | undefined {
  return SEO_DATA[stripLocale(pathname)]
}

