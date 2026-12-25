import { useEffect, useRef, useState } from 'react';
import { AdvayaMark } from './AdvayaMark';
import { SITE_CONFIG } from '../data/siteConfig';

/**
 * A sleek futuristic jet airlifting the chained ADVAYA '27 logo (no lock!)
 * to random sky waypoints across the homepage. The logo hangs below the jet
 * on a live stretching metallic chain with real spring-pendulum physics —
 * grab & drag it, release to swing, or click to trigger a turbo dart to a new spot!
 */
export function HangingAdvayaLogo() {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const jetRef = useRef<HTMLDivElement | null>(null);
  const jetFlipRef = useRef<HTMLDivElement | null>(null);
  const flameRef = useRef<SVGPathElement | null>(null);
  const contrailPathRef = useRef<SVGPathElement | null>(null);
  const payloadRef = useRef<HTMLDivElement | null>(null);
  const chainLineRef = useRef<SVGLineElement | null>(null);
  const chainLinksRef = useRef<SVGGElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);

  const REST_CHAIN_LEN = 74;

  // All physics live in a ref (zero React re-renders per frame = silky 60fps!)
  const sim = useRef({
    // Jet position & smooth random waypoint steering
    jx: 0,
    jy: 160,
    jvx: 0,
    jvy: 0,
    tx: 0,
    ty: 160,
    facing: 1, // 1 = right, -1 = left
    nextWaypointAt: 0,
    boostTimer: 0,
    // Hanging cargo spring offset relative to jet belly hook
    ox: 0,
    oy: 0,
    ovx: 0,
    ovy: 0,
    angle: 0,
    angVel: 0,
    // Drag state
    dragging: false,
    moved: false,
    downX: 0,
    downY: 0,
    grabOffsetX: 0,
    grabOffsetY: 0,
    // Contrail breadcrumb trail
    trail: [] as { x: number; y: number }[],
    init: false,
    t: 0,
  });

  const pickRandomWaypoint = (w: number, h: number) => {
    const padX = Math.min(200, Math.max(115, w * 0.14));
    const minY = 92; // safely below navbar
    const maxY = Math.max(minY + 60, h * 0.42); // keep logo cleanly above lower title
    return {
      x: padX + Math.random() * Math.max(80, w - padX * 2),
      y: minY + Math.random() * Math.max(40, maxY - minY),
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;

    const tick = () => {
      const s = sim.current;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;

      if (!s.init) {
        s.jx = Math.min(w - 220, Math.max(220, w * 0.68));
        s.jy = Math.max(130, h * 0.22);
        const wp = pickRandomWaypoint(w, h);
        s.tx = wp.x;
        s.ty = wp.y;
        s.nextWaypointAt = s.t + 3.2;
        s.init = true;
      }

      s.t += 0.016;

      // Choose a new random sky waypoint periodically (wait while dragging so user can tug cleanly!)
      if (!reducedMotion && !s.dragging && s.t >= s.nextWaypointAt) {
        const wp = pickRandomWaypoint(w, h);
        s.tx = wp.x;
        s.ty = wp.y;
        s.nextWaypointAt = s.t + 3.2 + Math.random() * 2.8;
      }

      const prevJvx = s.jvx;

      if (!reducedMotion) {
        // Jet steers smoothly toward waypoint (slower hover when dragging logo)
        const speedMul = s.dragging ? 0.12 : s.boostTimer > 0 ? 1.9 : 1.0;
        if (s.boostTimer > 0) s.boostTimer -= 0.016;

        const dx = s.tx - s.jx;
        const dy = s.ty - s.jy;
        const dist = Math.hypot(dx, dy);

        const maxSpd = 3.2 * speedMul;
        const desiredVx = dist > 6 ? (dx / dist) * Math.min(maxSpd, dist * 0.032 * speedMul) : 0;
        const desiredVy = dist > 6 ? (dy / dist) * Math.min(maxSpd * 0.72, dist * 0.028 * speedMul) : 0;

        // Subtle bobbing air turbulence
        const bobY = Math.sin(s.t * 2.2) * 0.18;
        s.jvx += (desiredVx - s.jvx) * 0.055;
        s.jvy += (desiredVy + bobY - s.jvy) * 0.055;

        s.jx += s.jvx;
        s.jy += s.jvy;

        // Flip jet direction smoothly when moving clearly horizontally
        if (Math.abs(s.jvx) > 0.35) {
          s.facing = s.jvx > 0 ? 1 : -1;
        }

        // Update fading contrail ribbon behind jet tail
        const tailX = s.jx - s.facing * 64;
        const tailY = s.jy - 2;
        s.trail.push({ x: tailX, y: tailY });
        if (s.trail.length > 36) s.trail.shift();

        // Jet acceleration inertia kicks the hanging logo naturally!
        const jax = s.jvx - prevJvx;
        if (!s.dragging) {
          const k = 0.088;
          const damping = 0.88;
          const breeze = Math.sin(s.t * 1.4) * 0.18;
          // Drag behind jet velocity + inertia when jet banks/accelerates
          const dragLagX = -s.jvx * 11 - jax * 110 + breeze;
          const ax = -k * (s.ox - dragLagX);
          const ay = -k * s.oy;
          s.ovx = (s.ovx + ax) * damping;
          s.ovy = (s.ovy + ay) * damping;
          s.ox += s.ovx;
          s.oy += s.ovy;

          const targetAng = -s.ox * 0.22 - s.ovx * 0.75;
          s.angVel = (s.angVel + (targetAng - s.angle) * 0.15) * 0.84;
          s.angle += s.angVel;
        } else {
          const targetAng = -s.ox * 0.15;
          s.angle += (targetAng - s.angle) * 0.2;
        }
      }

      // Render Jet
      if (jetRef.current) {
        const pitch = Math.max(-14, Math.min(14, s.jvy * 3.8 * s.facing));
        jetRef.current.style.transform = `translate3d(${s.jx - 85}px, ${s.jy - 38}px, 0) rotate(${pitch}deg)`;
      }
      if (jetFlipRef.current) {
        jetFlipRef.current.style.transform = `scaleX(${s.facing})`;
      }
      if (flameRef.current) {
        const thr = Math.min(1.85, 0.82 + Math.hypot(s.jvx, s.jvy) * 0.24 + (s.boostTimer > 0 ? 0.55 : 0));
        flameRef.current.style.transform = `scaleX(${thr + Math.sin(s.t * 36) * 0.14})`;
      }
      if (contrailPathRef.current && s.trail.length > 1) {
        const d = s.trail.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
        contrailPathRef.current.setAttribute('d', d);
      }

      // Dynamic chain connecting Jet belly cargo hook → Hanging Logo top ring
      const hookX = s.jx;
      const hookY = s.jy + 16;
      const logoTopX = hookX + s.ox;
      const logoTopY = hookY + REST_CHAIN_LEN + s.oy;

      if (chainLineRef.current) {
        chainLineRef.current.setAttribute('x1', String(hookX));
        chainLineRef.current.setAttribute('y1', String(hookY));
        chainLineRef.current.setAttribute('x2', String(logoTopX));
        chainLineRef.current.setAttribute('y2', String(logoTopY + 12));
      }

      if (chainLinksRef.current) {
        const linkCount = 7;
        const cDx = logoTopX - hookX;
        const cDy = logoTopY + 10 - hookY;
        const chainDeg = (Math.atan2(cDx, cDy) * 180) / Math.PI;
        const kids = chainLinksRef.current.children;
        for (let i = 0; i < linkCount; i++) {
          const el = kids[i] as SVGRectElement | undefined;
          if (!el) continue;
          const u = (i + 0.5) / linkCount;
          const lx = hookX + cDx * u;
          const ly = hookY + cDy * u;
          el.setAttribute('x', String(lx - (i % 2 === 0 ? 5 : 3.2)));
          el.setAttribute('y', String(ly - 7.5));
          el.setAttribute('transform', `rotate(${-chainDeg} ${lx} ${ly})`);
        }
      }

      // Render Hanging Logo Payload
      if (payloadRef.current) {
        payloadRef.current.style.transform = `translate3d(${logoTopX - 110}px, ${logoTopY}px, 0) rotate(${s.angle}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const triggerTurboDart = () => {
    const container = containerRef.current;
    const s = sim.current;
    const w = container?.clientWidth || window.innerWidth;
    const h = container?.clientHeight || window.innerHeight;
    const wp = pickRandomWaypoint(w, h);
    s.tx = wp.x;
    s.ty = wp.y;
    s.boostTimer = 1.4;
    s.nextWaypointAt = s.t + 3.8;
    // Give the chained logo an energetic whip on click!
    const kick = wp.x >= s.jx ? -1 : 1;
    s.ovx += kick * 14;
    s.ovy += 8;
    s.angVel += kick * 4;
    setShowUnlock(true);
    window.setTimeout(() => setShowUnlock(false), 2000);
  };

  const onPayloadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const s = sim.current;
    s.dragging = true;
    s.moved = false;
    s.downX = e.clientX;
    s.downY = e.clientY;
    s.grabOffsetX = e.clientX - s.ox;
    s.grabOffsetY = e.clientY - s.oy;
    s.ovx = 0;
    s.ovy = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPayloadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.dragging) return;
    const rawX = e.clientX - s.grabOffsetX;
    const rawY = e.clientY - s.grabOffsetY;
    const clampedX = Math.max(-200, Math.min(200, rawX));
    const clampedY = Math.max(-35, Math.min(165, rawY));
    s.ovx = (clampedX - s.ox) * 0.9;
    s.ovy = (clampedY - s.oy) * 0.9;
    s.ox = clampedX;
    s.oy = clampedY;
    if (Math.hypot(e.clientX - s.downX, e.clientY - s.downY) > 6) {
      s.moved = true;
    }
  };

  const onPayloadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if released
    }
    if (!s.moved) triggerTurboDart();
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-x-0 top-0 h-[100svh] z-20 overflow-hidden select-none"
      style={{ position: 'absolute' }}
    >
      {/* Dynamic SVG Layer: Contrail + Live Forged Hanging Chain */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="jetContrailGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(0,229,238,0)" />
            <stop offset="65%" stopColor="rgba(244,234,213,0.22)" />
            <stop offset="100%" stopColor="rgba(0,229,238,0.48)" />
          </linearGradient>
          <linearGradient id="airliftChainGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F4EAD5" />
            <stop offset="45%" stopColor="#8A7F76" />
            <stop offset="100%" stopColor="#241E1C" />
          </linearGradient>
        </defs>

        {/* Soft Glowing Contrail Ribbon */}
        <path
          ref={contrailPathRef}
          fill="none"
          stroke="url(#jetContrailGrad)"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Tension Cable */}
        <line
          ref={chainLineRef}
          x1="0"
          y1="0"
          x2="0"
          y2="0"
          stroke="rgba(244,234,213,0.34)"
          strokeWidth="1.8"
        />

        {/* Interlocking Forged Metal Chain Links */}
        <g ref={chainLinksRef}>
          {Array.from({ length: 7 }).map((_, i) => (
            <rect
              key={i}
              x="0"
              y="0"
              width={i % 2 === 0 ? 10 : 6.4}
              height={15}
              rx={4.5}
              fill={i % 2 === 0 ? 'none' : 'url(#airliftChainGrad)'}
              stroke="url(#airliftChainGrad)"
              strokeWidth={i % 2 === 0 ? 2.4 : 1.3}
            />
          ))}
        </g>
      </svg>

      {/* Sleek Futuristic Airlift Jet / Aeroplane */}
      <div
        ref={jetRef}
        onClick={triggerTurboDart}
        title="Click the jet to boost to another location"
        style={{ willChange: 'transform', width: 170, height: 76 }}
        className="pointer-events-auto absolute top-0 left-0 cursor-pointer drop-shadow-[0_10px_24px_rgba(0,0,0,0.85)]"
      >
        <div ref={jetFlipRef} style={{ transformOrigin: 'center center' }} className="w-full h-full">
          <svg viewBox="0 0 180 80" fill="none" className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="jetBodyGrad" x1="20" y1="20" x2="150" y2="58" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#262228" />
                <stop offset="48%" stopColor="#E6DCC6" />
                <stop offset="100%" stopColor="#6B0F0E" />
              </linearGradient>
              <linearGradient id="jetCanopyGrad" x1="100" y1="26" x2="132" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#BFFFFF" />
                <stop offset="100%" stopColor="#008B94" />
              </linearGradient>
              <linearGradient id="flameGrad" x1="0" y1="40" x2="48" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(0,229,238,0)" />
                <stop offset="50%" stopColor="#FF5247" />
                <stop offset="100%" stopColor="#FFF6E5" />
              </linearGradient>
            </defs>

            {/* Twin Glowing Afterburner Flame */}
            <path
              ref={flameRef}
              d="M44 37 L2 43 L44 49 Z"
              fill="url(#flameGrad)"
              style={{ transformOrigin: '44px 43px' }}
            />

            {/* Rear Swept Vertical Tail Fin */}
            <path
              d="M48 36 L34 10 L58 14 L74 36 Z"
              fill="#6B0F0E"
              stroke="#F4EAD5"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M40 16 L54 19" stroke="#00E5EE" strokeWidth="2" strokeLinecap="round" />

            {/* Lower Belly Cargo Hook Ring */}
            <circle cx="94" cy="58" r="5" fill="#161012" stroke="#F4EAD5" strokeWidth="2" />

            {/* Main Fuselage */}
            <path
              d="M42 40 L76 32 L128 33 L166 43 L130 52 L66 53 L42 47 Z"
              fill="url(#jetBodyGrad)"
              stroke="#F4EAD5"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Sleek Glowing Cyan Cockpit Canopy */}
            <path
              d="M106 34 C118 26, 132 28, 138 37 L110 38 Z"
              fill="url(#jetCanopyGrad)"
              stroke="#FFF6E5"
              strokeWidth="1"
            />

            {/* Swept Delta Wing */}
            <path
              d="M68 44 L106 43 L80 62 L58 59 Z"
              fill="#1E181B"
              stroke="#00E5EE"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Subtle Navigation Wingtip Light */}
            <circle cx="164" cy="43" r="2.2" fill="#00E5EE" />
            <circle cx="44" cy="43" r="2.8" fill="#FF6B4A" />
          </svg>
        </div>
      </div>

      {/* Hanging Chained ADVAYA Logo (NO lock!) + COMING SOON right below */}
      <div
        ref={payloadRef}
        onPointerDown={onPayloadPointerDown}
        onPointerMove={onPayloadPointerMove}
        onPointerUp={onPayloadPointerUp}
        onPointerCancel={onPayloadPointerUp}
        role="button"
        tabIndex={0}
        aria-label={`Drag or click the jet-carried ADVAYA '27 logo — coming soon on ${SITE_CONFIG.displayDate}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerTurboDart();
          }
        }}
        style={{
          width: 220,
          transformOrigin: 'center top',
          touchAction: 'none',
          willChange: 'transform',
        }}
        className={`pointer-events-auto absolute top-0 left-0 flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-arcane rounded-3xl ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Top Shackle Ring */}
        <div
          aria-hidden="true"
          className="w-6 h-6 -mb-4 rounded-full border-[3.5px] border-parchment/80 bg-void/60 shadow-[0_2px_10px_rgba(0,0,0,0.8)] z-20"
        />

        {/* BIG Chained ADVAYA Emblem (Clean — zero lock symbol!) */}
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-full blur-2xl opacity-50"
            style={{
              background:
                'radial-gradient(circle, rgba(0,229,238,0.45) 0%, rgba(220,38,38,0.24) 60%, transparent 80%)',
            }}
          />

          <AdvayaMark
            variant="teal"
            className="w-36 h-36 sm:w-44 sm:h-44 opacity-90 drop-shadow-[0_14px_34px_rgba(0,0,0,0.88)]"
          />

          {/* Crossed Forged Chains Tightly Binding the Logo */}
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bindChainNoLock" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F4EAD5" />
                <stop offset="44%" stopColor="#7E736A" />
                <stop offset="100%" stopColor="#201A19" />
              </linearGradient>
            </defs>

            <g transform="rotate(42 100 100)">
              {[24, 48, 72, 96, 120, 144, 168].map((x, i) => (
                <rect
                  key={`xa-${i}`}
                  x={x - 12}
                  y={i % 2 === 0 ? 92 : 94.5}
                  width={i % 2 === 0 ? 25 : 20}
                  height={i % 2 === 0 ? 16 : 11}
                  rx={6.5}
                  fill={i % 2 === 0 ? 'none' : 'url(#bindChainNoLock)'}
                  stroke="url(#bindChainNoLock)"
                  strokeWidth={i % 2 === 0 ? 5 : 2.2}
                />
              ))}
            </g>

            <g transform="rotate(-42 100 100)">
              {[24, 48, 72, 96, 120, 144, 168].map((x, i) => (
                <rect
                  key={`xb-${i}`}
                  x={x - 12}
                  y={i % 2 === 0 ? 92 : 94.5}
                  width={i % 2 === 0 ? 25 : 20}
                  height={i % 2 === 0 ? 16 : 11}
                  rx={6.5}
                  fill={i % 2 === 0 ? 'none' : 'url(#bindChainNoLock)'}
                  stroke="url(#bindChainNoLock)"
                  strokeWidth={i % 2 === 0 ? 5 : 2.2}
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Bold COMING SOON right underneath the hanging logo */}
        <div className="flex flex-col items-center gap-1 -mt-2">
          <span className="font-display font-black italic uppercase tracking-[0.22em] text-2xl sm:text-3xl text-parchment-bright drop-shadow-[0_6px_22px_rgba(0,0,0,0.95)] whitespace-nowrap">
            Coming Soon
          </span>
          <span className="font-mono text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-mist/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] whitespace-nowrap">
            {showUnlock ? `Dropping ${SITE_CONFIG.displayDate}` : 'Drag or Click Jet'}
          </span>
        </div>
      </div>
    </div>
  );
}
