/**
 * Seed script — publishes the three pozzolana drafts from content-drafts/blog/
 * to Firestore, English and Arabic.
 *
 * Run:
 *   gcloud auth application-default login      # once, if ADC is not set up
 *   node scripts/seedPozzolanaPosts.cjs --dry-run   # preview, writes nothing
 *   node scripts/seedPozzolanaPosts.cjs             # publish
 *
 * Idempotent: skips any slug that already exists, so re-running is safe.
 *
 * Differs from seedEPCFPost.cjs in two ways worth knowing:
 *   - it resolves firebase-admin from the root node_modules, because
 *     functions/node_modules does not exist in a fresh checkout, which makes
 *     the older script's require path dead;
 *   - it writes the current post shape, including the answer-engine fields
 *     (metaDescription / answer / faq) and the Arabic fields. The older script
 *     predates those, and a post written in its shape would publish with no
 *     FAQ schema and no Arabic.
 *
 * Field names mirror src/lib/blog.ts so BlogPost.tsx reads every one of them.
 */

// firebase-admin v14 removed the namespaced `admin.firestore()` accessor that
// seedEPCFPost.cjs still uses, so these are the modular entry points.
const { initializeApp } = require('firebase-admin/app')
const { getFirestore, Timestamp } = require('firebase-admin/firestore')

const DRY_RUN = process.argv.includes('--dry-run')

// A dry run only validates the payloads, so skip Firestore init entirely —
// otherwise --dry-run would fail on missing credentials and tell you nothing
// about whether the content is sound.
const db = DRY_RUN ? null : (initializeApp({ projectId: 'onyx-park-464719-g2' }), getFirestore())

/** Staggered so the blog index does not show three identical timestamps. */
const at = (iso) => Timestamp.fromDate(new Date(iso))

const POSTS = [
  {
    slug: 'natural-pozzolana-jordan-supply-specifications-export',
    category: 'commodities',
    featured: false,
    publishedAt: at('2026-09-08T09:00:00Z'),
    readTime: 5,
    tags: ['pozzolana', 'Jordan', 'volcanic tuff', 'SCM', 'export', 'procurement'],

    title: 'Natural Pozzolana in Jordan: Supply, Specifications & Export',
    excerpt:
      'What buyers evaluating Jordanian natural pozzolana need to know before an RFQ — origin, verified chemistry, documentation, and how export coordination actually works.',
    metaDescription:
      'Jordanian natural pozzolana: origin, SGS-verified XRF chemistry, documentation, and export coordination for cement and concrete buyers evaluating supply.',
    answer:
      'Jordanian natural pozzolana is a volcanic tuff mined and processed in Azraq, Jordan, supplied as a supplementary cementitious material for cement and concrete production. Trilogy Trading coordinates bulk export with SGS-verified XRF chemistry (BS EN 15309:2007), minimum order 500 MT, and FOB/CIF/CFR/DAP terms confirmed at RFQ stage.',
    faq: [
      {
        q: "Where does Trilogy Trading's natural pozzolana come from?",
        a: 'The material is sourced from Azraq, Jordan. Chemical analysis is performed by SGS using X-Ray Spectrometry under BS EN 15309:2007 at the Ministry of Energy & Mineral Resources laboratory in Jordan.',
      },
      {
        q: 'What documentation is available with a shipment?',
        a: 'A Certificate of Analysis referencing the SGS XRF testing is available on request, with shipment-specific COAs issued per lot. Buyers evaluating a first order should request the COA alongside the RFQ.',
      },
      {
        q: 'Is every shipment identical to the published XRF results?',
        a: 'The published XRF figures correspond to the available tested sample. Shipment-specific results should always be confirmed via COA, since natural materials carry normal batch-to-batch variation.',
      },
      {
        q: 'What is the minimum order quantity and lead time?',
        a: '500 metric tons minimum, with a typical lead time of 7 to 21 days from contract confirmation.',
      },
      {
        q: 'What Incoterms and export markets are supported?',
        a: 'FOB, CIF, CFR, and DAP terms can be arranged, subject to final quotation and vessel availability. Trilogy Trading coordinates bulk supply to regional cement producers, including Egyptian buyers.',
      },
    ],
    body: `<h2>What is Jordanian natural pozzolana?</h2>
<p>Natural pozzolana is a naturally occurring volcanic material — volcanic tuff — that reacts with calcium hydroxide in the presence of water to form additional cementitious compounds. Trilogy Trading's material is sourced from Azraq, Jordan, and supplied to cement manufacturers, concrete producers, and infrastructure contractors as a supplementary cementitious material (SCM).</p>

<h2>Verified chemistry</h2>
<p>The available laboratory analysis was performed by SGS using X-Ray Spectrometry under BS EN 15309:2007, at the Ministry of Energy &amp; Mineral Resources laboratory in Jordan. The reported combined active oxides (SiO&#8322; + Al&#8322;O&#8323; + Fe&#8322;O&#8323;) are 72.80%, against the &ge;70% threshold cited under ASTM C618 Class N.</p>
<table>
<thead><tr><th>Parameter</th><th>Result</th><th>Unit / Notes</th></tr></thead>
<tbody>
<tr><td>SiO&#8322; + Al&#8322;O&#8323; + Fe&#8322;O&#8323;</td><td>72.80%</td><td>ASTM C618 Class N threshold &ge;70.0%</td></tr>
<tr><td>SO&#8323;</td><td>0.066%</td><td>Threshold &le;4.0%</td></tr>
<tr><td>Loss on Ignition (LOI)</td><td>1.94%</td><td>Threshold &le;10.0%</td></tr>
<tr><td>Moisture</td><td>0.70%</td><td>Threshold &le;3.0%</td></tr>
</tbody>
</table>
<p>Buyers should treat these figures as results from the available tested sample and confirm shipment-specific specifications via Certificate of Analysis (COA) ahead of contract.</p>

<h2>Procurement considerations before an RFQ</h2>
<ul>
<li>Request the COA referencing the SGS XRF report alongside your RFQ, not after.</li>
<li>Confirm destination port, required quantity, and Incoterm (FOB, CIF, CFR, or DAP) up front — commercial terms are set at quotation stage.</li>
<li>Ask whether a pre-shipment sample is available for your own plant trial before committing to a full order.</li>
<li>Material performance in your own mix depends on your cement chemistry, dosage, and grinding fineness — plant trials remain the buyer's responsibility.</li>
</ul>

<h2>Export coordination and logistics</h2>
<p>Trilogy Trading coordinates bulk export of Jordanian natural pozzolana under FOB, CIF, CFR, and DAP terms, subject to final quotation and vessel availability. Minimum order quantity is 500 metric tons, with a typical lead time of 7 to 21 days from contract confirmation. Regional cement producers — including Egyptian buyers — can request destination-specific quotations; see <a href="/jordan-pozzolana-egypt">Jordanian natural pozzolana supply to Egypt</a> for that route specifically.</p>

<h2>Applications</h2>
<p>Natural pozzolana is used in pozzolanic cement production (CEM II/A-P, CEM II/B-P blends), high-durability and marine concrete, mass concrete pours, and infrastructure work including bridges, tunnels, and dam construction. Full technical specifications are published on the <a href="/products/pozzolana">Natural Pozzolana product page</a>.</p>`,

    titleAr: 'البوزولانا الطبيعية في الأردن: التوريد والمواصفات والتصدير',
    excerptAr:
      'ما يحتاج المشترون إلى معرفته عن البوزولانا الطبيعية الأردنية قبل إرسال طلب عرض السعر — المنشأ، والكيمياء المعتمدة، والمستندات، وكيف يجري تنسيق التصدير عملياً.',
    answerAr:
      'البوزولانا الطبيعية الأردنية هي تف بركاني يُستخرج ويُعالَج في الأزرق بالأردن، ويُورَّد كمادة سمنتية تكميلية لإنتاج الأسمنت والخرسانة. تنسّق Trilogy Trading التصدير بالجملة مع تحليل XRF معتمد من SGS (BS EN 15309:2007)، وحد أدنى للطلب يبلغ 500 طن متري، وشروط FOB وCIF وCFR وDAP تُثبَّت عند مرحلة عرض السعر.',
    faqAr: [
      {
        q: 'من أين تأتي البوزولانا الطبيعية التي توردها Trilogy Trading؟',
        a: 'المادة مصدرها الأزرق في الأردن. ويُجرى التحليل الكيميائي من قبل SGS بطريقة التحليل الطيفي بالأشعة السينية بموجب BS EN 15309:2007 في مختبر وزارة الطاقة والثروة المعدنية في الأردن.',
      },
      {
        q: 'ما المستندات المتاحة مع الشحنة؟',
        a: 'تتوفر شهادة تحليل تستند إلى فحص XRF المعتمد من SGS عند الطلب، مع إصدار شهادة تحليل خاصة بكل دفعة. وننصح المشترين الذين يقيّمون أول طلب بطلب شهادة التحليل مع طلب عرض السعر لا بعده.',
      },
      {
        q: 'هل كل شحنة مطابقة تماماً لنتائج XRF المنشورة؟',
        a: 'أرقام XRF المنشورة تخص العينة التي جرى فحصها. ويجب دائماً تأكيد النتائج الخاصة بكل شحنة عبر شهادة التحليل، لأن المواد الطبيعية تحمل تبايناً معتاداً بين دفعة وأخرى.',
      },
      {
        q: 'ما الحد الأدنى لكمية الطلب ومدة التجهيز؟',
        a: 'الحد الأدنى 500 طن متري، ومدة التجهيز المعتادة من 7 إلى 21 يوماً من تاريخ تأكيد العقد.',
      },
      {
        q: 'ما شروط التسليم وأسواق التصدير المدعومة؟',
        a: 'يمكن ترتيب شروط FOB وCIF وCFR وDAP، وفقاً لعرض السعر النهائي وتوفر السفن. وتنسّق Trilogy Trading التوريد بالجملة لمنتجي الأسمنت في المنطقة، بمن فيهم المشترون في مصر.',
      },
    ],
    bodyAr: `<h2>ما هي البوزولانا الطبيعية الأردنية؟</h2>
<p>البوزولانا الطبيعية مادة بركانية تتكوّن طبيعياً — تف بركاني — تتفاعل مع هيدروكسيد الكالسيوم بوجود الماء لتكوين مركبات إسمنتية إضافية. ومصدر المادة التي توردها Trilogy Trading هو الأزرق في الأردن، وتُورَّد لمصانع الأسمنت ومنتجي الخرسانة ومقاولي البنية التحتية بوصفها مادة سمنتية تكميلية (SCM).</p>

<h2>الكيمياء المعتمدة</h2>
<p>أُجري التحليل المخبري المتاح من قبل SGS بطريقة التحليل الطيفي بالأشعة السينية بموجب BS EN 15309:2007، في مختبر وزارة الطاقة والثروة المعدنية في الأردن. وتبلغ نسبة الأكاسيد الفعّالة المُبلّغ عنها (SiO&#8322; + Al&#8322;O&#8323; + Fe&#8322;O&#8323;) 72.80%، مقابل الحد المرجعي &ge;70% المذكور ضمن ASTM C618 الفئة N.</p>
<table>
<thead><tr><th>المعيار</th><th>النتيجة</th><th>الوحدة / ملاحظات</th></tr></thead>
<tbody>
<tr><td>SiO&#8322; + Al&#8322;O&#8323; + Fe&#8322;O&#8323;</td><td>72.80%</td><td>الحد المرجعي لـ ASTM C618 الفئة N &ge;70.0%</td></tr>
<tr><td>SO&#8323;</td><td>0.066%</td><td>الحد &le;4.0%</td></tr>
<tr><td>الفقد بالحرق (LOI)</td><td>1.94%</td><td>الحد &le;10.0%</td></tr>
<tr><td>الرطوبة</td><td>0.70%</td><td>الحد &le;3.0%</td></tr>
</tbody>
</table>
<p>ينبغي للمشترين اعتبار هذه الأرقام نتائج للعينة التي جرى فحصها، وتأكيد المواصفات الخاصة بكل شحنة عبر شهادة التحليل (COA) قبل إبرام العقد.</p>

<h2>اعتبارات الشراء قبل طلب عرض السعر</h2>
<ul>
<li>اطلب شهادة التحليل المستندة إلى تقرير XRF المعتمد من SGS مع طلب عرض السعر، لا بعده.</li>
<li>حدّد ميناء الوصول والكمية المطلوبة وشرط التسليم (FOB أو CIF أو CFR أو DAP) منذ البداية — فالشروط التجارية تُثبَّت في مرحلة عرض السعر.</li>
<li>اسأل عن توفر عينة قبل الشحن لإجراء تجربة في مصنعك قبل الالتزام بطلب كامل.</li>
<li>يعتمد أداء المادة في خلطتك على كيمياء الأسمنت لديك ونسبة الإضافة ونعومة الطحن — وتبقى التجارب المصنعية مسؤولية المشتري.</li>
</ul>

<h2>تنسيق التصدير والخدمات اللوجستية</h2>
<p>تنسّق Trilogy Trading تصدير البوزولانا الطبيعية الأردنية بالجملة وفق شروط FOB وCIF وCFR وDAP، وفقاً لعرض السعر النهائي وتوفر السفن. الحد الأدنى للطلب 500 طن متري، ومدة التجهيز المعتادة من 7 إلى 21 يوماً من تأكيد العقد. ويمكن لمنتجي الأسمنت في المنطقة — بمن فيهم المشترون في مصر — طلب عروض أسعار خاصة بوجهتهم؛ انظر <a href="/jordan-pozzolana-egypt">توريد البوزولانا الطبيعية الأردنية إلى مصر</a> لهذا المسار تحديداً.</p>

<h2>الاستخدامات</h2>
<p>تُستخدم البوزولانا الطبيعية في إنتاج الأسمنت البوزولاني (خلطات CEM II/A-P وCEM II/B-P)، والخرسانة عالية المتانة والبحرية، والصبّات الخرسانية الضخمة، وأعمال البنية التحتية بما فيها الجسور والأنفاق وإنشاء السدود. وتُنشر المواصفات الفنية الكاملة على <a href="/products/pozzolana">صفحة منتج البوزولانا الطبيعية</a>.</p>`,
  },

  {
    slug: 'astm-c618-class-n-pozzolana-explained',
    category: 'commodities',
    featured: false,
    publishedAt: at('2026-09-09T09:00:00Z'),
    readTime: 6,
    tags: ['ASTM C618', 'Class N', 'pozzolana', 'SCM', 'cement standards'],

    title: 'ASTM C618 Class N Natural Pozzolana Explained',
    excerpt:
      "What ASTM C618 Class N actually requires, why chemical analysis alone isn't the whole picture, and how Trilogy Trading's reported XRF results compare to the cited thresholds.",
    metaDescription:
      'ASTM C618 Class N explained: chemical thresholds, physical testing, and how natural pozzolana XRF results are evaluated against the standard.',
    answer:
      "ASTM C618 Class N covers raw or calcined natural pozzolans used as supplementary cementitious materials. It sets chemical thresholds (active oxides, SO3, loss on ignition, moisture) and separate physical performance requirements. The available SGS XRF results for Trilogy Trading's Jordanian pozzolana meet the cited chemical thresholds; physical testing (Strength Activity Index) is evaluated per shipment.",
    faq: [
      {
        q: 'What does ASTM C618 Class N mean?',
        a: 'ASTM C618 is a specification for coal fly ash and raw or calcined natural pozzolan for use in concrete. Class N specifically covers raw or calcined natural pozzolans, distinct from Class F and Class C which apply to fly ash from different coal types.',
      },
      {
        q: 'Does meeting the chemical thresholds mean a material is fully ASTM-compliant?',
        a: 'No. ASTM C618 sets both chemical requirements (active oxides, sulfur trioxide, loss on ignition, moisture) and separate physical requirements (including Strength Activity Index). Chemical compliance is necessary but not sufficient on its own — physical testing is evaluated independently, often per shipment.',
      },
      {
        q: 'What are the chemical thresholds under Class N?',
        a: 'The combined active oxides (SiO2 + Al2O3 + Fe2O3) must be at least 70%. Sulfur trioxide (SO3) is capped at 4.0%, loss on ignition at 10.0%, and moisture content at 3.0%.',
      },
      {
        q: "How does Trilogy Trading's reported analysis compare to these thresholds?",
        a: 'The available SGS XRF analysis (BS EN 15309:2007) reports active oxides of 72.80%, SO3 of 0.066%, loss on ignition of 1.94%, and moisture of 0.70% — all within the cited chemical thresholds for these parameters.',
      },
      {
        q: 'Why does shipment-specific testing still matter?',
        a: "Natural materials carry normal batch-to-batch variation, and physical performance (such as Strength Activity Index) depends on grinding fineness and the buyer's own cement chemistry. Buyers should confirm results via COA per shipment rather than relying solely on published reference figures.",
      },
    ],
    body: `<h2>What is ASTM C618 Class N?</h2>
<p>ASTM C618 is the standard specification covering coal fly ash and raw or calcined natural pozzolan for use as a mineral admixture in concrete. It defines three material classes: Class F and Class C apply to fly ash derived from different coal types, while Class N applies specifically to raw or calcined natural pozzolans — the category that includes volcanic tuff.</p>

<h2>Chemical requirements versus physical requirements</h2>
<p>ASTM C618 sets two distinct categories of requirement, and meeting one does not automatically satisfy the other:</p>
<ul>
<li><strong>Chemical requirements</strong> — combined active oxides (SiO&#8322; + Al&#8322;O&#8323; + Fe&#8322;O&#8323;), sulfur trioxide (SO&#8323;), loss on ignition (LOI), and moisture content.</li>
<li><strong>Physical requirements</strong> — including the Strength Activity Index (SAI), fineness, water requirement, and soundness, which depend on how the material performs once ground and blended into an actual cement or concrete mix.</li>
</ul>
<p>A material can meet every chemical threshold and still require physical testing before a buyer commits to a full-scale trial — the two are evaluated separately, and shipment-specific physical results are not implied by the chemical analysis alone.</p>

<h2>Class N chemical thresholds</h2>
<table>
<thead><tr><th>Parameter</th><th>ASTM C618 Class N Limit</th><th>Reported Result (SGS XRF)</th></tr></thead>
<tbody>
<tr><td>Active Oxides (SiO&#8322;+Al&#8322;O&#8323;+Fe&#8322;O&#8323;)</td><td>&ge; 70.0%</td><td>72.80%</td></tr>
<tr><td>Sulfur Trioxide (SO&#8323;)</td><td>&le; 4.0%</td><td>0.066%</td></tr>
<tr><td>Loss on Ignition (LOI)</td><td>&le; 10.0%</td><td>1.94%</td></tr>
<tr><td>Moisture Content</td><td>&le; 3.0%</td><td>0.70%</td></tr>
</tbody>
</table>
<p>These reported results correspond to the available tested sample (SGS X-Ray Spectrometric analysis, BS EN 15309:2007, Ministry of Energy &amp; Mineral Resources laboratory, Jordan). The available results meet the cited chemical thresholds for these four parameters.</p>

<h2>Why physical testing still matters to buyers</h2>
<p>Strength Activity Index and other physical performance measures depend on variables outside the raw chemistry: grinding fineness, the specific cement the pozzolana is blended with, dosage rate, and curing conditions at the buyer's own plant. This is why cement producers evaluating a new pozzolana source typically run their own plant trial rather than relying on chemical analysis alone — and why Trilogy Trading recommends confirming shipment-specific results via Certificate of Analysis (COA) before finalizing a large order.</p>

<h2>Evaluating a pozzolana supplier against Class N</h2>
<ul>
<li>Ask for the full XRF report, not just a summary — verify the lab, the method (e.g. BS EN 15309:2007), and the date.</li>
<li>Confirm whether physical testing (SAI) has been performed, and at what fineness.</li>
<li>Request a sample for your own plant trial ahead of committing to a bulk order.</li>
<li>Treat published reference figures as representing the tested sample, not a guarantee for every future shipment.</li>
</ul>
<p>Full technical specifications for Trilogy Trading's Jordanian natural pozzolana are published on the <a href="/products/pozzolana">Natural Pozzolana product page</a>.</p>`,

    titleAr: 'شرح معيار ASTM C618 الفئة N للبوزولانا الطبيعية',
    excerptAr:
      'ما الذي يشترطه معيار ASTM C618 الفئة N فعلياً، ولماذا لا يكفي التحليل الكيميائي وحده، وكيف تُقارَن نتائج XRF المُبلّغ عنها بالحدود المرجعية.',
    answerAr:
      'يغطي معيار ASTM C618 الفئة N البوزولانا الطبيعية الخام أو المكلسنة المستخدمة كمادة سمنتية تكميلية. ويضع حدوداً كيميائية (الأكاسيد الفعّالة وSO₃ والفقد بالحرق والرطوبة) ومتطلبات أداء فيزيائية منفصلة. ونتائج XRF المتاحة المعتمدة من SGS للبوزولانا الأردنية التي توردها Trilogy Trading تستوفي الحدود الكيميائية المذكورة؛ أما الفحص الفيزيائي (مؤشر فاعلية المقاومة) فيُقيَّم لكل شحنة.',
    faqAr: [
      {
        q: 'ماذا يعني معيار ASTM C618 الفئة N؟',
        a: 'ASTM C618 مواصفة قياسية للرماد المتطاير الناتج عن الفحم وللبوزولانا الطبيعية الخام أو المكلسنة المستخدمة في الخرسانة. وتغطي الفئة N تحديداً البوزولانا الطبيعية الخام أو المكلسنة، بخلاف الفئتين F وC اللتين تنطبقان على الرماد المتطاير الناتج عن أنواع فحم مختلفة.',
      },
      {
        q: 'هل استيفاء الحدود الكيميائية يعني أن المادة مطابقة بالكامل للمعيار؟',
        a: 'لا. يضع ASTM C618 متطلبات كيميائية (الأكاسيد الفعّالة وثالث أكسيد الكبريت والفقد بالحرق والرطوبة) ومتطلبات فيزيائية منفصلة (منها مؤشر فاعلية المقاومة). فالمطابقة الكيميائية ضرورية لكنها غير كافية وحدها — إذ يُقيَّم الفحص الفيزيائي بشكل مستقل، وغالباً لكل شحنة.',
      },
      {
        q: 'ما الحدود الكيميائية ضمن الفئة N؟',
        a: 'يجب ألّا تقل نسبة الأكاسيد الفعّالة مجتمعة (SiO₂ + Al₂O₃ + Fe₂O₃) عن 70%. ويُحدَّد ثالث أكسيد الكبريت (SO₃) بحد أقصى 4.0%، والفقد بالحرق بحد أقصى 10.0%، والرطوبة بحد أقصى 3.0%.',
      },
      {
        q: 'كيف تُقارَن نتائج التحليل المُبلّغ عنها لدى Trilogy Trading بهذه الحدود؟',
        a: 'يُظهر تحليل XRF المتاح المعتمد من SGS (BS EN 15309:2007) أكاسيد فعّالة بنسبة 72.80%، وSO₃ بنسبة 0.066%، وفقداً بالحرق قدره 1.94%، ورطوبة 0.70% — وجميعها ضمن الحدود الكيميائية المذكورة لهذه المعايير.',
      },
      {
        q: 'لماذا يبقى الفحص الخاص بكل شحنة مهماً؟',
        a: 'لأن المواد الطبيعية تحمل تبايناً معتاداً بين دفعة وأخرى، ولأن الأداء الفيزيائي (مثل مؤشر فاعلية المقاومة) يعتمد على نعومة الطحن وعلى كيمياء الأسمنت لدى المشتري نفسه. لذا ينبغي تأكيد النتائج عبر شهادة التحليل لكل شحنة بدلاً من الاعتماد على الأرقام المرجعية المنشورة وحدها.',
      },
    ],
    bodyAr: `<h2>ما هو معيار ASTM C618 الفئة N؟</h2>
<p>ASTM C618 هو المواصفة القياسية التي تغطي الرماد المتطاير الناتج عن الفحم والبوزولانا الطبيعية الخام أو المكلسنة لاستخدامها كمضاف معدني في الخرسانة. ويعرّف المعيار ثلاث فئات للمواد: تنطبق الفئتان F وC على الرماد المتطاير المشتق من أنواع فحم مختلفة، بينما تنطبق الفئة N تحديداً على البوزولانا الطبيعية الخام أو المكلسنة — وهي الفئة التي يندرج تحتها التف البركاني.</p>

<h2>المتطلبات الكيميائية مقابل المتطلبات الفيزيائية</h2>
<p>يضع ASTM C618 فئتين متمايزتين من المتطلبات، واستيفاء إحداهما لا يعني تلقائياً استيفاء الأخرى:</p>
<ul>
<li><strong>المتطلبات الكيميائية</strong> — الأكاسيد الفعّالة مجتمعة (SiO&#8322; + Al&#8322;O&#8323; + Fe&#8322;O&#8323;)، وثالث أكسيد الكبريت (SO&#8323;)، والفقد بالحرق (LOI)، ونسبة الرطوبة.</li>
<li><strong>المتطلبات الفيزيائية</strong> — وتشمل مؤشر فاعلية المقاومة (SAI) والنعومة والحاجة إلى الماء والثبات، وهي تعتمد على أداء المادة بعد طحنها وخلطها فعلياً في الأسمنت أو الخرسانة.</li>
</ul>
<p>وقد تستوفي مادة ما كل حد كيميائي وتظل بحاجة إلى فحص فيزيائي قبل أن يلتزم المشتري بتجربة واسعة النطاق — فالفئتان تُقيَّمان على حدة، والنتائج الفيزيائية الخاصة بكل شحنة لا تُستنتج من التحليل الكيميائي وحده.</p>

<h2>الحدود الكيميائية للفئة N</h2>
<table>
<thead><tr><th>المعيار</th><th>حد ASTM C618 الفئة N</th><th>النتيجة المُبلّغ عنها (XRF من SGS)</th></tr></thead>
<tbody>
<tr><td>الأكاسيد الفعّالة (SiO&#8322;+Al&#8322;O&#8323;+Fe&#8322;O&#8323;)</td><td>&ge; 70.0%</td><td>72.80%</td></tr>
<tr><td>ثالث أكسيد الكبريت (SO&#8323;)</td><td>&le; 4.0%</td><td>0.066%</td></tr>
<tr><td>الفقد بالحرق (LOI)</td><td>&le; 10.0%</td><td>1.94%</td></tr>
<tr><td>نسبة الرطوبة</td><td>&le; 3.0%</td><td>0.70%</td></tr>
</tbody>
</table>
<p>تخص هذه النتائج المُبلّغ عنها العينة التي جرى فحصها (تحليل طيفي بالأشعة السينية من SGS، وفق BS EN 15309:2007، في مختبر وزارة الطاقة والثروة المعدنية بالأردن). والنتائج المتاحة تستوفي الحدود الكيميائية المذكورة لهذه المعايير الأربعة.</p>

<h2>لماذا يظل الفحص الفيزيائي مهماً للمشترين</h2>
<p>يعتمد مؤشر فاعلية المقاومة وغيره من مقاييس الأداء الفيزيائي على متغيرات خارج الكيمياء الخام: نعومة الطحن، ونوع الأسمنت الذي تُخلط معه البوزولانا، ونسبة الإضافة، وظروف المعالجة في مصنع المشتري نفسه. ولهذا يجري منتجو الأسمنت الذين يقيّمون مصدراً جديداً للبوزولانا تجاربهم المصنعية الخاصة بدلاً من الاعتماد على التحليل الكيميائي وحده — ولهذا توصي Trilogy Trading بتأكيد النتائج الخاصة بكل شحنة عبر شهادة التحليل (COA) قبل إبرام طلب كبير.</p>

<h2>كيف تقيّم مورّد بوزولانا وفق الفئة N</h2>
<ul>
<li>اطلب تقرير XRF الكامل لا ملخصاً فقط — وتحقق من المختبر والطريقة (مثل BS EN 15309:2007) والتاريخ.</li>
<li>تأكّد ممّا إذا كان الفحص الفيزيائي (SAI) قد أُجري، وعند أي درجة نعومة.</li>
<li>اطلب عينة لإجراء تجربة في مصنعك قبل الالتزام بطلب بالجملة.</li>
<li>تعامل مع الأرقام المرجعية المنشورة بوصفها تمثّل العينة المفحوصة، لا ضماناً لكل شحنة مستقبلية.</li>
</ul>
<p>وتُنشر المواصفات الفنية الكاملة للبوزولانا الطبيعية الأردنية التي توردها Trilogy Trading على <a href="/products/pozzolana">صفحة منتج البوزولانا الطبيعية</a>.</p>`,
  },

  {
    slug: 'jordan-volcanic-tuff-cement-concrete',
    category: 'commodities',
    featured: false,
    publishedAt: at('2026-09-10T09:00:00Z'),
    readTime: 5,
    tags: ['volcanic tuff', 'pozzolana', 'Jordan', 'cement', 'concrete', 'SCM'],

    title: "Jordan Volcanic Tuff for Cement & Concrete: What It Is and How It's Used",
    excerpt:
      "Volcanic tuff and natural pozzolana are often used interchangeably — here's the actual relationship between the two terms, and how the material is used in cement and concrete.",
    metaDescription:
      'Volcanic tuff explained: its relationship to natural pozzolana, why it works as a cement additive, and how Jordanian material is supplied and evaluated.',
    answer:
      'Volcanic tuff is a rock formed from compacted volcanic ash and fragments. When it has pozzolanic chemistry — meaning it reacts with calcium hydroxide to form cementitious compounds — it is classified and traded as natural pozzolana. Trilogy Trading supplies Jordanian volcanic tuff as ASTM C618 Class N natural pozzolana for cement and concrete production.',
    faq: [
      {
        q: 'Is volcanic tuff the same thing as natural pozzolana?',
        a: 'Not automatically. Volcanic tuff is a rock type formed from consolidated volcanic ash and fragments. It becomes "natural pozzolana" in the commercial and technical sense only when its chemistry (active oxide content) qualifies it as pozzolanic — meaning it reacts with calcium hydroxide in the presence of water. Trilogy Trading\'s Jordanian material has been tested and meets that chemistry.',
      },
      {
        q: 'Why does volcanic origin matter for cement use?',
        a: 'Volcanic material cools rapidly, which tends to produce the amorphous (non-crystalline) mineral structure that reacts pozzolanically. This is why volcanic tuff is one of the more common natural sources of pozzolana worldwide, alongside processed materials like fly ash.',
      },
      {
        q: 'Does using volcanic tuff require any special processing?',
        a: 'The material requires grinding and screening to the required particle size, but no calcination or thermal treatment — unlike some other SCMs. Trilogy Trading offers multiple gradings from fine (0-4mm) through custom specifications, ground and screened per client requirement.',
      },
      {
        q: 'What role does volcanic tuff play in a cement mix?',
        a: 'As a supplementary cementitious material, it partially replaces clinker in blended cement production (CEM II/A-P and CEM II/B-P formulations), while contributing to durability characteristics such as sulfate resistance and reduced permeability.',
      },
      {
        q: 'Where can I see the verified chemistry for this specific material?',
        a: 'Full XRF results (SGS, BS EN 15309:2007) and ASTM C618 Class N threshold comparison are published on the Natural Pozzolana product page, linked below.',
      },
    ],
    body: `<h2>What is volcanic tuff?</h2>
<p>Volcanic tuff is a rock formed from compacted volcanic ash, fine fragments, and other ejecta deposited during volcanic activity. Its mineral structure — often largely amorphous, or non-crystalline, due to rapid cooling — is what makes certain volcanic tuffs chemically reactive in ways that matter for cement and concrete production.</p>

<h2>How volcanic tuff relates to "natural pozzolana"</h2>
<p>"Pozzolana" is not a rock type — it's a functional classification. A material earns the label when it reacts with calcium hydroxide (produced during cement hydration) in the presence of water, forming additional cementitious compounds. Volcanic tuff is one of the more common natural materials that meets this definition, which is why the terms are often used together or interchangeably in the trade. Not every volcanic tuff qualifies, however — the classification depends on verified chemistry, not just geological origin.</p>
<p>Trilogy Trading's material, sourced from Azraq, Jordan, has been tested by SGS using X-Ray Spectrometry (BS EN 15309:2007) and reports combined active oxides (SiO&#8322;+Al&#8322;O&#8323;+Fe&#8322;O&#8323;) of 72.80% — above the 70% threshold cited under ASTM C618 Class N for natural pozzolans.</p>

<h2>From rock to product: processing and grading</h2>
<p>Unlike some supplementary cementitious materials, natural pozzolana requires no calcination or thermal treatment — a meaningful energy and emissions difference versus manufactured SCMs. The raw material is ground and screened to the particle size a buyer's application requires. Trilogy Trading offers gradings from 0&ndash;4mm (fine) through 30&ndash;50mm (very large), plus custom specifications ground and screened to order.</p>

<h2>Applications in cement and concrete</h2>
<ul>
<li><strong>Cement plants</strong> — pozzolanic cement production (CEM II/A-P, CEM II/B-P), sulfate-resisting and low-heat cement formulations.</li>
<li><strong>Ready-mix concrete</strong> — high-performance and marine concrete, mass concrete pours, self-levelling repair mortars.</li>
<li><strong>Infrastructure</strong> — bridges, tunnels, pavements, dam construction, soil stabilization.</li>
</ul>
<p>Performance in any specific application depends on the buyer's cement chemistry, dosage, and the material's grinding fineness — which is why plant trials remain part of a proper evaluation, independent of the base chemistry.</p>

<h2>Verified specifications</h2>
<p>Full XRF results, the ASTM C618 Class N threshold comparison, and grading options for this material are published on the <a href="/products/pozzolana">Natural Pozzolana product page</a>. Buyers evaluating supply for cement production in Egypt or elsewhere in the region can also see <a href="/jordan-pozzolana-egypt">Jordanian natural pozzolana supply to Egypt</a>.</p>`,

    titleAr: 'التف البركاني الأردني للأسمنت والخرسانة: ما هو وكيف يُستخدم',
    excerptAr:
      'كثيراً ما يُستخدم مصطلحا التف البركاني والبوزولانا الطبيعية بالتبادل — وهنا العلاقة الفعلية بينهما، وكيف تُستخدم المادة في الأسمنت والخرسانة.',
    answerAr:
      'التف البركاني صخر يتكوّن من رماد وشظايا بركانية متماسكة. وحين تتوفر فيه الكيمياء البوزولانية — أي التفاعل مع هيدروكسيد الكالسيوم لتكوين مركبات إسمنتية — يُصنَّف ويُتداول بوصفه بوزولانا طبيعية. وتورّد Trilogy Trading التف البركاني الأردني كبوزولانا طبيعية ضمن ASTM C618 الفئة N لإنتاج الأسمنت والخرسانة.',
    faqAr: [
      {
        q: 'هل التف البركاني هو نفسه البوزولانا الطبيعية؟',
        a: 'ليس تلقائياً. التف البركاني نوع صخري يتكوّن من رماد وشظايا بركانية متماسكة، ولا يصبح «بوزولانا طبيعية» بالمعنى التجاري والفني إلا حين تؤهّله كيميائه (محتوى الأكاسيد الفعّالة) ليكون بوزولانياً — أي متفاعلاً مع هيدروكسيد الكالسيوم بوجود الماء. وقد جرى فحص المادة الأردنية التي توردها Trilogy Trading وثبت استيفاؤها لتلك الكيمياء.',
      },
      {
        q: 'لماذا يهمّ المنشأ البركاني في استخدامات الأسمنت؟',
        a: 'تبرد المادة البركانية بسرعة، ما ينزع إلى إنتاج البنية المعدنية غير المتبلورة التي تتفاعل بوزولانياً. ولهذا يُعد التف البركاني من أكثر المصادر الطبيعية شيوعاً للبوزولانا عالمياً، إلى جانب مواد مُصنَّعة مثل الرماد المتطاير.',
      },
      {
        q: 'هل يتطلب استخدام التف البركاني معالجة خاصة؟',
        a: 'تحتاج المادة إلى طحن وغربلة للوصول إلى حجم الحبيبات المطلوب، لكن دون تكليس أو معالجة حرارية — بخلاف بعض المواد السمنتية التكميلية الأخرى. وتوفّر Trilogy Trading تدرّجات متعددة من الناعم (0–4 مم) وحتى مواصفات مخصصة، مطحونة ومغربلة حسب طلب العميل.',
      },
      {
        q: 'ما الدور الذي يؤديه التف البركاني في خلطة الأسمنت؟',
        a: 'بوصفه مادة سمنتية تكميلية، يحلّ جزئياً محل الكلنكر في إنتاج الأسمنت المخلوط (تركيبات CEM II/A-P وCEM II/B-P)، ويسهم في خصائص المتانة مثل مقاومة الكبريتات وخفض النفاذية.',
      },
      {
        q: 'أين يمكنني الاطلاع على الكيمياء المعتمدة لهذه المادة تحديداً؟',
        a: 'تُنشر نتائج XRF الكاملة (من SGS، وفق BS EN 15309:2007) ومقارنة الحدود المرجعية لـ ASTM C618 الفئة N على صفحة منتج البوزولانا الطبيعية، والرابط أدناه.',
      },
    ],
    bodyAr: `<h2>ما هو التف البركاني؟</h2>
<p>التف البركاني صخر يتكوّن من رماد بركاني متماسك وشظايا دقيقة وغيرها من المقذوفات المترسبة أثناء النشاط البركاني. وبنيته المعدنية — غير المتبلورة إلى حد كبير في الغالب، بفعل التبريد السريع — هي ما يجعل أنواعاً معينة من التف البركاني متفاعلة كيميائياً بصورة مهمة لإنتاج الأسمنت والخرسانة.</p>

<h2>علاقة التف البركاني بـ«البوزولانا الطبيعية»</h2>
<p>«البوزولانا» ليست نوعاً صخرياً، بل تصنيف وظيفي. فالمادة تستحق هذا الوصف حين تتفاعل مع هيدروكسيد الكالسيوم (الناتج أثناء إماهة الأسمنت) بوجود الماء، مكوّنة مركبات إسمنتية إضافية. والتف البركاني من أكثر المواد الطبيعية استيفاءً لهذا التعريف، ولهذا يُستخدم المصطلحان معاً أو بالتبادل في التجارة. غير أن ليس كل تف بركاني مؤهلاً — إذ يتوقف التصنيف على كيمياء مُثبَتة بالفحص، لا على المنشأ الجيولوجي وحده.</p>
<p>وقد جرى فحص المادة التي توردها Trilogy Trading، ومصدرها الأزرق في الأردن، من قبل SGS بطريقة التحليل الطيفي بالأشعة السينية (BS EN 15309:2007)، وبلغت نسبة الأكاسيد الفعّالة مجتمعة (SiO&#8322;+Al&#8322;O&#8323;+Fe&#8322;O&#8323;) 72.80% — أي فوق الحد المرجعي البالغ 70% المذكور ضمن ASTM C618 الفئة N للبوزولانا الطبيعية.</p>

<h2>من الصخر إلى المنتج: المعالجة والتدرّج</h2>
<p>بخلاف بعض المواد السمنتية التكميلية، لا تتطلب البوزولانا الطبيعية أي تكليس أو معالجة حرارية — وهو فارق ذو دلالة في الطاقة والانبعاثات مقارنة بالمواد السمنتية التكميلية المُصنَّعة. وتُطحن المادة الخام وتُغربل إلى حجم الحبيبات الذي يتطلبه تطبيق المشتري. وتوفّر Trilogy Trading تدرّجات من 0&ndash;4 مم (ناعم) وحتى 30&ndash;50 مم (كبير جداً)، إضافة إلى مواصفات مخصصة تُطحن وتُغربل حسب الطلب.</p>

<h2>الاستخدامات في الأسمنت والخرسانة</h2>
<ul>
<li><strong>مصانع الأسمنت</strong> — إنتاج الأسمنت البوزولاني (CEM II/A-P وCEM II/B-P)، وتركيبات الأسمنت المقاوم للكبريتات ومنخفض الحرارة.</li>
<li><strong>الخرسانة الجاهزة</strong> — الخرسانة عالية الأداء والبحرية، والصبّات الخرسانية الضخمة، ومونة الإصلاح ذاتية التسوية.</li>
<li><strong>البنية التحتية</strong> — الجسور والأنفاق والأرصفة وإنشاء السدود وتثبيت التربة.</li>
</ul>
<p>ويتوقف الأداء في أي تطبيق محدد على كيمياء الأسمنت لدى المشتري ونسبة الإضافة ونعومة طحن المادة — ولهذا تبقى التجارب المصنعية جزءاً من أي تقييم سليم، بمعزل عن الكيمياء الأساسية.</p>

<h2>المواصفات المعتمدة</h2>
<p>تُنشر نتائج XRF الكاملة، ومقارنة الحدود المرجعية لـ ASTM C618 الفئة N، وخيارات التدرّج لهذه المادة على <a href="/products/pozzolana">صفحة منتج البوزولانا الطبيعية</a>. ويمكن للمشترين الذين يقيّمون التوريد لإنتاج الأسمنت في مصر أو غيرها من دول المنطقة الاطلاع أيضاً على <a href="/jordan-pozzolana-egypt">توريد البوزولانا الطبيعية الأردنية إلى مصر</a>.</p>`,
  },
]

/** Guard against a half-filled post reaching production. */
function validate(post) {
  const missing = [
    'slug', 'title', 'excerpt', 'body', 'metaDescription', 'answer',
    'titleAr', 'excerptAr', 'bodyAr', 'answerAr',
  ].filter((k) => !post[k] || !String(post[k]).trim())
  if (missing.length) throw new Error(`${post.slug}: empty field(s) ${missing.join(', ')}`)

  if (post.faq.length !== 5 || post.faqAr.length !== 5) {
    throw new Error(
      `${post.slug}: expected 5 FAQ pairs per language, got ${post.faq.length} EN / ${post.faqAr.length} AR`,
    )
  }
  for (const [i, pair] of post.faqAr.entries()) {
    if (!pair.q.trim() || !pair.a.trim()) {
      throw new Error(`${post.slug}: Arabic FAQ pair ${i + 1} is incomplete`)
    }
  }
  // The Arabic fields must actually be Arabic — catches an English string
  // pasted into an *Ar field, which would publish silently and look fine.
  for (const key of ['titleAr', 'excerptAr', 'answerAr', 'bodyAr']) {
    if (!/[؀-ۿ]/.test(post[key])) {
      throw new Error(`${post.slug}: ${key} contains no Arabic characters`)
    }
  }
}

async function main() {
  POSTS.forEach(validate)
  console.log(`[seed] ${POSTS.length} posts validated.`)

  if (DRY_RUN) {
    for (const p of POSTS) {
      console.log(`\n[dry-run] ${p.slug}`)
      console.log(`  title    ${p.title}`)
      console.log(`  titleAr  ${p.titleAr}`)
      console.log(`  body     ${p.body.length} chars EN / ${p.bodyAr.length} chars AR`)
      console.log(`  faq      ${p.faq.length} EN / ${p.faqAr.length} AR`)
      console.log(`  tags     ${p.tags.join(', ')}`)
    }
    console.log('\n[dry-run] Nothing written. Re-run without --dry-run to publish.')
    return
  }

  for (const post of POSTS) {
    const existing = await db.collection('blogPosts').where('slug', '==', post.slug).limit(1).get()
    if (!existing.empty) {
      console.log(`[seed] SKIP  ${post.slug} — already published.`)
      continue
    }
    await db.collection('blogPosts').add(post)
    console.log(`[seed] WROTE ${post.slug}`)
  }

  console.log('\n[seed] Done. The sitemap is generated at build time, so run the')
  console.log('[seed] Hostinger deploy workflow to list these and ping IndexNow.')
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[seed] Fatal:', err.message)
    process.exit(1)
  })
