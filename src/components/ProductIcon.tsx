import { motion } from 'framer-motion';
import { 
  Sprout, 
  Beaker, 
  Cog, 
  HardHat, 
  Zap, 
  Droplets, 
  Globe2, 
  Factory, 
  ShieldCheck, 
  Building2, 
  Anchor, 
  Truck 
} from 'lucide-react';

const iconMap: Record<string, any> = {
  '🌱': Sprout,
  '🧪': Beaker,
  '⚙️': Cog,
  '🏗️': HardHat,
  '⚡': Zap,
  '🛢️': Droplets,
  '🌍': Globe2,
  '🚢': Factory,
  '📋': ShieldCheck,
  '🔬': Beaker,
  '📊': Building2,
  '🤝': Globe2,
  '⚓': Anchor,
  '🚚': Truck
};

export const ProductIcon = ({ 
  icon, 
  size = 24, 
  className = "",
  animate = true 
}: { 
  icon: string, 
  size?: number, 
  className?: string,
  animate?: boolean
}) => {
  const IconComponent = iconMap[icon] || Globe2;
  
  if (!animate) return <IconComponent size={size} className={className} />;

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
      whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
      whileHover={{ scale: 1.1, rotate: 5, filter: 'drop-shadow(0 0 8px rgba(212, 175, 55, 0.4))' }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`inline-flex items-center justify-center ${className}`}
    >
      <IconComponent size={size} />
    </motion.div>
  );
};
