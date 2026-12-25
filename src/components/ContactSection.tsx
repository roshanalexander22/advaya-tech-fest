import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ExternalLink, Mail, MapPin, Navigation, Phone, Satellite } from 'lucide-react';
import { SITE_CONFIG, TRAVEL_ROUTES } from '../data/siteConfig';
import { SpotlightCard } from './SpotlightCard';

export function ContactSection() {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section
      id="contact"
      className="relative min-h-[100svh] flex items-center py-20 pb-20 overflow-hidden"
    >
      {/* Subtle scrim for crisp readability over the 3D summit campus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void/45 via-void/55 to-void/75"
      />

      <div className="max-w-5xl w-full mx-auto px-6 sm:px-10 lg:px-16 relative z-10 flex flex-col gap-5">
        {/* Clean Single-Row Stacked Header (never overlaps 3D building signs) */}
        <div className="flex flex-col gap-1 max-w-2xl">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-mist drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <Satellite className="w-3.5 h-3.5 text-teal-arcane" aria-hidden="true" />
            08 // Comms &amp; Coordinates
          </span>
          <h2 className="font-display font-black uppercase text-parchment-bright leading-[0.9] text-[clamp(2.2rem,4.5vw,3.4rem)] drop-shadow-[0_8px_24px_rgba(0,0,0,0.95)] whitespace-nowrap">
            Contact &amp; Campus
          </h2>
          <p className="font-body text-xs sm:text-sm text-parchment/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            Sponsorships, workshops, media partnerships, or participant help — reach the GEC Idukki
            team directly.
          </p>
        </div>

        {/* 3 Equal-Height Aligned Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4 }}
            className="flex h-full"
          >
            <SpotlightCard
              tone="crimson"
              className="w-full h-full rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-crimson-deep border border-crimson-ember/55 flex items-center justify-center text-parchment-bright shrink-0">
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display font-black text-2xl uppercase text-parchment-bright leading-none whitespace-nowrap">
                    Campus Venue
                  </h3>
                </div>
                <p className="font-body text-xs sm:text-sm text-parchment-dim leading-relaxed">
                  {SITE_CONFIG.institution}
                  <br />
                  {SITE_CONFIG.location}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-parchment/12">
                <a
                  href={SITE_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-crimson-ember hover:text-teal-mist transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  Open Maps
                </a>
                <button
                  type="button"
                  onClick={() => copyValue('coords', SITE_CONFIG.coordinates)}
                  className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-parchment-muted hover:text-parchment-bright transition-colors whitespace-nowrap"
                >
                  {copiedField === 'coords' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-arcane" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Coords
                    </>
                  )}
                </button>
              </div>
            </SpotlightCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="flex h-full"
          >
            <SpotlightCard
              tone="teal"
              className="w-full h-full rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-teal-deep border border-teal-arcane/60 flex items-center justify-center text-teal-mist shrink-0">
                    <Mail className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display font-black text-2xl uppercase text-parchment-bright leading-none whitespace-nowrap">
                    Direct Email
                  </h3>
                </div>
                <div className="flex flex-col gap-1.5">
                  <a
                    href={`mailto:${SITE_CONFIG.contact.email}`}
                    className="font-mono text-xs sm:text-sm font-semibold text-teal-mist hover:text-parchment-bright underline underline-offset-4 transition-colors break-all"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                  <p className="font-body text-xs text-parchment-dim">
                    Institutional:{' '}
                    <a
                      href={`mailto:${SITE_CONFIG.contact.collegeEmail}`}
                      className="underline hover:text-teal-mist"
                    >
                      {SITE_CONFIG.contact.collegeEmail}
                    </a>
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-parchment/12">
                <button
                  type="button"
                  onClick={() => copyValue('email', SITE_CONFIG.contact.email)}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-parchment-muted hover:text-parchment-bright transition-colors whitespace-nowrap"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-arcane" />
                      Email Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Email
                    </>
                  )}
                </button>
              </div>
            </SpotlightCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="flex h-full"
          >
            <SpotlightCard
              tone="parchment"
              className="w-full h-full rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-void border border-parchment/30 flex items-center justify-center text-parchment shrink-0">
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display font-black text-2xl uppercase text-parchment-bright leading-none whitespace-nowrap">
                    Convenor Desk
                  </h3>
                </div>
                <div className="flex flex-col gap-1">
                  <a
                    href={`tel:${SITE_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                    className="font-mono text-sm sm:text-base font-bold text-parchment-bright tabular-nums hover:text-teal-mist transition-colors whitespace-nowrap"
                  >
                    {SITE_CONFIG.contact.phone}
                  </a>
                  <p className="font-body text-xs text-parchment-dim leading-snug">
                    {SITE_CONFIG.contact.deskLabel}
                    <br />
                    Office: <span className="font-mono tabular-nums">{SITE_CONFIG.contact.collegePhone}</span>
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-parchment/12">
                <button
                  type="button"
                  onClick={() => copyValue('phone', SITE_CONFIG.contact.phone)}
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-parchment-muted hover:text-parchment-bright transition-colors whitespace-nowrap"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal-arcane" />
                      Number Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Number
                    </>
                  )}
                </button>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>

        {/* Crisp Full-Width Transit Telemetry Bar (fits completely on screen!) */}
        <SpotlightCard
          tone="teal"
          className="rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-teal-arcane/25 shadow-[0_14px_38px_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center gap-3 shrink-0">
            <Navigation className="w-5 h-5 text-teal-arcane shrink-0" aria-hidden="true" />
            <div>
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-teal-mist">
                Navigation Telemetry
              </p>
              <h3 className="font-display font-black text-xl sm:text-2xl uppercase text-parchment-bright leading-none whitespace-nowrap">
                Routes to Painavu
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 lg:max-w-2xl">
            {TRAVEL_ROUTES.map((route) => (
              <div
                key={route.from}
                className="rounded-lg bg-void/60 border border-parchment/12 px-3.5 py-2.5 flex flex-col gap-0.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display font-bold text-lg uppercase text-parchment whitespace-nowrap">
                    {route.from}
                  </span>
                  <span className="font-mono text-xs font-bold text-teal-arcane tabular-nums whitespace-nowrap shrink-0">
                    {route.distance}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-parchment-muted whitespace-nowrap">
                  {route.mode}
                </span>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
