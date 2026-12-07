import { MessageCircle, Phone } from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsAppUrl, CONTACT_CONFIG } from '../config/contact';

interface FloatingContactWidgetProps {
  offsetForStickyBar?: boolean;
}

export function FloatingContactWidget({ offsetForStickyBar = false }: FloatingContactWidgetProps) {
  const whatsappUrl = buildWhatsAppUrl(CONTACT_CONFIG.floatingWhatsappMessage);

  return (
    <div
      className={`fixed right-3 sm:bottom-6 sm:right-6 z-30 flex flex-col items-end gap-2.5 sm:gap-3 transition-all ${
        offsetForStickyBar ? 'bottom-20 md:bottom-6' : 'bottom-4'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Floating Call Button */}
      <motion.a
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        href={CONTACT_CONFIG.telUri}
        aria-label={`Call Us: ${CONTACT_CONFIG.displayPhone}`}
        className="group relative flex items-center justify-center w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#981B27] text-white shadow-[0_10px_28px_rgba(101,21,29,0.35)] hover:bg-[#65151D] hover:scale-105 transition-all focus-visible:outline-2 focus-visible:outline-[#FFC83D]"
      >
        <Phone className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="hidden sm:block pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 absolute right-full mr-3 px-3 py-1.5 rounded-lg bg-[#241A17] text-[#FFF8EB] text-xs font-medium whitespace-nowrap shadow-lg">
          Call Us: {CONTACT_CONFIG.displayPhone}
        </span>
      </motion.a>

      {/* Floating WhatsApp Button */}
      <motion.a
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with The Magic Dabba on WhatsApp"
        className="group relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#1E8E4A] text-white shadow-[0_12px_30px_rgba(30,142,74,0.38)] hover:bg-[#17733B] hover:scale-105 transition-all focus-visible:outline-2 focus-visible:outline-[#FFC83D]"
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
        <span className="hidden sm:block pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 absolute right-full mr-3 px-3 py-1.5 rounded-lg bg-[#241A17] text-[#FFF8EB] text-xs font-medium whitespace-nowrap shadow-lg">
          Chat with The Magic Dabba
        </span>
      </motion.a>
    </div>
  );
}
