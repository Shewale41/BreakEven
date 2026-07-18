import { motion } from 'framer-motion';

interface Props {
  onEnter: () => void;
}

/** Hand-drawn line-art: a row of rooftops that resolves into an ascending market line -
 *  the two things this whole tool is reconciling. Animated as a single continuous draw-in. */
function SkylineIllustration() {
  return (
    <svg viewBox="0 0 640 220" className="w-full h-auto max-w-xl mx-auto" fill="none">
      <motion.path
        d="M10 190 L10 140 L45 110 L80 140 L80 190
           M100 190 L100 120 L140 120 L140 190
           M160 190 L160 95 L200 60 L240 95 L240 190
           M260 190 L260 130 L300 130 L300 190"
        stroke="currentColor"
        className="text-ink-400 dark:text-ink-100"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: 'easeInOut' }}
      />
      <motion.path
        d="M320 175 C 380 175, 380 40, 440 100 S 500 30, 560 55 S 610 20, 630 15"
        stroke="#a8823a"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.5 }}
      />
      <motion.circle
        cx={630}
        cy={15}
        r={4.5}
        fill="#a8823a"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 2, duration: 0.3 }}
      />
    </svg>
  );
}

export default function Hero({ onEnter }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-ink-50 dark:bg-ink-900">
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-[11px] font-mono uppercase tracking-[0.22em] text-gold-500 mb-4"
      >
        A Monte Carlo decision engine
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="font-display text-[40px] md:text-[64px] leading-[1.05] text-ink-900 dark:text-ink-50 max-w-3xl"
      >
        Rent vs. buy isn't
        <br />
        one number. It's <span className="text-gold-500 italic">thousands</span>.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="mt-5 max-w-xl text-[15px] text-ink-600 dark:text-ink-100"
      >
        Every calculator online plots one optimistic line. This one runs thousands of randomized market
        scenarios and shows you the real range of outcomes — live, in your browser, computed on a background
        thread while you drag the sliders.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="my-10"
      >
        <SkylineIllustration />
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        onClick={onEnter}
        className="bg-ink-900 dark:bg-gold-500 text-ink-50 dark:text-ink-900 font-mono text-[13px] uppercase tracking-wide px-7 py-3.5 rounded-full shadow-sm"
      >
        Run the simulation →
      </motion.button>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1 }}
        className="mt-6 text-[11px] font-mono text-ink-400"
      >
        No signup. No backend. No AI. Just math, running in your browser.
      </motion.p>
    </div>
  );
}
