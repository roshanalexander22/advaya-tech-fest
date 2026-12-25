import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, RotateCcw, Sparkles, X } from 'lucide-react';
import { CAMPUS_LANDMARKS } from './IdukkiStoryWorld3D';
import { CampusOrbitModal } from './CampusOrbitModal';

interface CampusStageOverlayProps {
  focusedLandmarkId: string | null;
  onSelectLandmark: (id: string | null) => void;
}

/**
 * Stop 02 overlay — keeps all 5 buildings & bolted 3D rooftop signs completely
 * unobstructed, and offers a prominent "VIEW IN 3D WORLD" button above the
 * campus to launch the fullscreen 360° interactive orbit explorer.
 */
export function CampusStageOverlay({
  focusedLandmarkId,
  onSelectLandmark,
}: CampusStageOverlayProps) {
  const [orbitOpen, setOrbitOpen] = useState(false);
  const selected = CAMPUS_LANDMARKS.find((l) => l.id === focusedLandmarkId);

  return (
    <>
      <section
        id="campus-3d"
        className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden pointer-events-none"
      >
        {/* Top Row: Compact Header on Left + "VIEW IN 3D WORLD" Button centered above the buildings */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-16 pt-20 sm:pt-24 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="max-w-xs">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-teal-mist mb-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              <span className="font-mythic text-xs text-parchment">II</span>
              <span className="w-1.5 h-1.5 rounded-full bg-teal-arcane animate-pulse" />
              <span>The Summit Campus</span>
            </div>
            <h2 className="font-display font-black uppercase text-parchment-bright text-4xl sm:text-5xl leading-[0.86] tracking-wide drop-shadow-[0_6px_24px_rgba(0,0,0,0.92)]">
              GEC IDUKKI
            </h2>
          </div>

          {/* Prominent VIEW IN 3D WORLD Trigger positioned cleanly above the buildings */}
          <div className="pointer-events-auto sm:mr-14 flex items-center gap-2.5 self-start">
            <button
              type="button"
              onClick={() => setOrbitOpen(true)}
              className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-teal-deep/90 via-void/85 to-crimson-deep/90 border border-teal-arcane/75 backdrop-blur-xl font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-parchment-bright shadow-[0_0_28px_rgba(0,229,238,0.28)] hover:border-parchment hover:shadow-[0_0_36px_rgba(0,229,238,0.5)] transition-all"
            >
              <Box className="w-4 h-4 text-teal-arcane transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
              <span>View in 3D World</span>
            </button>

            {focusedLandmarkId && (
              <button
                type="button"
                onClick={() => onSelectLandmark(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-crimson-deep/85 border border-crimson-ember/60 font-mono text-[10px] uppercase tracking-[0.14em] text-parchment-bright hover:border-teal-arcane transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Bottom quick-focus selector pills + landmark detail card */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-16 pb-20 flex flex-wrap items-end justify-between gap-4">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {CAMPUS_LANDMARKS.map((lm) => {
              const isSelected = focusedLandmarkId === lm.id;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => onSelectLandmark(isSelected ? null : lm.id)}
                  style={{ borderColor: isSelected ? undefined : `${lm.color}88` }}
                  className={`px-3 py-1 rounded-full font-mono text-[10px] font-bold uppercase tracking-[0.14em] border backdrop-blur-md transition-all ${
                    isSelected
                      ? 'bg-crimson text-parchment-bright border-parchment shadow-[0_0_20px_rgba(220,38,38,0.6)]'
                      : 'bg-void/65 text-parchment hover:text-teal-mist hover:bg-void/85'
                  }`}
                >
                  {lm.label}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {selected && (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.96 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-auto w-full sm:max-w-sm rounded-xl border border-teal-arcane/55 bg-void/80 backdrop-blur-xl p-5 shadow-[0_18px_50px_rgba(0,0,0,0.8)] corner-brackets"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-teal-mist">
                      <Sparkles className="w-3 h-3 text-teal-arcane" />
                      {selected.subtitle}
                    </span>
                    <h3 className="font-display font-black uppercase text-3xl text-parchment-bright leading-none mt-1">
                      {selected.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectLandmark(null)}
                    aria-label="Close landmark card"
                    className="w-8 h-8 rounded-full border border-parchment/25 flex items-center justify-center text-parchment-dim hover:text-parchment hover:border-crimson-glow transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="mt-3 font-body text-sm text-parchment-dim leading-relaxed">
                  {selected.description}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <CampusOrbitModal open={orbitOpen} onClose={() => setOrbitOpen(false)} />
    </>
  );
}
