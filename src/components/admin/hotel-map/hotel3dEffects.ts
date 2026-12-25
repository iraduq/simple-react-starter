import * as THREE from "three";
import { STATE_3D_COLORS } from "./hotel3dTextures";
import { STATE_CONFIG, type HotelMapUnit } from "./types";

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

/** Textură circulară moale (radial glow) pentru stele și licurici — zero pătrate ascuțite! */
function createSoftGlowDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.75)");
    grad.addColorStop(0.7, "rgba(255,255,255,0.18)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Panou holografic luminos montat chiar pe fațada balconului camerei:
 * arată instant numărul camerei, starea (Liberă / Rezervată / Curățenie / Alertă) și un halo colorat clar.
 */
export function createBalconyStatusPanel(
  unit: HotelMapUnit,
  isDimmed: boolean,
  isSelected: boolean,
): THREE.Mesh {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");

  const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
  const statusShort =
    unit.state === "occupied"
      ? "REZERVATĂ"
      : unit.state === "free"
        ? "LIBERĂ"
        : unit.state === "cleaning"
          ? "CURĂȚENIE"
          : unit.state === "alert"
            ? "ALERTĂ"
            : (STATE_CONFIG[unit.state]?.label ?? "INACTIVĂ").toUpperCase();

  if (ctx) {
    // Fundal tip sticlă arhitecturală colorată semantic
    const grad = ctx.createLinearGradient(0, 0, 0, 200);
    if (isDimmed) {
      grad.addColorStop(0, "rgba(15, 23, 42, 0.35)");
      grad.addColorStop(1, "rgba(30, 41, 59, 0.45)");
    } else {
      grad.addColorStop(0, palette.bgTop);
      grad.addColorStop(1, palette.bgBottom);
    }
    drawRoundedRect(ctx, 4, 4, 248, 192, 22);
    ctx.fillStyle = grad;
    ctx.fill();

    // Bandă luminoasă superioară + chenar neon
    ctx.fillStyle = isDimmed ? "rgba(148,163,184,0.3)" : palette.hex;
    ctx.fillRect(16, 8, 224, 12);

    ctx.lineWidth = isSelected ? 10 : 6;
    ctx.strokeStyle = isSelected
      ? "#38bdf8"
      : isDimmed
        ? "rgba(148,163,184,0.25)"
        : palette.hex;
    drawRoundedRect(ctx, 6, 6, 244, 188, 20);
    ctx.stroke();

    // Reflexie diagonală discretă de sticlă
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(118, 8);
    ctx.lineTo(52, 192);
    ctx.lineTo(8, 192);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Numărul mare al camerei
    ctx.fillStyle = isDimmed ? "rgba(203,213,225,0.45)" : "#ffffff";
    ctx.font = '800 68px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(unit.unit_number.slice(0, 5), 128, 76);

    // Pastilă de stare (LIBERĂ / REZERVATĂ / CURĂȚENIE / ALERTĂ)
    drawRoundedRect(ctx, 26, 126, 204, 46, 23);
    ctx.fillStyle = isDimmed ? "rgba(71,85,105,0.45)" : palette.hex;
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(statusShort, 128, 150);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;

  const geo = new THREE.PlaneGeometry(2.68, 2.08);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: isDimmed ? 0.22 : 0.94,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geo, mat);
}

/** Creează un beacon 3D pulsant (diamant + inel radar) pentru camerele cu alertă sau curățenie. */
export function createAlertBeacon(unitId: string, colorHex: string): AlertBeaconActor {
  const group = new THREE.Group();

  const diamondGeo = new THREE.OctahedronGeometry(0.62, 0);
  const diamondMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.3,
  });
  const diamond = new THREE.Mesh(diamondGeo, diamondMat);
  diamond.scale.set(0.75, 1.35, 0.75);
  group.add(diamond);

  const ringGeo = new THREE.RingGeometry(0.75, 1.05, 32);
  const ringMat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.9,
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

  const softDotTex = track(createSoftGlowDotTexture());

  // 1. Animated 3D Seagulls soaring over the resort & Black Sea
  const gulls: SeagullActor[] = [];
  const wingGeo = track(new THREE.BoxGeometry(1.0, 0.06, 0.34));
  wingGeo.translate(0.48, 0, 0);
  const bodyGeo = track(new THREE.ConeGeometry(0.14, 0.78, 5));
  bodyGeo.rotateX(Math.PI / 2);
  const gullMat = track(
    new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, metalness: 0.05 }),
  );

  const gullConfigs = [
    { rx: 36, rz: 28, y: towerTopY + 10, speed: 0.28, phase: 0.4, wingSpeed: 6.4 },
    { rx: 44, rz: 34, y: towerTopY + 14, speed: 0.22, phase: 2.3, wingSpeed: 5.8 },
    { rx: 30, rz: 22, y: towerTopY + 7, speed: 0.32, phase: 4.1, wingSpeed: 7.0 },
    { rx: 52, rz: 40, y: towerTopY + 17, speed: 0.19, phase: 5.5, wingSpeed: 5.3 },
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
      opacity: 0.68,
    }),
  );

  const cloudDefs = [
    { x: -75, y: towerTopY + 26, z: -65, scale: 5.0, speed: 0.85, phase: 0.2 },
    { x: 25, y: towerTopY + 32, z: -85, scale: 6.4, speed: 0.65, phase: 1.9 },
    { x: 95, y: towerTopY + 24, z: -55, scale: 4.4, speed: 1.0, phase: 3.7 },
    { x: -30, y: towerTopY + 36, z: 78, scale: 5.4, speed: 0.72, phase: 5.1 },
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

  // 3. Starry night dome (smooth circular glow dots)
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
      map: softDotTex,
      size: 2.8,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const stars = new THREE.Points(starGeo, starsMat);
  root.add(stars);

  // 4. Warm golden bokeh fireflies gently floating around the pool & palms at night
  const flyCount = 36;
  const flyPositions = new Float32Array(flyCount * 3);
  for (let i = 0; i < flyCount; i++) {
    flyPositions[i * 3] = ((i * 41) % 68) - 34;
    flyPositions[i * 3 + 1] = 2.0 + ((i * 17) % 10);
    flyPositions[i * 3 + 2] = 24 + ((i * 29) % 34);
  }
  const flyGeo = track(new THREE.BufferGeometry());
  flyGeo.setAttribute("position", new THREE.BufferAttribute(flyPositions, 3));
  const firefliesMat = track(
    new THREE.PointsMaterial({
      color: "#fde68a",
      map: softDotTex,
      size: 1.4,
      transparent: true,
      opacity: 0,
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
  const scanGeo = track(new THREE.BoxGeometry(56.5, 0.32, 18.5));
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

  const scanEdges = track(new THREE.EdgesGeometry(new THREE.BoxGeometry(57, 0.42, 19)));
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
