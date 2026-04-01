export interface DatasheetRow {
  parameter: {
    en: string;
    ar: string;
    zh: string;
  };
  value: string;
}

export interface PhysicalProperty {
  label: string;
  value: string;
}

export interface TraceElement {
  element: string;
  value: string;
}

export interface ScreenAnalysis {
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
    grade: 'Agricultural & Construction Grade',
    hsCode: '2529.30',
    source: 'NARC Jordan Certified Laboratory Analysis\nTrilogy Supplies Trading LLC',
    type: 'Natural Mineral · معدن طبيعي · 天然矿物',
    description: {
      en: 'Natural Pozzolana is a volcanic tuff mineral sourced from the Mafraq Governorate of Jordan. It is a naturally occurring siliceous and aluminous material with pozzolanic properties — meaning it reacts with calcium hydroxide in the presence of water to form cementitious compounds. Rich in calcium, sodium, iron, and magnesium, it serves as a sustainable additive for cement production, soil conditioning, and construction blending.',
      ar: 'البوزولانا الطبيعية هي معدن توف بركاني يُستخرج من محافظة المفرق بالأردن. وهي مادة طبيعية غنية بالسيليكا والألومينا تتمتع بخصائص بوزولانية، مما يعني أنها تتفاعل مع هيدروكسيد الكالسيوم بوجود الماء لتكوين مركبات إسمنتية. غنية بالكالسيوم والصوديوم والحديد والمغنيسيوم، وتُستخدم كإضافة مستدامة في إنتاج الإسمنت وتحسين التربة والمزج الإنشائي.',
      zh: '天然火山灰（普佐兰）是一种来自约旦马弗拉克省的火山凝灰岩矿物。这是一种天然含硅铝质材料，具有火山灰活性——即在有水存在的情况下与氢氧化钙反应，形成胶凝化合物。富含钙、钠、铁和镁，是水泥生产、土壤改良和建筑混合的可持续添加剂。'
    },
    physical: [
      { label: 'Material', value: 'Volcanic Tuff (Pozzolana)' },
      { label: 'Origin', value: 'Mafraq — Jordan' },
      { label: 'pH', value: '7.9 (Neutral)' },
      { label: 'Bulk Density', value: '0.63 gm/cm³' },
      { label: 'Ash Content', value: '98.0 %' },
      { label: 'Moisture', value: '0.7 %' },
      { label: 'Organic Matter', value: '1.3 %' },
      { label: 'EC', value: '0.06 dS/m' },
      { label: 'HS Code', value: '2529.30' },
      { label: 'Packing', value: 'Bulk / Bags' }
    ],
    chemical: [
      { parameter: { en: 'pH — Acidity Level', ar: 'الرقم الهيدروجيني', zh: '酸碱度' }, value: '7.9' },
      { parameter: { en: 'EC — Electrical Conductivity', ar: 'الموصلية الكهربائية', zh: '电导率' }, value: '0.06 dS/m' },
      { parameter: { en: 'Ash Content', ar: 'الرماد', zh: '灰分' }, value: '98.0 %' },
      { parameter: { en: 'Moisture', ar: 'الرطوبة', zh: '水分' }, value: '0.7 %' },
      { parameter: { en: 'Organic Matter', ar: 'المادة العضوية', zh: '有机质' }, value: '1.3 %' },
      { parameter: { en: 'Ca — Calcium', ar: 'كالسيوم', zh: '钙' }, value: '3,867.8 ppm' },
      { parameter: { en: 'Mg — Magnesium', ar: 'مغنيسيوم', zh: '镁' }, value: '1,291.6 ppm' },
      { parameter: { en: 'Na — Sodium', ar: 'صوديوم', zh: '钠' }, value: '5,300.8 ppm' },
      { parameter: { en: 'K — Potassium', ar: 'بوتاسيوم', zh: '钾' }, value: '609.6 ppm' },
      { parameter: { en: 'Fe — Iron', ar: 'حديد', zh: '铁' }, value: '5,300.8 ppm' },
      { parameter: { en: 'Mn — Manganese', ar: 'منغنيز', zh: '锰' }, value: '103.7 ppm' },
      { parameter: { en: 'Zn — Zinc', ar: 'زنك', zh: '锌' }, value: '22.3 ppm' },
      { parameter: { en: 'Cu — Copper', ar: 'نحاس', zh: '铜' }, value: '30.1 ppm' },
      { parameter: { en: 'Bulk Density', ar: 'الكثافة الظاهرية', zh: '容积密度' }, value: '0.63 gm/cm³' }
    ]
  }
];

export const METALS_DATASHEETS: Datasheet[] = [
  {
    id: 'steel-rebar',
    title: 'Steel Rebar',
    grade: 'ASTM A615 / BS4449',
    hsCode: '7214.20',
    source: 'Emirates Steel / Turkish Mills\nISO 9001 · 14001',
    type: 'Construction Metal · حديد تسليح · 钢筋',
    description: {
      en: 'High-yield strength deformed steel rebar for concrete reinforcement. Conforms to ASTM A615 Grade 60 and BS4449 Grade 500B specifications. Available in standard lengths of 12 meters, uniquely suited for heavy civil and commercial infrastructure projects.',
      ar: 'حديد تسليح عالي المقاومة للخرسانة. يتوافق مع مواصفات ASTM A615 الدرجة 60 وBS4449 الدرجة 500B. متوفر بأطوال قياسية تبلغ 12 مترًا، ومناسب خصيصًا لمشاريع البنية التحتية المدنية والتجارية الثقيلة.',
      zh: '用于混凝土加固的高屈服强度变形钢筋。符合ASTM A615 60级和BS4449 500B级规格。标准长度为12米，特别适合重型民用和商业基础设施项目。'
    },
    physical: [
      { label: 'Grade', value: 'Grade 60 / 500B' },
      { label: 'Standard', value: 'ASTM A615 / BS 4449' },
      { label: 'Length', value: '12 Meters (Standard)' },
      { label: 'Diameters', value: '8mm to 40mm' },
      { label: 'Appearance', value: 'Ribbed Surface' },
      { label: 'HS Code', value: '7214.20' }
    ],
    chemical: [
      { parameter: { en: 'Carbon (C)', ar: 'كربون', zh: '碳' }, value: '0.30% Max' },
      { parameter: { en: 'Manganese (Mn)', ar: 'منغنيز', zh: '锰' }, value: '1.20% Max' },
      { parameter: { en: 'Phosphorus (P)', ar: 'فوسفور', zh: '磷' }, value: '0.05% Max' },
      { parameter: { en: 'Sulfur (S)', ar: 'كبريت', zh: '硫' }, value: '0.05% Max' },
      { parameter: { en: 'Silicon (Si)', ar: 'سيليكون', zh: '硅' }, value: '0.30% Max' },
      { parameter: { en: 'Carbon Equivalent (CEV)', ar: 'المكافئ الكربوني', zh: '碳当量' }, value: '0.51% Max' }
    ],
    screens: [
      { size: 'Yield Strength', spec: '420 MPa Min (Gr 60) / 500 MPa Min' },
      { size: 'Tensile Strength', spec: '620 MPa Min' },
      { size: 'Elongation', spec: '9% Min' }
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
