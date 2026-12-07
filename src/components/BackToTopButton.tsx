import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface BackToTopButtonProps {
  offsetForStickyBar?: boolean;
}

export function BackToTopButton({ offsetForStickyBar = false }: BackToTopButtonProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.22 }}
          onClick={scrollToTop}
          aria-label="Back to top"
          className={`group fixed left-3 sm:left-6 z-30 flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#65151D] text-[#FFC83D] border border-[#FFC83D]/55 shadow-[0_10px_28px_rgba(36,26,23,0.28)] hover:bg-[#981B27] hover:scale-105 transition-all focus-visible:outline-2 focus-visible:outline-[#FFC83D] ${
            offsetForStickyBar ? 'bottom-20 md:bottom-6' : 'bottom-4 sm:bottom-6'
          }`}
          style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <ArrowUp className="w-5 h-5" />
          <span className="hidden sm:block pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 absolute left-full ml-3 px-3 py-1.5 rounded-lg bg-[#241A17] text-[#FFF8EB] text-xs font-medium whitespace-nowrap shadow-lg">
            Back to Top
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
