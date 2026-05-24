import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import MagneticButton from '@/components/MagneticButton';

export interface ProductCTASectionProps {
  productId: string;
  title: string;
}

export default function ProductCTASection({ productId, title }: ProductCTASectionProps) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  return (
    <section className="relative py-40 overflow-hidden border-t border-white/[0.04]">
       <div className="max-w-[1200px] mx-auto px-6 text-center space-y-14 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-10"
          >
              <div className={`inline-flex items-center gap-3 px-5 py-2 border border-white/[0.07] ${isAr ? '' : ''}`}>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/70" />
                <span className="text-[0.5875rem] font-black uppercase tracking-[0.45em] text-white/35">{t('product_detail.cta.badge')}</span>
              </div>

              <h2 className="text-6xl md:text-[clamp(80px,10vw,140px)] font-black text-white tracking-tighter uppercase leading-[0.8] font-cta-display">
                {t('product_detail.cta.title_part1')} <br />
                <span className="text-gold-400 italic font-cta-serif lowercase font-light">{t('product_detail.cta.title_part2')}</span>
              </h2>

              <p className="text-[0.9375rem] text-white/35 font-light max-w-lg mx-auto leading-relaxed font-body">
                {t('product_detail.cta.desc', { title })}
              </p>

              <div className={`flex flex-col sm:flex-row items-center justify-center gap-6 pt-6 ${isAr ? 'flex-row-reverse' : ''}`}>
                 <MagneticButton>
                    <Link
                      to={`/contact?product=${productId}`}
                      className="px-14 py-5 bg-white text-black font-black uppercase tracking-[0.3em] text-xs hover:bg-gold-400 transition-colors active:scale-95"
                    >
                      {t('product_detail.cta.button')}
                    </Link>
                 </MagneticButton>
                 <Link to="/products" className={`group text-white/30 hover:text-white/65 transition-colors text-[0.6875rem] uppercase font-black tracking-[0.3em] flex items-center gap-3 ${isAr ? 'flex-row-reverse' : ''}`}>
                    <ArrowLeft size={14} className={`transition-transform ${isAr ? 'group-hover:translate-x-1 rotate-180' : 'group-hover:-translate-x-1'}`} /> {t('product_detail.cta.other_verticals')}
                 </Link>
              </div>
          </motion.div>
       </div>
    </section>
  );
}
