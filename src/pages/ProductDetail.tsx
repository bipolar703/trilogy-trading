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
import QuickQuoteWidget from '@/components/product/QuickQuoteWidget';
import SilicaSections from '@/components/product/SilicaSections';
import PozzolanaSections from '@/components/product/PozzolanaSections';
import RockPhosphateSections from '@/components/product/RockPhosphateSections';

export default function ProductDetail() {
  const { productId } = useParams();
  useStructuredData(productId ? `/products/${productId}` : '/products');
  const { t } = useTranslation();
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
          title={getSEO(`/products/${productId}`).title}
          description={meta.seoDescription}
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
          const faqs = t(`product_detail.faq.${productId}`, { returnObjects: true, defaultValue: [] }) as { q: string; a: string }[];
          if (!Array.isArray(faqs) || faqs.length === 0) return null;
          return (
            <section aria-label={t('product_detail.faq_aria', { name: title, defaultValue: 'Frequently asked questions about {{name}}' })} className="py-16 bg-navy-950 border-t border-white/[0.04]">
              <div className="max-w-4xl mx-auto px-6">
                <p className="text-xs font-display tracking-widest text-gold-400/70 uppercase mb-3">{t('product_detail.faq_eyebrow', { defaultValue: 'FAQ' })}</p>
                <h2 className="text-2xl font-display font-bold text-white mb-8">{t('product_detail.faq_title', { defaultValue: 'Common Questions' })}</h2>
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

        {/* ─── Rock phosphate grades 54-60 TCP and 64-66 BPL ─── */}
        {productId === 'rock-phosphate' && <RockPhosphateSections />}

        <section className="py-16 px-6 border-t border-white/[0.04]">
          <div className="max-w-lg mx-auto">
            <QuickQuoteWidget
              productId={productId!}
              title={title}
              incoterms={meta.incoterms}
            />
          </div>
        </section>

        <ProductCTASection
          productId={productId!}
          title={title}
        />

      </div>
    </PageTransition>
  );
}
