import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { motion, MotionConfig, useScroll, useSpring } from 'framer-motion';
import { SITE_CONFIG } from './data/siteConfig';
import { IdukkiStoryWorld3D } from './components/IdukkiStoryWorld3D';
import { ElevationStoryHUD } from './components/ElevationStoryHUD';
import { Navbar } from './components/Navbar';
import { SocialDock } from './components/SocialDock';
import { ChapterHUD, STORY_STOPS } from './components/ChapterHUD';
import { HeroSection } from './components/HeroSection';
import { CampusStageOverlay } from './components/CampusStageOverlay';
import { CountdownSection } from './components/CountdownSection';
import { BrochureSocialSection } from './components/BrochureSocialSection';
import { PastMemoriesSection } from './components/PastMemoriesSection';
import { FestTeaserSection } from './components/FestTeaserSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { BrochureModal } from './components/BrochureModal';
import { CinematicIntro } from './components/CinematicIntro';

export function App() {
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [focusedLandmarkId, setFocusedLandmarkId] = useState<string | null>(null);
  const [activeStop, setActiveStop] = useState(0);

  const scrollProgressRef = useRef(0);
  const activeStopRef = useRef(0);
  const lockUntilRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const jumpToStop = useCallback((rawIdx: number) => {
    const idx = Math.max(0, Math.min(STORY_STOPS.length - 1, rawIdx));
    const el = document.getElementById(STORY_STOPS[idx].id);
    if (!el) return;

    activeStopRef.current = idx;
    setActiveStop(idx);
    lockUntilRef.current = Date.now() + 1050;

    if (idx !== 1) setFocusedLandmarkId(null);

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        duration: 0.92,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        lock: true,
        force: true,
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Track exact normalized scroll progress [0..1] into a ref for zero-rerender 60fps 3D camera choreography
  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      // Keep activeStop synced when user clicks anchor links or drags scrollbar
      if (Date.now() > lockUntilRef.current) {
        let closestIdx = 0;
        let closestDist = Infinity;
        STORY_STOPS.forEach((s, i) => {
          const el = document.getElementById(s.id);
          if (!el) return;
          const dist = Math.abs(el.getBoundingClientRect().top);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = i;
          }
        });
        if (closestIdx !== activeStopRef.current) {
          activeStopRef.current = closestIdx;
          setActiveStop(closestIdx);
        }
      }
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  // Release landmark focus automatically if user leaves Stop 02
  useEffect(() => {
    if (activeStop !== 1 && focusedLandmarkId) {
      setFocusedLandmarkId(null);
    }
  }, [activeStop, focusedLandmarkId]);

  // Lenis kinetic smooth scrolling (used by stop-to-stop jump controller)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 0.95,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: false, // Wheel events are handled deterministically stop-to-stop below
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Stop-to-Stop Mouse Wheel, Trackpad, Touch Swipe & Keyboard Navigation
  useEffect(() => {
    const isModalOpen = () => Boolean(document.querySelector('[role="dialog"]'));
    let lastWheelAt = 0;
    let gestureHandled = false;
    let lastAbsDelta = 0;

    const onWheel = (e: WheelEvent) => {
      if (isModalOpen()) return;
      e.preventDefault();

      const now = Date.now();
      const absDelta = Math.abs(e.deltaY);
      const gap = now - lastWheelAt;
      lastWheelAt = now;

      // A pause of >=180ms ends the previous scroll/inertia gesture
      if (gap > 180) {
        gestureHandled = false;
        lastAbsDelta = 0;
      }

      // Detect a deliberate fresh flick during a decaying stream (large sudden spike in delta)
      const isFreshFlick = gestureHandled && absDelta > Math.max(45, lastAbsDelta * 2.4) && now >= lockUntilRef.current;
      lastAbsDelta = absDelta;

      if (absDelta < 10) return;
      if (now < lockUntilRef.current) return;
      if (gestureHandled && !isFreshFlick) return;

      gestureHandled = true;
      const dir = e.deltaY > 0 ? 1 : -1;
      const nextIdx = activeStopRef.current + dir;
      if (nextIdx >= 0 && nextIdx < STORY_STOPS.length) {
        jumpToStop(nextIdx);
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (isModalOpen()) return;
      if (Date.now() < lockUntilRef.current) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartY;
      const delta = touchStartY - endY;
      if (Math.abs(delta) < 28) return;
      const dir = delta > 0 ? 1 : -1;
      const nextIdx = activeStopRef.current + dir;
      if (nextIdx >= 0 && nextIdx < STORY_STOPS.length) {
        jumpToStop(nextIdx);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen()) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        if (Date.now() >= lockUntilRef.current) jumpToStop(activeStopRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        if (Date.now() >= lockUntilRef.current) jumpToStop(activeStopRef.current - 1);
      }
    };

    // Intercept internal anchor clicks (#portal, #countdown, etc.) so they also glide cleanly to the exact stop
    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const id = target.getAttribute('href')?.slice(1);
      if (!id) return;
      const idx = STORY_STOPS.findIndex((s) => s.id === id);
      if (idx >= 0) {
        e.preventDefault();
        jumpToStop(idx);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onAnchorClick);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onAnchorClick);
    };
  }, [jumpToStop]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleBrochureClick = () => {
    if (SITE_CONFIG.brochure.isLive) {
      const link = document.createElement('a');
      link.href = SITE_CONFIG.brochure.pdfUrl;
      link.download = SITE_CONFIG.brochure.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      setBrochureOpen(true);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* Photorealistic Cinematic Opening Flight Intro (with Skip Intro button) */}
      {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

      {/* SINGLE CONTINUOUS LIVE 3D IDUKKI STORY WORLD */}
      <IdukkiStoryWorld3D
        scrollProgressRef={scrollProgressRef}
        focusedLandmarkId={focusedLandmarkId}
      />

      {/* Subtle cinema film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[5] film-grain opacity-[0.045]"
      />

      {/* Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 inset-x-0 h-[2px] bg-gradient-to-r from-crimson-glow via-parchment to-teal-arcane z-50 pointer-events-none shadow-[0_0_12px_rgba(0,229,238,0.8)]"
        aria-hidden="true"
      />

      {/* Floating Persistent HUDs */}
      <Navbar onBrochureClick={handleBrochureClick} />
      <SocialDock onBrochureClick={handleBrochureClick} />
      <ElevationStoryHUD scrollProgressRef={scrollProgressRef} />
      <ChapterHUD activeIndex={activeStop} onJumpTo={jumpToStop} />

      {/* Continuous Scrollable 8-Stop Story Layer */}
      <div id="top" className="relative z-10 min-h-screen flex flex-col">
        <main className="flex-1">
          <HeroSection onBrochureClick={handleBrochureClick} />
          <CampusStageOverlay
            focusedLandmarkId={focusedLandmarkId}
            onSelectLandmark={setFocusedLandmarkId}
          />
          <CountdownSection />
          <BrochureSocialSection onBrochureClick={handleBrochureClick} />
          <PastMemoriesSection />
          <FestTeaserSection />
          <FaqSection />
          <ContactSection />
        </main>
      </div>

      <BrochureModal open={brochureOpen} onClose={() => setBrochureOpen(false)} />
    </MotionConfig>
  );
}

export default App;
