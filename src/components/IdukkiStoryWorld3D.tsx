import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface WorldFocusLandmark {
  id: string;
  label: string;
  subtitle: string;
  description: string;
  worldPos: [number, number, number];
  /** Actual roof top Y in world space (plateau 7.65 + building height) */
  roofY: number;
  /** Optional extra vertical offset (meters) so back-row labels never overlap front buildings */
  pinLift?: number;
  camOffset: [number, number, number];
  color: string;
}

export const CAMPUS_LANDMARKS: WorldFocusLandmark[] = [
  {
    id: 'main-block',
    label: 'MAIN BLOCK',
    subtitle: 'Heart of GEC Idukki',
    description:
      'The iconic curved hilltop facade of Government Engineering College Idukki — registration desk, opening ceremony, and flagship command HQ.',
    worldPos: [0, 8.8, -19.6],
    roofY: 10.65,
    pinLift: 0.72,
    camOffset: [0.8, 13.4, -8.5],
    color: '#00E5EE',
  },
  {
    id: 'hackathon',
    label: 'HACKATHON LAB',
    subtitle: 'R&D & CS Block',
    description:
      '24-hour code sprints, AI/ML builds, cybersecurity CTFs, and overnight builder sessions glowing atop the Painavu ridge.',
    worldPos: [-10.2, 8.2, -17.2],
    roofY: 9.85,
    pinLift: 0.72,
    camOffset: [-10.5, 12.8, -8.8],
    color: '#00E5EE',
  },
  {
    id: 'library',
    label: 'LIBRARY',
    subtitle: 'Knowledge Nexus',
    description:
      'Technical seminars, paper presentations, UI/UX design critiques, and mentorship lounges with industry guests.',
    worldPos: [-5.5, 8.5, -22.4],
    roofY: 9.45,
    pinLift: 0.78,
    camOffset: [-5.6, 13.2, -12.6],
    color: '#F4EAD5',
  },
  {
    id: 'stage',
    label: 'PRO-SHOW STAGE',
    subtitle: 'Misty Ridge Amphitheatre',
    description:
      'Crimson & cyan laser beams slicing through Painavu mountain fog — keynotes, pro-shows, and the grand ADVAYA finale.',
    worldPos: [5.4, 8.5, -23.6],
    roofY: 9.15,
    pinLift: 0.82,
    camOffset: [5.6, 12.8, -13.6],
    color: '#DC2626',
  },
  {
    id: 'robotics',
    label: 'ROBOTICS ARENA',
    subtitle: 'Mechanical & EEE Bay',
    description:
      'High-voltage bot battles, all-terrain rover trials, drone obstacle tracks, and live embedded hardware showcases.',
    worldPos: [10.4, 8.1, -17.2],
    roofY: 9.65,
    pinLift: 0.72,
    camOffset: [10.8, 12.6, -8.8],
    color: '#FF4545',
  },
];

/** Renders a razor-sharp glowing rooftop signboard texture directly inside Three.js (zero DOM lag or drift!) */
function createRoofSignTexture(text: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dark obsidian plate with crisp accent border
  ctx.fillStyle = 'rgba(10, 6, 10, 0.92)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  const pad = 12;
  const r = 14;
  ctx.beginPath();
  ctx.roundRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2, r);
  ctx.fill();
  ctx.stroke();

  // Crisp bold uppercase label centered
  ctx.fillStyle = '#FFF6E5';
  ctx.font = 'bold 42px "Space Grotesk", "Spline Sans Mono", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface IdukkiStoryWorld3DProps {
  /** Ref holding current target normalized scroll progress [0..1] (mutated by scroll listener with zero React re-renders) */
  scrollProgressRef: React.MutableRefObject<number>;
  /** Currently focused campus landmark ID (Stop 02 interactive inspect), or null */
  focusedLandmarkId: string | null;
  /** Optional callback receiving projected 2D screen positions of campus landmarks while near Stop 02 */
  onLandmarkPinsUpdate?: (pins: { id: string; x: number; y: number; visible: boolean }[]) => void;
}

/** Deterministic pseudo-random helper */
function seeded(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Analytical terrain height for the Idukki Western Ghats hill & summit plateau */
function terrainHeight(x: number, z: number): number {
  // Primary rising ridge from z=+24 (valley floor ~ -1.8) up to z=-22 (summit plateau ~ +7.6)
  const t = Math.max(0, Math.min(1, (24 - z) / 46));
  const smoothSlope = t * t * (3 - 2 * t) * 9.2 - 1.6;

  // Dramatic flanking mountain valleys & peaks (Western Ghats silhouettes)
  const valleyDip = -Math.exp(-Math.pow((x - 9.5) / 8, 2)) * 2.4 * (1 - t * 0.7);
  const leftPeak = Math.exp(-Math.pow((x + 22) / 14, 2) - Math.pow((z + 8) / 22, 2)) * 10.5;
  const rightPeak = Math.exp(-Math.pow((x - 26) / 15, 2) - Math.pow((z + 14) / 20, 2)) * 11.2;

  // Flatten summit plateau smoothly around campus center (0, -20.5)
  const dPlateau = Math.hypot(x / 13.8, (z + 20.5) / 10.2);
  const plateauMask = Math.max(0, Math.min(1, (dPlateau - 0.85) / 0.8));
  const plateauH = 7.65;

  // Layered rocky noise
  const noise =
    Math.sin(x * 0.19) * Math.cos(z * 0.17) * 0.65 +
    Math.sin(x * 0.43 + z * 0.31) * 0.28 +
    Math.cos(x * 0.08 - z * 0.12) * 0.9;

  const natural = smoothSlope + valleyDip + leftPeak + rightPeak + noise;
  return plateauH * (1 - plateauMask) + natural * plateauMask;
}

/** Procedural lit window CanvasTexture for the hilltop GEC Idukki buildings */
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

/**
 * Single continuous 60fps Three.js scroll-driven 3D story world:
 * A boy carrying the glowing ADVAYA teal lantern climbs the misty Western Ghats trail
 * from the foothills of Idukki (Stop 01) all the way up to the illuminated GEC Idukki
 * summit campus (Stop 07). Scrolling down climbs forward; scrolling up rewinds smoothly.
 */
export function IdukkiStoryWorld3D({
  scrollProgressRef,
  focusedLandmarkId,
  onLandmarkPinsUpdate,
}: IdukkiStoryWorld3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const focusedRef = useRef<string | null>(null);
  const pinCallbackRef = useRef(onLandmarkPinsUpdate);

  useEffect(() => {
    focusedRef.current = focusedLandmarkId;
  }, [focusedLandmarkId]);

  useEffect(() => {
    pinCallbackRef.current = onLandmarkPinsUpdate;
  }, [onLandmarkPinsUpdate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.48;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const fogColor = new THREE.Color(0x1f1930);
    scene.background = fogColor.clone();
    scene.fog = new THREE.FogExp2(0x1f1930, 0.0108);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);

    // Lists for clean disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // ─── LIGHTING (Rich golden-amber sunset × cool misty sky × lush emerald bounce) ───
    const hemiLight = new THREE.HemisphereLight(0x9ee6f2, 0x2c5c43, 1.65);
    scene.add(hemiLight);

    const ambient = new THREE.AmbientLight(0x463a52, 0.85);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xffb873, 2.75);
    sunLight.position.set(18, 22, -32);
    scene.add(sunLight);

    const coolRim = new THREE.DirectionalLight(0x4cefff, 1.15);
    coolRim.position.set(-22, 18, 18);
    scene.add(coolRim);

    const summitGlow = new THREE.PointLight(0xff5247, 38, 52);
    summitGlow.position.set(0, 13.5, -20.5);
    scene.add(summitGlow);

    // ─── 1. VIVID TWILIGHT-SUNSET SKY DOME (Techfest IIT Bombay × Western Ghats mood!) ───
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 4;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext('2d')!;
    const sg = sctx.createLinearGradient(0, 0, 0, 256);
    sg.addColorStop(0.0, '#0B122B');
    sg.addColorStop(0.28, '#1B1F42');
    sg.addColorStop(0.50, '#4E1D34');
    sg.addColorStop(0.68, '#9E2B2A');
    sg.addColorStop(0.82, '#E07A47');
    sg.addColorStop(0.92, '#F7C97E');
    sg.addColorStop(1.0, '#1D1824');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const skyGeo = new THREE.SphereGeometry(120, 24, 16);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
    scene.add(new THREE.Mesh(skyGeo, skyMat));
    textures.push(skyTex);
    geometries.push(skyGeo);
    materials.push(skyMat);

    // Starfield Dome
    const starCount = 1100;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 65 + seeded(i * 3) * 45;
      const theta = seeded(i * 3 + 1) * Math.PI * 2;
      const phi = seeded(i * 3 + 2) * Math.PI * 0.44;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 6;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf4ead5,
      size: 0.24,
      transparent: true,
      opacity: 0.85,
      fog: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));
    geometries.push(starGeo);
    materials.push(starMat);

    // ─── 2. PROCEDURAL 3D IDUKKI WESTERN GHATS TERRAIN ───
    const terrainGeo = new THREE.PlaneGeometry(110, 96, 84, 72);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colorsArr = new Float32Array(posAttr.count * 3);
    const cLow = new THREE.Color(0x164236); // rich emerald valley forest
    const cMid = new THREE.Color(0x29684e); // sunlit Kerala shola green
    const cRock = new THREE.Color(0x61382d); // warm Idukki laterite cliff rock
    const cSummit = new THREE.Color(0x3a3248); // twilight summit slate
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i) - 4;
      const vy = terrainHeight(vx, vz);
      posAttr.setZ(i, vz);
      posAttr.setY(i, vy);

      const hNorm = Math.max(0, Math.min(1, (vy + 2) / 11));
      if (hNorm < 0.35) tmpCol.copy(cLow).lerp(cMid, hNorm / 0.35);
      else if (hNorm < 0.72) tmpCol.copy(cMid).lerp(cRock, (hNorm - 0.35) / 0.37);
      else tmpCol.copy(cRock).lerp(cSummit, (hNorm - 0.72) / 0.28);

      colorsArr[i * 3] = tmpCol.r;
      colorsArr[i * 3 + 1] = tmpCol.g;
      colorsArr[i * 3 + 2] = tmpCol.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colorsArr, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.08,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);
    geometries.push(terrainGeo);
    materials.push(terrainMat);

    // Subtle glowing wireframe ridge overlay for sci-fi ESYA '26 touch
    const ridgeWireGeo = new THREE.WireframeGeometry(terrainGeo);
    const ridgeWireMat = new THREE.LineBasicMaterial({
      color: 0x5ff2fa,
      transparent: true,
      opacity: 0.045,
    });
    const ridgeWire = new THREE.LineSegments(ridgeWireGeo, ridgeWireMat);
    ridgeWire.position.y = 0.05;
    scene.add(ridgeWire);
    geometries.push(ridgeWireGeo);
    materials.push(ridgeWireMat);

    // ─── 3. WINDING ASCENDING TRAIL (Boy's exact climbing spline!) ───
    const trailRaw: [number, number][] = [
      [-1.5, 22.0],  // Stop 01: Valley rocky outlook
      [-4.2, 16.5],
      [1.2, 11.2],   // Stop 02: Switchback overlooking campus approach
      [-2.8, 5.2],   // Stop 03: Chrono Astrolabe overlook
      [2.6, -1.8],   // Stop 04: Stage Laser ridge
      [-1.9, -7.8],  // Stop 05: Memory Terrace cliff
      [0.4, -12.6],  // Stop 06: Summit Hexagonal Archway
      [0.0, -16.8],  // Stop 07: GEC Idukki Summit Overlook!
    ];
    const trailPoints3D = trailRaw.map(([x, z]) => new THREE.Vector3(x, terrainHeight(x, z) + 0.08, z));
    const trailCurve = new THREE.CatmullRomCurve3(trailPoints3D);

    // Glowing trail guide stones / path beacons along the climb
    const stoneGeo = new THREE.CylinderGeometry(0.45, 0.56, 0.14, 6);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b2322, roughness: 0.85, metalness: 0.1 });
    const trailGlowGeo = new THREE.TubeGeometry(trailCurve, 96, 0.055, 6, false);
    const trailGlowMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ee,
      transparent: true,
      opacity: 0.36,
    });
    scene.add(new THREE.Mesh(trailGlowGeo, trailGlowMat));
    geometries.push(stoneGeo, trailGlowGeo);
    materials.push(stoneMat, trailGlowMat);

    for (let i = 0; i <= 36; i++) {
      const p = trailCurve.getPoint(i / 36);
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(p.x, p.y - 0.02, p.z);
      stone.rotation.y = i * 0.7;
      scene.add(stone);
    }

    // Glowing trail-side waymarker lanterns
    const markerGeo = new THREE.OctahedronGeometry(0.14, 0);
    const markerMat = new THREE.MeshBasicMaterial({ color: 0xff9b54 });
    geometries.push(markerGeo);
    materials.push(markerMat);
    for (let i = 1; i < 12; i++) {
      const u = i / 12;
      const p = trailCurve.getPoint(u);
      const side = i % 2 === 0 ? 1.15 : -1.15;
      const m = new THREE.Mesh(markerGeo, markerMat);
      m.position.set(p.x + side, terrainHeight(p.x + side, p.z) + 0.9, p.z);
      scene.add(m);
    }

    // ─── 4. THE ARTICULATED 3D BOY CLIMBER WITH GLOWING ADVAYA LANTERN ───
    const boy = new THREE.Group();
    const cloakMat = new THREE.MeshStandardMaterial({ color: 0x7a1216, roughness: 0.75, metalness: 0.12 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1a1d28, roughness: 0.8 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a382, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x110c0c, roughness: 0.85 });
    const packMat = new THREE.MeshStandardMaterial({ color: 0x2e211b, roughness: 0.85 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x12141c, roughness: 0.85 });

    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.46, 0.64, 0.26);
    const torso = new THREE.Mesh(torsoGeo, shirtMat);
    torso.position.y = 1.1;
    boy.add(torso);

    // Backpack
    const packGeo = new THREE.BoxGeometry(0.38, 0.48, 0.22);
    const pack = new THREE.Mesh(packGeo, packMat);
    pack.position.set(0, 1.12, -0.22);
    boy.add(pack);

    // Head & Hair
    const headGeo = new THREE.BoxGeometry(0.32, 0.34, 0.32);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.66;
    boy.add(head);

    const hairGeo = new THREE.BoxGeometry(0.35, 0.18, 0.36);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set(0, 1.79, -0.02);
    boy.add(hair);

    // Crimson wind-swept scarf / cape (animated waving!)
    const capeGeo = new THREE.BoxGeometry(0.44, 0.92, 0.05);
    capeGeo.translate(0, -0.46, 0);
    const capePivot = new THREE.Group();
    capePivot.position.set(0, 1.4, -0.17);
    const cape = new THREE.Mesh(capeGeo, cloakMat);
    cape.rotation.x = 0.28;
    capePivot.add(cape);
    boy.add(capePivot);

    // Legs (pivoted at hip for walking/climbing stride!)
    const legGeo = new THREE.BoxGeometry(0.16, 0.72, 0.18);
    legGeo.translate(0, -0.36, 0);
    const leftLegPivot = new THREE.Group();
    leftLegPivot.position.set(-0.13, 0.78, 0);
    leftLegPivot.add(new THREE.Mesh(legGeo, pantMat));
    boy.add(leftLegPivot);

    const rightLegPivot = new THREE.Group();
    rightLegPivot.position.set(0.13, 0.78, 0);
    rightLegPivot.add(new THREE.Mesh(legGeo, pantMat));
    boy.add(rightLegPivot);

    // Arms (pivoted at shoulder)
    const armGeo = new THREE.BoxGeometry(0.13, 0.56, 0.14);
    armGeo.translate(0, -0.28, 0);
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.31, 1.38, 0);
    leftArmPivot.add(new THREE.Mesh(armGeo, shirtMat));
    boy.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.31, 1.38, 0);
    rightArmPivot.rotation.x = -0.85; // Holding the lantern forward!
    rightArmPivot.add(new THREE.Mesh(armGeo, shirtMat));

    // Glowing ADVAYA Teal Lantern in his right hand (crisp core + soft additive halo!)
    const lanternGeo = new THREE.OctahedronGeometry(0.22, 0);
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xbffcff });
    const lantern = new THREE.Mesh(lanternGeo, lanternMat);
    lantern.position.set(0, -0.62, 0.1);
    rightArmPivot.add(lantern);

    const haloGeo = new THREE.SphereGeometry(0.46, 12, 12);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ee,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lanternHalo = new THREE.Mesh(haloGeo, haloMat);
    lanternHalo.position.set(0, -0.62, 0.1);
    rightArmPivot.add(lanternHalo);

    const lanternLight = new THREE.PointLight(0x00e5ee, 34, 24);
    lanternLight.position.set(0, -0.58, 0.12);
    rightArmPivot.add(lanternLight);

    // Subtle crimson rim fill behind the boy so his silhouette pops cleanly against dark hills
    const boyRimLight = new THREE.PointLight(0xff4545, 16, 10);
    boyRimLight.position.set(0, 1.5, -1.6);
    boy.add(boyRimLight);

    boy.add(rightArmPivot);
    boy.scale.setScalar(1.85);
    scene.add(boy);

    geometries.push(torsoGeo, packGeo, headGeo, hairGeo, capeGeo, legGeo, armGeo, lanternGeo, haloGeo);
    materials.push(cloakMat, shirtMat, skinMat, hairMat, packMat, pantMat, lanternMat, haloMat);

    // ─── 5. SUMMIT: GEC IDUKKI Illuminated Night Campus + Parabolic Energy Arcs ───
    // (Floating chrono circles, hexagonal archway, and ground magic circle removed for a clean mountain world)

    const buildingSizes: Record<string, [number, number, number]> = {
      'main-block': [4.8, 3.0, 2.4],
      hackathon: [3.2, 2.2, 2.2],
      robotics: [3.5, 2.0, 2.4],
      stage: [4.0, 1.5, 2.6],
      library: [2.8, 1.8, 2.0],
    };

    const signMeshes: THREE.Mesh[] = [];
    CAMPUS_LANDMARKS.forEach((lm) => {
      const [bw, bh, bd] = buildingSizes[lm.id] || [3, 2, 2];
      const wTex = createWindowTexture(lm.color);
      textures.push(wTex);
      const bGeo = new THREE.BoxGeometry(bw, bh, bd);
      const sideMat = new THREE.MeshStandardMaterial({
        map: wTex,
        emissiveMap: wTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.9,
        roughness: 0.4,
        metalness: 0.45,
      });
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x0b0711, roughness: 0.7, metalness: 0.5 });
      const bMesh = new THREE.Mesh(bGeo, [sideMat, sideMat, roofMat, roofMat, sideMat, sideMat]);
      bMesh.position.set(lm.worldPos[0], 7.65 + bh / 2, lm.worldPos[2]);
      scene.add(bMesh);

      const eGeo = new THREE.EdgesGeometry(bGeo);
      const eMat = new THREE.LineBasicMaterial({ color: new THREE.Color(lm.color), transparent: true, opacity: 0.8 });
      const eMesh = new THREE.LineSegments(eGeo, eMat);
      eMesh.position.copy(bMesh.position);
      scene.add(eMesh);

      // Physical 3D vertical roof pole + bolted 3D rooftop signboard (zero lag, zero drift!)
      const signH = 0.85;
      const signW = 3.85;
      const poleTopY = 7.65 + bh + (lm.pinLift ?? 0.72);
      const stemGeo = new THREE.CylinderGeometry(0.045, 0.045, poleTopY - (7.65 + bh), 6);
      const stemMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(lm.color) });
      const pole = new THREE.Mesh(stemGeo, stemMat);
      pole.position.set(lm.worldPos[0], (7.65 + bh + poleTopY) / 2, lm.worldPos[2]);
      scene.add(pole);

      // Rooftop anchor dot
      const dotGeo = new THREE.SphereGeometry(0.11, 8, 8);
      const dotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(lm.color) });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(lm.worldPos[0], 7.65 + bh + 0.03, lm.worldPos[2]);
      scene.add(dot);

      // Sharp 3D Signboard mounted directly on top of the building's roof pole!
      const signTex = createRoofSignTexture(lm.label, lm.color);
      textures.push(signTex);
      const signGeo = new THREE.PlaneGeometry(signW, signH);
      const signMat = new THREE.MeshBasicMaterial({
        map: signTex,
        transparent: true,
        side: THREE.DoubleSide,
        depthTest: true,
        fog: false,
      });
      const signMesh = new THREE.Mesh(signGeo, signMat);
      signMesh.position.set(lm.worldPos[0], poleTopY + signH / 2 - 0.06, lm.worldPos[2]);
      signMesh.userData.landmarkId = lm.id;
      scene.add(signMesh);
      signMeshes.push(signMesh);

      geometries.push(bGeo, eGeo, stemGeo, dotGeo, signGeo);
      materials.push(sideMat, roofMat, eMat, stemMat, dotMat, signMat);
    });

    // Parabolic Energy Arcs linking the summit blocks with travelling comet pulses
    const arcPairs: [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [1, 4],
      [2, 3],
    ];
    const pulseGeo = new THREE.SphereGeometry(0.16, 10, 10);
    geometries.push(pulseGeo);
    const arcPulses: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; off: number }[] = [];

    arcPairs.forEach(([ai, bi], idx) => {
      const a = CAMPUS_LANDMARKS[ai].worldPos;
      const b = CAMPUS_LANDMARKS[bi].worldPos;
      const s = new THREE.Vector3(a[0], 10.2, a[2]);
      const e = new THREE.Vector3(b[0], 10.2, b[2]);
      const m = s.clone().lerp(e, 0.5);
      m.y += 4.2 + (idx % 3) * 1.1;
      const curve = new THREE.QuadraticBezierCurve3(s, m, e);
      const lGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(44));
      const lMat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? 0x00e5ee : 0xdc2626,
        transparent: true,
        opacity: 0.45,
      });
      scene.add(new THREE.Line(lGeo, lMat));
      const pMat = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x7ff6fb : 0xffaa66 });
      const pMesh = new THREE.Mesh(pulseGeo, pMat);
      scene.add(pMesh);
      geometries.push(lGeo);
      materials.push(lMat, pMat);
      arcPulses.push({ curve, mesh: pMesh, speed: 0.16 + idx * 0.03, off: idx * 0.19 });
    });

    // Twin Soft Diagonal Laser Beams from the Pro-Show Stage (subtle, atmospheric!)
    const laserGeo = new THREE.ConeGeometry(1.8, 30, 16, 1, true);
    laserGeo.translate(0, 15, 0);
    const tealLaserMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ee,
      transparent: true,
      opacity: 0.085,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const crimsonLaserMat = new THREE.MeshBasicMaterial({
      color: 0xdc2626,
      transparent: true,
      opacity: 0.095,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const laser1 = new THREE.Mesh(laserGeo, tealLaserMat);
    laser1.position.set(4.6, 9.2, -23.6);
    laser1.rotation.z = -0.35;
    scene.add(laser1);

    const laser2 = new THREE.Mesh(laserGeo, crimsonLaserMat);
    laser2.position.set(6.2, 9.2, -23.6);
    laser2.rotation.z = 0.28;
    scene.add(laser2);
    geometries.push(laserGeo);
    materials.push(tealLaserMat, crimsonLaserMat);

    // ─── 6. KERALA HILLSIDE TREES (vibrant multi-tone emerald foliage + trunks, off the trail) ───
    const treeGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const treeMatDark = new THREE.MeshStandardMaterial({ color: 0x1a4d38, roughness: 0.85, flatShading: true });
    const treeMatBright = new THREE.MeshStandardMaterial({ color: 0x2e7552, roughness: 0.82, flatShading: true });
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.15, 5);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x422a1e, roughness: 0.92 });
    geometries.push(treeGeo, trunkGeo);
    materials.push(treeMatDark, treeMatBright, trunkMat);

    for (let i = 0; i < 85; i++) {
      const tx = (seeded(i * 5 + 1) - 0.5) * 68;
      const tz = seeded(i * 5 + 2) * 54 - 28;
      // Keep widened summit campus plateau and front sightline clear
      if (Math.hypot(tx / 13.8, (tz + 20.5) / 11.2) < 1.12) continue;
      if (tz > -17 && tz < -10 && Math.abs(tx) < 13.5) continue;
      // Keep trail clear so trees never block the boy
      let nearTrail = false;
      for (let s = 0; s <= 12; s++) {
        const tp = trailCurve.getPoint(s / 12);
        if (Math.hypot(tx - tp.x, tz - tp.z) < 2.8) {
          nearTrail = true;
          break;
        }
      }
      if (nearTrail) continue;

      const sc = 0.65 + seeded(i * 5 + 3) * 1.1;
      const baseY = terrainHeight(tx, tz);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(tx, baseY + 0.1 * sc, tz);
      trunk.scale.set(sc, sc * 1.3, sc);
      scene.add(trunk);

      const tree = new THREE.Mesh(treeGeo, i % 2 === 0 ? treeMatDark : treeMatBright);
      tree.position.set(tx, baseY + 1.05 * sc, tz);
      tree.scale.set(sc, sc * 1.08, sc);
      tree.rotation.y = seeded(i * 5 + 4) * Math.PI;
      scene.add(tree);
    }

    // ─── 7. DRIFTING EMBERS & MOUNTAIN FIREFLIES ───
    const pCount = width < 768 ? 420 : 820;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const ccTeal = new THREE.Color(0x00e5ee);
    const ccCrimson = new THREE.Color(0xff5247);
    const ccCream = new THREE.Color(0xf4ead5);
    for (let i = 0; i < pCount; i++) {
      const px = (seeded(i * 7 + 1) - 0.5) * 62;
      const pz = seeded(i * 7 + 2) * 60 - 30;
      pPos[i * 3] = px;
      pPos[i * 3 + 1] = terrainHeight(px, pz) + 0.8 + seeded(i * 7 + 3) * 14;
      pPos[i * 3 + 2] = pz;
      const pick = seeded(i * 7 + 4);
      const col = pick < 0.38 ? ccTeal : pick < 0.72 ? ccCrimson : ccCream;
      pCol[i * 3] = col.r;
      pCol[i * 3 + 1] = col.g;
      pCol[i * 3 + 2] = col.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const fireflies = new THREE.Points(pGeo, pMat);
    scene.add(fireflies);
    geometries.push(pGeo);
    materials.push(pMat);

    // ─── 9. CHOREOGRAPHED 7-STOP CAMERA & LOOK-AT RAILS ───
    const camRail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.8, 5.2, 29.8),    // Stop 01: Bright panoramic view behind boy overlooking green Idukki hills & summit!
      new THREE.Vector3(0.4, 13.0, -0.5),   // Stop 02: Centered wide sweep — all 5 campus buildings & signs clearly separated!
      new THREE.Vector3(-7.4, 7.6, 11.8),   // Stop 03: Transition into dynamic follow cam
      new THREE.Vector3(6.8, 10.2, 3.2),    // Stop 04: Stage Ridge
      new THREE.Vector3(-6.8, 10.4, -1.8),  // Stop 05: Memory Terrace
      new THREE.Vector3(-3.8, 11.6, -7.8),  // Stop 06: Summit Approach
      new THREE.Vector3(0.0, 15.8, -4.2),   // Stop 07: Grand heroic summit aerial over all of GEC Idukki!
    ]);

    const lookRail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, 5.4, -4.0),   // Stop 01: Boy + hills + waterfall + GEC Idukki crest
      new THREE.Vector3(0.0, 8.8, -20.0),   // Stop 02: Campus center
      new THREE.Vector3(-2.4, 5.2, 4.2),    // Stop 03: Chrono ring + climber
      new THREE.Vector3(1.8, 8.0, -14.0),   // Stop 04: Lasers & ridge
      new THREE.Vector3(-1.4, 6.8, -10.5),  // Stop 05: Boy at cliff overlook
      new THREE.Vector3(0.4, 9.2, -16.5),   // Stop 06: Hexagonal arch & summit
      new THREE.Vector3(0.0, 8.6, -21.0),   // Stop 07: Full GEC Idukki campus
    ]);

    // Mouse parallax smoothing
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ─── 10. ANIMATION LOOP ───
    const clock = new THREE.Clock();
    const desiredCam = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    const smoothCam = camRail.getPoint(0).clone();
    const smoothLook = lookRail.getPoint(0).clone();
    const boyPos = new THREE.Vector3();
    const boyAhead = new THREE.Vector3();
    const trailDir = new THREE.Vector3();
    const trailRight = new THREE.Vector3();
    const upAxis = new THREE.Vector3(0, 1, 0);
    const campusCenter = new THREE.Vector3(0, 9.2, -20.0);
    const tmpProj = new THREE.Vector3();
    let smoothProgress = scrollProgressRef.current;
    let lastProgress = smoothProgress;
    let stridePhase = 0;
    let rafId = 0;
    let frameNum = 0;

    // Atmosphere tint stops (bright golden-plum twilight → warm crimson ridge → clear indigo summit night)
    const fogValley = new THREE.Color(0x281e36);
    const fogCrimson = new THREE.Color(0x3a1820);
    const fogSummit = new THREE.Color(0x141730);

    const animate = () => {
      const t = clock.getElapsedTime();
      const targetP = Math.max(0, Math.min(1, scrollProgressRef.current));

      smoothProgress += (targetP - smoothProgress) * (reducedMotion ? 1 : 0.065);
      const velocity = Math.abs(smoothProgress - lastProgress);
      lastProgress = smoothProgress;

      // Boy climbs along the exact 3D mountain spline straight toward GEC Idukki!
      const boyU = Math.max(0.02, Math.min(0.95, smoothProgress * 0.9 + 0.04));
      trailCurve.getPoint(boyU, boyPos);
      trailCurve.getPoint(Math.min(1, boyU + 0.03), boyAhead);
      boy.position.copy(boyPos);
      boy.lookAt(boyAhead.x, boyPos.y, boyAhead.z);

      // Compute forward trail direction for the heroic over-the-shoulder follow camera
      trailDir.subVectors(boyAhead, boyPos).setY(0);
      if (trailDir.lengthSq() < 0.0001) trailDir.set(0, 0, -1);
      trailDir.normalize();
      trailRight.crossVectors(trailDir, upAxis).normalize();

      // Continuous walking-toward-college animation (gentle steady march even when paused on Countdown, accelerates on scroll!)
      if (!reducedMotion) {
        const isWalkingPhase = smoothProgress >= 0.2;
        const baseStride = isWalkingPhase ? 0.095 : 0.04;
        const baseAmp = isWalkingPhase ? 0.42 : 0.14;
        stridePhase += baseStride + velocity * 38;
        const swingAmp = Math.min(0.82, baseAmp + velocity * 140);

        leftLegPivot.rotation.x = Math.sin(stridePhase) * swingAmp;
        rightLegPivot.rotation.x = -Math.sin(stridePhase) * swingAmp;
        leftArmPivot.rotation.x = -Math.sin(stridePhase) * swingAmp * 0.78;
        // Natural lantern sway as he strides toward the college
        rightArmPivot.rotation.x = -0.82 + Math.sin(stridePhase * 0.5) * 0.08;
        boy.position.y += Math.abs(Math.sin(stridePhase)) * swingAmp * 0.16;

        // Wind-blown crimson cape ripple
        capePivot.rotation.x = (isWalkingPhase ? 0.36 : 0.22) + Math.sin(t * 4.2) * 0.14 + velocity * 30;
        lanternLight.intensity = 34 + Math.sin(t * 5.2) * 4.5;
        haloMat.opacity = 0.24 + Math.sin(t * 4.2) * 0.07;

        // Subtle sweeping stage laser beams
        laser1.rotation.z = -0.35 + Math.sin(t * 0.55) * 0.18;
        laser2.rotation.z = 0.28 + Math.cos(t * 0.48) * 0.18;

        // Travelling pulses on parabolic sky arcs
        for (const ap of arcPulses) {
          ap.curve.getPoint((t * ap.speed + ap.off) % 1, ap.mesh.position);
        }

        // Subtle firefly drift
        fireflies.rotation.y = t * 0.015;
      }

      // Smooth dynamic atmosphere color shift as you ascend
      if (smoothProgress < 0.5) {
        fogColor.copy(fogValley).lerp(fogCrimson, smoothProgress * 2);
      } else {
        fogColor.copy(fogCrimson).lerp(fogSummit, (smoothProgress - 0.5) * 2);
      }
      scene.fog!.color.copy(fogColor);
      scene.background = fogColor;

      // Mouse parallax
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // Camera target:
      // - Stop 02 (with clicked pin): focuses selected building
      // - Stops 01–02: scenic story rail over foothills & campus
      // - Stops 03–07 (from Countdown onward!): DYNAMIC OVER-THE-SHOULDER FOLLOW CAM right behind the boy walking straight toward GEC Idukki!
      const focused = CAMPUS_LANDMARKS.find((l) => l.id === focusedRef.current);
      if (focused && smoothProgress > 0.06 && smoothProgress < 0.32) {
        desiredCam.set(
          focused.camOffset[0] + pointer.x * 0.8,
          focused.camOffset[1] - pointer.y * 0.5,
          focused.camOffset[2]
        );
        desiredLook.set(focused.worldPos[0], focused.worldPos[1] + 0.8, focused.worldPos[2]);
      } else if (smoothProgress < 0.26) {
        camRail.getPoint(smoothProgress, desiredCam);
        lookRail.getPoint(smoothProgress, desiredLook);
        desiredCam.x += pointer.x * 1.1;
        desiredCam.y -= pointer.y * 0.65;
      } else {
        // Blend smoothly from rail at 0.26 into cinematic tracking shot behind the boy!
        const followBlend = Math.min(1, (smoothProgress - 0.26) / 0.08);
        camRail.getPoint(smoothProgress, desiredCam);
        lookRail.getPoint(smoothProgress, desiredLook);

        // Gentle side sway as the story progresses from Stop 03 → Stop 07
        const sideSway = Math.sin((smoothProgress - 0.26) * Math.PI * 3.0) * 2.2;
        const followDist = 7.4 - (smoothProgress - 0.26) * 1.4;
        const followHeight = 3.8 + (smoothProgress - 0.26) * 1.1;

        const followCamX = boyPos.x - trailDir.x * followDist + trailRight.x * sideSway + pointer.x * 1.15;
        const followCamY = boyPos.y + followHeight - pointer.y * 0.55;
        const followCamZ = boyPos.z - trailDir.z * followDist + trailRight.z * sideSway;

        // Look slightly past the boy straight toward the glowing GEC Idukki college campus!
        const lookCollegeBlend = Math.min(0.68, 0.28 + (smoothProgress - 0.26) * 0.55);
        const followLookX = boyPos.x * (1 - lookCollegeBlend) + campusCenter.x * lookCollegeBlend;
        const followLookY = (boyPos.y + 2.3) * (1 - lookCollegeBlend) + campusCenter.y * lookCollegeBlend;
        const followLookZ = boyPos.z * (1 - lookCollegeBlend) + campusCenter.z * lookCollegeBlend;

        desiredCam.set(
          desiredCam.x * (1 - followBlend) + followCamX * followBlend,
          desiredCam.y * (1 - followBlend) + followCamY * followBlend,
          desiredCam.z * (1 - followBlend) + followCamZ * followBlend
        );
        desiredLook.set(
          desiredLook.x * (1 - followBlend) + followLookX * followBlend,
          desiredLook.y * (1 - followBlend) + followLookY * followBlend,
          desiredLook.z * (1 - followBlend) + followLookZ * followBlend
        );
      }

      smoothCam.lerp(desiredCam, reducedMotion ? 1 : 0.065);
      smoothLook.lerp(desiredLook, reducedMotion ? 1 : 0.075);
      camera.position.copy(smoothCam);
      camera.lookAt(smoothLook);

      // Keep every 3D rooftop signboard squarely facing the camera (zero lag, zero drift!)
      for (const sm of signMeshes) {
        sm.quaternion.copy(camera.quaternion);
      }

      renderer.render(scene, camera);

      // Update projected 2D landmark pins anchored precisely to each building's roof level
      frameNum++;
      if (pinCallbackRef.current && (frameNum % 2 === 0 || frameNum === 1)) {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const pins = CAMPUS_LANDMARKS.map((lm) => {
          tmpProj.set(lm.worldPos[0], lm.roofY + (lm.pinLift ?? 0.2), lm.worldPos[2]);
          tmpProj.project(camera);
          const inFront = tmpProj.z < 1 && tmpProj.x > -1.02 && tmpProj.x < 1.02 && tmpProj.y > -1.02 && tmpProj.y < 1.02;
          return {
            id: lm.id,
            x: (tmpProj.x * 0.5 + 0.5) * w,
            y: (-tmpProj.y * 0.5 + 0.5) * h,
            visible: inFront,
          };
        });
        pinCallbackRef.current(pins);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((tx) => tx.dispose());
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-screen w-screen pointer-events-none"
    />
  );
}
