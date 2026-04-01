import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useSpring, useTransform, useMotionValue } from 'framer-motion';
import { Globe2, MapPin, Anchor, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Sprout, Beaker, Cog, HardHat, Zap, Droplets, Factory } from 'lucide-react';
import { PRODUCT_META } from '@/data/productData';

const iconMap: Record<string, React.ElementType> = {
  '🌱': Sprout,
  '🧪': Beaker,
  '⚙️': Cog,
  '🏗️': HardHat,
  '⚡': Zap,
  '🛢️': Droplets,
  '🌍': Globe2,
  '🚢': Factory,
  '📋': ShieldCheck,
};

interface ProductCardProps {
  cat: {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    items: string[];
  };
  index: number;
}

export default function ProductCard({ cat, index }: ProductCardProps) {
  const { t } = useTranslation();
  const m = PRODUCT_META[cat.id];
  const title = t(`products.${cat.id}.title`, cat.title);
  const subtitle = t(`products.${cat.id}.subtitle`, cat.subtitle);
  const items = (t(`products.${cat.id}.items`, { returnObjects: true, defaultValue: cat.items }) as string[]);

  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['6deg', '-6deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-6deg', '6deg']);
  const Icon = iconMap[cat.icon] || Globe2;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${mouseX}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${mouseY}px`);
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);
  };

  const handleMouseLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col p-8 bg-white/[0.02] backdrop-blur-3xl border border-white/[0.05] hover:border-gold-500/30 transition-all duration-700 rounded-[2.5rem] shadow-2xl overflow-hidden"
    >
      {/* Spotlight */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0 rounded-[2.5rem]"
        style={{ background: 'radial-gradient(400px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(212,175,55,0.08), transparent 80%)' }}
      />
      {/* Border shimmer */}
      <div className="absolute inset-0 rounded-[2.5rem] ring-1 ring-white/[0.03] group-hover:ring-gold-500/20 transition-all duration-700 pointer-events-none" />

      {/* Background image ghost */}
      {m?.image && (
        <div className="absolute inset-x-0 bottom-0 top-1/2 opacity-[0.03] group-hover:opacity-[0.07] transition-all duration-1000 saturate-0 pointer-events-none overflow-hidden">
          <img src={m.image} alt="" className="w-full h-full object-cover scale-150 rotate-12 group-hover:scale-110 group-hover:rotate-0 transition-all duration-[3s]" />
        </div>
      )}

      {/* Large faint icon */}
      <div
        className="absolute top-0 right-0 p-4 opacity-[0.025] group-hover:opacity-[0.07] transition-all duration-700 z-10 pointer-events-none"
        style={{ transform: 'translateZ(20px) rotate(-15deg) scale(1.4)' }}
      >
        <Icon size={160} strokeWidth={0.5} />
      </div>

      {/* Header row */}
      <div className="flex items-start justify-between mb-7 relative z-10" style={{ transform: 'translateZ(50px)' }}>
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-500/15 to-transparent flex items-center justify-center text-gold-500 border border-gold-500/15 shadow-[0_0_24px_rgba(212,175,55,0.06)] relative overflow-hidden group-hover:border-gold-500/30 transition-colors duration-500">
          <Icon size={26} />
          <div className="absolute inset-0 bg-gradient-to-t from-gold-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="text-right space-y-1.5">
          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white/20 block">{m?.sector}</span>
          <div className="flex items-center gap-1.5 justify-end">
            <div className="h-1 w-10 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gold-500/50 rounded-full transition-all duration-700 group-hover:bg-gold-500/80" style={{ width: `${m?.demand ?? 70}%` }} />
            </div>
            <span className="text-[9px] font-mono font-bold text-gold-500/60">{m?.demand ?? '—'}%</span>
          </div>
        </div>
      </div>

      {/* Title + subtitle */}
      <div className="relative z-10 mb-5" style={{ transform: 'translateZ(60px)' }}>
        <h3 className="text-2xl font-black mb-2 tracking-tight group-hover:text-gold-400 transition-colors duration-500 uppercase text-white font-display leading-tight">{title}</h3>
        <p className="text-white/30 text-[11px] leading-relaxed group-hover:text-white/45 transition-colors duration-500 font-light line-clamp-2">{subtitle}</p>
      </div>

      {/* Spec chips */}
      {Array.isArray(items) && items.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6 relative z-10" style={{ transform: 'translateZ(70px)' }}>
          {items.slice(0, 4).map((item, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[9px] font-mono text-white/35 group-hover:border-gold-500/20 group-hover:text-white/55 transition-all duration-500"
            >
              {item}
            </span>
          ))}
        </div>
      )}

      {/* Metadata micro-grid */}
      <div
        className="grid grid-cols-2 gap-4 border-t border-white/[0.05] pt-5 mb-6 group-hover:border-white/[0.08] transition-all relative z-10"
        style={{ transform: 'translateZ(80px)' }}
      >
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <MapPin size={9} className="text-white/20" />
            <span className="text-[7px] font-black uppercase tracking-widest text-white/20">Sourcing</span>
          </div>
          <p className="text-[9px] font-mono text-white/40 truncate">{m?.origin?.slice(0, 2).join(' · ')}</p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Anchor size={9} className="text-white/20" />
            <span className="text-[7px] font-black uppercase tracking-widest text-white/20">Incoterms</span>
          </div>
          <p className="text-[9px] font-mono text-white/40">{m?.incoterms?.join(' · ')}</p>
        </div>
      </div>

      {/* CTA */}
      <div className="mt-auto flex gap-3 relative z-10" style={{ transform: 'translateZ(50px)' }}>
        <Link
          to={`/products/${cat.id}`}
          className="flex-1 flex items-center justify-between px-5 py-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-gold-500/40 hover:bg-gold-500/[0.04] group/btn transition-all duration-300"
        >
          <span className="text-[10px] font-black uppercase tracking-widest text-white/40 group-hover/btn:text-gold-300 transition-colors">View Portfolio</span>
          <ArrowUpRight size={13} className="text-white/20 group-hover/btn:text-gold-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-all" />
        </Link>
      </div>
    </motion.div>
  );
}
