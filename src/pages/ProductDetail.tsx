import { useParams, Link } from 'react-router-dom';
import { useStructuredData } from '@/hooks/useStructuredData';
import { generateProductSchema } from '@/utils/schema';
import { getKeywords } from '@/utils/seo';
import { useTranslation } from 'react-i18next';
import { useRef, useState, useEffect } from 'react';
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

export default function ProductDetail() {
  const { productId } = useParams();
  useStructuredData(productId ? `/products/${productId}` : '/products');
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const containerRef = useRef(null);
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
          <p className="text-white/40 text-sm leading-relaxed font-light">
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
      <div ref={containerRef} className="bg-navy-850 min-h-screen overflow-x-hidden selection:bg-gold-500/30 selection:text-white">
        <SEO
          title={`${title} | ${t('seo.institutional_commodity', { defaultValue: 'Trilogy Strategic Supply' })}`}
          description={description}
          path={`/products/${productId}`}
          keywords={getKeywords(`/products/${productId}`)}
          dateModified="2026-04-22"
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

        {/* ─── Commercial Datasheets ────── */}
        {productId === 'fertilizers' && <ProductDatasheets datasheets={FERTILIZER_DATASHEETS} />}
        {productId === 'construction' && <ProductDatasheets datasheets={CONSTRUCTION_DATASHEETS} />}
        {productId === 'metals' && <ProductDatasheets datasheets={METALS_DATASHEETS} />}
        {productId === 'energy' && <ProductDatasheets datasheets={ENERGY_DATASHEETS} />}
        {productId === 'petrochemicals' && <ProductDatasheets datasheets={PETROCHEMICALS_DATASHEETS} />}

        <ProductCTASection
          productId={productId!}
          title={title}
        />

        {/* Floating Sector Badge (Mobile/Desktop) */}
        <div className={`fixed bottom-12 z-50 pointer-events-none ${isAr ? 'right-12' : 'left-12'}`}>
           <div className={`px-6 py-3 rounded-full bg-navy-900/95 border border-white/10 shadow-2xl flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
              <div className="w-2 h-2 rounded-full bg-gold-400" />
              <span className="text-xs font-black uppercase tracking-[0.3em] text-white/80 uppercase">{title} Channel</span>
           </div>
        </div>

        {/* ─── Footer Spacer ─── */}
        <div className="h-20" />
      </div>
    </PageTransition>
  );
}
