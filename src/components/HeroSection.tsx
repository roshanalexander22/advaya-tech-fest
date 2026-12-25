import { motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { HangingAdvayaLogo } from './HangingAdvayaLogo';

interface HeroSectionProps {
  onBrochureClick: () => void;
}

/**
 * Clean, vivid Hero stage — features the flying futuristic jet airlifting the
 * chained ADVAYA logo (no lock!) randomly across the Idukki sky, with real
 * spring-pendulum physics when dragged or clicked.
 */
export function HeroSection({ onBrochureClick: _onBrochureClick }: HeroSectionProps) {
  const { scrollY } = useScroll();
  const copyY = useTransform(scrollY, [0, 520], [0, 60]);
  const copyOpacity = useTransform(scrollY, [0, 420], [1, 0]);

  return (
    <section
      id="portal"
      className="relative min-h-[100svh] w-full flex flex-col justify-end overflow-hidden pointer-events-none"
    >
      {/* Full-Sky Flying Jet + Hanging Chained ADVAYA Logo */}
      <HangingAdvayaLogo />

      {/* Clean Lower-Left Brand Lockup */}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-16 pb-14 sm:pb-20 flex flex-col items-start text-left"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-void/55 border border-teal-arcane/55 backdrop-blur-md mb-2.5"
        >
          <Sparkles className="w-3 h-3 text-teal-arcane" aria-hidden="true" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-parchment">
            {SITE_CONFIG.institutionShort}
          </span>
          <span className="text-parchment/40">•</span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-crimson-ember tabular-nums">
            {SITE_CONFIG.displayDate}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-black uppercase leading-[0.84] tracking-[-0.02em] text-[clamp(3.2rem,7.8vw,5.8rem)] text-parchment-bright drop-shadow-[0_6px_26px_rgba(0,0,0,0.92)]"
        >
          ADVAYA <span className="text-shimmer animate-shimmer">&apos;27</span>
        </motion.h1>
      </motion.div>
    </section>
  );
}
