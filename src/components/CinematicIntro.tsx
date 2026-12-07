import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BRAND_IMAGES } from '../data/catalogSeed';

interface CinematicIntroProps {
  onComplete: () => void;
}

export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const t1 = window.setTimeout(() => setPhase(2), 650);
    const t2 = window.setTimeout(() => setPhase(3), 1450);
    const t3 = window.setTimeout(() => setPhase(4), 2450);
    const t4 = window.setTimeout(() => onComplete(), 3450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-0 z-50 bg-[#65151D] text-[#FFF0D1] flex flex-col items-center justify-center overflow-hidden px-6"
        role="dialog"
        aria-label="The Magic Dabba introduction"
      >
        {/* Golden Spice Particle Ambience */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 40, scale: 0.4 }}
              animate={{
                opacity: [0, 0.85, 0.25, 0.9, 0],
                y: [-20, -140 - (i % 5) * 35],
                x: [(i % 2 === 0 ? -1 : 1) * ((i * 7) % 30)],
                scale: [0.5, 1.1, 0.7],
              }}
              transition={{
                duration: 3.2,
                delay: (i % 8) * 0.14,
                ease: 'easeOut',
              }}
              style={{
                left: `${8 + ((i * 37) % 84)}%`,
                top: `${55 + ((i * 19) % 35)}%`,
              }}
              className="absolute w-2 h-2 rounded-full bg-[#FFC83D] shadow-[0_0_14px_rgba(255,200,61,0.85)]"
            />
          ))}
        </div>

        {/* Central Stage */}
        <div className="relative z-10 flex flex-col items-center text-center max-w-xl">
          <motion.div
            initial={{ scale: 0.75, opacity: 0, rotate: -6 }}
            animate={{
              scale: phase >= 2 ? 1 : 0.75,
              opacity: phase >= 2 ? 1 : 0,
              rotate: phase >= 3 ? 0 : -4,
            }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="w-40 h-40 md:w-48 md:h-48 rounded-full p-1.5 bg-gradient-to-br from-[#FFC83D] to-[#B98750] shadow-[0_0_60px_rgba(255,200,61,0.35)]">
              <img
                src={BRAND_IMAGES.logo}
                alt="The Magic Dabba Chef Mascot and Logo"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: phase >= 3 ? 1 : 0,
              y: phase >= 3 ? 0 : 18,
            }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8"
          >
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-wide text-[#FFC83D]">
              THE MAGIC DABBA
            </h1>
            <p className="mt-2 font-display italic text-xl md:text-2xl text-[#FFF0D1]">
              Magic in Every Bite
            </p>
          </motion.div>
        </div>

        {/* Immediate Skip Control */}
        <button
          type="button"
          onClick={onComplete}
          className="absolute bottom-6 right-5 sm:bottom-8 sm:right-8 z-20 min-h-[44px] px-4 py-2.5 rounded-lg border border-[#FFC83D]/50 text-xs font-semibold tracking-wider uppercase text-[#FFC83D] hover:bg-[#FFC83D] hover:text-[#65151D] transition-colors focus-visible:outline-2 focus-visible:outline-[#FFC83D]"
        >
          Skip Intro
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
