import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, Clock } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { SpotlightCard } from './SpotlightCard';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function getTimeLeft(targetMs: number): TimeLeft {
  const diff = Math.max(0, targetMs - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isLive: diff === 0,
  };
}

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, '0');
}

function downloadIcs() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ADVAYA 27//GEC Idukki//EN',
    'BEGIN:VEVENT',
    'UID:advaya-2027@gecidukki.ac.in',
    'DTSTAMP:20261225T090000Z',
    'DTSTART:20270314T033000Z',
    'DTEND:20270316T123000Z',
    "SUMMARY:ADVAYA '27 — Tech Fest of GEC Idukki",
    'DESCRIPTION:The Campus Has a Story. This Year, It Makes History.',
    'LOCATION:Government Engineering College Idukki, Painavu, Kerala 685603',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ADVAYA-27-GEC-Idukki.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function CountdownSection() {
  const targetMs = useMemo(() => new Date(SITE_CONFIG.targetDateIso).getTime(), []);
  const campaignStartMs = useMemo(() => new Date('2026-12-01T00:00:00+05:30').getTime(), []);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(targetMs));

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft(getTimeLeft(targetMs)), 1000);
    return () => window.clearInterval(timer);
  }, [targetMs]);

  const progressPct = Math.min(
    100,
    Math.max(4, Math.round(((Date.now() - campaignStartMs) / Math.max(1, targetMs - campaignStartMs)) * 100))
  );

  const ringRadius = 62;
  const ringCircumference = 2 * Math.PI * ringRadius;

  const units = [
    {
      key: 'days',
      label: 'Days',
      value: pad(timeLeft.days),
      ratio: Math.min(1, timeLeft.days / 120),
      stroke: '#F4EAD5',
      tone: 'parchment' as const,
      glow: 'text-parchment-bright',
    },
    {
      key: 'hours',
      label: 'Hours',
      value: pad(timeLeft.hours),
      ratio: timeLeft.hours / 24,
      stroke: '#00E5EE',
      tone: 'teal' as const,
      glow: 'text-teal-mist',
    },
    {
      key: 'minutes',
      label: 'Minutes',
      value: pad(timeLeft.minutes),
      ratio: timeLeft.minutes / 60,
      stroke: '#00E5EE',
      tone: 'teal' as const,
      glow: 'text-teal-mist',
    },
    {
      key: 'seconds',
      label: 'Seconds',
      value: pad(timeLeft.seconds),
      ratio: timeLeft.seconds / 60,
      stroke: '#FF4545',
      tone: 'crimson' as const,
      glow: 'text-crimson-ember',
    },
  ];

  return (
    <section
      id="countdown"
      className="relative min-h-[100svh] flex items-start pt-24 sm:pt-28 pb-36 overflow-hidden"
    >
      {/* Subtle readability veil — leaves the live 3D Chrono Astrolabe & boy climbing right behind! */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,4,5,0.42)_0%,transparent_72%)]"
      />

      <div className="max-w-5xl w-full mx-auto px-6 sm:px-10 lg:px-16 relative z-10 flex flex-col gap-9">
        {/* Centered Chamber Header */}
        <div className="flex flex-col items-center text-center gap-2.5">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.22em] text-teal-mist drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            <Clock className="w-3.5 h-3.5 text-teal-arcane" aria-hidden="true" />
            03 // The Chrono Sanctuary
          </span>
          <h2 className="font-display font-black uppercase text-parchment-bright leading-[0.88] text-[clamp(2.4rem,5.2vw,4rem)] drop-shadow-[0_10px_30px_rgba(0,0,0,0.92)]">
            {timeLeft.isLive ? 'The Portal Is Open' : 'Countdown to Kickoff'}
          </h2>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-void/70 border border-parchment/25 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-parchment tabular-nums backdrop-blur-md">
              {SITE_CONFIG.displayDate} • {SITE_CONFIG.displayTime}
            </span>
            <button
              type="button"
              onClick={downloadIcs}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-crimson-deep/75 border border-crimson-ember/55 text-parchment-bright hover:border-teal-arcane hover:bg-teal-deep/45 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition-all"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-teal-mist" aria-hidden="true" />
              <span>Save Date (.ICS)</span>
            </button>
          </div>
        </div>

        {/* 4 Monolithic Circular Gauge Chambers floating inside the sanctuary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {units.map((unit, idx) => (
            <motion.div
              key={unit.key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <SpotlightCard
                tone={unit.tone}
                className="rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center bg-void/55 border-parchment/20 corner-brackets shadow-[0_18px_46px_rgba(0,0,0,0.55)]"
              >
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                  <svg viewBox="0 0 148 148" className="absolute inset-0 w-full h-full -rotate-90">
                    <circle
                      cx="74"
                      cy="74"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(244,234,213,0.12)"
                      strokeWidth="3"
                    />
                    <circle
                      cx="74"
                      cy="74"
                      r={ringRadius}
                      fill="none"
                      stroke={unit.stroke}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringCircumference * (1 - unit.ratio)}
                      style={{
                        transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)',
                        filter: `drop-shadow(0 0 10px ${unit.stroke})`,
                      }}
                    />
                  </svg>

                  <div className="relative h-14 sm:h-16 flex items-center justify-center overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={unit.value}
                        initial={{ y: -22, opacity: 0, filter: 'blur(4px)' }}
                        animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                        exit={{ y: 22, opacity: 0, filter: 'blur(4px)' }}
                        transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
                        className={`font-mono font-bold tabular-nums leading-none tracking-[-0.04em] text-3xl sm:text-4xl ${unit.glow}`}
                      >
                        {unit.value}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>

                <span className="mt-3 font-mono text-[11px] font-semibold uppercase tracking-[0.26em] text-parchment">
                  {unit.label}
                </span>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Ignition Charge Track */}
        <div className="max-w-3xl w-full mx-auto rounded-full bg-void/75 border border-parchment/20 px-5 py-3 backdrop-blur-xl flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="text-parchment-dim">Portal Calibration</span>
            <span className="text-teal-mist tabular-nums font-bold">{progressPct}% Charged</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-void-elevated overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${progressPct}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-crimson via-crimson-glow to-teal-arcane shadow-[0_0_14px_rgba(0,229,238,0.8)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
