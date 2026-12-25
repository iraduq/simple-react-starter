import * as THREE from "three";
import { STATE_3D_COLORS } from "./hotel3dTextures";
import type { HotelMapUnit } from "./types";

export interface SeagullActor {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  radiusX: number;
  radiusZ: number;
  baseY: number;
  speed: number;
  phase: number;
  wingSpeed: number;
}

export interface AlertBeaconActor {
  group: THREE.Group;
  diamond: THREE.Mesh;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  unitId: string;
}

export interface CloudActor {
  group: THREE.Group;
  speed: number;
  baseX: number;
  rangeX: number;
  bobPhase: number;
}

export interface ScanPlaneActor {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  ring: THREE.LineSegments;
  ringMat: THREE.LineBasicMaterial;
  active: boolean;
  progress: number;
}

export interface AmbientEffectsBundle {
  root: THREE.Group;
  gulls: SeagullActor[];
  clouds: CloudActor[];
  stars: THREE.Points;
  starsMat: THREE.PointsMaterial;
  fireflies: THREE.Points;
  firefliesMat: THREE.PointsMaterial;
  celestialOrb: THREE.Mesh;
  celestialMat: THREE.MeshBasicMaterial;
  celestialHalo: THREE.Mesh;
  celestialHaloMat: THREE.MeshBasicMaterial;
  waveRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[];
  scanPlane: ScanPlaneActor;
  dispose: () => void;
}

export function sanitizeUnitTitle(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "Cameră Hotel Radu";
  if (/(.{1,3})\1{4,}/i.test(trimmed)) return "Cameră Hotel Radu";
  if (trimmed.length > 42 && !trimmed.includes(" ")) return "Cameră Hotel Radu";
  return trimmed;
}

/** Creează un sprite clar și ușor pentru numărul camerei (cu punct de stare) plasat la balcon. */
export function createRoomBadgeSprite(unit: HotelMapUnit, isDimmed: boolean): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 76;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
    const r = 24;
    ctx.beginPath();
    ctx.moveTo(r + 6, 8);
    ctx.lineTo(186 - r, 8);
    ctx.quadraticCurveTo(186, 8, 186, 8 + r);
    ctx.lineTo(186, 68 - r);
    ctx.quadraticCurveTo(186, 68, 186 - r, 68);
    ctx.lineTo(r + 6, 68);
    ctx.quadraticCurveTo(6, 68, 6, 68 - r);
    ctx.lineTo(6, 8 + r);
    ctx.quadraticCurveTo(6, 8, r + 6, 8);
    ctx.closePath();

    ctx.fillStyle = isDimmed ? "rgba(15, 23, 42, 0.35)" : "rgba(7, 24, 52, 0.88)";
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = isDimmed ? "rgba(148, 163, 184, 0.25)" : palette.hex;
    ctx.stroke();

    // Status dot
    ctx.beginPath();
    ctx.arc(36, 38, 10, 0, Math.PI * 2);
    ctx.fillStyle = isDimmed ? "#64748b" : palette.hex;
    ctx.fill();

    // Room number
    ctx.fillStyle = isDimmed ? "rgba(203, 213, 225, 0.5)" : "#ffffff";
    ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(unit.unit_number.slice(0, 5), 58, 39);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    opacity: isDimmed ? 0.32 : 0.96,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.35, 0.95, 1);
  return sprite;
}

/** Creează un beacon 3D pulsant (diamant + inel radar) pentru camerele cu alertă. */
export function createAlertBeacon(unitId: string, colorHex: string): AlertBeaconActor {
  const group = new THREE.Group();

  const diamondGeo = new THREE.OctahedronGeometry(0.55, 0);
  const diamondMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.3,
  });
  const diamond = new THREE.Mesh(diamondGeo, diamondMat);
  diamond.scale.set(0.75, 1.25, 0.75);
  group.add(diamond);

  const ringGeo = new THREE.RingGeometry(0.65, 0.88, 28);
  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  group.add(ring);

  return { group, diamond, ring, ringMat, unitId };
}

/** Creează mediul marin viu: pescăruși, nori, stele, licurici, valuri, soare/lună și plan de scanare holografică. */
export function createAmbientEffects(towerTopY: number): AmbientEffectsBundle {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // 1. Animated 3D Seagulls soaring over the resort & Black Sea
  const gulls: SeagullActor[] = [];
  const wingGeo = track(new THREE.BoxGeometry(0.95, 0.06, 0.32));
  wingGeo.translate(0.45, 0, 0);
  const bodyGeo = track(new THREE.ConeGeometry(0.14, 0.75, 5));
  bodyGeo.rotateX(Math.PI / 2);
  const gullMat = track(
    new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.5, metalness: 0.05 }),
  );

  const gullConfigs = [
    { rx: 38, rz: 30, y: towerTopY + 11, speed: 0.26, phase: 0.4, wingSpeed: 6.4 },
    { rx: 46, rz: 36, y: towerTopY + 15, speed: 0.21, phase: 2.3, wingSpeed: 5.8 },
    { rx: 32, rz: 24, y: towerTopY + 8, speed: 0.31, phase: 4.1, wingSpeed: 7.0 },
    { rx: 54, rz: 42, y: towerTopY + 18, speed: 0.18, phase: 5.5, wingSpeed: 5.3 },
  ];

  for (const cfg of gullConfigs) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, gullMat);
    const leftWing = new THREE.Mesh(wingGeo, gullMat);
    const rightWing = new THREE.Mesh(wingGeo, gullMat);
    rightWing.scale.x = -1;
    g.add(body, leftWing, rightWing);
    root.add(g);
    gulls.push({
      group: g,
      leftWing,
      rightWing,
      radiusX: cfg.rx,
      radiusZ: cfg.rz,
      baseY: cfg.y,
      speed: cfg.speed,
      phase: cfg.phase,
      wingSpeed: cfg.wingSpeed,
    });
  }

  // 2. Soft low-poly coastal clouds drifting gently
  const clouds: CloudActor[] = [];
  const cloudGeo = track(new THREE.DodecahedronGeometry(1, 1));
  const cloudMat = track(
    new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.72,
    }),
  );

  const cloudDefs = [
    { x: -75, y: towerTopY + 26, z: -65, scale: 5.2, speed: 0.9, phase: 0.2 },
    { x: 25, y: towerTopY + 32, z: -85, scale: 6.8, speed: 0.65, phase: 1.9 },
    { x: 95, y: towerTopY + 24, z: -55, scale: 4.6, speed: 1.05, phase: 3.7 },
    { x: -30, y: towerTopY + 36, z: 78, scale: 5.8, speed: 0.75, phase: 5.1 },
  ];

  for (const cd of cloudDefs) {
    const cg = new THREE.Group();
    const puffs: [number, number, number, number][] = [
      [0, 0, 0, 1.15],
      [-1.1, -0.18, 0.2, 0.85],
      [1.15, -0.12, -0.15, 0.92],
      [0.35, 0.42, 0.2, 0.72],
    ];
    for (const [px, py, pz, ps] of puffs) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set(px, py, pz);
      m.scale.set(ps * 1.4, ps * 0.65, ps * 0.95);
      cg.add(m);
    }
    cg.scale.setScalar(cd.scale);
    cg.position.set(cd.x, cd.y, cd.z);
    root.add(cg);
    clouds.push({
      group: cg,
      speed: cd.speed,
      baseX: cd.x,
      rangeX: 140,
      bobPhase: cd.phase,
    });
  }

  // 3. Starry night dome (smoothly fades in for sunset/night)
  const starCount = 340;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 137.508) % 360) * (Math.PI / 180);
    const phi = Math.acos(0.15 + ((i * 73) % 100) / 120);
    const r = 240 + (i % 7) * 8;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 28;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starsMat = track(
    new THREE.PointsMaterial({
      color: "#e0f2fe",
      size: 1.65,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
      depthWrite: false,
    }),
  );
  const stars = new THREE.Points(starGeo, starsMat);
  root.add(stars);

  // 4. Warm golden coastal fireflies / bokeh particles around pool & palms
  const flyCount = 64;
  const flyPositions = new Float32Array(flyCount * 3);
  for (let i = 0; i < flyCount; i++) {
    flyPositions[i * 3] = ((i * 37) % 72) - 36;
    flyPositions[i * 3 + 1] = 1.4 + ((i * 19) % 14);
    flyPositions[i * 3 + 2] = 10 + ((i * 29) % 52);
  }
  const flyGeo = track(new THREE.BufferGeometry());
  flyGeo.setAttribute("position", new THREE.BufferAttribute(flyPositions, 3));
  const firefliesMat = track(
    new THREE.PointsMaterial({
      color: "#fde68a",
      size: 0.65,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const fireflies = new THREE.Points(flyGeo, firefliesMat);
  root.add(fireflies);

  // 5. Celestial Sun / Moon Orb + soft halo
  const orbGeo = track(new THREE.SphereGeometry(5.5, 24, 24));
  const celestialMat = track(
    new THREE.MeshBasicMaterial({ color: "#ffd89b", transparent: true, opacity: 0.95 }),
  );
  const celestialOrb = new THREE.Mesh(orbGeo, celestialMat);
  const haloGeo = track(new THREE.SphereGeometry(9.5, 20, 20));
  const celestialHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: "#fb923c",
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const celestialHalo = new THREE.Mesh(haloGeo, celestialHaloMat);
  celestialOrb.add(celestialHalo);
  root.add(celestialOrb);

  // 6. Gentle animated coastal wave foam lines along the beach front
  const waveRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
  const waveGeo = track(new THREE.PlaneGeometry(110, 0.85));
  waveGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    const mat = track(
      new THREE.MeshBasicMaterial({
        color: "#e0f2fe",
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    );
    const mesh = new THREE.Mesh(waveGeo, mat);
    mesh.position.set(0, 0.14, 72 + i * 7);
    root.add(mesh);
    waveRings.push({ mesh, mat, phase: i * 0.33 });
  }

  // 7. Holographic Vertical Scan Plane ("Scanare live")
  const scanGeo = track(new THREE.BoxGeometry(56, 0.28, 18));
  const scanMat = track(
    new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const scanMesh = new THREE.Mesh(scanGeo, scanMat);
  scanMesh.visible = false;

  const scanEdges = track(new THREE.EdgesGeometry(new THREE.BoxGeometry(56.4, 0.36, 18.4)));
  const scanRingMat = track(
    new THREE.LineBasicMaterial({
      color: "#7dd3fc",
      transparent: true,
      opacity: 0,
    }),
  );
  const scanRing = new THREE.LineSegments(scanEdges, scanRingMat);
  scanMesh.add(scanRing);
  root.add(scanMesh);

  return {
    root,
    gulls,
    clouds,
    stars,
    starsMat,
    fireflies,
    firefliesMat,
    celestialOrb,
    celestialMat,
    celestialHalo,
    celestialHaloMat,
    waveRings,
    scanPlane: {
      mesh: scanMesh,
      material: scanMat,
      ring: scanRing,
      ringMat: scanRingMat,
      active: true,
      progress: 0,
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
