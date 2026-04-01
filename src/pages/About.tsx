import { Link } from 'react-router-dom'
import SEO from '@/components/SEO'
import { motion, useScroll, useTransform } from 'framer-motion'
import PageTransition from '@/components/PageTransition'
import { 
  ArrowRight, ShieldCheck, Target, Globe, Zap, Users, 
  Building2, Landmark, Check
} from 'lucide-react'
import { STATS } from '@/data/siteData'
import TextReveal from '@/components/TextReveal'
import MagneticButton from '@/components/MagneticButton'
import { useTranslation } from 'react-i18next'
import { useRef } from 'react'

const MILESTONE_YEARS = ['2009', '2013', '2016', '2019', '2022', '2026']

const VALUE_ICONS = [
  <ShieldCheck className="w-6 h-6 text-gold-400/80" />,
  <Target className="w-6 h-6 text-gold-400/80" />,
  <Globe className="w-6 h-6 text-gold-400/80" />,
  <Zap className="w-6 h-6 text-gold-400/80" />,
]
const VALUE_KEYS = ['integrity', 'precision', 'reach', 'speed']

const TEAM = [
  {
    name: 'Faris Al-Khalidi',
    role: 'Chief Executive Officer',
    bio: '20+ years in commodity trading across MENA. Former VP at a Tier-1 trading house in Dubai. Specialist in structured trade finance and bulk logistics.',
    initials: 'FK',
    gradient: 'from-[#1a1a1a] to-[#05070a]',
    id: 'TR_CEO_01'
  },
  {
    name: 'Nour Mansour',
    role: 'Head of Commercial',
    bio: 'Led procurement desks in Jordan and Saudi Arabia covering fertilizers and construction materials. Deep network across GCC buyers and North African distributors.',
    initials: 'NM',
    gradient: 'from-[#1a1a1a] to-[#05070a]',
    id: 'TR_CMO_04'
  },
  {
    name: 'Omar Bashar',
    role: 'Head of Logistics & Operations',
    bio: 'Former freight operations lead handling 1M+ MT annually through Aqaba, Jeddah, and Dammam. Expert in multimodal MENA routing and customs compliance.',
    initials: 'OB',
    gradient: 'from-[#1a1a1a] to-[#05070a]',
    id: 'TR_OPS_09'
  },
]

export default function About() {
  const { t } = useTranslation()
  const markets = t('about.markets_list', { returnObjects: true }) as string[]
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  })

  // Subtle parallax for background wordmark
  const wordmarkX = useTransform(scrollYProgress, [0, 1], [0, -100])

  return (
    <PageTransition>
      <div ref={containerRef} className="bg-[#05070a] selection:bg-gold-500/30 selection:text-white overflow-hidden">
        <SEO 
          title="About Us | Trilogy Trading" 
          description="Learn about Trilogy Trading LLC — 15+ years connecting MENA markets with global commodity suppliers across 40+ countries." 
          path="/about" 
        />

        {/* ── Institutional Regional Ticker ────────────────────── */}
        <div className="h-10 bg-[#0a1222] border-b border-white/[0.05] overflow-hidden flex items-center relative z-50">
           <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-[#0a1222] to-transparent z-10" />
           <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-[#0a1222] to-transparent z-10" />
           
           <motion.div 
             animate={{ x: [0, -2000] }}
             transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
             className="flex items-center gap-20 whitespace-nowrap px-10"
           >
              {[1,2,3,4,5].map(i => (
                <div key={i} className="flex items-center gap-20">
                   <div className="flex items-center gap-4">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em]">DUBAI_OFFICE</span>
                      <span className="text-[10px] font-bold text-emerald-500 font-mono italic">ONLINE_TR_01</span>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em]">AMMAN_HUB</span>
                      <span className="text-[10px] font-bold text-emerald-500 font-mono italic">STABLE_TR_99</span>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em]">CAIRO_OPS</span>
                      <span className="text-[10px] font-bold text-emerald-500 font-mono italic">ACTIVE_TR_44</span>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em]">RIYADH_DESK</span>
                      <span className="text-[10px] font-bold text-gold-500 font-mono italic">SYNCING...</span>
                   </div>
                </div>
              ))}
           </motion.div>
        </div>

        {/* ── Premium Hero ───────────────────────────────────── */}
        <section className="relative pt-32 pb-64 overflow-hidden">
          {/* Parallax Background Layers */}
          <div className="absolute inset-0 z-0 select-none pointer-events-none">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vw] opacity-[0.05]"
               style={{ backgroundImage: 'radial-gradient(circle, #d4af37 1px, transparent 1px)', backgroundSize: '60px 60px' }}
             />
             <div className="absolute top-0 right-0 w-1/3 h-1/2 bg-gold-500/[0.03] blur-[150px] rounded-full" />
             <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-blue-500/[0.02] blur-[150px] rounded-full" />
          </div>

          {/* Institutional Wordmark with parallax */}
          <motion.div 
            style={{ x: wordmarkX }}
            className="absolute bottom-0 left-0 w-full overflow-hidden translate-y-1/2 pointer-events-none opacity-[0.01]"
          >
             <h2 className="text-[25vw] font-black leading-none tracking-tighter whitespace-nowrap text-white uppercase select-none">TRILOGY ARCHIVE</h2>
          </motion.div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 text-center space-y-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: 'circOut' }}
              className="inline-flex items-center gap-4 px-6 py-2.5 rounded-full border border-gold-500/15 bg-white/[0.02] backdrop-blur-3xl shadow-2xl overflow-hidden relative group"
            >
              <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
              <div className="w-2 h-2 rounded-full bg-gold-500 animate-pulse-slow" />
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/50">{t('about.badge')}</span>
              <div className="w-px h-3 bg-white/10 mx-1" />
              <span className="text-[10px] font-mono text-gold-500/60 uppercase tracking-widest">EST. 2009</span>
            </motion.div>

            <div className="space-y-8">
              <h1 className="font-display font-black text-[clamp(44px,7vw,110px)] leading-[0.85] tracking-tighter text-white uppercase flex flex-col items-center">
                 <TextReveal>{t('about.title1')}</TextReveal>
                 <TextReveal delay={0.1} className="gradient-text-gold italic font-serif lowercase">{t('about.title2')}</TextReveal>
              </h1>
              <motion.p
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 transition={{ duration: 1.5, delay: 0.5 }}
                 className="text-lg md:text-2xl text-white/25 max-w-3xl mx-auto italic font-serif leading-relaxed"
              >
                {t('about.subtitle')}
              </motion.p>
            </div>
          </div>
        </section>

        {/* ── Architectural Grid Strategy ─────────────────────── */}
        <section className="relative py-48 px-6 bg-[rgba(255,255,255,0.01)] border-t border-white/[0.05]">
          <div className="absolute inset-0 bg-[#0a1222]/40 -z-10" />
          
          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-32 items-start">
             <div className="space-y-16">
                <div className="space-y-8">
                  <div className="flex items-center gap-4">
                     <div className="h-px w-12 bg-gold-500/30" />
                     <span className="text-[11px] font-mono font-black text-gold-500/60 uppercase tracking-[0.4em]">MANDATE_01</span>
                  </div>
                  <h2 className="font-display font-black text-4xl lg:text-7xl text-white uppercase leading-[0.9] tracking-tighter text-balance">
                    <TextReveal>{t('about.mandate_title1')}</TextReveal>{' '}
                    <span className="gradient-text-gold">{t('about.mandate_title2')}</span>{' '}
                    <TextReveal delay={0.2}>{t('about.mandate_title3')}</TextReveal>
                  </h2>
                </div>

                <div className="prose-rich space-y-12 max-w-xl">
                   <div className="relative p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 backdrop-blur-3xl overflow-hidden group hover:border-gold-500/20 transition-all duration-700">
                      <div className="absolute top-0 right-0 p-8 text-[120px] font-black leading-none text-white/[0.02] select-none pointer-events-none group-hover:scale-110 transition-transform">01</div>
                      <p className="text-xl text-white/40 leading-relaxed font-light first-letter:text-4xl first-letter:font-black first-letter:text-gold-500 first-letter:mr-1">
                        {t('about.mandate_p1')}
                      </p>
                   </div>
                   <div className="relative p-10 rounded-[3rem] bg-white/[0.02] border border-white/5 backdrop-blur-3xl overflow-hidden group hover:border-gold-500/20 transition-all duration-700">
                      <div className="absolute top-0 right-0 p-8 text-[120px] font-black leading-none text-white/[0.02] select-none pointer-events-none group-hover:scale-110 transition-transform">02</div>
                      <p className="text-xl text-white/40 leading-relaxed font-light">
                        {t('about.mandate_p2')}
                      </p>
                   </div>
                </div>

                <MagneticButton>
                  <Link to="/contact" className="group flex items-center gap-6 text-[11px] font-black uppercase tracking-[0.4em] text-white hover:text-gold-500 transition-all">
                     <span>Initiate Partner Protocol</span>
                     <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-gold-500 group-hover:border-gold-500 group-hover:text-black transition-all">
                        <ArrowRight size={18} />
                     </div>
                  </Link>
                </MagneticButton>
             </div>

             <div className="relative sticky top-32">
                {/* Institutional Quote Panel */}
                <div className="relative rounded-[4rem] bg-[#05070a] border border-white/10 p-16 shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(100%_100%_at_0%_0%,rgba(212,175,55,0.08)_0%,transparent_100%)]" />
                   <div className="noise-overlay opacity-[0.03]" />
                   
                   <Landmark size={48} className="text-gold-500/30 mb-12" />
                   <blockquote className="text-3xl md:text-5xl font-display font-medium text-white italic leading-[1.05] mb-12 tracking-tight">
                     &ldquo;{t('about.quote')}&rdquo;
                   </blockquote>
                   
                   <div className="flex flex-col gap-10">
                      <div className="flex items-center gap-6">
                         <div className="w-px h-12 bg-gold-500/30" />
                         <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Authority</span>
                            <p className="text-sm font-black text-gold-500 uppercase tracking-widest">Trilogy Executive Desk</p>
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-3xl overflow-hidden">
                        {STATS.map((s, idx) => (
                          <div key={s.label} className="p-8 bg-[#05070a] hover:bg-white/[0.02] transition-colors">
                             <p className="text-[10px] font-black text-white/15 uppercase tracking-[0.4em] mb-4">{t(`stats.${['years','countries','projects','satisfaction'][idx]}`, s.label)}</p>
                             <p className="text-4xl font-black text-white/90 tracking-tighter">{s.value}</p>
                          </div>
                        ))}
                      </div>
                   </div>
                </div>
                
                {/* Floating Certifications Badge */}
                <div className="absolute -bottom-10 -right-10 bg-gold-500 p-10 rounded-[3rem] shadow-3xl text-black rotate-6 hover:rotate-0 transition-transform duration-700 select-none hidden xl:block">
                   <Building2 size={32} className="mb-4" />
                   <p className="text-[11px] font-black uppercase tracking-[0.3em] leading-tight">ISO_9001<br/>REGISTERED</p>
                </div>
             </div>
          </div>
        </section>

        {/* ── Value Matrix ────────────────────────────────────── */}
        <section className="py-48 px-6">
           <div className="max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-32 border-b border-white/5 pb-20">
                 <div className="space-y-8">
                    <div className="flex items-center gap-4">
                       <div className="w-4 h-4 rounded-full border border-gold-500/40 flex items-center justify-center">
                          <div className="w-1 h-1 rounded-full bg-gold-500" />
                       </div>
                       <span className="text-[11px] font-mono font-black text-gold-500/60 uppercase tracking-[0.4em]">ETHOS_02</span>
                    </div>
                    <h2 className="font-display font-black text-4xl lg:text-7xl text-white uppercase tracking-tighter leading-none">
                       Institutional<br/>
                       <span className="gradient-text-gold">{t('about.values_title2')}</span>
                    </h2>
                 </div>
                 <p className="text-xl text-white/25 max-w-md font-light italic font-serif leading-relaxed">
                   {t('about.values_subtitle')}
                 </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-white/5 border border-white/5 rounded-[4rem] overflow-hidden">
                {VALUE_KEYS.map((key, idx) => (
                  <motion.div
                    key={key}
                    whileHover={{ backgroundColor: 'rgba(212,175,55,0.02)' }}
                    className="p-16 bg-[#05070a] relative group overflow-hidden transition-all duration-700"
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 group-hover:scale-125 transition-all">
                       {VALUE_ICONS[idx]}
                    </div>
                    <div className="relative z-10 space-y-12">
                       <div className="w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-gold-500 group-hover:bg-gold-500 group-hover:text-black transition-all duration-500">
                          {VALUE_ICONS[idx]}
                       </div>
                       <div className="space-y-6">
                          <h3 className="text-2xl font-black text-white/90 uppercase tracking-tight group-hover:text-gold-500 transition-colors">
                             {t(`about.values.${key}.title`)}
                          </h3>
                          <p className="text-sm text-white/30 leading-relaxed font-light group-hover:text-white/60 transition-colors">
                             {t(`about.values.${key}.desc`)}
                          </p>
                       </div>
                       <div className="pt-8 border-t border-white/5">
                          <span className="text-[9px] font-black text-white/10 uppercase tracking-[0.3em]">SECURE_PROTOCOL_PASS</span>
                       </div>
                    </div>
                  </motion.div>
                ))}
              </div>
           </div>
        </section>

        {/* ── Leadership Protocol ─────────────────────────────── */}
        <section className="py-48 px-6 bg-[rgba(255,255,255,0.01)] relative">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent shadow-[0_0_20px_rgba(255,255,255,0.05)]" />
          
          <div className="max-w-7xl mx-auto">
             <div className="text-center mb-40">
                <div className="inline-flex items-center gap-4 px-6 py-2 rounded-full border border-gold-500/20 bg-gold-500/5 mb-8">
                   <Users size={14} className="text-gold-500" />
                   <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gold-500">{t('about.team_badge')}</span>
                </div>
                <h2 className="font-display font-black text-4xl lg:text-7xl text-white uppercase tracking-tighter mb-8 lowercase">
                   <span className="gradient-text-gold italic font-serif pr-4 capitalize">{t('about.team_title1')}</span>
                   {t('about.team_title2')}
                </h2>
                <p className="text-xl text-white/20 max-w-xl mx-auto italic font-serif">
                   {t('about.team_subtitle')}
                </p>
             </div>

             <div className="grid lg:grid-cols-3 gap-12">
               {TEAM.map((member, idx) => (
                 <motion.div
                   key={member.name}
                   initial={{ opacity: 0, y: 30 }}
                   whileInView={{ opacity: 1, y: 0 }}
                   transition={{ duration: 0.8, delay: idx * 0.2 }}
                   className="group relative p-12 rounded-[50px] bg-[#0a1222]/80 backdrop-blur-3xl border border-white/5 hover:border-gold-500/30 transition-all duration-700 shadow-3xl overflow-hidden"
                 >
                   <div className="absolute inset-x-0 bottom-0 h-2 bg-gold-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                   <div className="absolute top-10 right-10 text-white/[0.03] font-black text-[120px] leading-none select-none italic">{member.initials}</div>
                   
                   <div className="relative z-10 space-y-10">
                      <div className="flex items-center gap-6">
                         <div className="w-20 h-20 rounded-[30px] bg-gradient-to-br from-white/[0.05] to-white/0 border border-white/10 flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform duration-700 shadow-2xl">
                            <span className="text-2xl font-black text-white/20">{member.initials}</span>
                            <div className="absolute inset-0 bg-gold-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                         </div>
                         <div className="space-y-1">
                            <span className="text-[9px] font-black text-gold-500/40 uppercase tracking-[0.4em]">{member.id}</span>
                            <h3 className="text-2xl font-black text-white group-hover:text-gold-500 transition-colors uppercase tracking-tight">{member.name}</h3>
                         </div>
                      </div>
                      
                      <div className="space-y-6">
                         <p className="text-[11px] font-black text-gold-500/60 uppercase tracking-[0.3em]">{member.role}</p>
                         <p className="text-lg text-white/30 leading-relaxed font-light group-hover:text-white/60 transition-colors duration-700 italic font-serif">
                             &ldquo;{member.bio}&rdquo;
                         </p>
                      </div>

                      <div className="pt-10 flex items-center gap-4">
                         <div className="px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-[9px] font-black text-white/20 uppercase tracking-widest flex items-center gap-2">
                            <Check size={10} className="text-emerald-500" />
                            Verified Executive
                         </div>
                      </div>
                   </div>
                 </motion.div>
               ))}
             </div>
          </div>
        </section>

        {/* ── Time-Space Matrix (Timeline) ───────────────────── */}
        <section className="py-64 px-6 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[600px] opacity-[0.03] pointer-events-none -z-10"
            style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '100px 100px' }}
          />

          <div className="max-w-4xl mx-auto relative z-10 text-center">
             <div className="mb-32 space-y-12">
                <div className="flex items-center justify-center gap-4">
                  <Landmark size={20} className="text-gold-500/40" />
                  <span className="text-[11px] font-mono font-black text-gold-500/60 uppercase tracking-[0.4em]">RECORD_LOG_03</span>
                </div>
                <h2 className="font-display font-black text-4xl lg:text-7xl text-white uppercase tracking-tighter leading-none">
                   Legacy in<br/>
                   <span className="gradient-text-gold italic font-serif pr-4 lowercase">{t('about.history_title2')}</span>
                </h2>
             </div>

             <div className="space-y-40">
                {MILESTONE_YEARS.map((year, idx) => {
                  const isEven = idx % 2 === 0
                  return (
                    <motion.div
                      key={year}
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      className={`relative flex items-center ${isEven ? 'flex-row' : 'flex-row-reverse'} gap-20 group`}
                    >
                       {/* Year Marker */}
                       <div className="relative p-12 rounded-[4rem] bg-[#0a1222] border border-white/5 shadow-2xl group-hover:border-gold-500/30 transition-all duration-700 min-w-[200px] text-center">
                          <span className="text-5xl font-black text-white/10 group-hover:text-gold-500/20 transition-all duration-700 absolute top-[-30px] left-1/2 -translate-x-1/2">{year}</span>
                          <span className="text-4xl font-black text-white group-hover:text-gold-500 transition-colors uppercase tracking-widest">{year}</span>
                       </div>

                       {/* Content Arrow/Line */}
                       <div className="hidden md:block w-32 h-px bg-white/5 relative">
                          <div className="absolute top-1/2 left-0 w-2 h-2 rounded-full bg-gold-500 -translate-x-1 -translate-y-1 animate-pulse" />
                       </div>

                       {/* Detail Panel */}
                       <div className={`flex-1 text-left ${isEven ? '' : 'text-right'} max-w-md`}>
                          <p className="text-2xl font-black text-white uppercase tracking-tight group-hover:text-gold-500 transition-colors mb-6">{t(`about.milestones.${year}.event`)}</p>
                          <p className="text-lg text-white/25 leading-relaxed font-light group-hover:text-white/50 transition-colors italic font-serif">
                             &ldquo;{t(`about.milestones.${year}.detail`)}&rdquo;
                          </p>
                       </div>
                    </motion.div>
                  )
                })}
             </div>
          </div>
        </section>

        {/* ── Global Footprint Matrix ────────────────────────── */}
        <section className="py-48 px-6 bg-[rgba(255,255,255,0.01)] border-t border-white/5">
           <div className="max-w-7xl mx-auto text-center space-y-32">
              <div className="space-y-12">
                 <div className="flex items-center justify-center gap-4">
                   <Globe size={18} className="text-gold-500/40" />
                   <span className="text-[11px] font-mono font-black text-gold-500/60 uppercase tracking-[0.4em]">Footprint_MAP_04</span>
                 </div>
                 <h2 className="font-display font-black text-4xl lg:text-8xl text-white uppercase tracking-tighter leading-none lowercase">
                    strategic<br/>
                    <span className="gradient-text-gold italic font-serif normal-case pr-4">{t('about.footprint_title2')}</span>
                 </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
                {markets.map((m) => (
                  <motion.div
                    key={m}
                    whileHover={{ scale: 1.05, backgroundColor: 'rgba(212,175,55,0.05)', borderColor: 'rgba(212,175,55,0.3)' }}
                    className="p-10 rounded-[3rem] border border-white/5 bg-white/[0.01] text-xs font-black uppercase tracking-[0.4em] text-white/30 hover:text-gold-500 transition-all duration-500 cursor-default"
                  >
                    {m}
                  </motion.div>
                ))}
              </div>

              {/* Mega CTA Case */}
              <div className="relative p-24 lg:p-40 rounded-[5rem] overflow-hidden bg-[#0a1222] group shadow-3xl">
                 <div className="absolute inset-0 bg-[radial-gradient(100%_100%_at_100%_100%,rgba(212,175,55,0.1)_0%,transparent_100%)] pointer-events-none" />
                 <div className="absolute inset-0 noise-overlay opacity-[0.02]" />
                 
                 <div className="relative z-10 space-y-16">
                    <h3 className="font-display font-black text-4xl lg:text-8xl text-white uppercase tracking-tighter leading-none">
                       {t('about.cta_title1')}<br/>
                       <span className="gradient-text-gold">{t('about.cta_title2')}</span>
                    </h3>
                    <p className="text-xl md:text-2xl text-white/20 max-w-2xl mx-auto italic font-serif leading-relaxed">
                       {t('about.cta_subtitle')}
                    </p>
                    <MagneticButton>
                      <Link to="/contact" className="inline-flex items-center gap-6 px-16 py-8 rounded-[2rem] bg-gold-500 text-black font-black uppercase tracking-[0.4em] text-[11px] hover:bg-gold-400 group shadow-2xl transition-all">
                        <span>{t('about.cta_button')}</span>
                        <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-500" />
                      </Link>
                    </MagneticButton>
                 </div>
              </div>
           </div>
        </section>

        {/* ── Footer Terminal ── */}
        <div className="py-40 text-center opacity-10 space-y-10">
           <div className="flex flex-col items-center gap-4">
              <span className="text-[10px] font-black uppercase tracking-[1em] text-white">TRILOGY TRADING LLC</span>
              <div className="h-px w-64 bg-gradient-to-r from-transparent via-white to-transparent" />
           </div>
           <p className="font-display font-black text-[clamp(100px,25vw,400px)] tracking-tighter text-white select-none italic leading-none">TRILOGY</p>
        </div>
      </div>
    </PageTransition>
  )
}
