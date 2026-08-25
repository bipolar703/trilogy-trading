import React from 'react';
import { m } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { SITE } from '@/data/siteData';
import { useTranslation } from 'react-i18next';
import { BRAND_COLORS } from '@/constants/brandColors';
import { useFooterInView } from '@/hooks/useFooterInView';

// Format phone for wa.me: strip spaces and + prefix → digits only
const rawPhone = SITE.phone.replace(/[\s+\-()]/g, '');

const WhatsAppButton: React.FC<{ hidden?: boolean }> = ({ hidden = false }) => {
  const { t } = useTranslation();
  const waHref = `https://wa.me/${rawPhone}?text=${encodeURIComponent(t('common.whatsapp_message'))}`;
  // Fades out while the footer is in view — otherwise this fixed button
  // permanently sits on top of the footer's own social icon row.
  const footerInView = useFooterInView();
  const isHidden = footerInView || hidden;

  return (
    <a
      href={waHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('common.whatsapp_label')}
      className="fixed bottom-6 right-6 z-50 transition-opacity duration-300"
      style={{ opacity: isHidden ? 0 : 1, pointerEvents: isHidden ? 'none' : 'auto' }}
    >
      {/* Pulse ring */}
      <span
        className="absolute inset-0 rounded-full animate-ping opacity-40"
        style={{ backgroundColor: BRAND_COLORS.whatsapp }}
      />
      <m.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="relative w-14 h-14 rounded-full flex items-center justify-center shadow-[0_4px_24px_rgba(37,211,102,0.4)]"
        style={{ backgroundColor: BRAND_COLORS.whatsapp }}
      >
        <MessageCircle size={26} className="text-white" fill="white" />
      </m.div>
    </a>
  );
};

export default WhatsAppButton;
