import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function HDPESupplierMENA() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'HDPE Pellets Supplier MENA — Film & Pipe Grade | Trilogy Trading',
        description: 'Buy HDPE (High-Density Polyethylene) pellets in bulk for pipe, film, and injection moulding. Trilogy Trading supplies HDPE to MENA manufacturers. Min 50 MT. 24h quote.',
        keywords: ['HDPE supplier MENA', 'HDPE pellets Jordan', 'polyethylene supplier', 'HDPE pipe grade bulk', 'high density polyethylene MENA', 'plastic resin supplier Jordan'],
        path: '/hdpe-supplier-mena',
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
