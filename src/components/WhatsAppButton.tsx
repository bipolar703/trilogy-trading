import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { SITE } from '@/data/siteData';
import { useTranslation } from 'react-i18next';

// Format phone for wa.me: strip spaces and + prefix → digits only
const rawPhone = SITE.phone.replace(/[\s+\-()]/g, '');

const WhatsAppButton: React.FC = () => {
  const { t } = useTranslation();
  const waHref = `https://wa.me/${rawPhone}?text=${encodeURIComponent(t('common.whatsapp_message'))}`;

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('common.whatsapp_label')}
      className="fixed bottom-6 right-6 z-50"
    >
      {/* Pulse ring */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-40" />
      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="relative w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-[0_4px_24px_rgba(37,211,102,0.4)]"
      >
        <MessageCircle size={26} className="text-white" fill="white" />
      </motion.div>
    </a>
  );
};

export default WhatsAppButton;
