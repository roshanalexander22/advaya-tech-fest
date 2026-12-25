import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ScrollText } from 'lucide-react';
import { FAQ_ITEMS, type FaqCategory } from '../data/siteConfig';

const CATEGORIES: FaqCategory[] = ['All', 'Event', 'Registration', 'Campus & Travel'];

export function FaqSection() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('All');
  const [openId, setOpenId] = useState<string>('');

  const visibleItems =
    activeCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section
      id="faq"
      className="relative min-h-[100svh] flex items-center py-28 pb-32 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-void/30 to-void/45"
      />

      <div className="max-w-7xl w-full mx-auto px-6 sm:px-10 lg:px-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Compact Left Header — leaves the 3D world open and breathing */}
          <div className="lg:col-span-5 flex flex-col gap-3.5 max-w-sm">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-mist drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              <ScrollText className="w-3.5 h-3.5 text-teal-arcane" aria-hidden="true" />
              07 // The Codex
            </span>
            <h2 className="font-display font-black uppercase text-parchment-bright leading-[0.88] text-[clamp(2.5rem,4.6vw,3.75rem)] drop-shadow-[0_8px_24px_rgba(0,0,0,0.92)]">
              FAQ
            </h2>
            <p className="font-body text-sm text-parchment/85 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              Quick answers before registrations and the official brochure drop. Click any question
              to expand.
            </p>

            {/* Compact Filter Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1" role="tablist" aria-label="Filter FAQ by topic">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveCategory(category);
                      setOpenId('');
                    }}
                    className={`px-3 py-1 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.14em] border backdrop-blur-md transition-all duration-200 ${
                      isActive
                        ? 'bg-crimson-deep/90 border-crimson-ember text-parchment-bright shadow-[0_0_16px_rgba(220,38,38,0.35)]'
                        : 'bg-void/65 border-parchment/20 text-parchment-dim hover:border-teal-arcane/60 hover:text-teal-mist'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sleek Right Glass Codex Panel — compact, breathable, zero clutter over the 3D scene */}
          <div className="lg:col-span-7 flex flex-col gap-2.5 lg:max-w-xl lg:ml-auto w-full rounded-2xl border border-parchment/15 bg-void/62 backdrop-blur-xl p-3 sm:p-4 shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
            <AnimatePresence mode="popLayout">
              {visibleItems.map((item, idx) => {
                const isOpen = openId === item.id;
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2, delay: idx * 0.025 }}
                    className={`rounded-xl border overflow-hidden transition-all duration-200 ${
                      isOpen
                        ? 'bg-void-elevated/90 border-teal-arcane/55 shadow-[0_0_24px_rgba(0,229,238,0.12)]'
                        : 'bg-void/45 border-parchment/10 hover:border-parchment/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono text-[10px] font-bold shrink-0 ${
                            isOpen ? 'text-teal-arcane' : 'text-crimson-ember'
                          }`}
                        >
                          0{idx + 1}
                        </span>
                        <span className="font-body font-medium text-sm sm:text-[15px] text-parchment-bright leading-snug">
                          {item.question}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full border shrink-0 transition-all duration-200 ${
                          isOpen
                            ? 'border-teal-arcane bg-teal-deep/40 text-teal-mist rotate-180'
                            : 'border-parchment/20 text-parchment-dim'
                        }`}
                      >
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3.5 pl-10 border-t border-parchment/10">
                            <p className="font-body text-xs sm:text-sm text-parchment-dim leading-relaxed pt-2.5 text-pretty">
                              {item.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
