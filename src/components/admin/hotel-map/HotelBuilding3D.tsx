import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  Box,
  Compass,
  Eye,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Sunrise,
  Wrench,
  AlertTriangle,
} from "lucide-react";
import {
  floorLabel,
  STATE_CONFIG,
  type HotelMapFloor,
  type HotelMapUnit,
  type HotelUnitState,
} from "./types";
import {
  createFloorSignTexture,
  createPoolWaterTexture,
  createRoomFrontTexture,
  createRooftopSignTexture,
  STATE_3D_COLORS,
  type SceneLightingMode,
} from "./hotel3dTextures";

export interface HotelBuilding3DProps {
  floors: HotelMapFloor[];
  activeFilter: HotelUnitState | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: HotelMapUnit) => void;
  tall?: boolean;
}

type CameraPreset = "isometric" | "front" | "top";

interface HoverHudState {
  unit: HotelMapUnit;
  x: number;
  y: number;
}

interface RoomMeshRecord {
  unit: HotelMapUnit;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  baseZ: number;
  beacon?: THREE.Mesh;
}

interface FloorGroupRecord {
  floor: number;
  levelIndex: number;
  group: THREE.Group;
  baseY: number;
}

const FLOOR_HEIGHT = 2.45;
const ROOM_WIDTH = 2.55;
const ROOM_HEIGHT = 1.68;
const ROOM_DEPTH = 2.15;
const ROOM_GAP = 0.42;

const LIGHTING_BACKGROUNDS: Record<SceneLightingMode, string> = {
  sunset: "linear-gradient(180deg, #0b1e3d 0%, #1c3d6e 42%, #d97757 86%, #f4b07e 100%)",
  day: "linear-gradient(180deg, #0ea5e9 0%, #7dd3fc 52%, #e0f2fe 100%)",
  night: "linear-gradient(180deg, #020817 0%, #071733 55%, #0f2950 100%)",
};

function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

function createPalmTree(
  x: number,
  z: number,
  scale: number,
  track: <T extends { dispose: () => void }>(item: T) => T,
): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  const trunkMat = track(
    new THREE.MeshStandardMaterial({
      color: "#8b6946",
      roughness: 0.9,
    }),
  );
  const segments = 5;
  let curY = 0.25;
  let curX = 0;
  for (let i = 0; i < segments; i++) {
    const seg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.11 - i * 0.012, 0.14 - i * 0.012, 0.65, 8)),
      trunkMat,
    );
    seg.position.set(curX, curY, 0);
    seg.rotation.z = -0.06 * i;
    seg.castShadow = true;
    tree.add(seg);
    curY += 0.56;
    curX += 0.04 * i;
  }

  const leafMat = track(
    new THREE.MeshStandardMaterial({
      color: "#15803d",
      roughness: 0.72,
      side: THREE.DoubleSide,
    }),
  );
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.26, 1.55, 5)),
      leafMat,
    );
    frond.scale.set(1, 1, 0.25);
    frond.position.set(
      curX + Math.cos(angle) * 0.55,
      curY + 0.05,
      Math.sin(angle) * 0.55,
    );
    frond.rotation.z = -Math.PI / 2.6;
    frond.rotation.y = -angle;
    frond.castShadow = true;
    tree.add(frond);
  }

  return tree;
}

export default function HotelBuilding3D({
  floors,
  activeFilter,
  selectedUnitId,
  onSelectUnit,
  tall = false,
}: HotelBuilding3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [lighting, setLighting] = useState<SceneLightingMode>("sunset");
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isolatedFloor, setIsolatedFloor] = useState<number | null>(null);
  const [hovered, setHovered] = useState<HoverHudState | null>(null);
  const [webglError] = useState<boolean>(() => !hasWebGLSupport());

  const sortedFloorsAsc = useMemo(
    () => [...floors].sort((a, b) => a.floor - b.floor),
    [floors],
  );
  const sortedFloorsDesc = useMemo(
    () => [...sortedFloorsAsc].reverse(),
    [sortedFloorsAsc],
  );

  // Refs synced to animation loop without rebuilding the entire WebGL context
  const explodedRef = useRef(exploded);
  const autoRotateRef = useRef(autoRotate);
  const isolatedFloorRef = useRef<number | null>(isolatedFloor);
  const onSelectUnitRef = useRef(onSelectUnit);
  const cameraCommandRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);
  useEffect(() => {
    isolatedFloorRef.current = isolatedFloor;
  }, [isolatedFloor]);
  useEffect(() => {
    onSelectUnitRef.current = onSelectUnit;
  }, [onSelectUnit]);

  const maxUnitsOnFloor = useMemo(
    () => Math.max(2, ...sortedFloorsAsc.map((f) => f.units.length)),
    [sortedFloorsAsc],
  );
  const buildingWidth = useMemo(
    () => Math.max(8.5, maxUnitsOnFloor * (ROOM_WIDTH + ROOM_GAP) + 2.2),
    [maxUnitsOnFloor],
  );
  const buildingHeight = useMemo(
    () => Math.max(1, sortedFloorsAsc.length) * FLOOR_HEIGHT + 1.4,
    [sortedFloorsAsc.length],
  );

  const applyCameraPreset = (preset: CameraPreset) => {
    const centerY = buildingHeight * 0.45;
    const dist = Math.max(buildingWidth * 1.12, buildingHeight * 1.38, 15);
    if (preset === "front") {
      cameraCommandRef.current = {
        pos: new THREE.Vector3(0, centerY + 1.2, dist * 1.08),
        target: new THREE.Vector3(0, centerY, 0),
      };
    } else if (preset === "top") {
      cameraCommandRef.current = {
        pos: new THREE.Vector3(0, dist * 1.28, dist * 0.45),
        target: new THREE.Vector3(0, centerY * 0.45, 0.5),
      };
    } else {
      cameraCommandRef.current = {
        pos: new THREE.Vector3(dist * 0.72, centerY + dist * 0.42, dist * 0.92),
        target: new THREE.Vector3(0, centerY, 0),
      };
    }
  };

  const focusFloor = (floorNum: number | null) => {
    setIsolatedFloor(floorNum);
    if (floorNum === null) {
      applyCameraPreset("isometric");
      return;
    }
    const idx = sortedFloorsAsc.findIndex((f) => f.floor === floorNum);
    if (idx < 0) return;
    const targetY = idx * FLOOR_HEIGHT + 1.4;
    const dist = Math.max(buildingWidth * 0.95, 13);
    cameraCommandRef.current = {
      pos: new THREE.Vector3(dist * 0.45, targetY + 4.4, dist * 0.95),
      target: new THREE.Vector3(0, targetY, 0),
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglError) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 520);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = lighting === "night" ? 1.15 : 1.08;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(
      lighting === "night"
        ? "#071733"
        : lighting === "sunset"
          ? "#1e3a5f"
          : "#bae6fd",
      0.011,
    );

    const aspect = (container.clientWidth || 800) / (container.clientHeight || 520);
    const camera = new THREE.PerspectiveCamera(42, aspect, 0.2, 220);
    const centerY = buildingHeight * 0.45;
    const startDist = Math.max(buildingWidth * 1.12, buildingHeight * 1.38, 15);
    camera.position.set(startDist * 0.72, centerY + startDist * 0.42, startDist * 0.92);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.target.set(0, centerY, 0);
    controls.minDistance = 7;
    controls.maxDistance = startDist * 2.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.update();

    // ── LIGHTING RIG ──
    const hemi = new THREE.HemisphereLight(
      lighting === "night" ? "#38bdf8" : lighting === "sunset" ? "#fed7aa" : "#e0f2fe",
      lighting === "night" ? "#0f172a" : "#334155",
      lighting === "night" ? 0.65 : lighting === "sunset" ? 0.95 : 1.15,
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      lighting === "night" ? "#93c5fd" : lighting === "sunset" ? "#fdba74" : "#fffbeb",
      lighting === "night" ? 0.85 : lighting === "sunset" ? 1.85 : 2.1,
    );
    sun.position.set(18, 28, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 90;
    const shadowBound = Math.max(buildingWidth, buildingHeight) * 0.95;
    sun.shadow.camera.left = -shadowBound;
    sun.shadow.camera.right = shadowBound;
    sun.shadow.camera.top = shadowBound;
    sun.shadow.camera.bottom = -shadowBound;
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(
      lighting === "sunset" ? "#38bdf8" : "#7dd3fc",
      lighting === "night" ? 0.9 : 0.55,
    );
    rimLight.position.set(-16, 14, -14);
    scene.add(rimLight);

    // Track disposable textures/geometries/materials
    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // ── COASTAL RESORT PLAZA & INFINITY POOL ──
    const plazaWidth = buildingWidth + 8.5;
    const plazaDepth = 15;
    const plaza = new THREE.Mesh(
      track(new THREE.BoxGeometry(plazaWidth, 0.5, plazaDepth)),
      track(
        new THREE.MeshStandardMaterial({
          color: lighting === "night" ? "#1e293b" : "#e8e3d9",
          roughness: 0.85,
          metalness: 0.05,
        }),
      ),
    );
    plaza.position.set(0, -0.25, 2.2);
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Coastal sea horizon apron behind/around the boardwalk
    const seaPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(160, 160)),
      track(
        new THREE.MeshStandardMaterial({
          color: lighting === "night" ? "#041229" : lighting === "sunset" ? "#0c4a6e" : "#0284c7",
          roughness: 0.3,
          metalness: 0.25,
          transparent: true,
          opacity: 0.85,
        }),
      ),
    );
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.y = -0.52;
    scene.add(seaPlane);

    // Infinity Pool in front courtyard
    const poolW = Math.min(buildingWidth * 0.72, 11.5);
    const poolD = 3.4;
    const poolRim = new THREE.Mesh(
      track(new THREE.BoxGeometry(poolW + 0.5, 0.22, poolD + 0.5)),
      track(
        new THREE.MeshStandardMaterial({
          color: lighting === "night" ? "#334155" : "#f8fafc",
          roughness: 0.5,
        }),
      ),
    );
    poolRim.position.set(0, 0.06, 6.2);
    poolRim.receiveShadow = true;
    scene.add(poolRim);

    const poolWaterTex = track(createPoolWaterTexture());
    const poolWater = new THREE.Mesh(
      track(new THREE.PlaneGeometry(poolW, poolD)),
      track(
        new THREE.MeshStandardMaterial({
          map: poolWaterTex,
          roughness: 0.14,
          metalness: 0.2,
          emissive: new THREE.Color("#0284c7"),
          emissiveIntensity: lighting === "night" ? 0.55 : 0.18,
        }),
      ),
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(0, 0.19, 6.2);
    scene.add(poolWater);

    if (lighting === "night" || lighting === "sunset") {
      const poolGlow = new THREE.PointLight("#38bdf8", lighting === "night" ? 4.5 : 2.2, 14);
      poolGlow.position.set(0, 1.1, 6.2);
      scene.add(poolGlow);
    }

    // Poolside sunbeds (șezlonguri)
    const bedMat = track(
      new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.6 }),
    );
    const bedAccentMat = track(
      new THREE.MeshStandardMaterial({ color: "#0284c7", roughness: 0.5 }),
    );
    const bedCount = Math.min(4, Math.max(2, Math.floor(poolW / 2.6)));
    for (let i = 0; i < bedCount; i++) {
      const bx = -poolW / 2 + 1.1 + (i * (poolW - 2.2)) / Math.max(1, bedCount - 1);
      const bed = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.16, 1.35)), bedMat);
      bed.position.set(bx, 0.12, 8.6);
      bed.castShadow = true;
      scene.add(bed);
      const pillow = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.12, 0.32)), bedAccentMat);
      pillow.position.set(bx, 0.23, 9.05);
      scene.add(pillow);
    }

    // Palm trees flanking the hotel
    scene.add(createPalmTree(-buildingWidth / 2 - 2.1, 4.4, 1.05, track));
    scene.add(createPalmTree(-buildingWidth / 2 - 2.6, 1.2, 0.88, track));
    scene.add(createPalmTree(buildingWidth / 2 + 2.1, 4.4, 1.0, track));
    scene.add(createPalmTree(buildingWidth / 2 + 2.6, 1.0, 0.92, track));

    // Grand entrance canopy at ground level
    const entranceCanopy = new THREE.Mesh(
      track(new THREE.BoxGeometry(4.2, 0.24, 2.2)),
      track(
        new THREE.MeshStandardMaterial({
          color: "#0f2950",
          roughness: 0.35,
          metalness: 0.4,
        }),
      ),
    );
    entranceCanopy.position.set(0, 2.15, 2.3);
    entranceCanopy.castShadow = true;
    scene.add(entranceCanopy);

    // ── DYNAMIC MULTI-FLOOR HOTEL ARCHITECTURE ──
    const slabMat = track(
      new THREE.MeshStandardMaterial({
        color: lighting === "night" ? "#cbd5e1" : "#f8fafc",
        roughness: 0.45,
        metalness: 0.08,
      }),
    );
    const coreMat = track(
      new THREE.MeshStandardMaterial({
        color: lighting === "night" ? "#0f172a" : "#1e3a5f",
        roughness: 0.55,
        metalness: 0.15,
      }),
    );
    const railingMat = track(
      new THREE.MeshPhysicalMaterial({
        color: "#bae6fd",
        transparent: true,
        opacity: 0.34,
        roughness: 0.12,
        metalness: 0.1,
      }),
    );
    const ledStripMat = track(
      new THREE.MeshStandardMaterial({
        color: "#38bdf8",
        emissive: new THREE.Color("#38bdf8"),
        emissiveIntensity: lighting === "night" ? 1.4 : 0.45,
      }),
    );

    const floorRecords: FloorGroupRecord[] = [];
    const roomRecords: RoomMeshRecord[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    sortedFloorsAsc.forEach((fl, levelIndex) => {
      const baseY = levelIndex * FLOOR_HEIGHT + 0.15;
      const floorGroup = new THREE.Group();
      floorGroup.position.set(0, baseY, 0);

      // Architectural concrete floor slab
      const slabDepth = 4.6;
      const slab = new THREE.Mesh(
        track(new THREE.BoxGeometry(buildingWidth, 0.26, slabDepth)),
        slabMat,
      );
      slab.position.set(0, 0, 0.1);
      slab.castShadow = true;
      slab.receiveShadow = true;
      floorGroup.add(slab);

      // Recessed coastal LED edge strip under slab
      const ledStrip = new THREE.Mesh(
        track(new THREE.BoxGeometry(buildingWidth - 0.1, 0.05, 0.06)),
        ledStripMat,
      );
      ledStrip.position.set(0, -0.1, slabDepth / 2 + 0.12);
      floorGroup.add(ledStrip);

      // Rear architectural hotel structural core
      const core = new THREE.Mesh(
        track(new THREE.BoxGeometry(buildingWidth - 0.45, FLOOR_HEIGHT - 0.26, 1.55)),
        coreMat,
      );
      core.position.set(0, FLOOR_HEIGHT / 2, -1.25);
      core.castShadow = true;
      core.receiveShadow = true;
      floorGroup.add(core);

      // Balcony glass railing along front slab edge
      const railing = new THREE.Mesh(
        track(new THREE.BoxGeometry(buildingWidth - 0.3, 0.52, 0.06)),
        railingMat,
      );
      railing.position.set(0, 0.38, slabDepth / 2 - 0.04);
      floorGroup.add(railing);

      // Left architectural floor marker plaque
      const signTex = track(createFloorSignTexture(fl.floor));
      const plaque = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.18, 0.44, 0.12)),
        track(
          new THREE.MeshStandardMaterial({
            map: signTex,
            roughness: 0.35,
            emissive: new THREE.Color("#0284c7"),
            emissiveIntensity: lighting === "night" ? 0.35 : 0.08,
          }),
        ),
      );
      plaque.position.set(-buildingWidth / 2 + 0.65, 0.42, slabDepth / 2 + 0.04);
      floorGroup.add(plaque);

      // Room units centered across the floor
      const units = fl.units;
      const totalRowWidth = units.length * ROOM_WIDTH + Math.max(0, units.length - 1) * ROOM_GAP;
      const startX = -totalRowWidth / 2 + ROOM_WIDTH / 2;

      units.forEach((unit, uIdx) => {
        const isDimmed = activeFilter !== null && unit.state !== activeFilter;
        const isSelected = selectedUnitId === unit.unit_id;
        const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;

        const roomGroup = new THREE.Group();
        const rx = startX + uIdx * (ROOM_WIDTH + ROOM_GAP);
        const baseZ = 0.65;
        roomGroup.position.set(rx, ROOM_HEIGHT / 2 + 0.14, baseZ);

        const frontTex = track(createRoomFrontTexture(unit, lighting, isDimmed, isSelected));

        const sideMat = track(
          new THREE.MeshStandardMaterial({
            color: isDimmed ? "#475569" : palette.hex,
            roughness: 0.38,
            metalness: 0.18,
            transparent: isDimmed,
            opacity: isDimmed ? 0.28 : 0.96,
            emissive: new THREE.Color(isDimmed ? "#000000" : palette.emissive),
            emissiveIntensity: isDimmed
              ? 0
              : unit.state === "alert"
                ? 0.55
                : lighting === "night"
                  ? 0.42
                  : 0.14,
          }),
        );

        const frontMat = track(
          new THREE.MeshStandardMaterial({
            map: frontTex,
            roughness: 0.22,
            metalness: 0.12,
            transparent: isDimmed,
            opacity: isDimmed ? 0.32 : 1,
            emissive: new THREE.Color(isDimmed ? "#000000" : palette.emissive),
            emissiveIntensity: isDimmed
              ? 0
              : isSelected
                ? 0.4
                : unit.state === "alert"
                  ? 0.45
                  : lighting === "night"
                    ? 0.32
                    : 0.08,
          }),
        );

        const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
        const roomBox = new THREE.Mesh(
          track(new THREE.BoxGeometry(ROOM_WIDTH, ROOM_HEIGHT, ROOM_DEPTH)),
          materials,
        );
        roomBox.castShadow = !isDimmed;
        roomBox.receiveShadow = true;
        roomBox.userData = { unitId: unit.unit_id };
        roomGroup.add(roomBox);

        // Animated alert beacon ring above alert rooms
        let beacon: THREE.Mesh | undefined;
        if (unit.state === "alert" && !isDimmed) {
          beacon = new THREE.Mesh(
            track(new THREE.TorusGeometry(0.28, 0.06, 12, 24)),
            track(
              new THREE.MeshStandardMaterial({
                color: "#ef4444",
                emissive: new THREE.Color("#ef4444"),
                emissiveIntensity: 1.5,
              }),
            ),
          );
          beacon.rotation.x = Math.PI / 2;
          beacon.position.set(ROOM_WIDTH / 2 - 0.25, ROOM_HEIGHT / 2 + 0.18, ROOM_DEPTH / 2 + 0.1);
          roomGroup.add(beacon);
        }

        floorGroup.add(roomGroup);
        roomRecords.push({
          unit,
          group: roomGroup,
          hitMesh: roomBox,
          baseZ,
          beacon,
        });
        hitMeshes.push(roomBox);
      });

      scene.add(floorGroup);
      floorRecords.push({
        floor: fl.floor,
        levelIndex,
        group: floorGroup,
        baseY,
      });
    });

    // ── ARCHITECTURAL ROOFTOP & ILLUMINATED HOTEL RADU SIGN ──
    const roofGroup = new THREE.Group();
    const roofBaseY = sortedFloorsAsc.length * FLOOR_HEIGHT + 0.15;
    roofGroup.position.set(0, roofBaseY, 0);

    const roofSlab = new THREE.Mesh(
      track(new THREE.BoxGeometry(buildingWidth + 0.5, 0.32, 5.0)),
      slabMat,
    );
    roofSlab.position.set(0, 0, 0.1);
    roofSlab.castShadow = true;
    roofGroup.add(roofSlab);

    // Coastal rooftop pergola beams
    const pergolaMat = track(
      new THREE.MeshStandardMaterial({ color: "#0f2950", roughness: 0.45, metalness: 0.35 }),
    );
    for (let i = -3; i <= 3; i++) {
      const beam = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.14, 0.14, 3.6)),
        pergolaMat,
      );
      beam.position.set((i / 3) * (buildingWidth * 0.38), 0.72, -0.2);
      roofGroup.add(beam);
    }

    // Illuminated rooftop sign
    const signW = Math.min(buildingWidth * 0.72, 7.6);
    const rooftopSignTex = track(createRooftopSignTexture());
    const signMesh = new THREE.Mesh(
      track(new THREE.BoxGeometry(signW, 1.25, 0.22)),
      track(
        new THREE.MeshStandardMaterial({
          map: rooftopSignTex,
          roughness: 0.25,
          emissive: new THREE.Color("#38bdf8"),
          emissiveIntensity: lighting === "night" ? 0.55 : 0.18,
        }),
      ),
    );
    signMesh.position.set(0, 0.92, 1.9);
    signMesh.castShadow = true;
    roofGroup.add(signMesh);

    scene.add(roofGroup);

    // ── POINTER RAYCASTING (HOVER + CLICK) ──
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredUnitId: string | null = null;
    let pointerDownPos: { x: number; y: number } | null = null;

    const getHitRecord = (clientX: number, clientY: number): RoomMeshRecord | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length === 0) return null;
      const uid = hits[0].object.userData.unitId as string | undefined;
      return roomRecords.find((r) => r.unit.unit_id === uid) ?? null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const hit = getHitRecord(e.clientX, e.clientY);
      if (hit) {
        hoveredUnitId = hit.unit.unit_id;
        renderer.domElement.style.cursor = "pointer";
        const rect = container.getBoundingClientRect();
        setHovered({
          unit: hit.unit,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        hoveredUnitId = null;
        renderer.domElement.style.cursor = "grab";
        setHovered(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      cameraCommandRef.current = null;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      pointerDownPos = null;
      if (Math.hypot(dx, dy) > 6) return;
      const hit = getHitRecord(e.clientX, e.clientY);
      if (hit) {
        onSelectUnitRef.current(hit.unit);
      }
    };

    const onPointerLeave = () => {
      hoveredUnitId = null;
      setHovered(null);
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    // ── RESPONSIVE RESIZE OBSERVER ──
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // ── ANIMATION LOOP ──
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle pool water animation
      if (!prefersReducedMotion) {
        poolWaterTex.offset.x = t * 0.035;
        poolWaterTex.offset.y = Math.sin(t * 0.4) * 0.04;
      }

      // Auto-orbit when enabled
      controls.autoRotate = autoRotateRef.current && !prefersReducedMotion;
      controls.autoRotateSpeed = 0.85;

      // Smooth camera preset glide
      if (cameraCommandRef.current) {
        const { pos, target } = cameraCommandRef.current;
        camera.position.lerp(pos, 0.08);
        controls.target.lerp(target, 0.08);
        if (camera.position.distanceTo(pos) < 0.08 && controls.target.distanceTo(target) < 0.08) {
          cameraCommandRef.current = null;
        }
      }

      // Smooth exploded-floors & floor-isolation vertical animation
      const isExploded = explodedRef.current;
      const isoFloor = isolatedFloorRef.current;
      const isoIdx =
        isoFloor !== null
          ? floorRecords.findIndex((f) => f.floor === isoFloor)
          : -1;

      for (const fr of floorRecords) {
        let targetY = fr.baseY;
        if (isExploded) {
          targetY += fr.levelIndex * 1.45;
        }
        if (isoIdx >= 0 && fr.levelIndex > isoIdx) {
          targetY += 11 + (fr.levelIndex - isoIdx) * 1.6;
        }
        fr.group.position.y += (targetY - fr.group.position.y) * 0.1;
        fr.group.visible = isoIdx < 0 || fr.levelIndex <= isoIdx || fr.group.position.y < targetY - 1.2;
      }

      // Animate roof accordingly
      let roofTargetY = roofBaseY;
      if (isExploded) roofTargetY += floorRecords.length * 1.45;
      if (isoIdx >= 0) roofTargetY += 14;
      roofGroup.position.y += (roofTargetY - roofGroup.position.y) * 0.1;
      roofGroup.visible = isoIdx < 0;

      // Hover slide-out + pulsing alert beacons
      for (const rec of roomRecords) {
        const isHov = hoveredUnitId === rec.unit.unit_id;
        const isSel = selectedUnitId === rec.unit.unit_id;
        const targetZ = rec.baseZ + (isHov ? 0.36 : isSel ? 0.22 : 0);
        rec.group.position.z += (targetZ - rec.group.position.z) * 0.16;

        if (rec.beacon && !prefersReducedMotion) {
          const pulse = 1 + Math.sin(t * 4.2) * 0.22;
          rec.beacon.scale.setScalar(pulse);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      controls.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    sortedFloorsAsc,
    activeFilter,
    selectedUnitId,
    lighting,
    buildingWidth,
    buildingHeight,
    webglError,
  ]);

  if (webglError) {
    return (
      <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 px-5 py-4 text-[13px] font-semibold text-[#0f2950]">
        Vizualizarea 3D WebGL nu este disponibilă pe acest dispozitiv. Poți folosi harta 2D de mai jos.
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[26px] border border-[#163661]/35 shadow-[0_24px_60px_-24px_rgba(6,22,48,0.55)] select-none ${
        tall ? "h-[560px] sm:h-[680px]" : "h-[430px] sm:h-[540px]"
      }`}
      style={{ background: LIGHTING_BACKGROUNDS[lighting] }}
      aria-label="Model 3D interactiv Hotel Radu"
    >
      {/* WebGL Canvas Mount */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Top-Left HUD: Title & Interaction Hint */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 sm:left-5 sm:top-5 flex flex-col gap-1.5 max-w-[270px]">
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-[#071a38]/75 px-3 py-1.5 backdrop-blur-md text-white shadow-sm">
          <Box size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">
            Digital Twin 3D · Live
          </span>
        </div>
        <span className="hidden sm:inline-block rounded-lg bg-[#071a38]/55 px-2.5 py-1 text-[11px] font-medium text-sky-100/90 backdrop-blur-sm">
          Trage pentru rotire 360° · Scroll zoom · Click pe cameră
        </span>
      </div>

      {/* Top-Right HUD: Atmosphere & Exploded View Controls */}
      <div className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 flex flex-wrap items-center justify-end gap-1.5 max-w-[65%]">
        <div
          className="inline-flex items-center rounded-xl border border-white/20 bg-[#071a38]/75 p-1 backdrop-blur-md"
          role="group"
          aria-label="Iluminare scenă 3D"
        >
          {(
            [
              { key: "day", label: "Zi", icon: Sun },
              { key: "sunset", label: "Apus", icon: Sunrise },
              { key: "night", label: "Noapte", icon: Moon },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = lighting === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setLighting(item.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition cursor-pointer border-none ${
                  active
                    ? "bg-sky-400 text-[#05142d] shadow-xs"
                    : "bg-transparent text-sky-100 hover:bg-white/10"
                }`}
              >
                <Icon size={13} aria-hidden="true" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          aria-pressed={exploded}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] font-bold backdrop-blur-md transition cursor-pointer ${
            exploded
              ? "border-sky-300 bg-sky-400 text-[#05142d]"
              : "border-white/20 bg-[#071a38]/75 text-white hover:bg-[#0c264f]/90"
          }`}
        >
          <Layers size={13} aria-hidden="true" />
          <span className="hidden md:inline">Separă etajele</span>
        </button>

        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          aria-pressed={autoRotate}
          aria-label={autoRotate ? "Oprește auto-rotirea" : "Pornește auto-rotirea"}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] font-bold backdrop-blur-md transition cursor-pointer ${
            autoRotate
              ? "border-emerald-300 bg-emerald-400 text-[#05142d]"
              : "border-white/20 bg-[#071a38]/75 text-white hover:bg-[#0c264f]/90"
          }`}
        >
          {autoRotate ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          <span className="hidden md:inline">Auto-rotire</span>
        </button>
      </div>

      {/* Bottom-Left HUD: Floor Isolator Pills */}
      <div className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 flex flex-wrap items-center gap-1.5 max-w-[64%]">
        <button
          type="button"
          onClick={() => focusFloor(null)}
          aria-pressed={isolatedFloor === null}
          className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition cursor-pointer ${
            isolatedFloor === null
              ? "border-sky-300 bg-white text-[#0f2950]"
              : "border-white/20 bg-[#071a38]/75 text-sky-100 hover:bg-[#0c264f]/90"
          }`}
        >
          Toate ({sortedFloorsAsc.length})
        </button>
        {sortedFloorsDesc.slice(0, 7).map((fl) => {
          const active = isolatedFloor === fl.floor;
          return (
            <button
              key={fl.floor}
              type="button"
              onClick={() => focusFloor(active ? null : fl.floor)}
              aria-pressed={active}
              aria-label={`Izolează ${floorLabel(fl.floor)}`}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition cursor-pointer ${
                active
                  ? "border-sky-300 bg-sky-400 text-[#05142d]"
                  : "border-white/20 bg-[#071a38]/75 text-sky-100 hover:bg-[#0c264f]/90"
              }`}
            >
              {fl.floor === 0 ? "P" : `Et. ${fl.floor}`}
            </button>
          );
        })}
      </div>

      {/* Bottom-Right HUD: Camera Presets */}
      <div className="hidden sm:flex absolute bottom-5 right-5 items-center gap-1.5 rounded-xl border border-white/20 bg-[#071a38]/75 p-1 backdrop-blur-md">
        <button
          type="button"
          onClick={() => applyCameraPreset("isometric")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          <Compass size={12} aria-hidden="true" />
          Izometric
        </button>
        <button
          type="button"
          onClick={() => applyCameraPreset("front")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          <Eye size={12} aria-hidden="true" />
          Fațadă
        </button>
        <button
          type="button"
          onClick={() => applyCameraPreset("top")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          De sus
        </button>
        <button
          type="button"
          onClick={() => {
            setExploded(false);
            setIsolatedFloor(null);
            applyCameraPreset("isometric");
          }}
          aria-label="Resetează camera 3D"
          className="inline-flex items-center justify-center rounded-lg bg-transparent border-none p-1.5 text-sky-200 hover:bg-white/15 cursor-pointer"
        >
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>

      {/* Floating Glass Hover Tooltip */}
      {hovered && (
        <div
          className="pointer-events-none absolute z-20 w-60 rounded-2xl border border-white/25 bg-[#071a38]/92 p-3 text-white shadow-2xl backdrop-blur-xl"
          style={{
            left: Math.min(Math.max(12, hovered.x + 16), 540),
            top: Math.max(64, hovered.y - 24),
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[16px] font-extrabold tracking-tight">
              Camera {hovered.unit.unit_number}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                STATE_CONFIG[hovered.unit.state]?.badgeCls ?? "bg-sky-600 text-white"
              }`}
            >
              {STATE_CONFIG[hovered.unit.state]?.label ?? hovered.unit.state}
            </span>
          </div>
          <p className="mt-1 mb-0 truncate text-[12px] text-sky-100/85">
            {hovered.unit.room_title}
          </p>
          {hovered.unit.guest_name && (
            <p className="mt-1 mb-0 truncate text-[12px] font-semibold text-white">
              Oaspete: {hovered.unit.guest_name}
            </p>
          )}
          {(hovered.unit.tickets.length > 0 || hovered.unit.complaints.length > 0) && (
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
              {hovered.unit.tickets.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/25 px-2 py-0.5 text-amber-200">
                  <Wrench size={11} />
                  {hovered.unit.tickets.length} tichet(e)
                </span>
              )}
              {hovered.unit.complaints.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/25 px-2 py-0.5 text-rose-200">
                  <AlertTriangle size={11} />
                  {hovered.unit.complaints.length} sesizări
                </span>
              )}
            </div>
          )}
          <span className="mt-2 block text-[10.5px] font-semibold text-sky-300">
            Click pentru detalii &amp; recomandare AI →
          </span>
        </div>
      )}
    </div>
  );
}
