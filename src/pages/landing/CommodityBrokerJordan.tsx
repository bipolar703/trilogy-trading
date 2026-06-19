import LandingPageTemplate from '@/components/landing/LandingPageTemplate'

export default function CommodityBrokerJordan() {
  return (
    <LandingPageTemplate
      seo={{
        title: 'Commodity Broker Jordan — B2B Trading Company Amman | Trilogy Trading',
        description: 'Trilogy Trading LLC is a B2B commodity broker based in Amman, Jordan. We connect verified suppliers with institutional buyers across MENA for fertilizers, metals, energy products, and petrochemicals.',
        keywords: ['commodity broker Jordan', 'B2B commodity trading Jordan', 'trading company Amman', 'commodity broker MENA', 'B2B commodity brokerage Jordan', 'commodity supplier Jordan'],
        path: '/commodity-broker-jordan',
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
