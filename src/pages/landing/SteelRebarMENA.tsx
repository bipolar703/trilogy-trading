import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function SteelRebarMENA() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'Steel Rebar Supplier MENA — Deformed Bar, Wire Rod | Trilogy Trading',
        description: 'Buy deformed steel rebar (6–50mm), wire rod (5.5–25mm), and H-beam from certified Chinese mills. GB/JIS/ASTM. SGS inspected. FOB/CIF to any MENA port. Min 100 MT.',
        keywords: ['steel rebar supplier MENA', 'deformed bar Iraq', 'rebar supplier Jordan', 'steel wire rod MENA', 'H-beam steel Jordan', 'construction steel MENA bulk'],
        path: '/steel-rebar-supplier-mena',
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
