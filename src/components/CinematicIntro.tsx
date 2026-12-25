import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { FastForward } from 'lucide-react';
import * as THREE from 'three';

interface CinematicIntroProps {
  onComplete: () => void;
}

const TOTAL_SEC = 12.4;

function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Builds a sculpted 3D elephant with animated trunk & walking legs */
function createElephant3D(mat: THREE.Material, tuskMat: THREE.Material) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.15, 14, 12), mat);
  body.scale.set(1.3, 0.96, 0.92);
  body.position.set(0, 1.5, 0);
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), mat);
  head.position.set(1.45, 1.95, 0);
  g.add(head);

  // Ears
  const earGeo = new THREE.CircleGeometry(0.6, 10);
  const earL = new THREE.Mesh(earGeo, mat);
  earL.position.set(1.12, 2.02, 0.68);
  earL.rotation.y = 0.45;
  const earR = earL.clone();
  earR.position.z = -0.68;
  earR.rotation.y = -0.45;
  g.add(earL, earR);

  // Animated trunk pivot
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(2.05, 1.85, 0);
  const trunkSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.0, 8), mat);
  trunkSeg1.position.set(0.2, -0.48, 0);
  trunkSeg1.rotation.z = 0.25;
  const trunkSeg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.1, 0.85, 8), mat);
  trunkSeg2.position.set(0.45, -1.15, 0);
  trunkSeg2.rotation.z = 0.55;
  trunkPivot.add(trunkSeg1, trunkSeg2);
  g.add(trunkPivot);

  // Ivory tusks
  const tuskGeo = new THREE.ConeGeometry(0.08, 0.82, 7);
  const tL = new THREE.Mesh(tuskGeo, tuskMat);
  tL.position.set(2.1, 1.52, 0.28);
  tL.rotation.z = -Math.PI * 0.42;
  const tR = tL.clone();
  tR.position.z = -0.28;
  g.add(tL, tR);

  // 4 legs
  const legGeo = new THREE.CylinderGeometry(0.28, 0.25, 1.15, 8);
  const legCoords: [number, number][] = [
    [-0.75, 0.52],
    [-0.75, -0.52],
    [0.75, 0.52],
    [0.75, -0.52],
  ];
  const legs = legCoords.map(([lx, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 1.0, lz);
    const mesh = new THREE.Mesh(legGeo, mat);
    mesh.position.y = -0.48;
    pivot.add(mesh);
    g.add(pivot);
    return pivot;
  });

  return { group: g, trunkPivot, legs };
}

/** Builds a sculpted 3D antlered stag/deer */
function createDeer3D(mat: THREE.Material) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.95, 6, 10), mat);
  body.rotation.z = Math.PI / 2;
  body.position.set(0, 1.15, 0);
  g.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.88, 7), mat);
  neck.position.set(0.66, 1.66, 0);
  neck.rotation.z = -0.32;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.58, 7), mat);
  head.position.set(0.95, 2.02, 0);
  head.rotation.z = -Math.PI * 0.55;
  g.add(head);

  // Antlers
  const antGeo = new THREE.CylinderGeometry(0.025, 0.035, 0.58, 5);
  const aL = new THREE.Mesh(antGeo, mat);
  aL.position.set(0.84, 2.34, 0.14);
  aL.rotation.set(0.35, 0, 0.25);
  const aR = aL.clone();
  aR.position.z = -0.14;
  aR.rotation.x = -0.35;
  g.add(aL, aR);

  const legGeo = new THREE.CylinderGeometry(0.08, 0.055, 1.0, 6);
  const legCoords: [number, number][] = [
    [-0.5, 0.24],
    [-0.5, -0.24],
    [0.5, 0.24],
    [0.5, -0.24],
  ];
  const legs = legCoords.map(([lx, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 1.02, lz);
    const m = new THREE.Mesh(legGeo, mat);
    m.position.y = -0.48;
    pivot.add(m);
    g.add(pivot);
    return pivot;
  });

  return { group: g, legs };
}

/** Builds a 3D flapping bird with hinged left/right wings */
function createBird3D(mat: THREE.Material) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.45, 5), mat);
  body.rotation.x = Math.PI / 2;
  g.add(body);

  const wGeo = new THREE.BoxGeometry(0.55, 0.028, 0.18);
  const lPivot = new THREE.Group();
  const lWing = new THREE.Mesh(wGeo, mat);
  lWing.position.x = -0.27;
  lPivot.add(lWing);

  const rPivot = new THREE.Group();
  const rWing = new THREE.Mesh(wGeo, mat);
  rWing.position.x = 0.27;
  rPivot.add(rWing);

  g.add(lPivot, rPivot);
  return { group: g, lPivot, rPivot };
}

/** Builds an articulated 3D person (runs in to chain the logo, then cheers!) */
function createPerson3D(bodyMat: THREE.Material, headMat: THREE.Material) {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.28), bodyMat);
  torso.position.y = 1.25;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), headMat);
  head.position.y = 1.84;
  g.add(head);

  const legGeo = new THREE.BoxGeometry(0.15, 0.8, 0.16);
  const lLegP = new THREE.Group();
  lLegP.position.set(-0.13, 0.9, 0);
  const lLegM = new THREE.Mesh(legGeo, bodyMat);
  lLegM.position.y = -0.4;
  lLegP.add(lLegM);

  const rLegP = new THREE.Group();
  rLegP.position.set(0.13, 0.9, 0);
  const rLegM = new THREE.Mesh(legGeo, bodyMat);
  rLegM.position.y = -0.4;
  rLegP.add(rLegM);

  const armGeo = new THREE.BoxGeometry(0.12, 0.62, 0.13);
  const lArmP = new THREE.Group();
  lArmP.position.set(-0.32, 1.54, 0);
  const lArmM = new THREE.Mesh(armGeo, bodyMat);
  lArmM.position.y = -0.3;
  lArmP.add(lArmM);

  const rArmP = new THREE.Group();
  rArmP.position.set(0.32, 1.54, 0);
  const rArmM = new THREE.Mesh(armGeo, bodyMat);
  rArmM.position.y = -0.3;
  rArmP.add(rArmM);

  g.add(lLegP, rLegP, lArmP, rArmP);
  return { group: g, lLegP, rLegP, lArmP, rArmP };
}

/** Builds a detailed 3D twin-tone ADVAYA airlift jet matching the homepage! */
function createJet3D() {
  const g = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc6, metalness: 0.65, roughness: 0.28 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x221b20, metalness: 0.72, roughness: 0.3 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x8b1418, metalness: 0.55, roughness: 0.32, emissive: 0x3b0608 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x00e5ee, metalness: 0.3, roughness: 0.1, emissive: 0x008b94, emissiveIntensity: 0.75 });

  // Fuselage pointing +X
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.58, 5.2, 14), bodyMat);
  fuselage.rotation.z = Math.PI / 2;
  g.add(fuselage);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.55, 14), crimsonMat);
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 3.38;
  g.add(nose);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), canopyMat);
  canopy.scale.set(2.1, 0.85, 0.88);
  canopy.position.set(1.25, 0.42, 0);
  g.add(canopy);

  // Swept Delta Wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.8, 0);
  wingShape.lineTo(-1.8, 3.2);
  wingShape.lineTo(-2.5, 3.0);
  wingShape.lineTo(-1.9, 0);
  wingShape.lineTo(-2.5, -3.0);
  wingShape.lineTo(-1.8, -3.2);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);
  const wings = new THREE.Mesh(wingGeo, darkMat);
  wings.position.set(0.35, 0.02, 0);
  g.add(wings);

  // Glowing wingtip leading edges
  const tipL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00e5ee }));
  tipL.position.set(-1.75, 0.05, 3.15);
  const tipR = tipL.clone();
  tipR.position.z = -3.15;
  g.add(tipL, tipR);

  // Vertical Tail Fin
  const fin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.55, 0.14), crimsonMat);
  fin.position.set(-1.95, 0.95, 0);
  fin.rotation.z = 0.25;
  g.add(fin);

  // Blazing Afterburner Cone
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 3.1, 12),
    new THREE.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending })
  );
  flame.rotation.z = Math.PI / 2;
  flame.position.set(-4.1, 0, 0);
  g.add(flame);

  const flameCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 1.8, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff6e5, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending })
  );
  flameCore.rotation.z = Math.PI / 2;
  flameCore.position.set(-3.45, 0, 0);
  g.add(flameCore);

  return { group: g, flame, flameCore };
}

/** Builds a real 3D extruded metallic-teal ADVAYA hexagonal ribbon logo + interlocking 3D chains */
function createAdvayaLogo3D() {
  const g = new THREE.Group();

  const outerHex = new THREE.Shape();
  const R = 1.35;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const x = Math.cos(a) * R;
    const y = Math.sin(a) * R;
    if (i === 0) outerHex.moveTo(x, y);
    else outerHex.lineTo(x, y);
  }
  outerHex.closePath();

  const hole = new THREE.Path();
  const hR = 0.82;
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    const x = Math.cos(a) * hR;
    const y = Math.sin(a) * hR;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  outerHex.holes.push(hole);

  const hexGeo = new THREE.ExtrudeGeometry(outerHex, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 4,
  });
  hexGeo.center();

  const logoMat = new THREE.MeshStandardMaterial({
    color: 0x008b94,
    emissive: 0x00e5ee,
    emissiveIntensity: 0.65,
    metalness: 0.72,
    roughness: 0.2,
  });
  const hexMesh = new THREE.Mesh(hexGeo, logoMat);
  g.add(hexMesh);

  // Diagonal wrapping ribbon
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x1b4d9e,
    emissive: 0x00b8c4,
    emissiveIntensity: 0.55,
    metalness: 0.65,
    roughness: 0.22,
  });
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.42, 0.66), ribbonMat);
  ribbon.rotation.z = 0.48;
  g.add(ribbon);

  // 3D Interlocking Forged X-Chains wrapping around the logo (hidden until Act V!)
  const chainGroup = new THREE.Group();
  const chainMat = new THREE.MeshStandardMaterial({ color: 0xd9ceb8, metalness: 0.88, roughness: 0.24 });
  const linkGeo = new THREE.TorusGeometry(0.24, 0.068, 8, 16);
  const addStrand = (rotZ: number) => {
    const strand = new THREE.Group();
    strand.rotation.z = rotZ;
    for (let i = -3; i <= 3; i++) {
      const link = new THREE.Mesh(linkGeo, chainMat);
      link.position.x = i * 0.42;
      link.scale.x = 1.25;
      link.rotation.x = i % 2 === 0 ? 0 : Math.PI / 2;
      strand.add(link);
    }
    strand.position.z = 0.36;
    const strandBack = strand.clone();
    strandBack.position.z = -0.36;
    chainGroup.add(strand, strandBack);
  };
  addStrand(0.74);
  addStrand(-0.74);
  chainGroup.scale.setScalar(0.001);
  g.add(chainGroup);

  return { group: g, logoMat, ribbonMat, chainGroup };
}

/**
 * Full-screen REAL 3D Three.js 6-Act Story Intro (ZERO subtitles, ZERO black bars!):
 *   Act I   (0.0–2.0s): Star explodes high in the sky & dives down like a blazing bullet
 *   Act II  (2.0–3.5s): Impact shockwave! Real 3D ADVAYA logo rises from the crater
 *   Act III (3.5–6.0s): 3D elephant, two stags & 12 flapping birds gather to inspect it
 *   Act IV  (6.0–7.8s): Logo shakes & pulses crimson danger rings — birds scatter!
 *   Act V   (7.8–9.8s): 4 3D people sprint in & lock forged 3D X-chains around the logo
 *   Act VI  (9.8–12.4s): 3D twin-tone jet swoops down, hooks it & blasts straight into the live homepage!
 */
export function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      finish();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.38;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161224);
    scene.fog = new THREE.FogExp2(0x21162a, 0.015);

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 200);
    camera.position.set(0, 7.5, 22);

    // Rich sunset × forest × teal bounce lighting
    scene.add(new THREE.HemisphereLight(0xa3ebf5, 0x2a5c42, 1.45));
    const sun = new THREE.DirectionalLight(0xffb470, 2.5);
    sun.position.set(16, 22, -26);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x45efff, 1.1);
    rim.position.set(-18, 12, 18);
    scene.add(rim);

    // Twilight Sunset Sky Dome
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 4;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext('2d')!;
    const sg = sctx.createLinearGradient(0, 0, 0, 256);
    sg.addColorStop(0.0, '#070B22');
    sg.addColorStop(0.35, '#1B1A3B');
    sg.addColorStop(0.58, '#5C1A28');
    sg.addColorStop(0.76, '#C44532');
    sg.addColorStop(0.9, '#F7B76B');
    sg.addColorStop(1.0, '#14101B');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(120, 24, 16),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      )
    );

    // Starfield
    const starPos = new Float32Array(750 * 3);
    for (let i = 0; i < 750; i++) {
      const r = 62 + seeded(i * 3) * 40;
      const th = seeded(i * 3 + 1) * Math.PI * 2;
      const ph = seeded(i * 3 + 2) * Math.PI * 0.44;
      starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) + 4;
      starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff6e5, size: 0.22, fog: false })));

    // 3D Idukki Clearing & Surrounding Hills
    const groundGeo = new THREE.PlaneGeometry(110, 110, 72, 72);
    groundGeo.rotateX(-Math.PI / 2);
    const pa = groundGeo.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pa.count * 3);
    const cForest = new THREE.Color(0x164437);
    const cHill = new THREE.Color(0x28674c);
    const cCrater = new THREE.Color(0x2b1b1c);
    const tmp = new THREE.Color();
    for (let i = 0; i < pa.count; i++) {
      const vx = pa.getX(i);
      const vz = pa.getZ(i);
      const d = Math.hypot(vx, vz);
      let hVal = 0;
      if (d < 4.2) {
        hVal = -0.75 * Math.cos((d / 4.2) * (Math.PI / 2)); // shallow impact crater
      } else if (d > 10) {
        const slope = Math.min(1, (d - 10) / 28);
        hVal =
          slope *
          (Math.sin(vx * 0.14) * Math.cos(vz * 0.14) * 5.2 +
            Math.cos(vx * 0.08 + vz * 0.09) * 3.8 +
            slope * 5.5);
      }
      pa.setY(i, hVal);
      if (d < 5) tmp.copy(cCrater).lerp(cForest, d / 5);
      else tmp.copy(cForest).lerp(cHill, Math.min(1, Math.max(0, hVal / 6)));
      cols[i * 3] = tmp.r;
      cols[i * 3 + 1] = tmp.g;
      cols[i * 3 + 2] = tmp.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    groundGeo.computeVertexNormals();
    scene.add(
      new THREE.Mesh(
        groundGeo,
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true })
      )
    );

    // 3D Forest Trees framing the clearing
    const treeGeo = new THREE.DodecahedronGeometry(1.15, 0);
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.4, 6);
    const tMatD = new THREE.MeshStandardMaterial({ color: 0x164733, flatShading: true });
    const tMatB = new THREE.MeshStandardMaterial({ color: 0x2b7250, flatShading: true });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x422a1e });
    for (let i = 0; i < 48; i++) {
      const a = (Math.PI * 2 * i) / 48 + (seeded(i * 5) - 0.5) * 0.18;
      // Leave clean camera sightline corridor toward +Z
      if (Math.sin(a) > 0.72 && Math.abs(Math.cos(a)) < 0.55) continue;
      const r = 12 + seeded(i * 5 + 1) * 18;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      const slope = Math.min(1, Math.max(0, (r - 10) / 28));
      const gy = slope * (Math.sin(tx * 0.14) * Math.cos(tz * 0.14) * 5.2 + Math.cos(tx * 0.08 + tz * 0.09) * 3.8 + slope * 5.5);
      const sc = 0.8 + seeded(i * 5 + 2) * 0.95;
      const tr = new THREE.Mesh(trunkGeo, trunkMat);
      tr.position.set(tx, gy + 0.35 * sc, tz);
      tr.scale.setScalar(sc);
      scene.add(tr);
      const fo = new THREE.Mesh(treeGeo, i % 2 === 0 ? tMatD : tMatB);
      fo.position.set(tx, gy + 1.45 * sc, tz);
      fo.scale.setScalar(sc);
      scene.add(fo);
    }

    // Act I: Blazing Star & Bullet Meteor
    const starOrigin = new THREE.Vector3(-12, 19, -14);
    const starCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    starCore.position.copy(starOrigin);
    scene.add(starCore);

    const meteorGlow = new THREE.PointLight(0x00e5ee, 42, 34);
    meteorGlow.position.copy(starOrigin);
    scene.add(meteorGlow);

    const craterLight = new THREE.PointLight(0x00e5ee, 0, 22);
    craterLight.position.set(0, 2.2, 0);
    scene.add(craterLight);

    // Expanding 3D Shockwave Ring (reused for impact & danger pulses!)
    const shockRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.12, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x00e5ee, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
    shockRing.rotation.x = Math.PI / 2;
    shockRing.position.y = 0.35;
    scene.add(shockRing);

    // 3D Particle Burst System (star explosion, crater debris, chain sparks)
    const maxP = 180;
    const pPositions = new Float32Array(maxP * 3);
    const pColors = new Float32Array(maxP * 3);
    const pVels: THREE.Vector3[] = Array.from({ length: maxP }, () => new THREE.Vector3());
    const pLives = new Float32Array(maxP);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pPoints = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ size: 0.34, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    scene.add(pPoints);

    const triggerBurst = (origin: THREE.Vector3, count: number, palette: number[], spd: number) => {
      let spawned = 0;
      for (let i = 0; i < maxP && spawned < count; i++) {
        if (pLives[i] <= 0) {
          pPositions[i * 3] = origin.x;
          pPositions[i * 3 + 1] = origin.y;
          pPositions[i * 3 + 2] = origin.z;
          pVels[i].set((Math.random() - 0.5) * spd, Math.random() * spd * 0.9 + 2, (Math.random() - 0.5) * spd);
          const col = new THREE.Color(palette[spawned % palette.length]);
          pColors[i * 3] = col.r;
          pColors[i * 3 + 1] = col.g;
          pColors[i * 3 + 2] = col.b;
          pLives[i] = 0.8 + Math.random() * 0.9;
          spawned++;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
      pGeo.attributes.color.needsUpdate = true;
    };

    // Real 3D Extruded ADVAYA Logo + Chains
    const logo3D = createAdvayaLogo3D();
    logo3D.group.position.set(0, -3, 0);
    logo3D.group.scale.setScalar(0.01);
    scene.add(logo3D.group);

    // 3D Forest Animals
    const animalMat = new THREE.MeshStandardMaterial({ color: 0x261d1c, roughness: 0.85, flatShading: true });
    const tuskMat = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.5 });
    const elephant = createElephant3D(animalMat, tuskMat);
    elephant.group.position.set(-14, 0, 2.2);
    scene.add(elephant.group);

    const deerMat = new THREE.MeshStandardMaterial({ color: 0x4f3526, roughness: 0.82, flatShading: true });
    const deer1 = createDeer3D(deerMat);
    deer1.group.position.set(13, 0, 1.5);
    deer1.group.rotation.y = Math.PI;
    scene.add(deer1.group);

    const deer2 = createDeer3D(deerMat);
    deer2.group.position.set(15.5, 0, -2.5);
    deer2.group.rotation.y = Math.PI + 0.35;
    deer2.group.scale.setScalar(0.78);
    scene.add(deer2.group);

    // 12 3D Flapping Birds
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x161116, side: THREE.DoubleSide });
    const birds = Array.from({ length: 12 }, (_, i) => {
      const b = createBird3D(birdMat);
      scene.add(b.group);
      return {
        ...b,
        radius: 5.5 + (i % 4) * 1.4,
        height: 4.5 + (i % 3) * 1.6,
        angle: (Math.PI * 2 * i) / 12,
        speed: 0.85 + (i % 3) * 0.25,
        scatterDir: new THREE.Vector3(Math.cos(i * 1.3), 1.4 + (i % 3) * 0.3, Math.sin(i * 1.3)).normalize(),
      };
    });

    // 4 Articulated 3D People
    const personMat = new THREE.MeshStandardMaterial({ color: 0x18151d, roughness: 0.72 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xd4a382, roughness: 0.65 });
    const peopleSpecs = [
      { sx: -16, tx: -3.2, tz: 2.0 },
      { sx: -18, tx: -2.4, tz: -1.6 },
      { sx: 16, tx: 3.2, tz: 1.9 },
      { sx: 18, tx: 2.5, tz: -1.7 },
    ];
    const people = peopleSpecs.map((spec) => {
      const p = createPerson3D(personMat, headMat);
      p.group.position.set(spec.sx, 0, spec.tz);
      p.group.rotation.y = spec.sx < 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(p.group);
      return { ...p, ...spec };
    });

    // 3D Airlift Jet + Vertical Cargo Lift Chain
    const jet = createJet3D();
    jet.group.position.set(-34, 13, 0);
    scene.add(jet.group);

    const liftChainGeo = new THREE.CylinderGeometry(0.055, 0.055, 4.4, 8);
    const liftChainMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc6, metalness: 0.85, roughness: 0.25 });
    const liftChain = new THREE.Mesh(liftChainGeo, liftChainMat);
    liftChain.visible = false;
    scene.add(liftChain);

    const onResize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // ─── ANIMATION LOOP ───
    let starBurstDone = false;
    let impactDone = false;
    let chainSparkDone = false;
    let lastNow = performance.now();
    const startNow = lastNow;
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const t = (now - startNow) / 1000;

      // Update 3D particles with gravity
      for (let i = 0; i < maxP; i++) {
        if (pLives[i] > 0) {
          pLives[i] -= dt;
          pVels[i].y -= 9.5 * dt;
          pPositions[i * 3] += pVels[i].x * dt;
          pPositions[i * 3 + 1] += pVels[i].y * dt;
          pPositions[i * 3 + 2] += pVels[i].z * dt;
          if (pLives[i] <= 0) pPositions[i * 3 + 1] = -999;
        }
      }
      pGeo.attributes.position.needsUpdate = true;

      // ─── ACT I: STAR EXPLOSION & BULLET DIVE (0.0 → 2.0s) ───
      if (t < 0.75) {
        const s = 1 + Math.sin((t / 0.75) * Math.PI) * 1.4;
        starCore.scale.setScalar(s);
      } else if (!starBurstDone) {
        starBurstDone = true;
        triggerBurst(starOrigin, 55, [0xffffff, 0x00e5ee, 0xff6b4a], 16);
      }

      if (t >= 0.7 && t < 2.0) {
        const u = (t - 0.7) / 1.3;
        const ease = u * u;
        starCore.visible = true;
        starCore.scale.setScalar(0.72);
        starCore.position.lerpVectors(starOrigin, new THREE.Vector3(0, 0.2, 0), ease);
        meteorGlow.position.copy(starCore.position);
      } else if (t >= 2.0) {
        starCore.visible = false;
        meteorGlow.intensity = 0;
      }

      // ─── ACT II: IMPACT & 3D ADVAYA LOGO EMERGENCE (2.0s+) ───
      if (t >= 2.0 && !impactDone) {
        impactDone = true;
        triggerBurst(new THREE.Vector3(0, 0.6, 0), 90, [0xffffff, 0x00e5ee, 0xff5247, 0xf4ead5], 22);
      }

      if (t >= 2.0 && t < 3.6) {
        const rt = (t - 2.0) / 1.6;
        shockRing.scale.setScalar(1 + rt * 17);
        (shockRing.material as THREE.MeshBasicMaterial).color.setHex(0x00e5ee);
        (shockRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - rt) * 0.85);
      }

      const isUnstable = t >= 6.0 && t < 8.6;
      const chainScale = t < 8.2 ? 0.001 : Math.min(1, (t - 8.2) / 0.65);
      logo3D.chainGroup.scale.setScalar(chainScale);

      if (t >= 8.25 && !chainSparkDone) {
        chainSparkDone = true;
        triggerBurst(new THREE.Vector3(0, 2.2, 0), 42, [0xfff6e5, 0x00e5ee], 12);
      }

      // Logo base transform (rises out of crater → trembles → chained → jet lifts!)
      let logoY = -3;
      let logoX = 0;
      if (t >= 2.0 && t < 10.65) {
        const rise = Math.min(1, (t - 2.0) / 0.85);
        logoY = 2.0 * (1 - Math.pow(1 - rise, 3));
        logo3D.group.scale.setScalar(0.15 + rise * 0.88);
        logo3D.group.rotation.y = Math.sin(t * 0.9) * 0.35;
        craterLight.intensity = isUnstable ? 46 + Math.sin(t * 28) * 18 : 28;
        craterLight.color.setHex(isUnstable ? 0xff3b3b : 0x00e5ee);
        logo3D.logoMat.emissive.setHex(isUnstable && Math.sin(t * 28) > 0 ? 0xff3b3b : 0x00e5ee);
      }

      // Danger expanding crimson rings!
      if (isUnstable) {
        const wt = ((t - 6.0) * 2.1) % 1;
        shockRing.scale.setScalar(1 + wt * 13);
        (shockRing.material as THREE.MeshBasicMaterial).color.setHex(0xff3b3b);
        (shockRing.material as THREE.MeshBasicMaterial).opacity = (1 - wt) * 0.85;
        logoX = (Math.random() - 0.5) * 0.32;
        logoY += (Math.random() - 0.5) * 0.24;
      } else if (t >= 3.6) {
        (shockRing.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      // ─── ACT III: 3D ANIMALS & BIRDS GATHER ───
      if (t >= 3.0) {
        const approach = Math.min(1, (t - 3.0) / 2.2);
        const retreat = isUnstable ? Math.min(1, (t - 6.0) / 1.4) : 0;
        const f = Math.max(0, approach - retreat * 0.52);

        elephant.group.position.x = -14 + f * 7.8;
        elephant.trunkPivot.rotation.z = Math.sin(t * 2.5) * 0.25;
        const eWalk = approach < 1 || retreat > 0 ? Math.sin(t * 5.2) * 0.28 : 0;
        elephant.legs.forEach((l, i) => (l.rotation.z = i % 2 === 0 ? eWalk : -eWalk));

        deer1.group.position.x = 13 - f * 7.1;
        deer2.group.position.x = 15.5 - f * 6.8;
        const dWalk = approach < 1 || retreat > 0 ? Math.sin(t * 7.5) * 0.35 : 0;
        deer1.legs.forEach((l, i) => (l.rotation.z = i % 2 === 0 ? dWalk : -dWalk));
        deer2.legs.forEach((l, i) => (l.rotation.z = i % 2 === 0 ? -dWalk : dWalk));
      }

      // 3D Birds circling → scattering skyward!
      birds.forEach((b, idx) => {
        if (t >= 6.0) {
          b.group.position.addScaledVector(b.scatterDir, dt * 11);
        } else {
          const a = b.angle + t * b.speed;
          b.group.position.set(Math.cos(a) * b.radius, b.height + Math.sin(t * 2 + idx) * 0.4, Math.sin(a) * b.radius);
          b.group.rotation.y = -a;
        }
        const flap = Math.sin(t * (t >= 6.0 ? 22 : 12) + idx) * 0.65;
        b.lPivot.rotation.z = flap;
        b.rPivot.rotation.z = -flap;
      });

      // ─── ACT V: 3D PEOPLE SPRINT IN & CHAIN IT ───
      if (t >= 7.2) {
        const sprint = Math.min(1, (t - 7.2) / 1.05);
        const cheering = t >= 10.3;
        people.forEach((p, i) => {
          p.group.position.x = p.sx + (p.tx - p.sx) * sprint;
          const run = sprint < 1 ? Math.sin(t * 14 + i) * 0.6 : 0;
          p.lLegP.rotation.z = run;
          p.rLegP.rotation.z = -run;
          if (cheering) {
            p.lArmP.rotation.z = 2.6 + Math.sin(t * 10 + i) * 0.25;
            p.rArmP.rotation.z = -2.6 - Math.sin(t * 10 + i) * 0.25;
          } else {
            p.lArmP.rotation.z = -run * 0.7;
            p.rArmP.rotation.z = run * 0.7;
          }
        });
      }

      // ─── ACT VI: 3D JET SWOOPS DOWN, HOOKS & AIRLIFTS! ───
      let liftOffsetX = 0;
      let liftOffsetY = 0;
      if (t >= 9.6) {
        if (t < 10.65) {
          const u = (t - 9.6) / 1.05;
          const ease = 1 - Math.pow(1 - u, 3);
          jet.group.position.set(-34 + ease * 34, 13 - ease * 6.4, 0);
          jet.group.rotation.z = -0.14 * (1 - ease);
          liftChain.visible = u > 0.75;
          liftChain.position.set(jet.group.position.x, jet.group.position.y - 2.3, 0);
        } else {
          const u = Math.min(1, (t - 10.65) / 1.7);
          const ease = u * u * (2.5 - 1.5 * u);
          jet.group.position.set(ease * 38, 6.6 + ease * 14, -ease * 8);
          jet.group.rotation.z = 0.26;
          liftOffsetX = jet.group.position.x;
          liftOffsetY = jet.group.position.y - 4.6;
          liftChain.visible = true;
          liftChain.position.set(jet.group.position.x, jet.group.position.y - 2.3, jet.group.position.z);
          logo3D.group.position.set(liftOffsetX, liftOffsetY, jet.group.position.z);
          logo3D.group.rotation.z = -0.12;
          craterLight.intensity = 10;
        }
        const fPulse = 0.85 + Math.sin(t * 42) * 0.22;
        jet.flame.scale.set(1, fPulse, 1);
      }

      if (t < 10.65) {
        logo3D.group.position.set(logoX, logoY, 0);
      }

      // ─── DYNAMIC 3D CINEMA CAMERA TRACKING ───
      let cx = 0;
      let cy = 6.5;
      let cz = 22;
      let lx = 0;
      let ly = 2.0;
      if (t < 2.0) {
        cx = -4 + t * 2;
        cy = 9 - t * 1.4;
        cz = 24;
        lx = starCore.position.x * 0.5;
        ly = Math.max(2, starCore.position.y * 0.45);
      } else if (t < 6.0) {
        const orbit = (t - 2.0) * 0.26;
        cx = Math.sin(orbit) * 16.5;
        cy = 5.4;
        cz = Math.cos(orbit) * 16.5;
        lx = 0;
        ly = 2.1;
      } else if (t < 9.6) {
        const pull = (t - 6.0) / 3.6;
        cx = 9 - pull * 10;
        cy = 4.6 + pull * 1.5;
        cz = 13.5 + pull * 4.5;
        lx = 0;
        ly = 2.2;
      } else {
        const u = Math.min(1, (t - 9.6) / 2.8);
        cx = -1 + u * 8;
        cy = 5.8 + u * 3;
        cz = 19 + u * 6;
        lx = jet.group.position.x * 0.45;
        ly = Math.max(2.6, jet.group.position.y * 0.65);
      }

      // Impact camera shake
      if (t > 2.0 && t < 2.45) {
        const sh = (1 - (t - 2.0) / 0.45) * 0.9;
        cx += (Math.random() - 0.5) * sh;
        cy += (Math.random() - 0.5) * sh;
      }
      camera.position.set(cx, cy, cz);
      camera.lookAt(lx, ly, 0);

      renderer.render(scene, camera);

      if (t < TOTAL_SEC) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        finish();
      }
    };

    rafId = window.requestAnimationFrame(animate);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      renderer.dispose();
      skyTex.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [onComplete]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      role="dialog"
      aria-modal="true"
      aria-label="ADVAYA '27 3D Story Intro"
      className="fixed inset-0 z-[100] bg-[#070405] overflow-hidden select-none"
    >
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      <button
        type="button"
        onClick={finish}
        className="fixed top-6 right-6 z-[110] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-void/55 border border-parchment/35 backdrop-blur-md hover:border-teal-arcane hover:text-teal-mist font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-parchment-bright transition-all"
      >
        <span>Skip Intro</span>
        <FastForward className="w-3.5 h-3.5 text-teal-arcane" aria-hidden="true" />
      </button>
    </motion.div>,
    document.body
  );
}
