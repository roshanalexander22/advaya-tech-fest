import { motion } from 'framer-motion';
import { ArrowUpRight, Download, Radio } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { InstagramIcon, YouTubeIcon } from './SocialIcons';
import { SpotlightCard } from './SpotlightCard';

interface BrochureSocialSectionProps {
  onBrochureClick: () => void;
}

export function BrochureSocialSection({ onBrochureClick }: BrochureSocialSectionProps) {
  return (
    <section
      id="brochure"
      className="relative min-h-[100svh] flex items-end md:items-center py-24 pb-28 overflow-hidden"
    >
      {/* Subtle scrim so the live 3D astrolabe rings & ridge stay vividly visible behind */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,4,5,0.28)_0%,transparent_72%)]"
      />

      <div className="max-w-5xl w-full mx-auto px-6 sm:px-10 lg:px-16 relative z-10 flex flex-col gap-6">
        {/* Compact Sleek Heading */}
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-mist drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <Radio className="w-3.5 h-3.5 text-teal-arcane" aria-hidden="true" />
            04 // Transmission
          </span>
          <h2 className="font-display font-black uppercase text-parchment-bright leading-[0.88] text-[clamp(2.2rem,4.6vw,3.6rem)] drop-shadow-[0_8px_28px_rgba(0,0,0,0.92)]">
            Brochure &amp; Gateways
          </h2>
        </div>

        {/* Clean Compact Glass Bento — lets the 3D world breathe around every edge */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          {/* Official Brochure Card (7 cols, compact & refined) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="md:col-span-7"
          >
            <SpotlightCard
              tone="crimson"
              className="h-full rounded-2xl p-6 flex flex-col justify-between gap-6 border-crimson-glow/35 corner-brackets shadow-[0_18px_46px_rgba(0,0,0,0.55)]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-crimson-ember">
                    Official Release
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-void/70 border border-teal-arcane/45 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-teal-mist">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-arcane animate-pulse" />
                    {SITE_CONFIG.brochure.isLive ? 'PDF • Ready' : SITE_CONFIG.brochure.statusLabel}
                  </span>
                </div>

                <h3 className="font-display font-black uppercase text-parchment-bright leading-[0.9] text-3xl sm:text-4xl">
                  Official Tech Fest Brochure
                </h3>

                <p className="font-body text-xs sm:text-sm text-parchment/85 leading-relaxed max-w-md">
                  Event lineup, rulebooks, workshops, prize pools, and sponsorship tiers.{' '}
                  {SITE_CONFIG.brochure.isLive
                    ? 'Download the latest official PDF directly.'
                    : 'Drop your email to receive it the instant it releases.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onBrochureClick}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-crimson-deep via-crimson to-crimson-bright border border-crimson-ember/75 text-parchment-bright font-mono text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_0_22px_rgba(220,38,38,0.4)] hover:border-teal-arcane transition-all"
                >
                  <Download className="w-3.5 h-3.5 text-teal-mist" aria-hidden="true" />
                  <span>{SITE_CONFIG.brochure.isLive ? 'Download PDF' : 'Download Brochure'}</span>
                </button>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-parchment-muted">
                  {SITE_CONFIG.brochure.isLive ? 'Direct PDF' : 'Notify on drop'}
                </span>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Direct Social Cards (5 cols, sleek compact stack) */}
          <div className="md:col-span-5 grid grid-rows-2 gap-4">
            <motion.a
              href={SITE_CONFIG.socials.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: 0.06 }}
              className="block"
            >
              <SpotlightCard
                tone="crimson"
                className="group h-full rounded-2xl p-5 flex flex-col justify-between gap-3 shadow-[0_14px_38px_rgba(0,0,0,0.5)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-crimson-deep to-crimson-bright border border-crimson-ember/60 flex items-center justify-center text-parchment-bright shrink-0">
                      <InstagramIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-crimson-ember block">
                        Instagram
                      </span>
                      <h3 className="font-display font-black uppercase text-xl sm:text-2xl text-parchment-bright leading-none truncate">
                        {SITE_CONFIG.socials.instagram.handle}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-parchment/20 text-parchment group-hover:border-crimson-ember transition-colors shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-body text-xs text-parchment/75 leading-relaxed line-clamp-2">
                  {SITE_CONFIG.socials.instagram.description}
                </p>
              </SpotlightCard>
            </motion.a>

            <motion.a
              href={SITE_CONFIG.socials.youtube.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="block"
            >
              <SpotlightCard
                tone="teal"
                className="group h-full rounded-2xl p-5 flex flex-col justify-between gap-3 shadow-[0_14px_38px_rgba(0,0,0,0.5)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-deep to-teal border border-teal-arcane/70 flex items-center justify-center text-parchment-bright shrink-0">
                      <YouTubeIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-teal-arcane block">
                        YouTube
                      </span>
                      <h3 className="font-display font-black uppercase text-xl sm:text-2xl text-parchment-bright leading-none truncate">
                        {SITE_CONFIG.socials.youtube.handle}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-parchment/20 text-parchment group-hover:border-teal-arcane group-hover:text-teal-mist transition-colors shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="font-body text-xs text-parchment/75 leading-relaxed line-clamp-2">
                  {SITE_CONFIG.socials.youtube.description}
                </p>
              </SpotlightCard>
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
}
