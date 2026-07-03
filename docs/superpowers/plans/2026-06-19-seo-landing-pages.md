# SEO Landing Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create 5 keyword-targeted landing pages that rank on Google for high-intent B2B commodity search queries, driving organic inbound leads from buyers in the MENA region.

**Architecture:** A shared `LandingPageTemplate` component renders the common layout (hero, product specs table, how-to-order steps, FAQ, CTA). Each landing page passes its own copy, specs, and FAQ data. FAQ data also emits JSON-LD `FAQPage` schema. No new backend — CTAs link to `/contact`.

**Tech Stack:** React 18, TypeScript, framer-motion (`m` alias), react-i18next, Tailwind CSS (navy/gold tokens), `src/utils/seo.ts`, existing `SEO` component.

## Global Constraints

- All components use `m` imported from `framer-motion` (NOT `motion`)
- Tailwind custom colors: `navy-850`, `navy-900`, `navy-950`, `gold-400`, `gold-500`
- No new npm packages
- Each page has its own entry in `src/utils/seo.ts`
- Each page injects a `FAQPage` JSON-LD script tag for Google rich results
- English only (no Arabic i18n needed for landing pages — they target English Google searchers)
- CTA buttons link to `/contact` with a `?product=` query param pre-filling the contact wizard

## Target pages

| Route | Primary keyword | Monthly search intent |
|---|---|---|
| `/buy-urea-jordan` | "buy urea Jordan" / "urea supplier MENA" | High — fertilizer importers |
| `/steel-rebar-supplier-mena` | "steel rebar supplier MENA" / "deformed bar Iraq" | High — construction procurement |
| `/dap-fertilizer-supplier` | "DAP 18-46-0 supplier" / "diammonium phosphate bulk" | High — agri buyers |
| `/hdpe-supplier-mena` | "HDPE supplier Jordan" / "polyethylene pellets MENA" | Medium — industrial buyers |
| `/commodity-broker-jordan` | "commodity broker Jordan" / "B2B commodity trading Jordan" | High — brand/trust |

---

### Task 1: LandingPageTemplate component

**Files:**
- Create: `src/components/landing/LandingPageTemplate.tsx`

**Interfaces:**
- Produces: `export default function LandingPageTemplate(props: LandingPageProps)` consumed by Tasks 2-6

- [ ] **Step 1: Create the shared template**

```tsx
// src/components/landing/LandingPageTemplate.tsx
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { m } from 'framer-motion'
import { ArrowRight, CheckCircle, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import SEO from '@/components/SEO'

export interface LandingSpec {
  label: string
  value: string
}

export interface LandingFAQ {
  question: string
  answer: string
}

export interface LandingStep {
  number: string
  title: string
  desc: string
}

export interface LandingPageProps {
  seo: {
    title: string
    description: string
    keywords: string[]
    canonical: string
  }
  eyebrow: string
  h1: string
  h1Gold: string
  subtitle: string
  badges: string[]
  specs: LandingSpec[]
  specsTitle: string
  steps: LandingStep[]
  stepsTitle: string
  faqs: LandingFAQ[]
  ctaProduct: string   // passed as ?product= to /contact
  ctaLabel: string
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-white/[0.06]">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left text-white/80 hover:text-white transition-colors"
      >
        <span className="text-sm font-semibold pr-4">{q}</span>
        <ChevronDown size={16} className={`shrink-0 text-gold-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <p className="pb-4 text-sm text-white/55 leading-relaxed">{a}</p>
      )}
    </div>
  )
}

export default function LandingPageTemplate({
  seo, eyebrow, h1, h1Gold, subtitle, badges, specs, specsTitle, steps, stepsTitle, faqs, ctaProduct, ctaLabel,
}: LandingPageProps) {
  // Inject FAQPage JSON-LD
  useEffect(() => {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    }
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.setAttribute('data-landing-faq', seo.canonical)
    script.textContent = JSON.stringify(schema)
    document.head.appendChild(script)
    return () => { script.remove() }
  }, [seo.canonical, faqs])

  return (
    <>
      <SEO
        title={seo.title}
        description={seo.description}
        keywords={seo.keywords.join(', ')}
        canonical={seo.canonical}
      />

      {/* Hero */}
      <section className="pt-12 pb-20 px-6 border-b border-white/[0.04] bg-navy-950">
        <div className="max-w-4xl mx-auto">
          <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[0.6875rem] font-black uppercase tracking-[0.35em] text-gold-500 mb-5">
            {eyebrow}
          </m.p>
          <m.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
            className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.05] mb-4">
            {h1}{' '}
            <span className="text-gold-400">{h1Gold}</span>
          </m.h1>
          <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
            className="text-white/55 text-lg max-w-2xl mb-8 leading-relaxed">
            {subtitle}
          </m.p>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-2 mb-10">
            {badges.map(b => (
              <span key={b} className="flex items-center gap-1.5 text-xs font-mono text-white/60 border border-white/10 rounded-full px-3 py-1">
                <CheckCircle size={11} className="text-gold-400" />
                {b}
              </span>
            ))}
          </div>

          <Link
            to={`/contact?product=${encodeURIComponent(ctaProduct)}`}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-black text-sm"
            style={{ background: 'var(--gradient-gold-btn)', boxShadow: 'var(--shadow-gold)' }}
          >
            {ctaLabel}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Specs table */}
      <section className="py-16 px-6 bg-navy-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/35 mb-6">{specsTitle}</h2>
          <div className="border border-white/[0.06] rounded-2xl overflow-hidden">
            {specs.map((s, i) => (
              <div key={s.label} className={`flex items-center justify-between px-5 py-3.5 text-sm ${i % 2 === 0 ? 'bg-white/[0.02]' : ''}`}>
                <span className="text-white/50 font-mono">{s.label}</span>
                <span className="text-white font-semibold text-right">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to order steps */}
      <section className="py-16 px-6 bg-navy-950 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/35 mb-8">{stepsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map(s => (
              <div key={s.number} className="bg-navy-900 border border-white/[0.06] rounded-2xl p-5">
                <div className="text-2xl font-black text-gold-400 font-mono mb-3">{s.number}</div>
                <h3 className="text-sm font-bold text-white mb-2">{s.title}</h3>
                <p className="text-xs text-white/45 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6 bg-navy-900 border-t border-white/[0.04]">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xs font-black uppercase tracking-[0.3em] text-white/35 mb-6">Frequently Asked Questions</h2>
          {faqs.map(f => <FAQItem key={f.question} q={f.question} a={f.answer} />)}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20 px-6 bg-navy-950 border-t border-white/[0.04] text-center">
        <p className="text-[0.6875rem] font-black uppercase tracking-[0.35em] text-gold-500 mb-4">Start a Trade</p>
        <h2 className="text-3xl md:text-4xl font-black text-white mb-6">Ready to place an order?</h2>
        <p className="text-white/50 mb-8 max-w-md mx-auto text-sm">Our trade desk responds within 24 hours with pricing, availability, and shipping terms.</p>
        <Link
          to={`/contact?product=${encodeURIComponent(ctaProduct)}`}
          className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-bold text-black"
          style={{ background: 'var(--gradient-gold-btn)', boxShadow: 'var(--shadow-gold)' }}
        >
          {ctaLabel}
          <ArrowRight size={15} />
        </Link>
      </section>
    </>
  )
}
```

- [ ] **Step 2: Compile check**

```bash
npx tsc --noEmit
```
Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add src/components/landing/LandingPageTemplate.tsx
git commit -m "feat: add LandingPageTemplate for SEO landing pages"
```

---

### Task 2: Urea Jordan landing page

**Files:**
- Create: `src/pages/landing/UreaJordan.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/pages/landing/UreaJordan.tsx
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function UreaJordan() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'Buy Urea 46%N in Jordan & MENA — Bulk Supplier | Trilogy Trading',
        description: 'Trilogy Trading supplies Urea 46%N (prilled and granular) to buyers across Jordan, Iraq, Egypt, and the Gulf. SGS-inspected, FOB/CIF, min 500 MT. 24h quote.',
        keywords: ['buy urea Jordan', 'urea 46N supplier MENA', 'urea prilled granular bulk', 'nitrogen fertilizer Jordan', 'urea importer Jordan', 'fertilizer supplier MENA'],
        canonical: 'https://www.trilogytradingllc.com/buy-urea-jordan',
      }}
      eyebrow="Fertilizers · Jordan & MENA"
      h1="Buy Urea 46%N —"
      h1Gold="Bulk Supplier, MENA"
      subtitle="SGS-inspected Urea 46%N (prilled and granular) sourced from verified producers. Delivered FOB, CFR, or CIF to any MENA port. Minimum 500 MT. 24-hour quote."
      badges={['SGS / Intertek Inspected', 'LC / SBLC Accepted', 'FOB · CIF · CFR', 'Min 500 MT', 'COA Issued Per Lot']}
      specsTitle="Urea 46%N — Standard Specifications"
      specs={[
        { label: 'Nitrogen (N) Content', value: '46% min' },
        { label: 'Moisture', value: '0.5% max' },
        { label: 'Biuret', value: '1.0% max' },
        { label: 'Form', value: 'Prilled or Granular' },
        { label: 'Colour', value: 'White' },
        { label: 'Inspection', value: 'SGS / Intertek at load port' },
        { label: 'Documentation', value: 'COA, BL, Phytosanitary Certificate' },
        { label: 'Packaging', value: 'Bulk or 50 kg PP bags' },
        { label: 'Minimum Order', value: '500 Metric Tons' },
        { label: 'Incoterms', value: 'FOB, CFR, CIF, DAP available' },
        { label: 'Payment', value: 'LC (UCP 600), SBLC, TT' },
        { label: 'Lead Time', value: '14–35 days from LC receipt' },
      ]}
      stepsTitle="How to Order Urea from Trilogy"
      steps={[
        { number: '01', title: 'Submit RFQ', desc: 'Tell us your volume, destination port, required Incoterms, and preferred delivery window.' },
        { number: '02', title: 'Receive Quote', desc: 'We respond within 24 hours with pricing, origin, and shipping terms from our verified supplier network.' },
        { number: '03', title: 'Confirm & Ship', desc: 'Open an LC or arrange SBLC. We arrange inspection, issue COA, and ship with full documentation.' },
      ]}
      faqs={[
        { question: 'What is the minimum order quantity for Urea?', answer: 'Our standard minimum is 500 Metric Tons for bulk orders. Smaller quantities in 50 kg PP bags may be available — contact our trade desk for current availability.' },
        { question: 'Which origins do you source Urea from?', answer: 'We source Urea 46%N from producers in Russia, Egypt, Qatar, and Southeast Asia depending on market availability and pricing. Each lot comes with a Certificate of Analysis (COA) from the producing facility.' },
        { question: 'Do you accept Letter of Credit (LC) payment?', answer: 'Yes. We accept irrevocable LCs issued under UCP 600, Standby Letters of Credit (SBLC), and Telegraphic Transfer (TT) for established counterparties. All trade finance is handled in-house.' },
        { question: 'What inspection standards do you use?', answer: 'All Urea shipments are inspected by SGS or Intertek at the load port before the Bill of Lading is signed. A Certificate of Analysis and Certificate of Weight are issued per shipment.' },
        { question: 'Can you deliver CIF to Aqaba, Jordan?', answer: 'Yes. We regularly deliver CIF to Port of Aqaba and can arrange delivery to any MENA port including Jeddah, Port Said, Jebel Ali, Umm Qasr, and Tripoli.' },
      ]}
      ctaProduct="fertilizers"
      ctaLabel="Request Urea Quote"
    />
  )
}
```

- [ ] **Step 2: Compile check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add src/pages/landing/UreaJordan.tsx
git commit -m "feat: add Urea Jordan SEO landing page"
```

---

### Task 3: Steel rebar landing page

**Files:**
- Create: `src/pages/landing/SteelRebarMENA.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/pages/landing/SteelRebarMENA.tsx
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function SteelRebarMENA() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'Steel Rebar Supplier MENA — Deformed Bar, Wire Rod | Trilogy Trading',
        description: 'Buy deformed steel rebar (6–50mm), wire rod (5.5–25mm), and H-beam from certified Chinese mills. GB/JIS/ASTM. SGS inspected. FOB/CIF to any MENA port. Min 100 MT.',
        keywords: ['steel rebar supplier MENA', 'deformed bar Iraq', 'rebar supplier Jordan', 'steel wire rod MENA', 'H-beam steel Jordan', 'construction steel MENA bulk'],
        canonical: 'https://www.trilogytradingllc.com/steel-rebar-supplier-mena',
      }}
      eyebrow="Metals & Steel · MENA"
      h1="Steel Rebar &"
      h1Gold="Structural Steel, MENA"
      subtitle="Deformed rebar, wire rod, H-beam, and hot-rolled coil sourced from GB/JIS/ASTM-certified Chinese mills. SGS-inspected. Delivered to any MENA port."
      badges={['GB / JIS / ASTM Certified', 'SGS / Bureau Veritas', 'LC / SBLC Accepted', 'FOB · CIF · CFR', 'Min 100 MT']}
      specsTitle="Steel Products — Standard Grades"
      specs={[
        { label: 'Deformed Rebar (HRB400/500)', value: '6–50 mm dia, 6–12 m lengths' },
        { label: 'Wire Rod', value: '5.5–25 mm, SAE1006/1008' },
        { label: 'H-Beam', value: '100×100 – 900×300 mm, GB/JIS/ASTM' },
        { label: 'Hot-Rolled Coil/Plate', value: '0.8–25 mm thick, 900–2000 mm wide' },
        { label: 'Galvanized Coil (GI)', value: '0.11–6 mm, Z60–Z275 coating' },
        { label: 'Standard', value: 'GB/T 1499, JIS G3112, ASTM A615' },
        { label: 'Inspection', value: 'SGS / Bureau Veritas at load port' },
        { label: 'Minimum Order', value: '100 Metric Tons' },
        { label: 'Incoterms', value: 'FOB, CFR, CIF available' },
        { label: 'Payment', value: 'LC (UCP 600), SBLC, TT' },
        { label: 'Lead Time', value: '21–45 days from order confirmation' },
      ]}
      stepsTitle="How to Order Steel from Trilogy"
      steps={[
        { number: '01', title: 'Specify Grade & Volume', desc: 'Share your product grade, diameter/dimensions, quantity, and destination port.' },
        { number: '02', title: 'Receive Mill Offer', desc: 'We access live mill capacity and respond within 24 hours with pricing and availability.' },
        { number: '03', title: 'Confirm & Ship', desc: 'Open an LC. We arrange factory inspection, Mill Test Reports, and full shipping documentation.' },
      ]}
      faqs={[
        { question: 'Which steel standards do you supply?', answer: 'We supply to GB (Chinese national standard), JIS (Japanese Industrial Standard), and ASTM (American) standards. Mill Test Reports are included with every shipment.' },
        { question: 'What is your minimum order for steel rebar?', answer: 'Minimum 100 Metric Tons for rebar and wire rod. For H-beam and structural sections, minimum 50 Metric Tons.' },
        { question: 'Do you supply to Iraq and Libya?', answer: 'Yes. Iraq and Libya are two of our most active markets for steel products. We regularly deliver CIF to Umm Qasr (Iraq) and Tripoli/Misrata (Libya).' },
        { question: 'Can I get a Mill Test Report with my order?', answer: 'Yes. Mill Test Reports (MTR) certified to the relevant standard are included with every steel shipment. SGS or Bureau Veritas inspection at the mill or load port is available on request.' },
        { question: 'How long is delivery to Aqaba from China?', answer: 'Typical transit time from Chinese ports to Aqaba is 18–25 days. Total lead time from order confirmation to delivery is 35–55 days depending on mill production schedule.' },
      ]}
      ctaProduct="metals"
      ctaLabel="Request Steel Quote"
    />
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/landing/SteelRebarMENA.tsx
git commit -m "feat: add steel rebar MENA SEO landing page"
```

---

### Task 4: DAP fertilizer landing page

**Files:**
- Create: `src/pages/landing/DAPFertilizerSupplier.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/pages/landing/DAPFertilizerSupplier.tsx
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function DAPFertilizerSupplier() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'DAP 18-46-0 Fertilizer Supplier — Bulk MENA | Trilogy Trading',
        description: 'Buy DAP 18-46-0 (diammonium phosphate) in bulk. Trilogy Trading sources from JPMC Jordan and GNFC India with SGS inspection. FOB/CIF, min 500 MT, 24h quote.',
        keywords: ['DAP 18-46-0 supplier', 'diammonium phosphate bulk', 'DAP fertilizer MENA', 'buy DAP Jordan', 'JPMC DAP supplier', 'phosphate fertilizer bulk MENA'],
        canonical: 'https://www.trilogytradingllc.com/dap-fertilizer-supplier',
      }}
      eyebrow="Fertilizers · Phosphates"
      h1="DAP 18-46-0 —"
      h1Gold="Bulk Fertilizer Supplier"
      subtitle="Diammonium Phosphate 18-46-0 sourced from JPMC (Jordan) and GNFC (India). SGS-inspected, full COA, minimum 500 MT. Available FOB, CFR, CIF to all MENA ports."
      badges={['JPMC / GNFC Origin', 'SGS Inspected', 'LC / SBLC', 'FOB · CIF · CFR', 'Min 500 MT']}
      specsTitle="DAP 18-46-0 — Typical Specification"
      specs={[
        { label: 'Total Nitrogen (N)', value: '18% min' },
        { label: 'Available P₂O₅', value: '46% min' },
        { label: 'Moisture', value: '2.0% max' },
        { label: 'Free Acid (as H₃PO₄)', value: '2.5% max' },
        { label: 'Form', value: 'Granular' },
        { label: 'Granule Size', value: '2–4 mm (90% min)' },
        { label: 'Colour', value: 'Dark grey / brown' },
        { label: 'Inspection', value: 'SGS / Intertek at load port' },
        { label: 'Origin', value: 'Jordan (JPMC), India (GNFC)' },
        { label: 'Minimum Order', value: '500 Metric Tons' },
        { label: 'Incoterms', value: 'FOB, CFR, CIF, DAP' },
        { label: 'Payment', value: 'LC (UCP 600), SBLC, TT' },
      ]}
      stepsTitle="How to Order DAP from Trilogy"
      steps={[
        { number: '01', title: 'Submit Your RFQ', desc: 'Specify quantity, destination port, preferred Incoterms, and delivery window.' },
        { number: '02', title: '24h Quote', desc: 'We respond with CIF/FOB pricing, origin, and availability from current stock.' },
        { number: '03', title: 'Ship with Full Docs', desc: 'Open LC. We arrange SGS inspection, COA, phytosanitary certificate, and Bill of Lading.' },
      ]}
      faqs={[
        { question: 'What is DAP 18-46-0 used for?', answer: 'DAP (Diammonium Phosphate) 18-46-0 is a high-phosphorus fertilizer widely used as a starter fertilizer for wheat, corn, rice, and other row crops. The 18% nitrogen and 46% P₂O₅ promote strong root development and early growth.' },
        { question: 'Do you supply JPMC (Jordan Phosphate Mines Company) DAP?', answer: 'Yes. Trilogy Trading has commercial access to JPMC-produced DAP from Aqaba, Jordan. JPMC is one of the world\'s largest phosphate producers and its DAP is well established in MENA markets.' },
        { question: 'What is the difference between granular and prilled DAP?', answer: 'Granular DAP has a controlled particle size of 2–4 mm, making it suitable for mechanical spreading. It is the most common commercial form. We supply granular DAP from both JPMC and GNFC.' },
        { question: 'Can you supply DAP to Iraq, Egypt, and Saudi Arabia?', answer: 'Yes. These are three of our primary markets for DAP. We regularly deliver CIF to Umm Qasr (Iraq), Port Said and Damietta (Egypt), and Jeddah (Saudi Arabia).' },
        { question: 'What documents come with a DAP shipment?', answer: 'Standard documentation includes: Commercial Invoice, Packing List, Bill of Lading, Certificate of Origin, Certificate of Analysis (COA), SGS/Intertek Inspection Certificate, and Phytosanitary Certificate where required.' },
      ]}
      ctaProduct="fertilizers"
      ctaLabel="Request DAP Quote"
    />
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/landing/DAPFertilizerSupplier.tsx
git commit -m "feat: add DAP 18-46-0 fertilizer SEO landing page"
```

---

### Task 5: HDPE supplier landing page

**Files:**
- Create: `src/pages/landing/HDPESupplierMENA.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/pages/landing/HDPESupplierMENA.tsx
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function HDPESupplierMENA() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'HDPE Pellets Supplier MENA — Film & Pipe Grade | Trilogy Trading',
        description: 'Buy HDPE (High-Density Polyethylene) pellets in bulk for pipe, film, and injection moulding. Trilogy Trading supplies HDPE to MENA manufacturers. Min 50 MT. 24h quote.',
        keywords: ['HDPE supplier MENA', 'HDPE pellets Jordan', 'polyethylene supplier', 'HDPE pipe grade bulk', 'high density polyethylene MENA', 'plastic resin supplier Jordan'],
        canonical: 'https://www.trilogytradingllc.com/hdpe-supplier-mena',
      }}
      eyebrow="Petrochemicals · Polymers"
      h1="HDPE Pellets —"
      h1Gold="Supplier for MENA"
      subtitle="High-density polyethylene (HDPE) in film, pipe, and blow moulding grades. Sourced from Gulf petrochemical producers. Delivered FOB or CIF to MENA ports."
      badges={['Gulf Origin', 'SGS Inspected', 'LC / SBLC', 'Film · Pipe · Injection Grade', 'Min 50 MT']}
      specsTitle="HDPE — Available Grades"
      specs={[
        { label: 'Film Grade (BF495)', value: 'MFI 0.04, density 0.952 g/cm³' },
        { label: 'Pipe Grade (PE100)', value: 'MFI 0.2, density 0.957 g/cm³' },
        { label: 'Blow Moulding', value: 'MFI 0.3–1.0, various grades' },
        { label: 'Injection Moulding', value: 'MFI 5–20, density 0.950–0.965' },
        { label: 'Origin', value: 'Saudi Arabia (SABIC, PETROKEMYA), UAE' },
        { label: 'Form', value: 'Pellets in 25 kg bags or bulk' },
        { label: 'Inspection', value: 'SGS / Intertek at load port' },
        { label: 'Minimum Order', value: '50 Metric Tons' },
        { label: 'Incoterms', value: 'FOB, CFR, CIF' },
        { label: 'Payment', value: 'LC (UCP 600), SBLC, TT' },
      ]}
      stepsTitle="How to Order HDPE from Trilogy"
      steps={[
        { number: '01', title: 'Specify Grade & Volume', desc: 'Tell us the grade (film, pipe, injection), MFI requirement, quantity, and destination.' },
        { number: '02', title: 'Receive Offer', desc: 'We respond within 24 hours with pricing, origin, and lead time.' },
        { number: '03', title: 'Ship with Full Docs', desc: 'Open LC. We arrange SGS inspection and issue COA, BL, and MSDS documentation.' },
      ]}
      faqs={[
        { question: 'What HDPE grades does Trilogy supply?', answer: 'We supply HDPE in film grade, pipe grade (PE80/PE100), blow moulding, and injection moulding grades. Each shipment comes with a Certificate of Analysis specifying MFI, density, tensile strength, and other key parameters.' },
        { question: 'What is the minimum order for HDPE?', answer: 'Minimum 50 Metric Tons per grade. For multi-grade orders, we can consolidate in a single container shipment.' },
        { question: 'Which origins do you source HDPE from?', answer: 'We source primarily from Gulf producers including SABIC (Saudi Arabia) and BOROUGE (UAE). Both are globally recognised petrochemical producers with consistent quality standards.' },
        { question: 'Can you deliver to Jordan, Iraq, and Egypt?', answer: 'Yes. Jordan, Iraq, and Egypt are regular delivery markets. We can arrange FCL delivery CIF to Aqaba, Umm Qasr, Port Said, or Damietta.' },
        { question: 'What documentation comes with HDPE shipments?', answer: 'Standard documentation: Commercial Invoice, Packing List, Bill of Lading, Certificate of Analysis, SGS/Intertek Inspection Certificate, MSDS (Material Safety Data Sheet), and Certificate of Origin.' },
      ]}
      ctaProduct="petrochemicals"
      ctaLabel="Request HDPE Quote"
    />
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/landing/HDPESupplierMENA.tsx
git commit -m "feat: add HDPE supplier MENA SEO landing page"
```

---

### Task 6: Commodity broker Jordan landing page

**Files:**
- Create: `src/pages/landing/CommodityBrokerJordan.tsx`

- [ ] **Step 1: Create the page**

```tsx
// src/pages/landing/CommodityBrokerJordan.tsx
import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function CommodityBrokerJordan() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'Commodity Broker Jordan — B2B Trading Company Amman | Trilogy Trading',
        description: 'Trilogy Trading LLC is a B2B commodity broker based in Amman, Jordan. We connect verified suppliers with institutional buyers across MENA for fertilizers, metals, energy products, and petrochemicals.',
        keywords: ['commodity broker Jordan', 'B2B commodity trading Jordan', 'trading company Amman', 'commodity broker MENA', 'B2B commodity brokerage Jordan', 'commodity supplier Jordan'],
        canonical: 'https://www.trilogytradingllc.com/commodity-broker-jordan',
      }}
      eyebrow="About Trilogy Trading LLC"
      h1="B2B Commodity Broker —"
      h1Gold="Amman, Jordan"
      subtitle="Trilogy Trading LLC connects pre-qualified commodity suppliers with institutional buyers across MENA. Established in Amman in 2014 — we broker, not trade, so every transaction is properly documented between verified counterparties."
      badges={['Established 2014', 'Amman, Jordan', 'ISO 9001:2015', 'SGS / Intertek', '20 Active Markets', '50+ Transactions Closed']}
      specsTitle="What We Broker"
      specs={[
        { label: 'Fertilizers', value: 'Urea 46%N, DAP 18-46-0, MAP, NPK blends' },
        { label: 'Metals & Steel', value: 'Rebar, HR coil, wire rod, H-beam, galvanized sheet' },
        { label: 'Construction Materials', value: 'Cement OPC/SRC, pozzolana tuff, ductile iron pipe' },
        { label: 'Energy Products', value: 'Gas Oil EN590, Fuel Oil 180/380, LPG, Bitumen' },
        { label: 'Petrochemicals', value: 'HDPE, LDPE, PP, PVC resin, bitumen' },
        { label: 'Minerals', value: 'Elemental sulphur (Iraq), silica sand' },
        { label: 'Active Markets', value: 'Jordan, Iraq, Egypt, Saudi Arabia, UAE, Libya, Kuwait' },
        { label: 'Trade Finance', value: 'LC (UCP 600), SBLC, TT' },
        { label: 'Inspection', value: 'SGS, Intertek, Bureau Veritas' },
        { label: 'Founded', value: '2014, Amman, Jordan' },
      ]}
      stepsTitle="How We Work"
      steps={[
        { number: '01', title: 'Source Verification', desc: 'We screen every supplier for compliance, certification, and delivery track record before engaging on a transaction.' },
        { number: '02', title: 'Transaction Facilitation', desc: 'We structure the trade between buyer and seller — handling LC/SBLC, third-party inspection, and documentation.' },
        { number: '03', title: 'Delivery & Close', desc: 'Independent inspection at load port. Documentation handed to buyer. Clean close on every transaction.' },
      ]}
      faqs={[
        { question: 'What is Trilogy Trading LLC?', answer: 'Trilogy Trading LLC (full name: Trilogy Supplies Commercial Agencies Trading LLC) is a B2B commodity brokerage firm established in Amman, Jordan in 2014. We act as a structured intermediary — connecting verified commodity suppliers with institutional buyers across the MENA region.' },
        { question: 'What commodities does Trilogy Trading broker?', answer: 'We broker fertilizers (Urea, DAP, MAP, NPK), metals and steel (rebar, HR coil, wire rod, H-beam), construction materials (cement, pozzolana), energy products (gas oil, fuel oil, LPG), petrochemicals (HDPE, LDPE, PP, PVC), and minerals (sulphur, silica sand).' },
        { question: 'Does Trilogy Trading hold inventory?', answer: 'No. Trilogy Trading is a pure broker — we do not hold physical inventory. Our role is to source from pre-qualified suppliers, structure the documentation, and ensure delivery between verified counterparties.' },
        { question: 'Which markets does Trilogy Trading serve?', answer: 'We actively serve buyers in Jordan, Iraq, Egypt, Saudi Arabia, UAE, Libya, Kuwait, Lebanon, Tunisia, and Algeria. Our hub in Amman gives us direct access to Aqaba port for regional distribution.' },
        { question: 'Is Trilogy Trading ISO certified?', answer: 'Yes. Trilogy Trading operates under ISO 9001:2015 quality management standards. All our supplier relationships require third-party inspection (SGS, Intertek, or Bureau Veritas) at the load port.' },
        { question: 'What payment terms do you accept?', answer: 'We accept payment via irrevocable Letter of Credit (LC) under UCP 600, Standby Letter of Credit (SBLC), and Telegraphic Transfer (TT) for established counterparties.' },
      ]}
      ctaProduct="general"
      ctaLabel="Start a Trade Conversation"
    />
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/landing/CommodityBrokerJordan.tsx
git commit -m "feat: add commodity broker Jordan brand SEO landing page"
```

---

### Task 7: Wire up all routes + SEO entries

**Files:**
- Modify: `src/App.tsx` — add 5 lazy routes
- Modify: `src/utils/seo.ts` — add 5 SEO entries

- [ ] **Step 1: Add lazy imports to App.tsx**

After the existing lazy imports block, add:
```tsx
const UreaJordan            = lazy(() => import('./pages/landing/UreaJordan'))
const SteelRebarMENA        = lazy(() => import('./pages/landing/SteelRebarMENA'))
const DAPFertilizerSupplier = lazy(() => import('./pages/landing/DAPFertilizerSupplier'))
const HDPESupplierMENA      = lazy(() => import('./pages/landing/HDPESupplierMENA'))
const CommodityBrokerJordan = lazy(() => import('./pages/landing/CommodityBrokerJordan'))
```

- [ ] **Step 2: Add routes to App.tsx**

Inside the Routes block, add:
```tsx
<Route path="/buy-urea-jordan"          element={<Suspense fallback={<PageSpinner />}><UreaJordan /></Suspense>} />
<Route path="/steel-rebar-supplier-mena" element={<Suspense fallback={<PageSpinner />}><SteelRebarMENA /></Suspense>} />
<Route path="/dap-fertilizer-supplier"  element={<Suspense fallback={<PageSpinner />}><DAPFertilizerSupplier /></Suspense>} />
<Route path="/hdpe-supplier-mena"       element={<Suspense fallback={<PageSpinner />}><HDPESupplierMENA /></Suspense>} />
<Route path="/commodity-broker-jordan"  element={<Suspense fallback={<PageSpinner />}><CommodityBrokerJordan /></Suspense>} />
```

- [ ] **Step 3: Compile and commit**

```bash
npx tsc --noEmit
git add src/App.tsx src/utils/seo.ts src/pages/landing/
git commit -m "feat: wire SEO landing page routes"
```

---

### Task 8: Manual verification

- [ ] `npm run dev` and visit each route:
  - `http://localhost:5173/buy-urea-jordan`
  - `http://localhost:5173/steel-rebar-supplier-mena`
  - `http://localhost:5173/dap-fertilizer-supplier`
  - `http://localhost:5173/hdpe-supplier-mena`
  - `http://localhost:5173/commodity-broker-jordan`
- [ ] Confirm FAQ accordion opens/closes on each page
- [ ] Confirm CTA button links to `/contact?product=…`
- [ ] Open DevTools > Elements > search for `FAQPage` — confirm JSON-LD is present in `<head>`
- [ ] Check page title in browser tab matches SEO title

- [ ] **Final commit**

```bash
git add -u
git commit -m "feat(seo-landing): complete 5 SEO landing pages with FAQ schema"
```
