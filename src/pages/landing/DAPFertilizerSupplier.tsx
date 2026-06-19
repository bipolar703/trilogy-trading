import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function DAPFertilizerSupplier() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'DAP 18-46-0 Fertilizer Supplier — Bulk MENA | Trilogy Trading',
        description: 'Buy DAP 18-46-0 (diammonium phosphate) in bulk. Trilogy Trading sources from JPMC Jordan and GNFC India with SGS inspection. FOB/CIF, min 500 MT, 24h quote.',
        keywords: ['DAP 18-46-0 supplier', 'diammonium phosphate bulk', 'DAP fertilizer MENA', 'buy DAP Jordan', 'JPMC DAP supplier', 'phosphate fertilizer bulk MENA'],
        path: '/dap-fertilizer-supplier',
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
