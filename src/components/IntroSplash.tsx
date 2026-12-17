import React from 'react';
import { motion } from 'motion/react';
import { CAMPUS_LOGO_PATH } from '../types/campus';

interface IntroSplashProps {
  isFinishing?: boolean;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ isFinishing = false }) => {
  return (
    <motion.div
      key="mbook-intro-splash"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.025 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      role="status"
      aria-live="polite"
      aria-label="Loading MBook"
      className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-between px-6 pt-[env(safe-area-inset-top,0px)] pb-[calc(2.25rem+env(safe-area-inset-bottom,0px))] select-none overflow-hidden touch-none"
    >
      {/* Top Spacer to keep Logo & Wordmark optically centered like native Facebook launch */}
      <div className="h-12 shrink-0" aria-hidden="true" />

      {/* Center Stage: MBook Logo + MBook Text */}
      <div className="flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 340,
            damping: 22,
            mass: 0.9,
          }}
          className="relative flex items-center justify-center"
        >
          {/* Subtle Facebook-blue radial halo */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0.18, 0.42, 0.22], scale: [0.95, 1.14, 1.02] }}
            transition={{ duration: 2.2, ease: 'easeInOut', repeat: Infinity }}
            className="absolute -inset-4 rounded-full bg-[#1877F2]/18 blur-2xl pointer-events-none"
          />

          <span className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[24px] sm:rounded-[28px] overflow-hidden bg-[#003DFF] shadow-[0_14px_34px_rgba(24,119,242,0.28)] flex items-center justify-center">
            <img
              src={CAMPUS_LOGO_PATH}
              alt="MBook Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.14]"
            />
          </span>
        </motion.div>

        {/* MBook Wordmark appearing right after the logo */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.34,
            duration: 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-5 flex flex-col items-center"
        >
          <h1 className="font-display text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#1877F2] leading-none">
            MBook
          </h1>

          {/* Authentic Facebook-style 5-dot micro loader */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isFinishing ? 0.4 : 1 }}
            transition={{ delay: 0.62, duration: 0.3 }}
            className="mt-5 flex items-center gap-1.5"
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4].map((dot) => (
              <motion.span
                key={dot}
                animate={{
                  opacity: [0.25, 1, 0.25],
                  scale: [0.85, 1.15, 0.85],
                }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  delay: dot * 0.14,
                  ease: 'easeInOut',
                }}
                className="w-1.5 h-1.5 rounded-full bg-[#1877F2]"
              />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Facebook "from Meta" style bottom signature */}
      <motion.footer
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28, duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center justify-center text-center shrink-0"
      >
        <span className="text-[12px] font-medium tracking-[0.06em] text-[#65676B] leading-none">
          by
        </span>
        <span className="mt-1 font-display text-[18px] sm:text-[19px] font-bold tracking-tight bg-gradient-to-r from-[#1877F2] via-[#2D88FF] to-[#0099FF] bg-clip-text text-transparent leading-tight">
          alfahmid rafi
        </span>
      </motion.footer>
    </motion.div>
  );
};
