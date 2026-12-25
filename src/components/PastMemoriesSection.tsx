import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { History, Maximize2, X } from 'lucide-react';
import { PAST_MEMORIES, type MemoryItem } from '../data/siteConfig';
import { SpotlightCard } from './SpotlightCard';

export function PastMemoriesSection() {
  const [selected, setSelected] = useState<MemoryItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  return (
    <section
      id="memories"
      className="relative min-h-[100svh] flex items-center py-24 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,4,5,0.45)_0%,transparent_78%)]"
      />

      <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-16 relative z-10 flex flex-col gap-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-arcane">
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              05 · Past Editions Archive
            </span>
            <h2 className="font-display font-black uppercase text-parchment-bright leading-[0.88] text-[clamp(2.2rem,4.6vw,3.6rem)] drop-shadow-[0_8px_24px_rgba(0,0,0,0.9)]">
              Memories From Earlier ADVAYA Editions
            </h2>
          </div>

          <span className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-void/75 border border-parchment/25 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-parchment tabular-nums backdrop-blur-md shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-arcane" />
            2018–2020 · GEC Idukki
          </span>
        </div>

        {/* 4 Memory Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          {PAST_MEMORIES.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex"
            >
              <SpotlightCard
                tone={idx % 2 === 0 ? 'teal' : 'crimson'}
                className="group w-full rounded-2xl flex flex-col overflow-hidden bg-void-elevated/85 border-parchment/15 shadow-[0_18px_48px_rgba(0,0,0,0.6)]"
              >
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  aria-label={`Inspect memory: ${item.title} (${item.year})`}
                  className="relative aspect-[4/3] overflow-hidden bg-void border-b border-parchment/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-arcane text-left"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void-elevated/80 via-transparent to-void/30"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-void/80 border border-teal-arcane/55 backdrop-blur-md font-mono text-[10px] font-bold tracking-[0.14em] text-teal-mist tabular-nums">
                    {item.year}
                  </span>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-void/85 border border-parchment/25 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-parchment opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                    <Maximize2 className="w-3 h-3 text-teal-arcane" aria-hidden="true" />
                    View
                  </span>
                </button>

                <div className="p-5 sm:p-6 flex flex-col gap-2.5 flex-1">
                  <h3 className="font-display font-black uppercase text-2xl text-parchment-bright leading-tight tracking-wide">
                    {item.title}
                  </h3>
                  <p className="font-body text-sm text-parchment-dim leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </SpotlightCard>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Darkroom Lightbox Viewer (portaled to document.body above Navbar & HUDs) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 bg-void/92 backdrop-blur-xl p-4 md:p-8 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative rounded-2xl border border-teal-arcane/35 bg-void-elevated shadow-[0_0_80px_rgba(0,229,238,0.18)] max-w-3xl w-full overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-void/90 border-b border-parchment/15">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-teal-mist block">
                    ADVAYA {selected.year} · GEC Idukki
                  </span>
                  <h3 className="font-display font-black uppercase text-2xl sm:text-3xl text-parchment-bright leading-none">
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close memory preview"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-parchment/25 bg-void text-parchment hover:border-crimson-glow hover:text-crimson-ember transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-void p-3 sm:p-5 flex flex-col gap-3">
                <img
                  src={selected.src}
                  alt={selected.alt}
                  className="w-full max-h-[65vh] object-contain rounded-lg border border-parchment/15"
                />
                <p className="font-body text-sm text-parchment-dim text-center">
                  {selected.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
