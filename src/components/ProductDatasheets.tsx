import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { 
  Printer, 
  FileText, 
  Globe2, 
  Activity, 
  Layers,
  FlaskConical,
  CornerDownRight,
  ArrowRight
} from 'lucide-react';
import { Datasheet } from '@/data/datasheets';
import MagneticButton from '@/components/MagneticButton';
import { Link } from 'react-router-dom';

type Language = 'en' | 'ar' | 'zh' | 'all';

interface ProductDatasheetsProps {
  datasheets: Datasheet[];
}

export const ProductDatasheets: React.FC<ProductDatasheetsProps> = ({ datasheets }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [lang, setLang] = useState<Language>('all');
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const currentDatasheet = datasheets[activeTab];

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: 0.6, 
        staggerChildren: 0.1 
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="relative py-24 px-6 overflow-hidden bg-[#05070a]">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold-500/20 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gold-500/20 to-transparent" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold-500/[0.02] rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />

      <div className="max-w-[1400px] mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className={`space-y-4 ${isAr ? 'text-right' : 'text-left'}`}>
            <motion.div 
              initial={{ opacity: 0, x: isAr ? 20 : -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-3 ${isAr ? 'flex-row-reverse' : ''}`}
            >
              <div className="h-px w-8 bg-gold-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500">
                {t('common.datasheets.title')}
              </span>
            </motion.div>
            <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter uppercase font-display leading-[0.9]">
              {isAr ? (
                <>أوراق البيانات <span className="gradient-text-gold italic font-serif lowercase">التجارية</span></>
              ) : (
                <>Commercial <span className="gradient-text-gold italic font-serif lowercase">Datasheets</span></>
              )}
            </h2>
            <p className={`text-white/40 text-sm max-w-xl font-light leading-relaxed ${isAr ? 'mr-auto' : 'ml-0'}`}>
              {t('common.datasheets.subtitle')}
            </p>
          </div>

          {/* Lang Toggle */}
          <div className="flex bg-white/[0.03] border border-white/10 p-1 rounded-2xl backdrop-blur-xl">
            {(['en', 'ar', 'zh', 'all'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  lang === l 
                    ? 'bg-gold-500 text-black' 
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className={`flex overflow-x-auto pb-4 mb-12 no-scrollbar gap-4 border-b border-white/5 ${isAr ? 'flex-row-reverse' : ''}`}>
          {datasheets.map((ds, idx) => (
            <button
              key={ds.id}
              onClick={() => setActiveTab(idx)}
              className={`flex-shrink-0 group relative px-8 py-6 transition-all rounded-t-3xl overflow-hidden ${
                isAr ? 'text-right' : 'text-left'
              } ${
                activeTab === idx 
                  ? 'bg-white/[0.03] text-white' 
                  : 'text-white/30 hover:text-white/60'
              }`}
            >
              {activeTab === idx && (
                <motion.div 
                  layoutId="activeTabGlow"
                  className="absolute inset-0 bg-gradient-to-b from-gold-500/[0.05] to-transparent pointer-events-none"
                />
              )}
              <div className="relative z-10">
                <span className="block text-[8px] font-black uppercase tracking-[0.4em] text-gold-500/50 mb-2">{ds.grade}</span>
                <span className="text-lg font-bold tracking-tight uppercase">{ds.title}</span>
                {activeTab === idx && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute -bottom-6 left-0 right-0 h-1 bg-gold-500" 
                  />
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Datasheet Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentDatasheet.id}
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={containerVariants}
            className="space-y-16"
          >
            {/* Header Data */}
            <div className="flex flex-col xl:flex-row justify-between items-start gap-12 pt-8">
              <div className="space-y-6 flex-1">
                <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                  <div className="px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-[10px] font-black text-gold-500 uppercase tracking-widest">
                    {currentDatasheet.type}
                  </div>
                  <span className="text-white/20 font-mono text-[10px] uppercase">
                    {t('common.datasheets.hs_code')}: {currentDatasheet.hsCode}
                  </span>
                </div>
                <h3 className={`text-4xl md:text-6xl font-black text-white tracking-tighter uppercase font-display leading-[0.9] ${isAr ? 'text-right' : 'text-left'}`}>
                  {currentDatasheet.title} <span className="text-gold-500/40 text-4xl block md:inline md:ml-4">{currentDatasheet.grade}</span>
                </h3>
                <div className="h-px w-full bg-gradient-to-r from-white/10 to-transparent" />
                
                {/* Multi-lang Description Grid */}
                <div className={`grid gap-8 ${lang === 'all' ? 'lg:grid-cols-3' : 'grid-cols-1'}`}>
                  {(lang === 'en' || lang === 'all') && (
                    <motion.div variants={itemVariants} className="space-y-3 p-8 rounded-[2rem] bg-white/[0.02] border border-white/5">
                      <div className="flex items-center gap-2 text-gold-500/50">
                        <Globe2 size={12} />
                        <span className="text-[9px] font-black uppercase tracking-[0.3em]">ENGLISH_PROTOCOL</span>
                      </div>
                      <p className="text-white/50 text-sm font-light leading-relaxed font-serif italic">{currentDatasheet.description.en}</p>
                    </motion.div>
                  )}
                  {(lang === 'ar' || lang === 'all') && (
                    <motion.div variants={itemVariants} className="space-y-3 p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 dir-rtl">
                      <div className="flex items-center justify-end gap-2 text-gold-500/50">
                        <span className="text-[9px] font-black uppercase tracking-[0.3em] font-sans">البروتوكول العربي</span>
                        <Globe2 size={12} />
                      </div>
                      <p className="text-white/50 text-base font-medium leading-relaxed text-right font-arabic">{currentDatasheet.description.ar}</p>
                    </motion.div>
                  )}
                  {(lang === 'zh' || lang === 'all') && (
                    <motion.div variants={itemVariants} className="space-y-3 p-8 rounded-[2rem] bg-white/[0.02] border border-white/5">
                      <div className="flex items-center gap-2 text-gold-500/50">
                        <Globe2 size={12} />
                        <span className="text-[9px] font-black uppercase tracking-[0.3em]">中文协议</span>
                      </div>
                      <p className="text-white/50 text-sm font-light leading-relaxed font-chinese">{currentDatasheet.description.zh}</p>
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="w-full xl:w-96 space-y-6 pt-12 xl:pt-0 shrink-0">
                <div className="p-8 rounded-[2.5rem] bg-gold-500/[0.03] border border-gold-500/20 space-y-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:scale-110 transition-transform pointer-events-none">
                    <FlaskConical size={120} />
                  </div>
                  <div className={isAr ? 'text-right' : 'text-left'}>
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/20 block mb-4">
                      {t('common.datasheets.certified_source')}
                    </span>
                    <p className="text-sm font-bold text-white/80 whitespace-pre-line leading-relaxed">{currentDatasheet.source}</p>
                  </div>
                  <button 
                    onClick={handlePrint}
                    className="w-full py-4 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-white hover:bg-gold-500 hover:text-black transition-all"
                  >
                    <Printer size={16} />
                    {t('common.datasheets.export_print')}
                  </button>
                </div>
              </div>
            </div>

            {/* Physical Properties Pills */}
            <div className="space-y-8">
              <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                <div className="w-8 h-8 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-500">
                  <Activity size={16} />
                </div>
                <h4 className="text-2xl font-black text-white uppercase tracking-tighter font-display">
                  {t('common.datasheets.physical_matrix')}
                </h4>
                <div className={`flex-1 h-px bg-gradient-to-r from-gold-500/30 to-transparent ${isAr ? 'rotate-180' : ''}`} />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {currentDatasheet.physical.map((prop, i) => (
                  <motion.div 
                    key={i}
                    variants={itemVariants}
                    className={`p-6 rounded-2xl bg-white/[0.01] border border-white/[0.05] hover:border-gold-500/30 transition-all group ${isAr ? 'text-right' : 'text-left'}`}
                  >
                    <span className={`block text-[8px] font-black uppercase tracking-widest text-white/20 group-hover:text-gold-500/50 transition-colors mb-2`}>
                      {prop.label}
                    </span>
                    <span className="text-[13px] font-bold text-white/80 group-hover:text-white">{prop.value}</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Chemical & Typical Analysis Grid */}
            <div className="grid lg:grid-cols-5 gap-16">
              {/* Chemical Analysis Table */}
              <div className="lg:col-span-3 space-y-8">
                <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                  <div className="w-8 h-8 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-500">
                    <FlaskConical size={16} />
                  </div>
                  <h4 className="text-2xl font-black text-white uppercase tracking-tighter font-display">
                    {t('common.datasheets.chemical_profile')}
                  </h4>
                  <div className={`flex-1 h-px bg-gradient-to-r from-gold-500/30 to-transparent ${isAr ? 'rotate-180' : ''}`} />
                </div>
                
                <div className="rounded-[2.5rem] border border-white/5 bg-white/[0.01] overflow-hidden backdrop-blur-xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/10">
                        <th className={`p-6 text-[10px] font-black uppercase tracking-widest text-white/30 ${isAr ? 'text-right' : ''}`}>
                          {t('common.datasheets.table.parameter')}
                        </th>
                        {lang === 'all' && (
                          <>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest text-white/30 text-right">العارضة</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest text-white/30">中文参数</th>
                          </>
                        )}
                        <th className={`p-6 text-[10px] font-black uppercase tracking-widest text-gold-500 text-right ${isAr ? 'text-left' : ''}`}>
                          {t('common.datasheets.table.value')}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentDatasheet.chemical.map((row, i) => (
                        <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors group">
                          <td className="p-6 text-sm font-bold text-white/70 group-hover:text-white">{row.parameter.en}</td>
                          {lang === 'all' && (
                            <>
                              <td className="p-6 text-sm font-medium text-white/40 text-right font-arabic">{row.parameter.ar}</td>
                              <td className="p-6 text-xs text-white/40 font-chinese">{row.parameter.zh}</td>
                            </>
                          )}
                          <td className="p-6 text-sm font-mono font-bold text-gold-500 text-right">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sidebar Tables (Screen / Typical) */}
              <div className="lg:col-span-2 space-y-16">
                {currentDatasheet.screens && (
                  <div className="space-y-8">
                    <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                      <div className="w-8 h-8 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-500">
                        <Layers size={16} />
                      </div>
                      <h4 className="text-2xl font-black text-white uppercase tracking-tighter font-display">
                        {t('common.datasheets.screen_geometry')}
                      </h4>
                    </div>
                    <div className="rounded-3xl border border-white/5 bg-white/[0.01] overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/10">
                            <th className={`p-5 text-[10px] font-black uppercase tracking-widest text-white/30 ${isAr ? 'text-right' : ''}`}>
                              {t('common.datasheets.table.particle_metric')}
                            </th>
                            <th className={`p-5 text-[10px] font-black uppercase tracking-widest text-gold-500 text-right ${isAr ? 'text-left' : ''}`}>
                              {t('common.datasheets.table.spec')}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentDatasheet.screens.map((s, i) => (
                            <tr key={i} className="border-b border-white/[0.03] last:border-0 hover:bg-white/[0.02] transition-colors">
                              <td className={`p-5 text-sm font-medium text-white/60 ${isAr ? 'text-right' : ''}`}>{s.size}</td>
                              <td className={`p-5 text-sm font-mono font-bold text-gold-400 text-right ${isAr ? 'text-left' : ''}`}>{s.spec}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {currentDatasheet.typical && (
                  <div className="space-y-8">
                    <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                      <div className="w-8 h-8 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-500">
                        <CornerDownRight size={16} />
                      </div>
                      <h4 className="text-2xl font-black text-white uppercase tracking-tighter font-display">
                        {t('common.datasheets.typical_profiling')}
                      </h4>
                    </div>
                    <div className="rounded-3xl border border-white/5 bg-white/[0.01] overflow-hidden h-96 overflow-y-auto no-scrollbar relative">
                      <table className="w-full text-left">
                        <thead className="sticky top-0 z-10">
                          <tr className="bg-[#0a1222] border-b border-white/10">
                            <th className={`p-5 text-[10px] font-black uppercase tracking-widest text-white/30 ${isAr ? 'text-right' : ''}`}>
                              {t('common.datasheets.table.element')}
                            </th>
                            <th className={`p-5 text-[10px] font-black uppercase tracking-widest text-gold-500 text-right ${isAr ? 'text-left' : ''}`}>
                              {t('common.datasheets.table.typical')}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentDatasheet.typical.map((t_row, i) => (
                            <tr key={i} className="border-b border-white/[0.03] last:border-0 hover:bg-white/[0.02]">
                              <td className={`p-5 text-xs font-mono text-white/50 ${isAr ? 'text-right' : ''}`}>{t_row.element}</td>
                              <td className={`p-5 text-xs font-mono font-bold text-gold-400/80 text-right ${isAr ? 'text-left' : ''}`}>{t_row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {currentDatasheet.trace && (
                  <div className="space-y-8">
                    <div className={`flex items-center gap-4 ${isAr ? 'flex-row-reverse' : ''}`}>
                      <div className="w-8 h-8 rounded-lg bg-gold-500/10 flex items-center justify-center text-gold-500">
                        <Activity size={16} />
                      </div>
                      <h4 className="text-2xl font-black text-white uppercase tracking-tighter font-display">
                        {t('common.datasheets.trace_heavy_metals')}
                      </h4>
                    </div>
                    <div className="rounded-3xl border border-white/5 bg-white/[0.01] overflow-hidden">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/10">
                            <th className={`p-5 text-[10px] font-black uppercase tracking-widest text-white/30 ${isAr ? 'text-right' : ''}`}>
                              {t('common.datasheets.table.element')}
                            </th>
                            <th className={`p-5 text-[10px] font-black uppercase tracking-widest text-gold-500 text-right ${isAr ? 'text-left' : ''}`}>
                              {t('common.datasheets.table.value')}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentDatasheet.trace.map((t_row, i) => (
                            <tr key={i} className="border-b border-white/[0.03] last:border-0 hover:bg-white/[0.02] transition-colors">
                              <td className={`p-5 text-sm font-medium text-white/60 ${isAr ? 'text-right' : ''}`}>{t_row.element}</td>
                              <td className={`p-5 text-sm font-mono font-bold text-gold-400 text-right ${isAr ? 'text-left' : ''}`}>{t_row.value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className={`mt-24 p-12 rounded-[4rem] bg-[#0a1222]/40 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-8 ${isAr ? 'flex-row-reverse' : ''}`}>
          <div className={`flex items-center gap-6 ${isAr ? 'flex-row-reverse text-right' : 'text-left'}`}>
            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center text-white/20">
              <FileText size={32} />
            </div>
            <div>
              <h5 className="text-xl font-bold text-white uppercase tracking-tight">
                {t('common.datasheets.custom_blend.title')}
              </h5>
              <p className="text-sm text-white/30 font-light">
                {t('common.datasheets.custom_blend.desc')}
              </p>
            </div>
          </div>
          <MagneticButton>
            <Link 
              to="/contact?type=custom_spec"
              className="px-12 py-5 rounded-2xl bg-gold-500 text-black font-black uppercase tracking-[0.3em] text-[11px] hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center gap-3"
            >
              {t('common.datasheets.custom_blend.button')}
              <ArrowRight size={16} className={isAr ? 'rotate-180' : ''} />
            </Link>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
