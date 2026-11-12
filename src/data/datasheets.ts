interface DatasheetRow {
  parameter: {
    en: string;
    ar: string;
    zh: string;
  };
  value: string;
}

interface PhysicalProperty {
  label: string;
  value: string;
}

interface TraceElement {
  element: string;
  value: string;
}

interface ScreenAnalysis {
  size: string;
  spec: string;
}

export interface Datasheet {
  id: string;
  title: string;
  grade: string;
  hsCode: string;
  source: string;
  type: string;
  description: {
    en: string;
    ar: string;
    zh: string;
  };
  physical: PhysicalProperty[];
  chemical: DatasheetRow[];
  screens?: ScreenAnalysis[];
  typical?: TraceElement[];
  trace?: TraceElement[];
}

export const FERTILIZER_DATASHEETS: Datasheet[] = [
  {
    id: 'dap-18-46',
    title: 'Diammonium Phosphate',
    grade: '18-46-0',
    hsCode: '3105.30',
    source: 'Jordan Phosphate Mines Co. PLC (JPMC)\nISO 9001 · 14001 · 45001',
    type: 'Fertilizer · سماد · 化肥',
    description: {
      en: 'High-purity granular Diammonium Phosphate (DAP) fertilizer, sourced from Jordan Phosphate Mines Co. PLC. Granular, free-flowing, light gray to greenish in color. Ideal for a wide range of crops and soil types across MENA and global agricultural markets.',
      ar: 'سماد فوسفات ثنائي الأمونيوم (DAP) عالي النقاء بشكل حبيبي، مصدره شركة مناجم الفوسفات الأردنية. حبيبي، ذو تدفق حر، يتراوح لونه بين الرمادي الفاتح والأخضر. مثالي لمجموعة واسعة من المحاصيل وأنواع التربة في أسواق الشرق الأوسط وأفريقيا والعالمية.',
      zh: '高纯度颗粒状磷酸二铵（DAP）化肥，源自约旦磷矿股份公司。颗粒状，自由流动，颜色为浅灰色至绿色。适用于中东及北非地区和全球农业市场的各种农作物和土壤类型。'
    },
    physical: [
      { label: 'Formula', value: '(NH₄)₂PO₄' },
      { label: 'Appearance', value: 'Granular, Free Flowing' },
      { label: 'Color', value: 'Light Gray → Greenish' },
      { label: 'HS Code', value: '3105.30' },
      { label: 'Total P₂O₅', value: '46.0 %' },
      { label: 'Total Nitrogen', value: '18.0 %' }
    ],
    chemical: [
      { parameter: { en: 'Total Nitrogen (N)', ar: 'إجمالي النيتروجين', zh: '总氮含量' }, value: '18.0 %' },
      { parameter: { en: 'Ammoniacal Nitrogen', ar: 'نيتروجين أمونياكي', zh: '铵态氮' }, value: '18.0 %' },
      { parameter: { en: 'NO₃ (Nitrate)', ar: 'نترات', zh: '硝酸盐' }, value: 'Nil' },
      { parameter: { en: 'Urea', ar: 'يوريا', zh: '尿素' }, value: 'Nil' },
      { parameter: { en: 'Total P₂O₅', ar: 'إجمالي P₂O₅', zh: '总磷 P₂O₅' }, value: '46.0 %' },
      { parameter: { en: 'Citric Acid Soluble P₂O₅', ar: 'P₂O₅ ذوبان حامض الستريك', zh: '柠檬酸溶性磷' }, value: '46.0 %' },
      { parameter: { en: 'Water Soluble P₂O₅', ar: 'P₂O₅ ذوبان الماء', zh: '水溶性磷' }, value: '43.0 – 45.8 %' },
      { parameter: { en: 'Moisture (H₂O)', ar: 'رطوبة', zh: '水分' }, value: '2.0 % Max' }
    ],
    screens: [
      { size: 'Particle Size (2–4 mm)', spec: '80.0 % Min' },
      { size: 'Particle Size (1–4 mm)', spec: '90.0 % Min' }
    ],
    typical: [
      { element: 'H₂O', value: '0.7 – 2.0 %' },
      { element: 'T. P₂O₅', value: '46.0 – 46.5 %' },
      { element: 'AV P₂O₅', value: '46.0 – 46.5 %' },
      { element: 'N', value: '18 – 18.5 %' },
      { element: 'SiO₂', value: '4.5 – 7.0 %' },
      { element: 'SO₄', value: '3.7 – 4.8 %' },
      { element: 'F', value: '1.2 – 1.5 %' },
      { element: 'CaO', value: '0.8 – 1.0 %' },
      { element: 'Al₂O₃', value: '0.4 – 0.6 %' },
      { element: 'Fe₂O₃', value: '0.2 – 0.5 %' },
      { element: 'MgO', value: '0.3 – 0.5 %' },
      { element: 'Na₂O', value: '0.3 – 0.5 %' },
      { element: 'K₂O', value: '0.1 – 0.1 %' },
      { element: 'Cl', value: '300 – 500 ppm' },
      { element: 'P₂O₅ Solubility (water)', value: '93.5 – 96 %' }
    ]
  },
  {
    id: 'rock-phosphate-73-75',
    title: 'Rock Phosphate',
    grade: '73/75 BPL',
    hsCode: '2510.20',
    source: 'GNFC Grade Specification\nTrilogy Supplies Trading LLC',
    type: 'Rock Phosphate · فوسفات صخري · 磷矿石',
    description: {
      en: 'High-grade 73/75 BPL rock phosphate conforming to GNFC grade specifications. Suitable for direct application and phosphoric acid production. Consistent chemical composition with low impurities.',
      ar: 'فوسفات صخري عالي الجودة بدرجة 73/75 BPL وفقاً لمواصفات GNFC. مناسب للتطبيق المباشر وإنتاج حمض الفوسفوريك. تركيبة كيميائية متسقة مع شوائب منخفضة.',
      zh: '符合GNFC级别规格的高品位73/75 BPL磷矿石。适合直接施用和磷酸生产。化学成分稳定，杂质含量低。'
    },
    physical: [
      { label: 'Grade', value: '73/75 BPL' },
      { label: 'BPL', value: '73 – 75' },
      { label: 'P₂O₅ Min', value: '33.41 %' },
      { label: 'HS Code', value: '2510.20' },
      { label: 'Packing', value: 'Bulk / Bags' }
    ],
    chemical: [
      { parameter: { en: 'BPL (Bone Phosphate of Lime)', ar: 'فوسفات العظم من الجير', zh: '骨磷灰石含量' }, value: '73 – 75' },
      { parameter: { en: 'P₂O₅', ar: 'خماسي أكسيد الفوسفور', zh: '五氧化二磷' }, value: '33.41 % Min' },
      { parameter: { en: 'Total Silica (SiO₂)', ar: 'السيليكا الكلية', zh: '总二氧化硅' }, value: '2.00 – 2.50 % Max' },
      { parameter: { en: 'Active Silica', ar: 'السيليكا الفعالة', zh: '活性二氧化硅' }, value: '0.50 % Min' },
      { parameter: { en: 'Carbon Dioxide (CO₂)', ar: 'ثاني أكسيد الكربون', zh: '二氧化碳' }, value: '3.90 % Max' },
      { parameter: { en: 'Fe₂O₃ + Al₂O₃', ar: 'أكسيد الحديد + الألومينا', zh: '铁铝氧化物' }, value: '0.25 % Max' },
      { parameter: { en: 'Organic Material', ar: 'مواد عضوية', zh: '有机质' }, value: '1.40 % Max' },
      { parameter: { en: 'Sodium Oxide (Na₂O)', ar: 'أكسيد الصوديوم', zh: '氧化钠' }, value: '0.05 % Max' },
      { parameter: { en: 'Magnesium Oxide (MgO)', ar: 'أكسيد المغنيسيوم', zh: '氧化镁' }, value: '4.00 % Max' },
      { parameter: { en: 'Moisture', ar: 'الرطوبة', zh: '水分' }, value: '8.00 % Max' }
    ]
  },
  {
    id: 'rock-phosphate-70-72',
    title: 'Rock Phosphate',
    grade: '70–72% BPL',
    hsCode: '2510.20',
    source: 'Jordan Phosphate Mines Co. PLC (JPMC)\nISO 9001 · 14001 · 45001 | Export Port – Aqaba',
    type: 'Rock Phosphate · فوسفات صخري · 磷矿石',
    description: {
      en: 'Premium 70–72% BPL bulk rock phosphate exported from Aqaba Port, Jordan. Certified by Jordan Phosphate Mines Co. PLC under ISO quality standards. Comprehensive trace element and heavy metals analysis available.',
      ar: 'فوسفات صخري ممتاز بنسبة 70-72% BPL يُصدَّر من ميناء العقبة بالأردن. معتمد من شركة مناجم الفوسفات الأردنية وفق معايير ISO. يتوفر تحليل شامل للعناصر النادرة والمعادن الثقيلة.',
      zh: '从约旦亚喀巴港散装出口的优质70-72% BPL磷矿石。经约旦磷矿股份公司ISO质量标准认证。提供完整的微量元素和重金属分析报告。'
    },
    physical: [
      { label: 'Grade', value: '70 – 72% BPL' },
      { label: 'BPL Typical', value: '71.62 %' },
      { label: 'P₂O₅ Typical', value: '32.78 %' },
      { label: 'Bulk Density', value: '1.42 g/cm³' },
      { label: 'HS Code', value: '2510.20' }
    ],
    chemical: [
      { parameter: { en: 'P₂O₅', ar: 'خماسي أكسيد الفوسفور', zh: '五氧化二磷' }, value: '32.78' },
      { parameter: { en: 'BPL', ar: 'فوسفات العظم', zh: '骨磷灰石' }, value: '71.62' },
      { parameter: { en: 'CL (Chloride)', ar: 'كلوريد', zh: '氯化物' }, value: '0.028' },
      { parameter: { en: 'Moisture', ar: 'رطوبة', zh: '水分' }, value: '4.81' },
      { parameter: { en: 'SiO₂', ar: 'ثاني أكسيد السيليكون', zh: '二氧化硅' }, value: '8.11' },
      { parameter: { en: 'R₂O₃ (Al₂O₃+Fe₂O₃)', ar: 'أكاسيد الألومنيوم والحديد', zh: '铝铁氧化物' }, value: '1.11' },
      { parameter: { en: 'CO₂', ar: 'ثاني أكسيد الكربون', zh: '二氧化碳' }, value: '3.26' },
      { parameter: { en: 'Organic Matter (as C)', ar: 'مادة عضوية', zh: '有机质' }, value: '0.20' },
      { parameter: { en: 'F (Fluoride)', ar: 'فلوريد', zh: '氟化物' }, value: '3.71' },
      { parameter: { en: 'CaO', ar: 'أكسيد الكالسيوم', zh: '氧化钙' }, value: '42.39' },
      { parameter: { en: 'SO₃', ar: 'ثالث أكسيد الكبريت', zh: '三氧化硫' }, value: '1.20' },
      { parameter: { en: 'Active Silica (TSiO₂)', ar: 'سيليكا نشطة', zh: '活性二氧化硅' }, value: '6.90' },
      { parameter: { en: 'Na₂O', ar: 'أكسيد الصوديوم', zh: '氧化钠' }, value: '0.55' },
      { parameter: { en: 'K₂O', ar: 'أكسيد البوتاسيوم', zh: '氧化钾' }, value: '0.059' },
      { parameter: { en: 'MgO', ar: 'أكسيد المغنيسيوم', zh: '氧化镁' }, value: '0.45' }
    ],
    screens: [
      { size: '+4', spec: '1.5 %' },
      { size: '+10', spec: '4.6 %' },
      { size: '-100', spec: '10.1 %' },
      { size: '-200', spec: '9.3 %' }
    ],
    trace: [
      { element: 'Arsenic (As)', value: '7.2 ppm' },
      { element: 'Cadmium (Cd)', value: '7.1 ppm' },
      { element: 'Chromium (Cr)', value: '95 ppm' },
      { element: 'Mercury (Hg)', value: '0.85 ppm' },
      { element: 'Lead (Pb)', value: '1.2 ppm' },
      { element: 'Uranium (U)', value: '72 ppm' },
      { element: 'Vanadium (V)', value: '95 ppm' },
      { element: 'LOI @ 900°C', value: '4.24 %' },
      { element: 'Bulk Density', value: '1.42 g/cm³' }
    ]
  },
  {
    id: 'rock-phosphate-64-62',
    title: 'Rock Phosphate',
    grade: '64–62% BPL',
    hsCode: '2510.20',
    source: 'Jordan Phosphate Mines Co. PLC (JPMC)\nISO 9001 · 14001 · 45001 | Export Port – Aqaba',
    type: 'Rock Phosphate · فوسفات صخري · 磷矿石',
    description: {
      en: 'Standard 64–62% BPL bulk rock phosphate exported from Aqaba Port, Jordan. Shipped in large bulk quantities to Asia, MENA and global markets. Certified by Jordan Phosphate Mines Co. PLC.',
      ar: 'فوسفات صخري معياري بدرجة 64-62% BPL يُشحن بالجملة من ميناء العقبة، الأردن. يُشحن بكميات ضخمة إلى آسيا والشرق الأوسط وأسواق عالمية. معتمد من شركة مناجم الفوسفات الأردنية.',
      zh: '标准64-62% BPL磷矿石原矿，从约旦亚喀巴港散装出口。以大批量方式运往亚洲、中东和全球市场。经约旦磷矿股份公司认证。'
    },
    physical: [
      { label: 'Grade', value: '64 – 62% BPL' },
      { label: 'TCP Typical', value: '63.25 %' },
      { label: 'P₂O₅ Typical', value: '28.95 %' },
      { label: 'CaO', value: '44.25 %' },
      { label: 'HS Code', value: '2510.20' }
    ],
    chemical: [
      { parameter: { en: 'P₂O₅', ar: 'خماسي أكسيد الفوسفور', zh: '五氧化二磷' }, value: '28.95' },
      { parameter: { en: 'TCP', ar: 'فوسفات الكالسيوم الثلاثي', zh: '磷酸三钙' }, value: '63.25' },
      { parameter: { en: 'Moisture', ar: 'رطوبة', zh: '水分' }, value: '4.97' },
      { parameter: { en: 'SiO₂', ar: 'ثاني أكسيد السيليكون', zh: '二氧化硅' }, value: '13.20' },
      { parameter: { en: 'Fe₂O₃', ar: 'أكسيد الحديديك', zh: '三氧化二铁' }, value: '0.82' },
      { parameter: { en: 'R₂O₃', ar: 'أكاسيد المعادن', zh: '混合氧化物' }, value: '1.75' },
      { parameter: { en: 'F (Fluoride)', ar: 'فلوريد', zh: '氟化物' }, value: '3.65' },
      { parameter: { en: 'CaO', ar: 'أكسيد الكالسيوم', zh: '氧化钙' }, value: '44.25' },
      { parameter: { en: 'CL⁻ (Chloride)', ar: 'كلوريد', zh: '氯化物' }, value: '0.050' },
      { parameter: { en: 'Na₂O + K₂O', ar: 'أكاسيد القلويات', zh: '碱金属氧化物' }, value: '1.89' },
      { parameter: { en: 'MgO', ar: 'أكسيد المغنيسيوم', zh: '氧化镁' }, value: '0.46' }
    ]
  },
  {
    id: 'rock-phosphate-54-60',
    title: 'Rock Phosphate',
    grade: '54–60% TCP',
    hsCode: '2510.20',
    source: 'Trilogy Supplies Commercial Agencies Trading LLC',
    type: 'Rock Phosphate · فوسفات صخري · 磷矿石',
    description: {
      en: 'Economy-grade 54–60% TCP rock phosphate with detailed chemical and Tyler mesh screen analysis. Suitable for phosphoric acid production, direct soil amendment and manufacturing of compound fertilizers.',
      ar: 'فوسفات صخري اقتصادي بدرجة 54-60% TCP مع تحليل كيميائي وحجمي تفصيلي. مناسب لإنتاج حمض الفوسفوريك وتعديل التربة المباشر وتصنيع الأسمدة المركبة.',
      zh: '54-60% TCP经济级磷矿石，含详细化学和泰勒筛分析。适用于磷酸生产、直接土壤改良及复合肥料生产。'
    },
    physical: [
      { label: 'Grade', value: '54 – 60% TCP' },
      { label: 'P₂O₅ Range', value: '24.7 – 27.46 %' },
      { label: 'CaO Range', value: '38.0 – 48.0 %' },
      { label: 'Moisture Max', value: '6 %' },
      { label: 'HS Code', value: '2510.20' }
    ],
    chemical: [
      { parameter: { en: 'TCP', ar: 'فوسفات الكالسيوم الثلاثي', zh: '磷酸三钙' }, value: '54 – 60' },
      { parameter: { en: 'P₂O₅', ar: 'خماسي أكسيد الفوسفور', zh: '五氧化二磷' }, value: '24.7 – 27.46' },
      { parameter: { en: 'CaO', ar: 'أكسيد الكالسيوم', zh: '氧化钙' }, value: '38.0 – 48.0' },
      { parameter: { en: 'CO₂', ar: 'ثاني أكسيد الكربون', zh: '二氧化碳' }, value: '1.3 – 2.0' },
      { parameter: { en: 'F (Fluoride)', ar: 'فلوريد', zh: '氟化物' }, value: '1.7 – 3.0' },
      { parameter: { en: 'SiO₂', ar: 'ثاني أكسيد السيليكون', zh: '二氧化硅' }, value: '28 Max' },
      { parameter: { en: 'Al₂O₃', ar: 'أكسيد الألومنيوم', zh: '氧化铝' }, value: '2 – 4' },
      { parameter: { en: 'Fe₂O₃', ar: 'أكسيد الحديديك', zh: '三氧化二铁' }, value: '2 – 4' },
      { parameter: { en: 'MgO', ar: 'أكسيد المغنيسيوم', zh: '氧化镁' }, value: '0.1 – 0.65' },
      { parameter: { en: 'Na₂O', ar: 'أكسيد الصوديوم', zh: '氧化钠' }, value: '1.7 – 3.0' },
      { parameter: { en: 'Citric Acid Solubility', ar: 'ذوبان حامض الستريك', zh: '柠檬酸溶解度' }, value: '20.0 – 24.0' },
      { parameter: { en: 'Water Solubility', ar: 'قابلية الذوبان بالماء', zh: '水溶性' }, value: '0.25 – 0.29' },
      { parameter: { en: 'H₂O (Moisture)', ar: 'رطوبة', zh: '水分' }, value: '6 Max' }
    ],
    screens: [
      { size: '+4', spec: '1 – 5 %' },
      { size: '+24', spec: '22.0 – 26.0 %' },
      { size: '+48', spec: '23.0 – 27.0 %' },
      { size: '+100', spec: '15.0 – 19.0 %' },
      { size: '+200', spec: '7.0 – 10.0 %' },
      { size: '+270', spec: '3.0 – 6.0 %' },
      { size: '-270', spec: '2.50 – 7.5 %' }
    ]
  }
];

export const CONSTRUCTION_DATASHEETS: Datasheet[] = [
  {
    id: 'pozzolana-tuff',
    title: 'Pozzolana Volcanic Tuff',
    grade: 'SGS XRF — BS EN 15309:2007',
    hsCode: '2529.30',
    source: 'SGS — Ministry of Energy & Mineral Resources, Jordan\nReport No. 00247/09/2025-CH-001-093 · 18/09/2025',
    type: 'Natural Mineral · معدن طبيعي · 天然矿物',
    description: {
      en: 'Natural Pozzolana is a volcanic tuff mineral sourced from Azraq, Jordan. SGS-certified via X-Ray Spectrometric analysis (BS EN 15309:2007, Report 00247/09/2025-CH-001-093). A naturally occurring siliceous-aluminous material with pozzolanic properties — reacts with calcium hydroxide in the presence of water to form cementitious compounds. Used as a supplementary cementitious material (SCM) for cement manufacturing, concrete blending, and infrastructure projects across MENA.',
      ar: 'البوزولانا الطبيعية معدن توف بركاني مُستخرج من الأزرق، الأردن. معتمدة من SGS بموجب التحليل الطيفي بالأشعة السينية (BS EN 15309:2007، تقرير 00247/09/2025-CH-001-093). مادة طبيعية غنية بالسيليكا والألومينا تتمتع بخصائص بوزولانية، وتُستخدم كمادة سمنتية تكميلية في تصنيع الأسمنت والخرسانة ومشاريع البنية التحتية.',
      zh: '天然火山灰（普佐兰）来自约旦阿兹拉克。经SGS按BS EN 15309:2007（X射线荧光光谱法）认证，报告编号00247/09/2025-CH-001-093。天然含硅铝质火山凝灰岩，具有火山灰活性，用作水泥生产和混凝土掺合的辅助胶凝材料（SCM）。'
    },
    physical: [
      { label: 'Material', value: 'Volcanic Tuff (Pozzolana)' },
      { label: 'Origin', value: 'Azraq — Jordan' },
      { label: 'Bulk Density', value: '0.63 gm/cm³' },
      { label: 'Moisture', value: '0.7 %' },
      { label: 'HS Code', value: '2529.30' },
      { label: 'Packing', value: 'Bulk / Bags' },
      { label: 'Inspection', value: 'SGS BS EN 15309:2007' },
      { label: 'Report No.', value: '00247/09/2025-CH-001-093' }
    ],
    chemical: [
      { parameter: { en: 'SiO₂ — Silicon Dioxide', ar: 'ثاني أكسيد السيليكون', zh: '二氧化硅' }, value: '43.80 Wt.%' },
      { parameter: { en: 'Al₂O₃ — Aluminium Oxide', ar: 'أكسيد الألومينيوم', zh: '氧化铝' }, value: '16.70 Wt.%' },
      { parameter: { en: 'Fe₂O₃ — Iron Oxide', ar: 'أكسيد الحديد', zh: '氧化铁' }, value: '12.30 Wt.%' },
      { parameter: { en: 'CaO — Calcium Oxide', ar: 'أكسيد الكالسيوم', zh: '氧化钙' }, value: '10.40 Wt.%' },
      { parameter: { en: 'MgO — Magnesium Oxide', ar: 'أكسيد المغنيسيوم', zh: '氧化镁' }, value: '5.07 Wt.%' },
      { parameter: { en: 'Na₂O — Sodium Oxide', ar: 'أكسيد الصوديوم', zh: '氧化钠' }, value: '4.00 Wt.%' },
      { parameter: { en: 'TiO₂ — Titanium Dioxide', ar: 'ثاني أكسيد التيتانيوم', zh: '二氧化钛' }, value: '2.96 Wt.%' },
      { parameter: { en: 'K₂O — Potassium Oxide', ar: 'أكسيد البوتاسيوم', zh: '氧化钾' }, value: '1.24 Wt.%' },
      { parameter: { en: 'P₂O₅ — Phosphorus Pentoxide', ar: 'خماسي أكسيد الفوسفور', zh: '五氧化二磷' }, value: '0.94 Wt.%' },
      { parameter: { en: 'MnO — Manganese Oxide', ar: 'أكسيد المنغنيز', zh: '氧化锰' }, value: '0.15 Wt.%' },
      { parameter: { en: 'SO₃ — Sulphur Trioxide', ar: 'ثالث أكسيد الكبريت', zh: '三氧化硫' }, value: '0.066 Wt.%' },
      { parameter: { en: 'Cl — Chlorine', ar: 'كلور', zh: '氯' }, value: '0.060 Wt.%' },
      { parameter: { en: 'L.O.I — Loss on Ignition', ar: 'فقدان الحرق', zh: '烧失量' }, value: '1.94 Wt.%' }
    ]
  }
];

export const METALS_DATASHEETS: Datasheet[] = [
  {
    id: 'hot-rolled-coil',
    title: 'Hot Rolled Coil, Sheet & Plate',
    grade: 'Q235B / SS400 / A36 / S235JR',
    hsCode: '7208.37 / 7208.51',
    source: 'Certified Chinese Mills\nChuangyuan Investment (Singapore)\nISO 9001 · SGS Inspected',
    type: 'Flat Steel · صلب مسطح · 热轧钢卷',
    description: {
      en: 'Full-width hot rolled coils, sheets, and plates — including teardrop (checkered) surface patterns — produced at certified Chinese integrated mills. Conforms to Q235B, SS400, A36, and S235JR structural steel grades. Dimensions: coil/sheet 0.8–25mm × 900–2000mm; plate 6–100mm × up to 4500mm width × 12000mm length. Suitable for structural fabrication, shipbuilding, machinery, and civil construction.',
      ar: 'ملفات وصفائح وألواح فولاذية مدلفنة على الساخن — بما في ذلك الأسطح المُعلَّمة (ماسية) — من مصانع صينية متكاملة ومعتمدة. تتوافق مع درجات الصلب الإنشائي Q235B وSS400 وA36 وS235JR. المقاسات: ملفات/صفائح 0.8–25مم × 900–2000مم؛ ألواح 6–100مم × حتى 4500مم عرضاً × 12000مم طولاً.',
      zh: '热轧卷板（含花纹板）来自经认证的中国一体化钢厂。符合Q235B、SS400、A36、S235JR结构钢等级。规格：卷/板0.8–25mm×900–2000mm；中厚板6–100mm×宽至4500mm×长至12000mm。'
    },
    physical: [
      { label: 'Thickness Range (Coil/Sheet)', value: '0.8–25mm' },
      { label: 'Width (Coil/Sheet)', value: '900–2000mm' },
      { label: 'Thickness (Plate)', value: '6–100mm' },
      { label: 'Width (Plate)', value: '1000–4500mm' },
      { label: 'Length (Plate)', value: '2000–12000mm' },
      { label: 'Surface', value: 'Mill Scale / Teardrop / Pickled' },
      { label: 'HS Code', value: '7208.37 / 7208.51' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.20% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '0.30–0.70%' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '0.30% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.045% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.045% Max' },
      { parameter: { en: 'Nitrogen (N)', ar: 'نيتروجين', zh: '氮' }, value: '0.008% Max' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '235 MPa Min' },
      { size: 'Tensile Strength', spec: '370–500 MPa' },
      { size: 'Elongation', spec: '26% Min' }
    ]
  },
  {
    id: 'cold-rolled-coil',
    title: 'Cold Rolled Coil & Sheet',
    grade: 'SPCC / DC01 / Q195–Q235',
    hsCode: '7209.17 / 7209.18',
    source: 'Certified Chinese Cold Rolling Mills\nChuangyuan Investment (Singapore)\nISO 9001 · SGS Inspected',
    type: 'Flat Steel · صلب مدلفن بارد · 冷轧钢卷',
    description: {
      en: 'Precision cold rolled coils and sheets with tight dimensional tolerance and superior surface finish. Produced to SPCC (JIS G3141) and DC01 (EN 10130) commercial quality grades from Q195–Q235 base steel. Dimensions: 0.30–2.60mm × 800–1500mm. Widely used in automotive panels, home appliances, roofing substrates, and precision fabrication.',
      ar: 'ملفات وصفائح مدلفنة على البارد بتفاوتات بعدية دقيقة وسطح ممتاز. تُنتج وفق درجات SPCC (JIS G3141) وDC01 (EN 10130). المقاسات: 0.30–2.60مم × 800–1500مم.',
      zh: '精密冷轧卷板，尺寸公差严格，表面光洁。执行SPCC（JIS G3141）和DC01（EN 10130）商业级标准。规格：0.30–2.60mm×800–1500mm。'
    },
    physical: [
      { label: 'Thickness', value: '0.30–2.60mm' },
      { label: 'Width', value: '800–1500mm' },
      { label: 'Coil Weight', value: '3–15 MT' },
      { label: 'Surface', value: 'Bright Annealed / Skin-Passed' },
      { label: 'Tolerance', value: '±0.01mm thickness' },
      { label: 'HS Code', value: '7209.17 / 7209.18' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.12% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '0.60% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.045% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.045% Max' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '—' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '140–280 MPa' },
      { size: 'Tensile Strength', spec: '270–410 MPa' },
      { size: 'Elongation (A80)', spec: '28% Min' }
    ]
  },
  {
    id: 'galvanized-coil',
    title: 'Galvanized / Aluzinc Coil & Sheet',
    grade: 'DX51D+Z / SGCC / Aluzinc AZ150',
    hsCode: '7210.49 / 7210.61',
    source: 'Certified Chinese Galvanizing Lines\nChuangyuan Investment (Singapore)\nISO 9001 · SGS Inspected',
    type: 'Coated Steel · صلب مجلفن · 镀锌钢卷',
    description: {
      en: 'Hot-dip galvanized and Aluzinc (55% Al-Zn alloy) coated steel coils and sheets offering superior corrosion resistance. Base: cold rolled Q195–Q235. Galvanized coating weight Z60–Z275 (60–275 g/m²); Aluzinc AZ100–AZ185. Dimensions: 0.11–6.0mm × 750–1500mm. Includes corrugated roofing sheets. Applications: roofing, cladding, HVAC, agricultural structures, and automotive.',
      ar: 'ملفات وصفائح فولاذية مغمورة في الزنك الساخن وملفات ألوزنك (سبيكة 55% ألومنيوم-زنك) بمقاومة تآكل فائقة. وزن الطلاء: Z60–Z275؛ ألوزنك AZ100–AZ185. المقاسات: 0.11–6.0مم × 750–1500مم.',
      zh: '热镀锌及铝锌合金（55%Al-Zn）涂层卷板，耐蚀性优异。镀层重量Z60–Z275；铝锌AZ100–AZ185。规格：0.11–6.0mm×750–1500mm。'
    },
    physical: [
      { label: 'Thickness', value: '0.11–6.0mm' },
      { label: 'Width', value: '750–1500mm' },
      { label: 'Coating (GI)', value: 'Z60–Z275 g/m²' },
      { label: 'Coating (AZ)', value: 'AZ100–AZ185 g/m²' },
      { label: 'Surface', value: 'Regular / Minimized Spangle' },
      { label: 'HS Code', value: '7210.49 / 7210.61' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.12% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '0.60% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.10% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.045% Max' },
      { parameter: { en: 'Titanium (Ti)', ar: 'تيتانيوم', zh: '钛' }, value: '0.30% Max' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '140–300 MPa' },
      { size: 'Tensile Strength', spec: '270–420 MPa' },
      { size: 'Elongation', spec: '22% Min' }
    ]
  },
  {
    id: 'ppgi-ppgl',
    title: 'PPGI / PPGL Pre-Painted Steel',
    grade: 'DX51D+Z+M / Polyester / PVDF',
    hsCode: '7210.70',
    source: 'Certified Chinese Color Coating Lines\nChuangyuan Investment (Singapore)\nISO 9001 · SGS Inspected',
    type: 'Pre-Painted Steel · صلب مطلي · 彩涂钢卷',
    description: {
      en: 'Pre-painted galvanized (PPGI) and Aluzinc (PPGL) steel coils with polyester (PE) or PVDF coating systems. Top coat dry film thickness: 20–25μm (PE) / 25–27μm (PVDF); back coat: 5–7μm. Width: 750–1500mm; thickness: 0.10–2.0mm. RAL color range available. Used in roofing panels, wall cladding, sandwich panels, home appliances, and architectural applications.',
      ar: 'ملفات فولاذية مطلية مسبقاً بالبوليستر (PE) أو PVDF على قاعدة مجلفنة أو ألوزنك. سُمك الطلاء العلوي: 20–25ميكرون (PE) / 25–27ميكرون (PVDF). العرض: 750–1500مم؛ السُمك: 0.10–2.0مم. ألوان RAL متوفرة.',
      zh: '彩涂镀锌（PPGI）及铝锌（PPGL）卷板，涂层体系PE或PVDF。面漆干膜厚度20–25μm（PE）/25–27μm（PVDF）。宽750–1500mm，厚0.10–2.0mm。RAL色系可选。'
    },
    physical: [
      { label: 'Thickness (base)', value: '0.10–2.0mm' },
      { label: 'Width', value: '750–1500mm' },
      { label: 'Top Coat', value: 'PE 20–25μm / PVDF 25–27μm' },
      { label: 'Back Coat', value: '5–7μm' },
      { label: 'Gloss Level', value: '30–80% (60° angle)' },
      { label: 'HS Code', value: '7210.70' }
    ],
    chemical: [
      { parameter: { en: 'Pencil Hardness', ar: 'صلابة القلم', zh: '铅笔硬度' }, value: '2H Min' },
      { parameter: { en: 'T-bend (PE)', ar: 'انحناء T (PE)', zh: 'T弯（PE）' }, value: '2T' },
      { parameter: { en: 'Salt Spray (PE)', ar: 'رش ملحي (PE)', zh: '盐雾试验（PE）' }, value: '500h' },
      { parameter: { en: 'Salt Spray (PVDF)', ar: 'رش ملحي (PVDF)', zh: '盐雾试验（PVDF）' }, value: '1000h' },
      { parameter: { en: 'UV Resistance (PVDF)', ar: 'مقاومة الأشعة فوق البنفسجية', zh: '紫外线耐候性（PVDF）' }, value: 'Excellent' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '140–350 MPa' },
      { size: 'Tensile Strength', spec: '270–420 MPa' },
      { size: 'Elongation', spec: '18% Min' }
    ]
  },
  {
    id: 'wire-rod',
    title: 'Wire Rod',
    grade: 'Q195 / Q215 / Q235 / SAE1006–SAE1018',
    hsCode: '7213.91',
    source: 'Certified Chinese Rod Mills\nChuangyuan Investment (Singapore)\nISO 9001 · SGS Inspected',
    type: 'Long Steel · حديد طولي · 线材',
    description: {
      en: 'Hot rolled wire rod in coil form, produced from continuous casting billets at certified Chinese rod mills. Diameter range: 5.5–25mm. Grades: low-carbon Q195/Q215/Q235 and SAE1006–SAE1018. Applications include drawing wire, nails, welding electrodes, fasteners, mesh, and spring wire after further processing.',
      ar: 'قضيب سلكي مدلفن على الساخن في شكل ملفات، يُنتج من سبائك الصب المستمر في مصانع أسلاك صينية معتمدة. القطر: 5.5–25مم. الدرجات: Q195/Q215/Q235 وSAE1006–SAE1018.',
      zh: '热轧盘条，采用连铸坯在经认证的中国盘条厂生产。直径5.5–25mm，钢种Q195/Q215/Q235及SAE1006–SAE1018。'
    },
    physical: [
      { label: 'Diameter', value: '5.5–25mm' },
      { label: 'Coil Weight', value: '1.8–2.2 MT' },
      { label: 'Coil OD', value: '950–1250mm' },
      { label: 'Surface', value: 'Mill Scale / Pickled' },
      { label: 'Tolerance (diameter)', value: '±0.30mm' },
      { label: 'HS Code', value: '7213.91' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.14–0.22%' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '0.30–0.65%' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '0.30% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.045% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.050% Max' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '235 MPa Min' },
      { size: 'Tensile Strength', spec: '370–500 MPa' },
      { size: 'Elongation', spec: '26% Min' }
    ]
  },
  {
    id: 'deformed-bar',
    title: 'Deformed Bar / Rebar',
    grade: 'HRB400 / HRB500 / B500B / Grade 60',
    hsCode: '7214.20',
    source: 'Certified Chinese Steel Mills\nChuangyuan Investment (Singapore)\nISO 9001 · SGS / Bureau Veritas',
    type: 'Long Steel · حديد تسليح · 螺纹钢',
    description: {
      en: 'Hot rolled deformed (ribbed) steel bars for concrete reinforcement, produced to GB/T 1499.2 (HRB400/500), BS4449 (B500B), and ASTM A615 (Grade 60) standards. Diameter range: 6–50mm; length: 6–12 meters. Available in coil (up to 14mm) and straight bar form. Compliant with seismic design requirements. SGS/BV inspection at mill available.',
      ar: 'قضبان فولاذية مشكَّلة (مضلَّعة) مدلفنة على الساخن لتسليح الخرسانة، تُنتج وفق معايير GB/T 1499.2 (HRB400/500) وBS4449 (B500B) وASTM A615 (الدرجة 60). القطر: 6–50مم؛ الطول: 6–12 متراً.',
      zh: '热轧带肋钢筋，执行GB/T 1499.2（HRB400/500）、BS4449（B500B）及ASTM A615（60级）标准。直径6–50mm，长度6–12米，可盘条（≤14mm）或直条供货。'
    },
    physical: [
      { label: 'Diameter', value: '6–50mm' },
      { label: 'Length', value: '6000–12000mm' },
      { label: 'Form', value: 'Straight Bar / Coil (≤14mm)' },
      { label: 'Surface', value: 'Ribbed (deformed)' },
      { label: 'Standard', value: 'GB/T 1499.2 / BS4449 / ASTM A615' },
      { label: 'HS Code', value: '7214.20' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.25% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '1.60% Max' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '0.80% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.045% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.045% Max' },
      { parameter: { en: 'Carbon Equivalent (CEV)', ar: 'المكافئ الكربوني', zh: '碳当量' }, value: '0.54% Max' }
    ],
    screens: [
      { size: 'Yield Strength (HRB400)', spec: '400 MPa Min' },
      { size: 'Tensile Strength', spec: '570 MPa Min' },
      { size: 'Elongation', spec: '16% Min' },
      { size: 'Ratio Rm/ReL', spec: '≥ 1.25' }
    ]
  },
  {
    id: 'h-beam',
    title: 'H-Beam (Wide Flange)',
    grade: 'Q235B / Q355B / SS400 / A36 / A572 Gr.50',
    hsCode: '7216.33',
    source: 'Certified Chinese Rolling Mills\nChuangyuan Investment (Singapore)\nISO 9001 · GB / JIS / ASTM',
    type: 'Structural Steel · صلب إنشائي · H型钢',
    description: {
      en: 'Hot rolled wide-flange H-beams for structural framing, industrial buildings, bridges, and offshore applications. Size range: 100×100mm to 900×300mm (web height × flange width). Available to GB/T 11263, JIS G3192, and ASTM A992 / A572 Gr.50 standards. Mill certifications and third-party inspection by SGS/BV available on request.',
      ar: 'عوارض H مدلفنة على الساخن للهياكل الإنشائية والمباني الصناعية والجسور. النطاق: 100×100مم إلى 900×300مم. متوفرة وفق GB/T 11263 وJIS G3192 وASTM A992.',
      zh: '热轧宽翼缘H型钢，用于钢结构框架、工业厂房、桥梁及海洋工程。规格100×100mm至900×300mm，执行GB/T 11263、JIS G3192、ASTM A992/A572 Gr.50标准。'
    },
    physical: [
      { label: 'Size Range', value: '100×100 – 900×300mm (H×B)' },
      { label: 'Web Thickness (tw)', value: '6–16mm' },
      { label: 'Flange Thickness (tf)', value: '8–28mm' },
      { label: 'Length', value: '6000–12000mm' },
      { label: 'Standard', value: 'GB/T 11263 / JIS G3192 / ASTM A992' },
      { label: 'HS Code', value: '7216.33' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.20% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '0.30–0.70%' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '0.30% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.045% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.045% Max' }
    ],
    screens: [
      { size: 'Yield Strength (Q235B)', spec: '235 MPa Min' },
      { size: 'Yield Strength (Q355B)', spec: '355 MPa Min' },
      { size: 'Tensile Strength', spec: '370–630 MPa' },
      { size: 'Elongation', spec: '20% Min' }
    ]
  },
  {
    id: 'angle-channel',
    title: 'Steel Angle & Channel',
    grade: 'Q235B / SS400 / A36 — Equal / Unequal Angle; U-Channel',
    hsCode: '7216.21 / 7216.10',
    source: 'Certified Chinese Section Mills\nChuangyuan Investment (Singapore)\nISO 9001 · GB / JIS',
    type: 'Structural Section · مقاطع إنشائية · 角钢/槽钢',
    description: {
      en: 'Hot rolled equal and unequal steel angles (25×25mm to 200×200mm) and U-channels (50×25mm to 300×90mm), produced to GB/T 706, JIS G3192, and ASTM A36 standards. Suitable for transmission towers, trusses, frames, brackets, and general fabrication. Available in 6m and 12m lengths or cut-to-length.',
      ar: 'زوايا فولاذية متساوية وغير متساوية (25×25مم إلى 200×200مم) وقنوات U (50×25مم إلى 300×90مم)، مُنتجة وفق GB/T 706 وJIS G3192. مناسبة لأبراج الضغط العالي والجمالونات والهياكل العامة.',
      zh: '热轧等边/不等边角钢（25×25mm至200×200mm）及U型槽钢（50×25mm至300×90mm），执行GB/T 706、JIS G3192及ASTM A36标准。'
    },
    physical: [
      { label: 'Angle Size', value: '25×25 – 200×200mm' },
      { label: 'Channel Size', value: '50×25 – 300×90mm' },
      { label: 'Leg/Web Thickness', value: '3–24mm' },
      { label: 'Length', value: '6000–12000mm' },
      { label: 'Standard', value: 'GB/T 706 / JIS G3192 / ASTM A36' },
      { label: 'HS Code', value: '7216.21 / 7216.10' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.20% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '0.30–0.70%' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '0.30% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.045% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.045% Max' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '235 MPa Min' },
      { size: 'Tensile Strength', spec: '370–500 MPa' },
      { size: 'Elongation', spec: '26% Min' }
    ]
  }
];

export const ENERGY_DATASHEETS: Datasheet[] = [
  {
    id: 'gas-oil-en590',
    title: 'Gas Oil / Diesel',
    grade: 'EN590 (10ppm)',
    hsCode: '2710.19',
    source: 'Middle East Refineries\nTrilogy Supplies Trading LLC',
    type: 'Refined Petroleum · منتجات بترولية · 精炼石油',
    description: {
      en: 'Ultra-low sulfur diesel (ULSD) conforming to strict EN590 European emission standards. Features exceptional cetane number for clean combustion, advanced lubricating properties, and optimal cold-flow performance. Ensures high engine efficiency and reduced environmental footprint.',
      ar: 'ديزل منخفض الكبريت للغاية (ULSD) يتوافق مع معايير الانبعاثات الأوروبية الصارمة EN590. يتميز برقم سيتان استثنائي للاحتراق النظيف، وخصائص تشحيم متقدمة، وأداء تدفق بارد مثالي. يضمن كفاءة عالية للمحرك ويقلل من البصمة البيئية.',
      zh: '超低硫柴油（ULSD），符合严格的欧洲EN590排放标准。具有卓越的十六烷值，可实现清洁燃烧；先进的润滑性能以及出色的低温流动性。确保极高的发动机效率并减少环境足迹。'
    },
    physical: [
      { label: 'Density @ 15°C', value: '820 - 845 kg/m³' },
      { label: 'Flash Point', value: '55°C Min' },
      { label: 'Cetane Number', value: '51 Min' },
      { label: 'Cloud Point', value: '-5°C' },
      { label: 'Color', value: 'Clear / Pale Yellow' },
      { label: 'HS Code', value: '2710.19' }
    ],
    chemical: [
      { parameter: { en: 'Sulfur Content', ar: 'محتوى الكبريت', zh: '硫含量' }, value: '10.0 mg/kg Max' },
      { parameter: { en: 'Water Content', ar: 'محتوى الماء', zh: '水分含量' }, value: '200 mg/kg Max' },
      { parameter: { en: 'Ash Content', ar: 'محتوى الرماد', zh: '灰分含量' }, value: '0.01% m/m Max' },
      { parameter: { en: 'Polycyclic Aromatic Hydrocarbons', ar: 'مركبات عطرية', zh: '多环芳烃' }, value: '8.0% m/m Max' },
      { parameter: { en: 'Lubricity (HFRR @ 60°C)', ar: 'التشحيم', zh: '润滑性' }, value: '460 µm Max' },
      { parameter: { en: 'Oxidation Stability', ar: 'استقرار الأكسدة', zh: '氧化稳定性' }, value: '25 g/m³ Max' }
    ]
  }
];

export const PETROCHEMICALS_DATASHEETS: Datasheet[] = [
  {
    id: 'hdpe-injection',
    title: 'High Density Polyethylene',
    grade: 'Injection Molding Grade',
    hsCode: '3901.20',
    source: 'SABIC / Borouge\nGlobal Petrochemical Hub',
    type: 'Polymer Resin · بوليمرات · 聚合物树脂',
    description: {
      en: 'High-density polyethylene natural pellets with a narrow molecular weight distribution, designed specifically for high-speed injection molding processes. Provides excellent dimensional stability, impact resistance, and surface gloss for housewares, closures, and industrial parts.',
      ar: 'حبيبات البولي إيثيلين عالي الكثافة الطبيعية مع توزيع ضيق للوزن الجزيئي، مصممة خصيصًا لعمليات القولبة بالحقن عالية السرعة. يوفر استقرارًا ممتازًا للأبعاد ومقاومة للصدمات ولمعان السطح للأدوات المنزلية والأغطية والأجزاء الصناعية.',
      zh: '高密度聚乙烯天然颗粒，具有窄分子量分布，专为高速注塑工艺设计。为家庭用品、瓶盖和工业零件提供出色的尺寸稳定性、抗冲击性和表面光泽。'
    },
    physical: [
      { label: 'Melt Flow Rate (MFR)', value: '8.0 g/10min' },
      { label: 'Density', value: '0.964 g/cm³' },
      { label: 'Form', value: 'Pellets' },
      { label: 'Color', value: 'Natural / Translucent White' },
      { label: 'Packaging', value: '25kg Bags / Octabins' },
      { label: 'HS Code', value: '3901.20' }
    ],
    chemical: [
      { parameter: { en: 'Tensile Strength at Yield', ar: 'قوة الشد', zh: '屈服拉伸强度' }, value: '28 MPa' },
      { parameter: { en: 'Elongation at Break', ar: 'الاستطالة عند الكسر', zh: '断裂伸长率' }, value: '> 100%' },
      { parameter: { en: 'Flexural Modulus', ar: 'معامل الانحناء', zh: '弯曲模量' }, value: '1350 MPa' },
      { parameter: { en: 'IZOD Impact Strength', ar: 'قوة التأثير', zh: '悬臂梁冲击强度' }, value: '40 J/m' },
      { parameter: { en: 'Vicat Softening Temperature', ar: 'درجة حرارة التليين', zh: '维卡软化温度' }, value: '128 °C' },
      { parameter: { en: 'Brittleness Temperature', ar: 'درجة حرارة الهشاشة', zh: '脆化温度' }, value: '< -70 °C' }
    ]
  }
];

/** Every datasheet on the site. Drives the print route and the PDF build step. */
export const ALL_DATASHEETS: Datasheet[] = [
  ...FERTILIZER_DATASHEETS,
  ...CONSTRUCTION_DATASHEETS,
  ...METALS_DATASHEETS,
  ...ENERGY_DATASHEETS,
  ...PETROCHEMICALS_DATASHEETS,
];

export function findDatasheet(id: string): Datasheet | undefined {
  return ALL_DATASHEETS.find((d) => d.id === id);
}

/** Where the build writes the datasheet PDF (ADR-0001: static, soft-gated). */
export function datasheetPdfPath(id: string): string {
  return `/datasheets/${id}.pdf`;
}
