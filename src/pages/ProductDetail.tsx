import { useParams, Link } from 'react-router-dom';
import { useStructuredData } from '@/hooks/useStructuredData';
import { generateProductSchema } from '@/utils/schema';
import { getSEO } from '@/utils/seo';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import SEO from '@/components/SEO';
import PageTransition from '@/components/PageTransition';
import { ArrowLeft } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '@/data/siteData';
import { PRODUCT_META } from '@/data/productData';
import { ProductDatasheets } from '@/components/ProductDatasheets';
import {
  FERTILIZER_DATASHEETS,
  CONSTRUCTION_DATASHEETS,
  METALS_DATASHEETS,
  ENERGY_DATASHEETS,
  PETROCHEMICALS_DATASHEETS
} from '@/data/datasheets';
import { getMarketPulse, CommodityPrice } from '@/services/alphaVantage';
import { getEconomicPulse, FredSeriesInfo } from '@/services/fred';
import ProductHero from '@/components/product/ProductHero';
import ProductSpecsTable from '@/components/product/ProductSpecsTable';
import ProductCTASection from '@/components/product/ProductCTASection';
import SilicaSections from '@/components/product/SilicaSections';
import PozzolanaSections from '@/components/product/PozzolanaSections';

export default function ProductDetail() {
  const { productId } = useParams();
  useStructuredData(productId ? `/products/${productId}` : '/products');
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const [marketPulse, setMarketPulse] = useState<Record<string, CommodityPrice> | null>(null);
  const [economicPulse, setEconomicPulse] = useState<FredSeriesInfo[] | null>(null);
  const [loadingPulse, setLoadingPulse] = useState(true);

  const product = PRODUCT_CATEGORIES.find(p => p.id === productId);
  const meta = PRODUCT_META[productId || ''];

  useEffect(() => {
    if (!productId || !meta || !product) return;

    const schema = generateProductSchema({
      id: productId,
      name: product.title,
      description: meta.description,
      category: meta.sector,
      specs: meta.specs,
      origin: meta.origin,
      incoterms: meta.incoterms,
      inspection: meta.inspection,
      minOrder: meta.minOrder,
      leadTime: meta.leadTime,
      images: meta.images ?? (meta.image ? [meta.image] : []),
    });

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-dynamic-product', productId);
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      document.head
        .querySelectorAll(`script[data-dynamic-product="${productId}"]`)
        .forEach((s) => s.remove());
    };
  }, [productId, meta, product]);

  useEffect(() => {
    if (productId) {
      setLoadingPulse(true);
      Promise.all([
        getMarketPulse(productId),
        getEconomicPulse(productId),
      ]).then(([market, economic]) => {
        setMarketPulse(market);
        setEconomicPulse(economic);
        setLoadingPulse(false);
      }).catch(() => {
        setLoadingPulse(false);
      });
    }
  }, [productId]);

  if (!product || !meta) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-850 text-white font-display">
        <div className="text-center space-y-6 max-w-sm px-6">
          <div className="w-16 h-px bg-gold-500/30 mx-auto" />
          <h1 className="text-4xl font-black uppercase tracking-tighter">
            {t('product_detail.offline.title', { defaultValue: 'Security Protocol: Offline' })}
          </h1>
          <p className="text-white/55 text-sm leading-relaxed font-light">
            {t('product_detail.offline.desc', { defaultValue: 'The requested commodity channel is restricted or unavailable.' })}
          </p>
          <Link to="/products" className="inline-flex items-center gap-2 text-gold-500 font-black uppercase tracking-[0.3em] text-xs pt-4">
            <ArrowLeft size={14} /> {t('product_detail.offline.back', { defaultValue: 'Return to Terminal' })}
          </Link>
        </div>
      </div>
    );
  }

  const title = t(`products.${product.id}.title`, { defaultValue: product.title });
  const subtitle = t(`products.${product.id}.subtitle`, { defaultValue: product.subtitle });
  const description = t(`products.${product.id}.long_description`, { defaultValue: meta.description });

  return (
    <PageTransition>
      <div className="bg-navy-850 min-h-screen overflow-x-hidden selection:bg-gold-500/30 selection:text-white">
        <SEO
          title={`${title} | ${t('seo.institutional_commodity', { defaultValue: 'Trilogy Strategic Supply' })}`}
          description={description}
          path={`/products/${productId}`}
          keywords={getSEO(`/products/${productId}`).keywords.join(', ')}
          dateModified="2026-06-24"
        />

        <ProductHero
          productId={productId!}
          product={product}
          meta={meta}
          title={title}
          subtitle={subtitle}
          description={description}
        />

        <ProductSpecsTable
          productId={productId!}
          meta={meta}
          title={title}
          marketPulse={marketPulse}
          economicPulse={economicPulse}
          loadingPulse={loadingPulse}
        />

        {/* ─── FAQ Section (static HTML for AI crawler citability) ─── */}
        {(() => {
          const faqData: Record<string, { q: string; a: string }[]> = {
            fertilizers: [
              {
                q: 'What fertilizer grades does Trilogy Trading supply?',
                a: 'Trilogy Trading supplies Urea 46%N (prilled and granular), DAP 18-46-0 (Diammonium Phosphate), MAP 12-61-0 (Monoammonium Phosphate), custom NPK blends, and Ammonium Sulphate 21%N. All grades are sourced from certified producers and inspected by SGS or Bureau Veritas. Minimum order: 500 metric tonnes. Incoterms: FOB, CIF, or CFR.',
              },
              {
                q: 'What is DAP 18-46-0 fertilizer and where does Trilogy source it?',
                a: 'DAP (Diammonium Phosphate) 18-46-0 is a high-phosphate fertilizer containing 18% nitrogen and 46% P₂O₅, widely used for pre-planting soil enrichment. Trilogy Trading sources DAP 18-46-0 from Jordan Phosphate Mines Company (JPMC) and GNFC with SGS or Intertek third-party inspection at origin.',
              },
            ],
            metals: [
              {
                q: 'What steel products does Trilogy Trading supply?',
                a: 'Trilogy Trading supplies hot-rolled coil and plate (0.8–25 mm), cold-rolled coil (0.30–2.60 mm), galvanized steel (aluzinc coil, PPGI/PPGL), wire rod (5.5–25 mm), deformed rebar (6–50 mm), H-beam (100×100 to 900×300 mm), angle, and channel. All products are sourced from certified Chinese mills to GB, JIS, and ASTM standards.',
              },
              {
                q: 'What steel standards does Trilogy Trading supply to?',
                a: 'Steel products are supplied to GB (Chinese National Standard), JIS (Japanese Industrial Standard), and ASTM (American Society for Testing and Materials) standards as specified by the buyer. Mill certificates (MTC) and pre-shipment inspection reports by SGS or Intertek are included with every shipment.',
              },
            ],
            energy: [
              {
                q: 'What energy products does Trilogy Trading supply?',
                a: 'Trilogy Trading supplies ULSD diesel (10 ppm sulfur, EN 590 / ASTM D975), fuel oil (IFO 380, IFO 180), jet fuel (Jet A-1, DEF STAN 91-091), crude oil (various API grades), and LPG (propane/butane mix). Delivery under FOB, CIF, or CFR Incoterms. Minimum order: 500,000 litres.',
              },
              {
                q: 'What diesel specification does Trilogy Trading supply?',
                a: 'Trilogy Trading supplies Ultra Low Sulfur Diesel (ULSD) with 10 ppm maximum sulfur content, meeting EN 590 (European) and ASTM D975 (American) specifications. Cetane number minimum 51. Used for road transport, power generation, and industrial equipment across MENA.',
              },
            ],
            srf: [
              {
                q: 'What is Solid Recovered Fuel (SRF) and what grades does Trilogy supply?',
                a: 'Solid Recovered Fuel (SRF) is a high-calorific alternative fuel produced from non-hazardous waste, classified under EN 15359. Trilogy Trading supplies EN 15359-certified SRF with net calorific value (NCV) of 14–22 MJ/kg, chlorine content below 0.5%, and ash content below 15%. Supplied to cement kilns, industrial furnaces, and waste-to-energy facilities. Origin: Germany, Netherlands, UK, Austria.',
              },
              {
                q: 'Why do cement kilns use SRF instead of coal?',
                a: 'SRF offers cement kilns approximately 40% lower CO₂ emissions compared to coal while achieving similar calorific values (NCV 17.1 MJ/kg). The 64.4% biomass fraction qualifies SRF as a partially renewable fuel. Trilogy Trading\'s SRF has 0.11% chlorine content — within kiln operational limits — and meets EN 15359 Class 3 classification for industrial co-processing.',
              },
            ],
            pozzolana: [
              {
                q: 'What is natural pozzolana and what standard does it meet?',
                a: 'Natural pozzolana is a volcanic material that reacts with calcium hydroxide in the presence of water to form additional cementitious compounds. Trilogy Trading supplies natural pozzolana from Azraq, Jordan, classified as ASTM C618 Class N, with active oxides (SiO₂ + Al₂O₃ + Fe₂O₃) of 72.80% against the ≥70% requirement, SO₃ of 0.066%, and loss on ignition of 1.94%. Analysis is SGS-certified by X-Ray Spectrometry (BS EN 15309:2007) at the Ministry of Energy & Mineral Resources laboratory in Jordan.',
              },
              {
                q: 'How much clinker can natural pozzolana replace in cement production?',
                a: 'Natural pozzolana can replace 15–40% of clinker in cement production (CEM II/A-P and CEM II/B-P blends) with no capital expenditure or production-line changes. Because it requires no calcination, every percentage point of replacement directly cuts CO₂ emissions and cost per tonne, while the pozzolanic reaction improves late strength, sulfate resistance, and durability. Minimum order: 500 MT. Incoterms: FOB, CIF, CFR, or DAP.',
              },
            ],
            sulphur: [
              {
                q: 'What sulphur grades does Trilogy Trading supply?',
                a: 'Trilogy Trading supplies granular sulphur (99.5%+ purity) and crushed lump sulphur sourced from Iraqi oil refineries and natural deposits, including Mishraq and Kirkuk fields. Available in bulk or 1 MT big bags. Minimum order: 500 metric tonnes. Applications: sulphuric acid production for fertilizers, petrochemical processing, rubber vulcanization, and pharmaceuticals.',
              },
              {
                q: 'What sulphur purity does Trilogy Trading guarantee?',
                a: 'Trilogy Trading supplies elemental sulphur with minimum 99.5% purity, as certified by SGS or Intertek third-party inspection at origin. Chemical analysis includes carbon (max 0.02%), ash (max 0.03%), acidity (max 0.001%), and moisture (max 0.1%). Certificate of Analysis and MSDS are provided with every shipment.',
              },
            ],
          };
          const faqs = faqData[productId!];
          if (!faqs) return null;
          return (
            <section aria-label={`Frequently asked questions about ${title}`} className="py-16 bg-navy-950 border-t border-white/[0.04]">
              <div className="max-w-4xl mx-auto px-6">
                <p className="text-xs font-display tracking-widest text-gold-400/70 uppercase mb-3">FAQ</p>
                <h2 className="text-2xl font-display font-bold text-white mb-8">Common Questions</h2>
                <div className="divide-y divide-white/[0.06]">
                  {faqs.map((faq, i) => (
                    <details key={i} className="group py-4" {...(i === 0 ? { open: true } : {})}>
                      <summary className="flex items-center justify-between cursor-pointer list-none gap-4">
                        <h3 className="text-base font-display font-semibold text-white/90">{faq.q}</h3>
                        <span className="flex-shrink-0 text-gold-400/60 group-open:rotate-45 transition-transform duration-200 text-xl leading-none">+</span>
                      </summary>
                      <p className="mt-3 text-sm text-white/60 leading-relaxed">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          );
        })()}

        {/* ─── Commercial Datasheets ────── */}
        {productId === 'fertilizers' && <ProductDatasheets datasheets={FERTILIZER_DATASHEETS} />}
        {productId === 'pozzolana' && <ProductDatasheets datasheets={CONSTRUCTION_DATASHEETS} />}
        {productId === 'metals' && <ProductDatasheets datasheets={METALS_DATASHEETS} />}
        {productId === 'energy' && <ProductDatasheets datasheets={ENERGY_DATASHEETS} />}
        {productId === 'petrochemicals' && <ProductDatasheets datasheets={PETROCHEMICALS_DATASHEETS} />}

        {/* ─── Silica-specific content (industries, grades, particle sizes, why-us, contact) ─── */}
        {productId === 'silica' && <SilicaSections />}

        {/* ─── Pozzolana-specific content (overview, benefits, C618 compliance, grading, applications, sustainability) ─── */}
        {productId === 'pozzolana' && <PozzolanaSections />}

        <ProductCTASection
          productId={productId!}
          title={title}
        />

        {/* Floating Sector Badge (Mobile/Desktop) — decorative, product name already in h1 */}
        <div aria-hidden="true" className={`fixed bottom-12 z-50 pointer-events-none ${isAr ? 'right-12' : 'left-12'}`}>
           <div className={`px-6 py-3 rounded-full bg-navy-900/95 border border-white/10 shadow-2xl flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
              <div className="w-2 h-2 rounded-full bg-gold-400" />
              <span className="text-xs font-black uppercase tracking-[0.3em] text-white/80">{title} Channel</span>
           </div>
        </div>

      </div>
    </PageTransition>
  );
}
