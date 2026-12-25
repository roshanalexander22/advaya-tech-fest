import { motion } from 'framer-motion';
import { Bot, GraduationCap, Sparkles, Terminal } from 'lucide-react';
import { FEST_TEASERS, type TeaserTrack } from '../data/siteConfig';
import { SpotlightCard } from './SpotlightCard';

function TrackIcon({ icon, tone }: { icon: TeaserTrack['icon']; tone: TeaserTrack['tone'] }) {
  const colorClass =
    tone === 'teal'
      ? 'text-teal-arcane bg-teal-deep/55 border-teal-arcane/55 shadow-[0_0_24px_rgba(0,229,238,0.22)]'
      : tone === 'crimson'
        ? 'text-crimson-ember bg-crimson-deep/65 border-crimson-ember/55 shadow-[0_0_24px_rgba(220,38,38,0.26)]'
        : 'text-parchment-bright bg-void border-parchment/35 shadow-[0_0_20px_rgba(244,234,213,0.14)]';

  const Icon = icon === 'terminal' ? Terminal : icon === 'bot' ? Bot : GraduationCap;

  return (
    <div
      className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${colorClass}`}
    >
      <Icon className="w-6 h-6" aria-hidden="true" />
    </div>
  );
}

export function FestTeaserSection() {
  return (
    <section
      id="highlights"
      className="relative min-h-[100svh] flex items-center py-24 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,4,5,0.42)_0%,transparent_78%)]"
      />

      <div className="max-w-5xl mx-auto px-6 sm:px-10 lg:px-16 relative z-10 flex flex-col gap-8">
        <div className="flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-arcane">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            06 · Fest Teaser
          </span>
          <h2 className="font-display font-black uppercase text-parchment-bright leading-[0.88] text-[clamp(2.2rem,4.6vw,3.6rem)] drop-shadow-[0_8px_24px_rgba(0,0,0,0.9)]">
            What Awaits in March 2027
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {FEST_TEASERS.map((track, idx) => (
            <motion.article
              key={track.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex"
            >
              <SpotlightCard
                tone={track.tone}
                className="group w-full min-h-[290px] sm:min-h-[320px] rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-10 corner-brackets shadow-[0_20px_54px_rgba(0,0,0,0.65)]"
              >
                <div className="flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <TrackIcon icon={track.icon} tone={track.tone} />
                    <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-parchment-muted">
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <h3 className="font-display font-black uppercase text-3xl text-parchment-bright leading-none tracking-wide">
                      {track.title}
                    </h3>
                    <p className="font-body text-sm sm:text-[15px] text-parchment-dim leading-relaxed">
                      {track.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-parchment/12 flex items-center justify-between gap-3">
                  <span
                    className={`font-mono text-[11px] font-bold uppercase tracking-[0.16em] ${
                      track.tone === 'teal'
                        ? 'text-teal-mist'
                        : track.tone === 'crimson'
                          ? 'text-crimson-ember'
                          : 'text-parchment'
                    }`}
                  >
                    {track.status}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full animate-pulse ${
                      track.tone === 'teal'
                        ? 'bg-teal-arcane'
                        : track.tone === 'crimson'
                          ? 'bg-crimson-glow'
                          : 'bg-parchment'
                    }`}
                  />
                </div>
              </SpotlightCard>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
