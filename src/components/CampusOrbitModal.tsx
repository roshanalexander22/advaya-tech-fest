import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { CAMPUS_LANDMARKS } from './IdukkiStoryWorld3D';

interface CampusOrbitModalProps {
  open: boolean;
  onClose: () => void;
}

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function createWindowTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0B0911';
  ctx.fillRect(0, 0, 256, 128);
  const palette = ['#FFAE42', '#00E5EE', '#FF6B4A', '#F4EAD5', accentHex];
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 12; c++) {
      if (seeded(r * 19 + c * 7 + accentHex.length) > 0.34) {
        ctx.fillStyle = palette[Math.floor(seeded(r * 31 + c * 13) * palette.length)];
        ctx.globalAlpha = 0.55 + seeded(r * 11 + c * 23) * 0.42;
        ctx.fillRect(c * 21 + 4, r * 20 + 4, 13, 11);
      }
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignTexture(text: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 112);
  ctx.fillStyle = 'rgba(10, 6, 10, 0.92)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 88, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF6E5';
  ctx.font = 'bold 42px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 58);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Fullscreen interactive 360° 3D Orbit Explorer for the entire GEC Idukki campus.
 * Drag to orbit, scroll/pinch to zoom, right-drag to pan, or click building pills to fly to them.
 */
export function CampusOrbitModal({ open, onClose }: CampusOrbitModalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const autoRotateRef = useRef(true);
  const focusGoalRef = useRef<{ cam: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.42;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161224);
    scene.fog = new THREE.FogExp2(0x1d162c, 0.011);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    camera.position.set(0, 14, 29);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 54;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(0, 2.2, 0);
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.65;

    // Cancel camera fly-to goal as soon as user grabs the controls manually
    const onUserControl = () => {
      focusGoalRef.current = null;
    };
    controls.addEventListener('start', onUserControl);

    // Rich sunset-to-forest lighting
    scene.add(new THREE.HemisphereLight(0x9ee6f2, 0x2c5c43, 1.65));
    const sun = new THREE.DirectionalLight(0xffb873, 2.5);
    sun.position.set(18, 26, -24);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x4cefff, 1.15);
    rim.position.set(-22, 16, 20);
    scene.add(rim);

    // Sky Dome
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 4;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext('2d')!;
    const sg = sctx.createLinearGradient(0, 0, 0, 256);
    sg.addColorStop(0.0, '#0B122B');
    sg.addColorStop(0.32, '#1B1F42');
    sg.addColorStop(0.55, '#4E1D34');
    sg.addColorStop(0.75, '#9E2B2A');
    sg.addColorStop(0.9, '#E07A47');
    sg.addColorStop(1.0, '#1D1824');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(110, 24, 16),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      )
    );

    // Starfield
    const starPos = new Float32Array(850 * 3);
    for (let i = 0; i < 850; i++) {
      const r = 60 + seeded(i * 3) * 40;
      const th = seeded(i * 3 + 1) * Math.PI * 2;
      const ph = seeded(i * 3 + 2) * Math.PI * 0.45;
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) + 4;
      starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf4ead5, size: 0.22, fog: false })));

    // Rolling Green Idukki Hilltop Terrain centered at (0, 0, 0)
    const tGeo = new THREE.PlaneGeometry(96, 96, 68, 68);
    tGeo.rotateX(-Math.PI / 2);
    const pa = tGeo.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pa.count * 3);
    const cLow = new THREE.Color(0x164236);
    const cMid = new THREE.Color(0x29684e);
    const cRock = new THREE.Color(0x5e362c);
    const tmp = new THREE.Color();
    for (let i = 0; i < pa.count; i++) {
      const vx = pa.getX(i);
      const vz = pa.getZ(i);
      const d = Math.hypot(vx / 14.5, vz / 10.5);
      const mask = Math.max(0, Math.min(1, (d - 0.85) / 0.85));
      const h =
        (Math.sin(vx * 0.14) * Math.cos(vz * 0.14) * 3.8 +
          Math.cos(vx * 0.08 + vz * 0.07) * 2.5 -
          d * 1.45) *
        mask;
      pa.setY(i, h);
      const norm = Math.max(0, Math.min(1, (h + 6) / 10));
      tmp.copy(norm < 0.5 ? cLow : cMid).lerp(norm < 0.5 ? cMid : cRock, norm < 0.5 ? norm * 2 : (norm - 0.5) * 2);
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    tGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    tGeo.computeVertexNormals();
    const terrain = new THREE.Mesh(
      tGeo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true })
    );
    scene.add(terrain);

    // Subtle contour grid
    const grid = new THREE.GridHelper(34, 24, 0x00e5ee, 0x3a2f46);
    grid.position.y = 0.03;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.22;
    scene.add(grid);

    // Shift campus landmarks relative to plateau center (0, 0, -20.5)
    const sizes: Record<string, [number, number, number]> = {
      'main-block': [4.8, 3.0, 2.4],
      hackathon: [3.2, 2.2, 2.2],
      robotics: [3.5, 2.0, 2.4],
      stage: [4.0, 1.5, 2.6],
      library: [2.8, 1.8, 2.0],
    };

    const signMeshes: THREE.Mesh[] = [];
    const localCoords = CAMPUS_LANDMARKS.map((lm) => ({
      ...lm,
      lx: lm.worldPos[0],
      lz: lm.worldPos[2] + 20.5,
    }));

    localCoords.forEach((lm) => {
      const [bw, bh, bd] = sizes[lm.id] || [3, 2, 2];
      const wTex = createWindowTexture(lm.color);
      const bGeo = new THREE.BoxGeometry(bw, bh, bd);
      const sideMat = new THREE.MeshStandardMaterial({
        map: wTex,
        emissiveMap: wTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.9,
        roughness: 0.4,
      });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x100b16, roughness: 0.7 });
      const mesh = new THREE.Mesh(bGeo, [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat]);
      mesh.position.set(lm.lx, bh / 2, lm.lz);
      scene.add(mesh);

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(bGeo),
        new THREE.LineBasicMaterial({ color: new THREE.Color(lm.color), transparent: true, opacity: 0.85 })
      );
      edges.position.copy(mesh.position);
      scene.add(edges);

      // 3D Rooftop Pole + Signboard
      const poleH = lm.pinLift ?? 0.75;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, poleH, 6),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(lm.color) })
      );
      pole.position.set(lm.lx, bh + poleH / 2, lm.lz);
      scene.add(pole);

      const sTex = createSignTexture(lm.label, lm.color);
      const sMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 0.84),
        new THREE.MeshBasicMaterial({ map: sTex, transparent: true, side: THREE.DoubleSide, fog: false })
      );
      sMesh.position.set(lm.lx, bh + poleH + 0.42, lm.lz);
      scene.add(sMesh);
      signMeshes.push(sMesh);
    });

    // Parabolic Energy Arcs + Comet Pulses
    const arcPairs: [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 2],
      [3, 4],
    ];
    const pulseGeo = new THREE.SphereGeometry(0.15, 8, 8);
    const pulses: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; off: number }[] = [];
    arcPairs.forEach(([ai, bi], idx) => {
      const a = localCoords[ai];
      const b = localCoords[bi];
      const s = new THREE.Vector3(a.lx, 2.5, a.lz);
      const e = new THREE.Vector3(b.lx, 2.5, b.lz);
      const m = s.clone().lerp(e, 0.5);
      m.y += 4.2 + (idx % 3);
      const curve = new THREE.QuadraticBezierCurve3(s, m, e);
      scene.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(44)),
          new THREE.LineBasicMaterial({ color: idx % 2 === 0 ? 0x00e5ee : 0xdc2626, transparent: true, opacity: 0.48 })
        )
      );
      const pMesh = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x7ff6fb : 0xffaa66 }));
      scene.add(pMesh);
      pulses.push({ curve, mesh: pMesh, speed: 0.16 + idx * 0.03, off: idx * 0.21 });
    });

    // Surrounding Kerala Hillside Trees
    const treeGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const tDark = new THREE.MeshStandardMaterial({ color: 0x1a4d38, flatShading: true });
    const tBright = new THREE.MeshStandardMaterial({ color: 0x2e7552, flatShading: true });
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.1, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x422a1e });
    for (let i = 0; i < 64; i++) {
      const a = seeded(i * 7 + 1) * Math.PI * 2;
      const r = 15 + seeded(i * 7 + 2) * 20;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      const d = Math.hypot(tx / 14.5, tz / 10.5);
      const mask = Math.max(0, Math.min(1, (d - 0.85) / 0.85));
      const gy = (Math.sin(tx * 0.14) * Math.cos(tz * 0.14) * 3.8 + Math.cos(tx * 0.08 + tz * 0.07) * 2.5 - d * 1.45) * mask;
      const sc = 0.7 + seeded(i * 7 + 3) * 0.9;
      const tr = new THREE.Mesh(trunkGeo, trunkMat);
      tr.position.set(tx, gy + 0.15 * sc, tz);
      tr.scale.set(sc, sc * 1.2, sc);
      scene.add(tr);
      const fo = new THREE.Mesh(treeGeo, i % 2 === 0 ? tDark : tBright);
      fo.position.set(tx, gy + 1.05 * sc, tz);
      fo.scale.setScalar(sc);
      scene.add(fo);
    }

    // Laser beams on Pro-Show Stage
    const stageLocal = localCoords.find((l) => l.id === 'stage')!;
    const lGeo = new THREE.ConeGeometry(1.5, 24, 16, 1, true);
    lGeo.translate(0, 12, 0);
    const l1 = new THREE.Mesh(
      lGeo,
      new THREE.MeshBasicMaterial({ color: 0x00e5ee, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    l1.position.set(stageLocal.lx - 0.7, 1.5, stageLocal.lz);
    l1.rotation.z = -0.32;
    scene.add(l1);
    const l2 = new THREE.Mesh(
      lGeo,
      new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    l2.position.set(stageLocal.lx + 0.7, 1.5, stageLocal.lz);
    l2.rotation.z = 0.28;
    scene.add(l2);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      controls.autoRotate = autoRotateRef.current && !focusGoalRef.current;

      if (focusGoalRef.current) {
        camera.position.lerp(focusGoalRef.current.cam, 0.07);
        controls.target.lerp(focusGoalRef.current.target, 0.08);
        if (camera.position.distanceTo(focusGoalRef.current.cam) < 0.25) {
          focusGoalRef.current = null;
        }
      }

      controls.update();
      for (const sm of signMeshes) sm.quaternion.copy(camera.quaternion);
      for (const ap of pulses) ap.curve.getPoint((t * ap.speed + ap.off) % 1, ap.mesh.position);
      l1.rotation.z = -0.32 + Math.sin(t * 0.55) * 0.16;
      l2.rotation.z = 0.28 + Math.cos(t * 0.48) * 0.16;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };
    animate();

    // Store fly-to trigger on the container so React pill buttons can steer the camera
    (container as HTMLDivElement & { __flyTo?: (id: string | null) => void }).__flyTo = (id: string | null) => {
      if (!id) {
        focusGoalRef.current = { cam: new THREE.Vector3(0, 14, 29), target: new THREE.Vector3(0, 2.2, 0) };
        return;
      }
      const lm = localCoords.find((l) => l.id === id);
      if (!lm) return;
      focusGoalRef.current = {
        cam: new THREE.Vector3(lm.lx + 4, 8.5, lm.lz + 11.5),
        target: new THREE.Vector3(lm.lx, 1.8, lm.lz),
      };
    };

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onUserControl);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [open]);

  const handleSelectBuilding = (id: string | null) => {
    setActiveId(id);
    if (id) setAutoRotate(false);
    const el = mountRef.current as (HTMLDivElement & { __flyTo?: (id: string | null) => void }) | null;
    el?.__flyTo?.(id);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label="Interactive 3D Campus World View"
          className="fixed inset-0 z-[80] bg-void flex flex-col"
        >
          {/* Fullscreen WebGL 360° Orbit Canvas */}
          <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

          {/* Top Bar HUD */}
          <div className="pointer-events-none relative z-10 flex items-center justify-between gap-4 px-4 sm:px-8 pt-4 sm:pt-6">
            <div className="pointer-events-auto inline-flex items-center gap-3 px-4 py-2 rounded-full bg-void/75 border border-parchment/20 backdrop-blur-xl">
              <span className="h-2 w-2 rounded-full bg-teal-arcane animate-pulse" />
              <div className="flex flex-col leading-none">
                <span className="font-display font-black uppercase text-lg sm:text-xl text-parchment-bright tracking-wide">
                  GEC IDUKKI • 3D WORLD
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-parchment-muted">
                  Drag to Orbit • Scroll to Zoom • Right-Drag to Pan
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-void/75 border border-parchment/25 backdrop-blur-xl font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-parchment hover:border-teal-arcane hover:text-teal-mist transition-colors"
              >
                {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{autoRotate ? 'Pause Orbit' : 'Auto Orbit'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoRotate(true);
                  handleSelectBuilding(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-void/75 border border-parchment/25 backdrop-blur-xl font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-parchment hover:border-teal-arcane hover:text-teal-mist transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Exit 3D world view"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-crimson-deep/90 border border-crimson-ember/70 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-parchment-bright hover:border-teal-arcane transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {/* Bottom Building Quick-Fly Bar */}
          <div className="pointer-events-none relative z-10 mt-auto pb-5 px-4 sm:px-8 flex justify-center">
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-void/75 border border-parchment/20 backdrop-blur-xl">
              {CAMPUS_LANDMARKS.map((lm) => {
                const isSelected = activeId === lm.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => handleSelectBuilding(isSelected ? null : lm.id)}
                    style={{ borderColor: isSelected ? undefined : `${lm.color}88` }}
                    className={`px-3 py-1.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-[0.14em] border transition-all ${
                      isSelected
                        ? 'bg-crimson text-parchment-bright border-parchment shadow-[0_0_20px_rgba(220,38,38,0.6)]'
                        : 'bg-void/65 text-parchment hover:text-teal-mist'
                    }`}
                  >
                    {lm.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
