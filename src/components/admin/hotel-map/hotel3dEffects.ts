import * as THREE from "three";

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

export interface YachtActor {
  group: THREE.Group;
  beaconMat: THREE.MeshBasicMaterial;
  baseX: number;
  baseZ: number;
  speed: number;
  bobPhase: number;
  rangeX: number;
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
  yachts: YachtActor[];
  clouds: CloudActor[];
  cloudMat: THREE.MeshStandardMaterial;
  stars: THREE.Points;
  starsMat: THREE.PointsMaterial;
  fireflies: THREE.Points;
  firefliesMat: THREE.PointsMaterial;
  celestialOrb: THREE.Mesh;
  celestialMat: THREE.MeshBasicMaterial;
  celestialHalo: THREE.Mesh;
  celestialHaloMat: THREE.MeshBasicMaterial;
  scanPlane: ScanPlaneActor;
  dispose: () => void;
}

function createSoftGlowDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.72)");
    grad.addColorStop(0.7, "rgba(255,255,255,0.16)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildSailboat(
  track: <T extends { dispose: () => void }>(item: T) => T,
  accentHex: string,
): { group: THREE.Group; beaconMat: THREE.MeshBasicMaterial } {
  const group = new THREE.Group();

  const hullMat = track(
    new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.3, metalness: 0.1 }),
  );
  const deckMat = track(
    new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.15 }),
  );
  const sailMat = track(
    new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.65,
      side: THREE.DoubleSide,
    }),
  );

  // Cocă elegantă
  const hull = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.85, 1.85)), hullMat);
  hull.position.y = 0.35;
  group.add(hull);

  // Provă ascuțită
  const bowGeo = track(new THREE.ConeGeometry(0.95, 2.2, 4));
  bowGeo.rotateZ(-Math.PI / 2);
  bowGeo.rotateX(Math.PI / 4);
  const bow = new THREE.Mesh(bowGeo, hullMat);
  bow.position.set(3.8, 0.38, 0);
  group.add(bow);

  // Cabină / bandă marină
  const cabin = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.55, 1.35)), deckMat);
  cabin.position.set(-0.3, 0.95, 0);
  group.add(cabin);

  // Catarg
  const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.08, 6.2, 8)), hullMat);
  mast.position.set(0.4, 3.8, 0);
  group.add(mast);

  // Velă triunghiulară principală
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(-2.7, 0);
  sailShape.lineTo(0, 5.2);
  sailShape.closePath();
  const mainSail = new THREE.Mesh(track(new THREE.ShapeGeometry(sailShape)), sailMat);
  mainSail.position.set(0.32, 1.45, 0);
  group.add(mainSail);

  // Foc (velă față)
  const jibShape = new THREE.Shape();
  jibShape.moveTo(0, 0);
  jibShape.lineTo(2.4, 0);
  jibShape.lineTo(0, 4.4);
  jibShape.closePath();
  const jibSail = new THREE.Mesh(track(new THREE.ShapeGeometry(jibShape)), sailMat);
  jibSail.position.set(0.55, 1.3, 0);
  group.add(jibSail);

  // Lumină de navigație în vârful catargului (strălucește noaptea)
  const beaconMat = track(
    new THREE.MeshBasicMaterial({ color: "#fde68a", transparent: true, opacity: 0.9 }),
  );
  const beacon = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 10)), beaconMat);
  beacon.position.set(0.4, 7.0, 0);
  group.add(beacon);

  return { group, beaconMat };
}

/** Creează ecosistemul marin viu din jurul hotelului: veliere, pescăruși, nori, stele, licurici, soare/lună și scaner holografic. */
export function createAmbientEffects(towerTopY: number): AmbientEffectsBundle {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const softDotTex = track(createSoftGlowDotTexture());

  // 1. Pescăruși 3D eleganți planând pe cer
  const gulls: SeagullActor[] = [];
  const wingGeo = track(new THREE.BoxGeometry(0.95, 0.05, 0.3));
  wingGeo.translate(0.45, 0, 0);
  const bodyGeo = track(new THREE.ConeGeometry(0.12, 0.72, 5));
  bodyGeo.rotateX(Math.PI / 2);
  const gullMat = track(
    new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, metalness: 0.05 }),
  );

  const gullConfigs = [
    { rx: 38, rz: 28, y: towerTopY + 12, speed: 0.25, phase: 0.4, wingSpeed: 6.2 },
    { rx: 48, rz: 36, y: towerTopY + 16, speed: 0.2, phase: 2.3, wingSpeed: 5.5 },
    { rx: 34, rz: 24, y: towerTopY + 9, speed: 0.29, phase: 4.1, wingSpeed: 6.8 },
    { rx: 56, rz: 42, y: towerTopY + 19, speed: 0.17, phase: 5.5, wingSpeed: 5.1 },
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

  // 2. Veliere albe care alunecă liniștit pe Marea Neagră
  const yachts: YachtActor[] = [];
  const yachtDefs = [
    { x: -45, z: 108, speed: 1.45, phase: 0.3, scale: 1.05, accent: "#0284c7", dir: 1 },
    { x: 52, z: 146, speed: -1.05, phase: 2.1, scale: 0.88, accent: "#0f2950", dir: -1 },
  ];
  for (const yd of yachtDefs) {
    const { group, beaconMat } = buildSailboat(track, yd.accent);
    group.scale.setScalar(yd.scale);
    if (yd.dir < 0) group.rotation.y = Math.PI;
    group.position.set(yd.x, 0.25, yd.z);
    root.add(group);
    yachts.push({
      group,
      beaconMat,
      baseX: yd.x,
      baseZ: yd.z,
      speed: yd.speed,
      bobPhase: yd.phase,
      rangeX: 145,
    });
  }

  // 3. Nori arhitecturali moi care își schimbă nuanța după ora zilei
  const clouds: CloudActor[] = [];
  const cloudGeo = track(new THREE.DodecahedronGeometry(1, 1));
  const cloudMat = track(
    new THREE.MeshStandardMaterial({
      color: "#ffffff",
      roughness: 0.95,
      metalness: 0,
      transparent: true,
      opacity: 0.62,
    }),
  );

  const cloudDefs = [
    { x: -85, y: towerTopY + 30, z: -75, scale: 5.2, speed: 0.8, phase: 0.2 },
    { x: 25, y: towerTopY + 36, z: -95, scale: 6.6, speed: 0.6, phase: 1.9 },
    { x: 105, y: towerTopY + 28, z: -60, scale: 4.5, speed: 0.95, phase: 3.7 },
    { x: -35, y: towerTopY + 40, z: 92, scale: 5.4, speed: 0.7, phase: 5.1 },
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
      m.scale.set(ps * 1.4, ps * 0.62, ps * 0.95);
      cg.add(m);
    }
    cg.scale.setScalar(cd.scale);
    cg.position.set(cd.x, cd.y, cd.z);
    root.add(cg);
    clouds.push({
      group: cg,
      speed: cd.speed,
      baseX: cd.x,
      rangeX: 155,
      bobPhase: cd.phase,
    });
  }

  // 4. Bolta înstelată circulară
  const starCount = 380;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 137.508) % 360) * (Math.PI / 180);
    const phi = Math.acos(0.14 + ((i * 73) % 100) / 118);
    const r = 260 + (i % 7) * 9;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 30;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starsMat = track(
    new THREE.PointsMaterial({
      color: "#e0f2fe",
      map: softDotTex,
      size: 3.1,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const stars = new THREE.Points(starGeo, starsMat);
  root.add(stars);

  // 5. Bokeh cald auriu de seară deasupra piscinei și palmierilor
  const flyCount = 32;
  const flyPositions = new Float32Array(flyCount * 3);
  for (let i = 0; i < flyCount; i++) {
    flyPositions[i * 3] = ((i * 43) % 66) - 33;
    flyPositions[i * 3 + 1] = 2.2 + ((i * 17) % 9);
    flyPositions[i * 3 + 2] = 30 + ((i * 29) % 30);
  }
  const flyGeo = track(new THREE.BufferGeometry());
  flyGeo.setAttribute("position", new THREE.BufferAttribute(flyPositions, 3));
  const firefliesMat = track(
    new THREE.PointsMaterial({
      color: "#fde68a",
      map: softDotTex,
      size: 1.5,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const fireflies = new THREE.Points(flyGeo, firefliesMat);
  root.add(fireflies);

  // 6. Disc solar / lunar + halou atmosferic
  const orbGeo = track(new THREE.SphereGeometry(6.2, 24, 24));
  const celestialMat = track(
    new THREE.MeshBasicMaterial({ color: "#ffd099", transparent: true, opacity: 0.96 }),
  );
  const celestialOrb = new THREE.Mesh(orbGeo, celestialMat);
  const haloGeo = track(new THREE.SphereGeometry(11.5, 20, 20));
  const celestialHaloMat = track(
    new THREE.MeshBasicMaterial({
      color: "#f97316",
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const celestialHalo = new THREE.Mesh(haloGeo, celestialHaloMat);
  celestialOrb.add(celestialHalo);
  root.add(celestialOrb);

  // 7. Plan holografic de scanare verticală ("Scanare live")
  const scanGeo = track(new THREE.BoxGeometry(56.6, 0.3, 18.6));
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

  const scanEdges = track(new THREE.EdgesGeometry(new THREE.BoxGeometry(57.2, 0.42, 19.2)));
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
    yachts,
    clouds,
    cloudMat,
    stars,
    starsMat,
    fireflies,
    firefliesMat,
    celestialOrb,
    celestialMat,
    celestialHalo,
    celestialHaloMat,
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
