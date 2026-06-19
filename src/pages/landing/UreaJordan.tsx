import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function UreaJordan() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'Buy Urea 46%N in Jordan & MENA — Bulk Supplier | Trilogy Trading',
        description: 'Trilogy Trading supplies Urea 46%N (prilled and granular) to buyers across Jordan, Iraq, Egypt, and the Gulf. SGS-inspected, FOB/CIF, min 500 MT. 24h quote.',
        keywords: ['buy urea Jordan', 'urea 46N supplier MENA', 'urea prilled granular bulk', 'nitrogen fertilizer Jordan', 'urea importer Jordan', 'fertilizer supplier MENA'],
        path: '/buy-urea-jordan',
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
