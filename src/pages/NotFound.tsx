import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Package } from 'lucide-react';
import SEO from '@/components/SEO';
import PageTransition from '@/components/PageTransition';
import { useTranslation } from 'react-i18next';

const NotFound: React.FC = () => {
  const { t } = useTranslation()
  return (
    <PageTransition>
    <div className="min-h-screen bg-[#050d1a] flex items-center justify-center px-6">
      <SEO title="Page Not Found" path="/404" />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-2xl mx-auto"
      >
        {/* Large 404 */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-[10rem] md:text-[14rem] font-bold leading-none bg-gradient-to-br from-gold-200 via-gold-500 to-gold-300 bg-clip-text text-transparent select-none"
        >
          404
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="space-y-4 mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            {t('not_found.title')}
          </h2>
          <p className="text-slate-400 text-lg font-light leading-relaxed max-w-md mx-auto">
            {t('not_found.subtitle')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-gold-500 hover:bg-gold-400 text-black font-black uppercase text-[11px] tracking-[0.2em] transition-colors duration-300 shadow-[0_8px_32px_rgba(212,175,55,0.3)]"
          >
            <Home size={16} />
            {t('not_found.back_home')}
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md hover:bg-white/[0.08] hover:border-gold-500/30 text-white font-bold uppercase text-[11px] tracking-[0.2em] transition-all duration-300"
          >
            <Package size={16} />
            {t('nav.products')}
          </Link>
        </motion.div>
      </motion.div>
    </div>
    </PageTransition>
  );
};

export default NotFound;
