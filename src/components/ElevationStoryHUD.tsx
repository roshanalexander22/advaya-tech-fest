import { useEffect, useState } from 'react';
import { Mountain } from 'lucide-react';

interface ElevationStoryHUDProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

/**
 * Minimal left-edge live altitude gauge (0m → 1,200m Painavu Summit).
 */
export function ElevationStoryHUD({ scrollProgressRef }: ElevationStoryHUDProps) {
  const [altitude, setAltitude] = useState(0);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let rafId = 0;
    let lastBucket = -1;
    const sample = () => {
      const p = Math.max(0, Math.min(1, scrollProgressRef.current));
      const alt = Math.round(p * 1200);
      const bucket = Math.round(p * 200);
      if (bucket !== lastBucket) {
        lastBucket = bucket;
        setAltitude(alt);
        setPct(p * 100);
      }
      rafId = window.requestAnimationFrame(sample);
    };
    rafId = window.requestAnimationFrame(sample);
    return () => window.cancelAnimationFrame(rafId);
  }, [scrollProgressRef]);

  return (
    <aside
      aria-label="Story climb altitude"
      className="pointer-events-none fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-center gap-2"
    >
      <Mountain className="w-3.5 h-3.5 text-teal-arcane" aria-hidden="true" />
      <div className="relative h-44 w-[2px] bg-parchment/15 rounded-full overflow-hidden">
        <div
          className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-crimson-glow via-teal-arcane to-parchment-bright rounded-full"
          style={{ height: `${Math.max(4, pct)}%` }}
        />
      </div>
      <span className="font-mono text-[9px] font-bold tabular-nums tracking-[0.14em] text-teal-mist">
        {altitude}M
      </span>
    </aside>
  );
}
