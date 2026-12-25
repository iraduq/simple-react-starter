import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {
  AlertTriangle,
  Box,
  Compass,
  Eye,
  Layers,
  Moon,
  Pause,
  Play,
  Radar,
  RotateCcw,
  Sun,
  Sunrise,
  Waves,
  Wrench,
} from "lucide-react";
import {
  floorLabel,
  STATE_CONFIG,
  type HotelMapFloor,
  type HotelMapUnit,
  type HotelUnitState,
} from "./types";
import { STATE_3D_COLORS, type SceneLightingMode } from "./hotel3dTextures";
import {
  createAlertBeacon,
  createAmbientEffects,
  createBalconyStatusPanel,
  sanitizeUnitTitle,
  type AlertBeaconActor,
  type AmbientEffectsBundle,
} from "./hotel3dEffects";

const LegacyBuilding3D = lazy(() => import("./HotelBuilding3D"));

export interface HotelBuildingModelProps {
  floors: HotelMapFloor[];
  activeFilter: HotelUnitState | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: HotelMapUnit) => void;
  tall?: boolean;
}

type CameraPreset = "isometric" | "front" | "pool" | "top";

const MODEL_URL = "/models/hotel_radu.glb";
const MODEL_TOTAL_FLOORS = 23; // modelul glb conține floor_01..floor_23; afișăm doar etajele reale!
const MAX_DISPLAY_FLOORS = 6; // Hotel Radu Eforie Nord: clădire boutique de litoral (5–6 etaje)
const ROOMS_PER_FLOOR = 36;
const FLOOR_HEIGHT = 3;
const GROUND_HEIGHT = 5;
const EXPLODE_GAP = 3.4;

const LIGHTING_BACKGROUNDS: Record<SceneLightingMode, string> = {
  sunset: "linear-gradient(180deg, #091733 0%, #193766 44%, #c96e52 84%, #f2b483 100%)",
  day: "linear-gradient(180deg, #0284c7 0%, #38bdf8 48%, #bae6fd 100%)",
  night: "linear-gradient(180deg, #020617 0%, #071733 55%, #0f2950 100%)",
};

interface LightingSetup {
  fog: string;
  fogDensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sun: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  exposure: number;
  glow: number;
  starOpacity: number;
  fireflyOpacity: number;
  orbColor: string;
  haloColor: string;
  orbPos: [number, number, number];
}

const LIGHTING: Record<SceneLightingMode, LightingSetup> = {
  day: {
    fog: "#bae6fd",
    fogDensity: 0.0014,
    hemiSky: "#e0f2fe",
    hemiGround: "#dfd2b4",
    hemiIntensity: 1.2,
    sun: "#fff7e3",
    sunIntensity: 2.5,
    sunPosition: [55, 95, 75],
    exposure: 1.04,
    glow: 0.12,
    starOpacity: 0,
    fireflyOpacity: 0,
    orbColor: "#fffbeb",
    haloColor: "#fde68a",
    orbPos: [95, 115, -140],
  },
  sunset: {
    fog: "#2e4871",
    fogDensity: 0.0019,
    hemiSky: "#c4d2ed",
    hemiGround: "#3b4f73",
    hemiIntensity: 1.05,
    sun: "#ffbc82",
    sunIntensity: 1.9,
    sunPosition: [-95, 28, 68],
    exposure: 1.08,
    glow: 0.72,
    starOpacity: 0.35,
    fireflyOpacity: 0.22,
    orbColor: "#ffd29d",
    haloColor: "#f97316",
    orbPos: [-110, 42, -135],
  },
  night: {
    fog: "#061530",
    fogDensity: 0.0022,
    hemiSky: "#2a4685",
    hemiGround: "#05101f",
    hemiIntensity: 0.62,
    sun: "#8ab4ff",
    sunIntensity: 0.75,
    sunPosition: [-50, 75, -35],
    exposure: 1.18,
    glow: 1.15,
    starOpacity: 0.92,
    fireflyOpacity: 0.75,
    orbColor: "#e2e8f0",
    haloColor: "#60a5fa",
    orbPos: [-85, 92, -140],
  },
};

interface RoomNode {
  unit: HotelMapUnit | null;
  group: THREE.Object3D;
  body: THREE.Mesh;
  glass: THREE.Mesh | null;
  light: THREE.Mesh | null;
  floorIndex: number;
  outward: 1 | -1;
  baseColor: THREE.Color;
  popped: number;
  balconyPanel: THREE.Mesh | null;
}

interface ModelRefs {
  scene: THREE.Object3D;
  rooms: RoomNode[];
  byUnitId: Map<string, RoomNode>;
  floorGroups: Map<number, { group: THREE.Object3D; baseY: number }>;
  palms: { obj: THREE.Object3D; phase: number; baseRotX: number; baseRotZ: number }[];
  cornerVerticals: THREE.Object3D[];
  glowMaterials: { material: THREE.MeshStandardMaterial; max: number; kind: string }[];
  beaconsGroup: THREE.Group;
  beacons: AlertBeaconActor[];
  effects: AmbientEffectsBundle;
  setCamera: (preset: CameraPreset | { floorIndex: number } | { unitId: string }) => void;
  triggerScan: () => void;
  selection: THREE.LineSegments;
  selectionRing: THREE.Mesh;
}

function skipHeavyModel(): boolean {
  if (typeof navigator === "undefined") return false;
  return navigator.webdriver === true && window.localStorage.getItem("hotel_glb_e2e") !== "1";
}

function hasWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  if (skipHeavyModel()) return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function asStandard(material: THREE.Material | THREE.Material[]): THREE.MeshStandardMaterial | null {
  const single = Array.isArray(material) ? material[0] : material;
  return single instanceof THREE.MeshStandardMaterial ? single : null;
}

let modelPromise: Promise<THREE.Group> | null = null;

function loadModel(): Promise<THREE.Group> {
  if (!modelPromise) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    modelPromise = loader
      .loadAsync(MODEL_URL)
      .then((gltf) => gltf.scene)
      .catch((error: unknown) => {
        modelPromise = null;
        throw error;
      });
  }
  return modelPromise;
}

function roomNodeName(floor: number, slot: number): string {
  return `room_${String(floor).padStart(2, "0")}${String(slot).padStart(2, "0")}`;
}

function numericUnitKey(unit: HotelMapUnit): number {
  const digits = unit.unit_number.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function disposeBalconyPanel(panel: THREE.Mesh) {
  panel.geometry.dispose();
  const mat = panel.material;
  if (mat instanceof THREE.MeshBasicMaterial) {
    mat.map?.dispose();
    mat.dispose();
  }
  panel.parent?.remove(panel);
}

function disposeBeacon(b: AlertBeaconActor) {
  b.diamond.geometry.dispose();
  (b.diamond.material as THREE.Material).dispose();
  b.ring.geometry.dispose();
  b.ringMat.dispose();
  b.group.parent?.remove(b.group);
}

function applyRoomStates(
  model: ModelRefs,
  placement: { floor: number; slot: number; unit: HotelMapUnit }[],
  activeFilter: HotelUnitState | null,
  selectedUnitId: string | null,
  lighting: SceneLightingMode,
  hitTargets: THREE.Mesh[],
  bodyToRoom: Map<string, RoomNode>,
): void {
  const glow = LIGHTING[lighting].glow;
  const bySlot = new Map<string, HotelMapUnit>();
  for (const p of placement) bySlot.set(roomNodeName(p.floor, p.slot), p.unit);

  // Curăță vechile beacone de alertă și vechile panouri de balcon din raycaster
  for (const old of model.beacons) disposeBeacon(old);
  model.beacons = [];
  model.byUnitId.clear();

  for (const room of model.rooms) {
    if (room.balconyPanel) {
      const idx = hitTargets.indexOf(room.balconyPanel);
      if (idx !== -1) hitTargets.splice(idx, 1);
      bodyToRoom.delete(room.balconyPanel.uuid);
      disposeBalconyPanel(room.balconyPanel);
      room.balconyPanel = null;
    }

    const unit = bySlot.get(room.group.name) ?? null;
    room.unit = unit;
    if (unit) model.byUnitId.set(unit.unit_id, room);

    const body = asStandard(room.body.material);
    const glass = room.glass ? asStandard(room.glass.material) : null;
    const light = room.light ? asStandard(room.light.material) : null;
    const dimmed = Boolean(activeFilter && (!unit || unit.state !== activeFilter));

    if (body) {
      body.transparent = dimmed;
      body.opacity = dimmed ? 0.14 : 1;
      body.depthWrite = !dimmed;
      if (unit) {
        const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
        const strength =
          unit.state === "free" ? 0.55 : unit.state === "occupied" ? 0.72 : 0.92;
        body.color.copy(room.baseColor).lerp(new THREE.Color(palette.hex), strength);
        body.emissive.set(palette.emissive);
        body.emissiveIntensity =
          unit.state === "alert"
            ? 1.0
            : unit.state === "cleaning"
              ? 0.48
              : unit.state === "occupied"
                ? 0.42
                : 0.28;
      } else {
        body.color.copy(room.baseColor).lerp(new THREE.Color("#e2e8f0"), 0.22);
        body.emissive.set("#000000");
        body.emissiveIntensity = 0;
      }
    }
    if (glass) {
      glass.transparent = true;
      glass.opacity = dimmed ? 0.1 : Math.max(glass.opacity, 0.38);
    }
    if (light) {
      light.emissiveIntensity = unit?.occupied ? 2.6 * Math.max(0.35, glow) : 0.2 * glow;
    }

    // Panou luminos de balcon (chiar în fața balustradei, la world Z ±8.25!) + click direct pe el
    if (unit) {
      const isSelected = unit.unit_id === selectedUnitId;
      const panel = createBalconyStatusPanel(unit, dimmed, isSelected);
      // room_XXYY se află la local z=3.8 (față) sau -4.45 (spate); balustrada e la world z = ±8.0
      const panelLocalZ = room.outward === 1 ? 4.35 : -3.75;
      panel.position.set(0.05, 1.38, panelLocalZ);
      if (room.outward === -1) panel.rotation.y = Math.PI;
      room.group.add(panel);
      room.balconyPanel = panel;
      hitTargets.push(panel);
      bodyToRoom.set(panel.uuid, room);

      if (!dimmed && (unit.state === "alert" || unit.state === "cleaning")) {
        const colorHex = unit.state === "alert" ? "#ef4444" : "#f59e0b";
        const beacon = createAlertBeacon(unit.unit_id, colorHex);
        model.beaconsGroup.add(beacon.group);
        model.beacons.push(beacon);
      }
    }
  }
}

export default function HotelBuildingModel(props: HotelBuildingModelProps) {
  const { floors, activeFilter, selectedUnitId, onSelectUnit, tall = false } = props;
  const mountRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<ModelRefs | null>(null);
  const hitTargetsRef = useRef<THREE.Mesh[]>([]);
  const bodyToRoomRef = useRef<Map<string, RoomNode>>(new Map());
  const [lighting, setLighting] = useState<SceneLightingMode>("sunset");
  const [exploded, setExploded] = useState(false);
  const [droneTour, setDroneTour] = useState(false);
  const [isolatedFloor, setIsolatedFloor] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ unit: HotelMapUnit; x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [webglError] = useState<boolean>(() => !hasWebGLSupport());

  // Filtrăm etajele reale (ignorând eventualele etaje de test aberante gen 23 pentru înălțimea clădirii)
  const { activeFloorCount, realFloorsAsc, realFloorsDesc, placement } = useMemo(() => {
    const asc = [...floors].sort((a, b) => a.floor - b.floor);
    const realistic = asc.filter((f) => f.floor >= 1 && f.floor <= MAX_DISPLAY_FLOORS);
    const maxRealistic = realistic.reduce((m, f) => Math.max(m, f.floor), 0);
    const count = Math.min(MAX_DISPLAY_FLOORS, Math.max(5, maxRealistic));

    // Unitățile de pe etaje reale se așază pe fațada spre mare (sloturi distribuite frumos în centru)
    const out: { floor: number; slot: number; unit: HotelMapUnit }[] = [];
    const usedPerFloor = new Map<number, number>();

    const placeFloorUnits = (targetFloor: number, units: HotelMapUnit[]) => {
      const sorted = [...units].sort((a, b) => numericUnitKey(a) - numericUnitKey(b));
      const already = usedPerFloor.get(targetFloor) ?? 0;
      const totalOnFloor = Math.min(ROOMS_PER_FLOOR, already + sorted.length);
      // Centrăm frumos camerele pe fațada din față (sloturile 1..18) ca să arate simetric și elegant!
      const frontStart =
        already === 0 && sorted.length <= 18
          ? Math.max(1, Math.floor((18 - sorted.length) / 2) + 1)
          : already + 1;

      sorted.slice(0, ROOMS_PER_FLOOR - already).forEach((unit, idx) => {
        const slot = Math.min(ROOMS_PER_FLOOR, frontStart + idx);
        out.push({ floor: targetFloor, slot, unit });
      });
      usedPerFloor.set(targetFloor, totalOnFloor);
    };

    for (const fl of asc) {
      if (fl.floor >= 1 && fl.floor <= count) {
        placeFloorUnits(fl.floor, fl.units);
      }
    }
    // Eventuale unități de pe etaje parter (0) sau test (>6) nu lungesc clădirea la 23 etaje — le mapăm discret pe etajul 1 / ultimul etaj
    for (const fl of asc) {
      if (fl.floor === 0) {
        placeFloorUnits(1, fl.units);
      } else if (fl.floor > count) {
        placeFloorUnits(count, fl.units);
      }
    }

    const displayFloors = realistic.length > 0 ? realistic : asc.slice(0, count);
    return {
      activeFloorCount: count,
      realFloorsAsc: displayFloors,
      realFloorsDesc: [...displayFloors].reverse(),
      placement: out,
    };
  }, [floors]);

  const activeFloorCountRef = useRef(activeFloorCount);
  useEffect(() => {
    activeFloorCountRef.current = activeFloorCount;
  }, [activeFloorCount]);

  const live = useRef({
    exploded,
    droneTour,
    isolatedFloor,
    lighting,
    activeFilter,
    selectedUnitId,
    onSelectUnit,
    activeFloorCount,
  });
  useEffect(() => {
    live.current = {
      exploded,
      droneTour,
      isolatedFloor,
      lighting,
      activeFilter,
      selectedUnitId,
      onSelectUnit,
      activeFloorCount,
    };
  }, [exploded, droneTour, isolatedFloor, lighting, activeFilter, selectedUnitId, onSelectUnit, activeFloorCount]);

  const setCamera = useCallback((preset: CameraPreset | { floorIndex: number } | { unitId: string }) => {
    setDroneTour(false);
    modelRef.current?.setCamera(preset);
  }, []);

  const focusFloor = (floorNum: number | null) => {
    setIsolatedFloor(floorNum);
    setDroneTour(false);
    if (floorNum === null) setCamera("isometric");
    else setCamera({ floorIndex: Math.min(activeFloorCount, Math.max(1, floorNum)) });
  };

  // Când se selectează o cameră, zboară camera 3D elegant spre ea
  useEffect(() => {
    if (selectedUnitId && modelRef.current && status === "ready") {
      modelRef.current.setCamera({ unitId: selectedUnitId });
    }
  }, [selectedUnitId, status]);

  // ── Scena Three.js: creată o singură dată ──
  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglError) return;
    let disposed = false;
    let rafId = 0;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      void Promise.resolve().then(() => setStatus("failed"));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 560);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING[live.current.lighting].exposure;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const floorCount = activeFloorCountRef.current;
    const towerTopY = GROUND_HEIGHT + floorCount * FLOOR_HEIGHT + 6; // +3 floor_24 +3 roof
    const towerCenterY = GROUND_HEIGHT + (floorCount * FLOOR_HEIGHT) * 0.55;

    const scene = new THREE.Scene();
    const initLight = LIGHTING[live.current.lighting];
    const fog = new THREE.FogExp2(initLight.fog, initLight.fogDensity);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 800) / (container.clientHeight || 560),
      0.5,
      900,
    );
    // Poziție dramatică de intrare dinspre Marea Neagră → zboară spre unghiul izometric!
    camera.position.set(105, 58, 128);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.target.set(0, towerCenterY, 6);
    controls.minDistance = 18;
    controls.maxDistance = 195;
    controls.maxPolarAngle = Math.PI * 0.485;

    const hemi = new THREE.HemisphereLight(initLight.hemiSky, initLight.hemiGround, initLight.hemiIntensity);
    const sun = new THREE.DirectionalLight(initLight.sun, initLight.sunIntensity);
    sun.position.set(...initLight.sunPosition);
    const rimLight = new THREE.DirectionalLight("#38bdf8", 0.55);
    rimLight.position.set(45, 32, -65);
    scene.add(hemi, sun, rimLight);

    // Cadru holografic de selecție + inel rotativ
    const selection = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.25, 3.25, 4.5)),
      new THREE.LineBasicMaterial({ color: "#38bdf8" }),
    );
    selection.visible = false;
    scene.add(selection);

    const selectionRingGeo = new THREE.RingGeometry(1.75, 2.05, 32);
    const selectionRingMat = new THREE.MeshBasicMaterial({
      color: "#7dd3fc",
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat);
    selectionRing.visible = false;
    scene.add(selectionRing);

    const beaconsGroup = new THREE.Group();
    scene.add(beaconsGroup);

    // Efecte ambientale marine + pescăruși + nori + stele + valuri + plan de scanare
    const effects = createAmbientEffects(towerTopY);
    scene.add(effects.root);

    let cameraCommand: { pos: THREE.Vector3; target: THREE.Vector3 } | null = {
      pos: new THREE.Vector3(44, 24, 62),
      target: new THREE.Vector3(0, towerCenterY, 6),
    };

    let model: ModelRefs | null = null;
    const tmpVec = new THREE.Vector3();

    const presets = (preset: CameraPreset | { floorIndex: number } | { unitId: string }) => {
      const fc = live.current.activeFloorCount;
      const centerY = GROUND_HEIGHT + fc * FLOOR_HEIGHT * 0.55;
      if (typeof preset === "object" && "unitId" in preset) {
        const room = model?.byUnitId.get(preset.unitId);
        if (room) {
          room.group.getWorldPosition(tmpVec);
          cameraCommand = {
            pos: new THREE.Vector3(tmpVec.x + room.outward * 14, tmpVec.y + 8, tmpVec.z + room.outward * 26),
            target: new THREE.Vector3(tmpVec.x, tmpVec.y + 1.4, tmpVec.z),
          };
        }
        return;
      }
      if (typeof preset === "object") {
        const y =
          GROUND_HEIGHT +
          (preset.floorIndex - 0.5) * FLOOR_HEIGHT +
          (live.current.exploded ? preset.floorIndex * EXPLODE_GAP : 0);
        cameraCommand = { pos: new THREE.Vector3(34, y + 10, 56), target: new THREE.Vector3(0, y, 2) };
      } else if (preset === "front") {
        cameraCommand = { pos: new THREE.Vector3(0, centerY + 3, 76), target: new THREE.Vector3(0, centerY, 4) };
      } else if (preset === "pool") {
        cameraCommand = { pos: new THREE.Vector3(30, 16, 78), target: new THREE.Vector3(0, 6, 34) };
      } else if (preset === "top") {
        cameraCommand = { pos: new THREE.Vector3(0, 108, 42), target: new THREE.Vector3(0, 6, 18) };
      } else {
        cameraCommand = { pos: new THREE.Vector3(44, 24, 62), target: new THREE.Vector3(0, centerY, 6) };
      }
    };

    // Stări interpolate pentru tranziții fluide Zi ↔ Apus ↔ Noapte
    const curFogColor = new THREE.Color(initLight.fog);
    const curHemiSky = new THREE.Color(initLight.hemiSky);
    const curHemiGround = new THREE.Color(initLight.hemiGround);
    const curSunColor = new THREE.Color(initLight.sun);
    const curSunPos = new THREE.Vector3(...initLight.sunPosition);
    const curOrbPos = new THREE.Vector3(...initLight.orbPos);
    const curOrbColor = new THREE.Color(initLight.orbColor);
    const curHaloColor = new THREE.Color(initLight.haloColor);
    let curGlow = initLight.glow;

    const targetColor = new THREE.Color();
    const targetVec = new THREE.Vector3();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitTargets: THREE.Mesh[] = [];
    const bodyToRoom = new Map<string, RoomNode>();
    hitTargetsRef.current = hitTargets;
    bodyToRoomRef.current = bodyToRoom;
    let hoveredRoom: RoomNode | null = null;
    let downAt: { x: number; y: number } | null = null;

    const pick = (clientX: number, clientY: number): RoomNode | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(hitTargets, false)[0];
      return hit ? bodyToRoom.get(hit.object.uuid) ?? null : null;
    };

    const onMove = (e: PointerEvent) => {
      const room = pick(e.clientX, e.clientY);
      hoveredRoom = room && room.unit ? room : null;
      if (hoveredRoom?.unit) {
        const rect = container.getBoundingClientRect();
        renderer.domElement.style.cursor = "pointer";
        setHovered({ unit: hoveredRoom.unit, x: e.clientX - rect.left, y: e.clientY - rect.top });
      } else {
        renderer.domElement.style.cursor = "grab";
        setHovered(null);
      }
    };
    const onDown = (e: PointerEvent) => {
      downAt = { x: e.clientX, y: e.clientY };
      cameraCommand = null;
    };
    const onUp = (e: PointerEvent) => {
      if (!downAt) return;
      const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
      downAt = null;
      if (moved > 6) return;
      const room = pick(e.clientX, e.clientY);
      if (room?.unit) live.current.onSelectUnit(room.unit);
    };
    const onLeave = () => {
      hoveredRoom = null;
      setHovered(null);
    };
    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointerleave", onLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let loadedAt = -1;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const state = live.current;
      const cfg = LIGHTING[state.lighting];
      const lerpAlpha = reducedMotion ? 1 : Math.min(1, dt * 4.5);

      // 1. Tranziție lină de iluminare Zi ↔ Apus ↔ Noapte
      curFogColor.lerp(targetColor.set(cfg.fog), lerpAlpha);
      fog.color.copy(curFogColor);
      fog.density += (cfg.fogDensity - fog.density) * lerpAlpha;

      curHemiSky.lerp(targetColor.set(cfg.hemiSky), lerpAlpha);
      curHemiGround.lerp(targetColor.set(cfg.hemiGround), lerpAlpha);
      hemi.color.copy(curHemiSky);
      hemi.groundColor.copy(curHemiGround);
      hemi.intensity += (cfg.hemiIntensity - hemi.intensity) * lerpAlpha;

      curSunColor.lerp(targetColor.set(cfg.sun), lerpAlpha);
      curSunPos.lerp(targetVec.set(...cfg.sunPosition), lerpAlpha);
      sun.color.copy(curSunColor);
      sun.intensity += (cfg.sunIntensity - sun.intensity) * lerpAlpha;
      sun.position.copy(curSunPos);
      renderer.toneMappingExposure += (cfg.exposure - renderer.toneMappingExposure) * lerpAlpha;
      curGlow += (cfg.glow - curGlow) * lerpAlpha;

      // 2. Cameră: Tur Dronă cinematic sau fly-to preset
      if (state.droneTour && !reducedMotion) {
        const angle = t * 0.22;
        const radius = 64 + Math.sin(t * 0.35) * 14;
        const camY = 24 + Math.sin(t * 0.42) * 10;
        camera.position.lerp(
          tmp.set(Math.sin(angle) * radius, camY, Math.cos(angle) * radius + 12),
          0.035,
        );
        controls.target.lerp(
          targetVec.set(0, GROUND_HEIGHT + state.activeFloorCount * FLOOR_HEIGHT * 0.48, 10),
          0.05,
        );
      } else if (cameraCommand) {
        camera.position.lerp(cameraCommand.pos, reducedMotion ? 1 : 0.068);
        controls.target.lerp(cameraCommand.target, reducedMotion ? 1 : 0.085);
        if (camera.position.distanceTo(cameraCommand.pos) < 0.35) cameraCommand = null;
      }
      controls.update();

      // 3. Efecte ambientale (pescăruși, nori, stele, licurici, valuri, soare/lună)
      curOrbPos.lerp(targetVec.set(...cfg.orbPos), lerpAlpha);
      curOrbColor.lerp(targetColor.set(cfg.orbColor), lerpAlpha);
      effects.celestialOrb.position.copy(curOrbPos);
      effects.celestialMat.color.copy(curOrbColor);
      curHaloColor.lerp(targetColor.set(cfg.haloColor), lerpAlpha);
      effects.celestialHaloMat.color.copy(curHaloColor);
      const haloPulse = 1 + Math.sin(t * 1.4) * 0.08;
      effects.celestialHalo.scale.setScalar(haloPulse);

      effects.starsMat.opacity += (cfg.starOpacity - effects.starsMat.opacity) * lerpAlpha;
      effects.stars.visible = effects.starsMat.opacity > 0.02;
      if (!reducedMotion && effects.stars.visible) {
        effects.stars.rotation.y = t * 0.008;
      }

      effects.firefliesMat.opacity +=
        (cfg.fireflyOpacity * (0.7 + 0.3 * Math.sin(t * 2.2)) - effects.firefliesMat.opacity) * lerpAlpha;
      effects.fireflies.visible = effects.firefliesMat.opacity > 0.02;
      if (!reducedMotion && effects.fireflies.visible) {
        effects.fireflies.position.y = Math.sin(t * 1.1) * 0.7;
        effects.fireflies.position.x = Math.cos(t * 0.7) * 0.9;
      }

      if (!reducedMotion) {
        for (const g of effects.gulls) {
          const a = t * g.speed + g.phase;
          const x = Math.cos(a) * g.radiusX;
          const z = Math.sin(a) * g.radiusZ + 18;
          const y = g.baseY + Math.sin(t * 1.4 + g.phase) * 1.3;
          g.group.position.set(x, y, z);
          g.group.rotation.y = -a;
          const flap = Math.sin(t * g.wingSpeed + g.phase) * 0.45;
          g.leftWing.rotation.z = flap;
          g.rightWing.rotation.z = -flap;
        }

        for (const c of effects.clouds) {
          c.group.position.x =
            ((c.baseX + t * c.speed + c.rangeX) % (c.rangeX * 2)) - c.rangeX;
          c.group.position.y += Math.sin(t * 0.5 + c.bobPhase) * 0.004;
        }

        for (const w of effects.waveRings) {
          const cycle = (t * 0.14 + w.phase) % 1;
          w.mesh.position.z = 88 - cycle * 24;
          w.mat.opacity = Math.sin(cycle * Math.PI) * (state.lighting === "night" ? 0.18 : 0.38);
        }
      }

      // 4. Animații pe clădire, etaje, camere, palmieri, piscină și scanare holografică
      if (model) {
        const fc = state.activeFloorCount;
        const sinceLoad = loadedAt >= 0 ? t - loadedAt : 10;

        // Planul de scanare holografică verticală
        const scan = model.effects.scanPlane;
        if (scan.active && !reducedMotion) {
          scan.progress += dt * 0.42;
          const maxY = GROUND_HEIGHT + fc * FLOOR_HEIGHT + (state.exploded ? fc * EXPLODE_GAP : 0) + 6;
          if (scan.progress >= 1) {
            scan.active = false;
            scan.mesh.visible = false;
          } else {
            scan.mesh.visible = true;
            scan.mesh.position.y = scan.progress * maxY;
            const fade = Math.sin(scan.progress * Math.PI);
            scan.material.opacity = fade * 0.35;
            scan.ringMat.opacity = fade * 0.9;
          }
        }

        // Etaje active (1..fc) cu animație cinematografică de asamblare la intrare + separare + izolare
        for (let f = 1; f <= MODEL_TOTAL_FLOORS; f++) {
          const entry = model.floorGroups.get(f);
          if (!entry) continue;
          const withinHotel = f <= fc;
          const iso = state.isolatedFloor;
          entry.group.visible = withinHotel && (iso === null || f === iso);
          if (!withinHotel) continue;

          // Animație cascadă la încărcare
          const delay = f * 0.11;
          const p = reducedMotion ? 1 : Math.min(1, Math.max(0, (sinceLoad - delay) / 0.85));
          const easeOut = 1 - Math.pow(1 - p, 3);
          const introDrop = (1 - easeOut) * (14 + f * 3);

          const lift = state.exploded ? f * EXPLODE_GAP : 0;
          const targetY = entry.baseY + lift + introDrop;
          entry.group.position.y += (targetY - entry.group.position.y) * (reducedMotion ? 1 : 0.14);
        }

        // Parter (floor_00) mereu vizibil
        const ground = model.floorGroups.get(0);
        if (ground) ground.group.visible = true;

        // Etaj tehnic (floor_24) și Acoperiș (roof) așezate LA MILIMETRU peste etajul real de sus!
        const topFloorY = GROUND_HEIGHT + fc * FLOOR_HEIGHT;
        const explodeTop = state.exploded ? (fc + 1) * EXPLODE_GAP : 0;
        const crownDelay = (fc + 1) * 0.11;
        const crownP = reducedMotion ? 1 : Math.min(1, Math.max(0, (sinceLoad - crownDelay) / 0.9));
        const crownEase = 1 - Math.pow(1 - crownP, 3);
        const crownDrop = (1 - crownEase) * 20;

        const techFloor = model.floorGroups.get(MODEL_TOTAL_FLOORS + 1);
        if (techFloor) {
          techFloor.group.visible = state.isolatedFloor === null;
          const targetY = topFloorY + explodeTop + crownDrop;
          techFloor.group.position.y += (targetY - techFloor.group.position.y) * (reducedMotion ? 1 : 0.14);
        }

        const roof = model.scene.getObjectByName("roof");
        if (roof) {
          roof.visible = state.isolatedFloor === null;
          const targetY = topFloorY + 3 + explodeTop + crownDrop;
          roof.position.y += (targetY - roof.position.y) * (reducedMotion ? 1 : 0.14);
        }

        // Coloanele de colț (maxY = 77 în glb) se opresc exact la nivelul acoperișului (topFloorY + 3)
        const desiredColHeight = topFloorY + 3 + explodeTop;
        const colScaleY = Math.max(0.15, desiredColHeight / 77);
        for (const cv of model.cornerVerticals) {
          cv.visible = state.isolatedFloor === null;
          cv.scale.y += (colScaleY - cv.scale.y) * 0.14;
        }

        // Legănare naturală a palmierilor în briza Mării Negre
        if (!reducedMotion) {
          for (const palm of model.palms) {
            palm.obj.rotation.z = palm.baseRotZ + Math.sin(t * 1.35 + palm.phase) * 0.032;
            palm.obj.rotation.x = palm.baseRotX + Math.cos(t * 0.95 + palm.phase) * 0.022;
          }
        }

        // Lumini arhitecturale + far de aviație pe acoperiș + scan wave boost
        for (const g of model.glowMaterials) {
          if (g.kind === "beacon") {
            const blink = Math.pow(Math.max(0, Math.sin(t * 3.4)), 6);
            g.material.emissiveIntensity = 0.35 + blink * 3.2;
          } else if (g.kind === "pool") {
            g.material.emissiveIntensity = g.max * Math.max(0.35, curGlow) * (0.82 + 0.18 * Math.sin(t * 2.1));
          } else {
            const breathe = 0.9 + 0.1 * Math.sin(t * 1.6);
            g.material.emissiveIntensity = g.max * curGlow * breathe;
          }
        }

        // Camere: hover pull-out + puls de alertă + lumină interioară
        const selectedRoom = state.selectedUnitId ? model.byUnitId.get(state.selectedUnitId) : undefined;
        for (const room of model.rooms) {
          if (room.floorIndex > fc) continue;
          const isHovered = room === hoveredRoom;
          const isSel = room === selectedRoom;
          const targetPop = isHovered ? 0.85 : isSel ? 0.55 : 0;
          room.popped += (targetPop - room.popped) * 0.18;
          room.group.position.z = room.outward * room.popped + (room.group.userData.baseZ as number);

          const unit = room.unit;
          const material = asStandard(room.body.material);
          if (unit && material && unit.state === "alert") {
            material.emissiveIntensity = 0.65 + 0.55 * Math.sin(t * 4.2);
          }
          const lightMat = room.light && asStandard(room.light.material);
          if (lightMat) {
            const targetLight = unit?.occupied ? 2.4 * Math.max(0.25, curGlow) : 0.16 * curGlow;
            lightMat.emissiveIntensity += (targetLight - lightMat.emissiveIntensity) * 0.1;
          }
        }

        // Beacone holografice 3D chiar ÎN FAȚA balconului camerelor cu alertă / curățenie
        for (const b of model.beacons) {
          const room = model.byUnitId.get(b.unitId);
          if (!room || !room.group.visible || room.group.parent?.visible === false) {
            b.group.visible = false;
            continue;
          }
          b.group.visible = true;
          room.group.getWorldPosition(tmp);
          const beaconOffsetZ = room.outward === 1 ? 4.95 : -4.35;
          b.group.position.set(
            tmp.x,
            tmp.y + 2.65 + Math.sin(t * 3.2 + tmp.x) * 0.24,
            tmp.z + beaconOffsetZ,
          );
          if (!reducedMotion) {
            b.diamond.rotation.y = t * 2.6;
            const pulse = (t * 0.85 + Math.abs(tmp.x) * 0.1) % 1;
            b.ring.scale.setScalar(0.8 + pulse * 1.6);
            b.ringMat.opacity = (1 - pulse) * 0.9;
            b.ring.lookAt(camera.position);
          }
        }

        // Cadru + inel animat pe camera selectată
        if (selectedRoom && selectedRoom.group.visible && selectedRoom.group.parent?.visible !== false) {
          selectedRoom.group.getWorldPosition(tmp);
          const ringOffsetZ = selectedRoom.outward === 1 ? 4.65 : -4.05;
          model.selection.position.set(tmp.x, tmp.y + 1.5, tmp.z + selectedRoom.outward * 0.7);
          model.selection.visible = true;
          model.selectionRing.position.set(tmp.x, tmp.y + 1.4, tmp.z + ringOffsetZ);
          model.selectionRing.lookAt(camera.position);
          model.selectionRing.scale.setScalar(0.95 + Math.sin(t * 3.5) * 0.08);
          model.selectionRing.visible = true;
        } else {
          model.selection.visible = false;
          model.selectionRing.visible = false;
        }

        // Apă piscină și Marea Neagră animate
        const water = model.scene.getObjectByName("pool_water");
        if (water && !reducedMotion) {
          water.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              const mat = asStandard(child.material);
              if (mat?.map) {
                mat.map.offset.x = (t * 0.022) % 1;
                mat.map.offset.y = (Math.sin(t * 0.7) * 0.015) % 1;
              }
            }
          });
        }
        const sea = model.scene.getObjectByName("sea");
        if (sea && !reducedMotion) {
          sea.position.y = Math.sin(t * 0.9) * 0.09;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    loadModel()
      .then((source) => {
        if (disposed) return;
        const root = source;
        scene.add(root);
        loadedAt = clock.getElapsedTime();

        const rooms: RoomNode[] = [];
        const byUnitId = new Map<string, RoomNode>();
        const floorGroups = new Map<number, { group: THREE.Object3D; baseY: number }>();
        const glowMaterials: { material: THREE.MeshStandardMaterial; max: number; kind: string }[] = [];
        const palms: { obj: THREE.Object3D; phase: number; baseRotX: number; baseRotZ: number }[] = [];
        const cornerVerticals: THREE.Object3D[] = [];

        for (let f = 0; f <= MODEL_TOTAL_FLOORS + 1; f++) {
          const group = root.getObjectByName(`floor_${String(f).padStart(2, "0")}`);
          if (group) {
            const origBaseY =
              typeof group.userData.origBaseY === "number"
                ? (group.userData.origBaseY as number)
                : group.position.y;
            group.userData.origBaseY = origBaseY;
            floorGroups.set(f, { group, baseY: origBaseY });
            // Poziție de pornire pentru animația cascadă
            if (f >= 1 && f <= activeFloorCountRef.current && !reducedMotion) {
              group.position.y = origBaseY + 18 + f * 3;
            }
          }
        }

        // Poziție inițială pentru acoperiș și etaj tehnic exact la înălțimea reală
        const topY = GROUND_HEIGHT + activeFloorCountRef.current * FLOOR_HEIGHT;
        const techFloor = floorGroups.get(MODEL_TOTAL_FLOORS + 1);
        if (techFloor) techFloor.group.position.y = topY + (reducedMotion ? 0 : 24);
        const roofObj = root.getObjectByName("roof");
        if (roofObj) roofObj.position.y = topY + 3 + (reducedMotion ? 0 : 24);

        for (let f = 1; f <= MODEL_TOTAL_FLOORS; f++) {
          for (let s = 1; s <= ROOMS_PER_FLOOR; s++) {
            const name = roomNodeName(f, s);
            const group = root.getObjectByName(name);
            const body = root.getObjectByName(`${name}_body`);
            if (!group || !(body instanceof THREE.Mesh)) continue;
            const bodyMaterial = asStandard(body.material);
            const glassNode = root.getObjectByName(`${name}_glass`);
            const lightNode = root.getObjectByName(`${name}_light`);
            if (typeof group.userData.baseZ !== "number") {
              group.userData.baseZ = group.position.z;
            }
            const baseCol =
              group.userData.origColor instanceof THREE.Color
                ? (group.userData.origColor as THREE.Color).clone()
                : bodyMaterial
                  ? bodyMaterial.color.clone()
                  : new THREE.Color("#ffffff");
            group.userData.origColor = baseCol.clone();

            const room: RoomNode = {
              unit: null,
              group,
              body,
              floorIndex: f,
              outward: s <= 18 ? 1 : -1,
              popped: 0,
              glass: glassNode instanceof THREE.Mesh ? glassNode : null,
              light: lightNode instanceof THREE.Mesh ? lightNode : null,
              baseColor: baseCol,
              balconyPanel: null,
            };
            rooms.push(room);
            if (f <= MAX_DISPLAY_FLOORS) {
              hitTargets.push(body);
              bodyToRoom.set(body.uuid, room);
            }
          }
        }

        // Palmieri + coloane de colț + materiale luminoase
        const glowNames: { re: RegExp; kind: string }[] = [
          { re: /^roof_beacon/, kind: "beacon" },
          { re: /^pool_light_/, kind: "pool" },
          { re: /^roof_sign/, kind: "sign" },
          { re: /^corner_led_/, kind: "led" },
          { re: /^floor_\d+_led$/, kind: "led" },
          { re: /^entrance_light$/, kind: "led" },
          { re: /^pergola_lights$/, kind: "led" },
          { re: /^garden_light_\d+$/, kind: "led" },
        ];

        let palmIdx = 0;
        root.traverse((node) => {
          if (/^palm_\d+$/.test(node.name)) {
            palms.push({
              obj: node,
              phase: palmIdx++ * 1.15,
              baseRotX: node.rotation.x,
              baseRotZ: node.rotation.z,
            });
          }
          if (/^corner_(column|led)_\d+$/.test(node.name)) {
            cornerVerticals.push(node);
          }
          if (node instanceof THREE.Mesh) {
            const match = glowNames.find((g) => g.re.test(node.name));
            if (match) {
              const material = asStandard(node.material);
              if (material && !glowMaterials.some((g) => g.material === material)) {
                glowMaterials.push({
                  material,
                  max: Math.max(material.emissiveIntensity || 1.2, 1.6),
                  kind: match.kind,
                });
              }
            }
          }
        });

        model = {
          scene: root,
          rooms,
          byUnitId,
          floorGroups,
          palms,
          cornerVerticals,
          glowMaterials,
          beaconsGroup,
          beacons: [],
          effects,
          selection,
          selectionRing,
          setCamera: presets,
          triggerScan: () => {
            effects.scanPlane.active = true;
            effects.scanPlane.progress = 0;
          },
        };
        modelRef.current = model;
        setStatus("ready");
      })
      .catch(() => {
        if (!disposed) setStatus("failed");
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      controls.dispose();
      if (model) {
        for (const r of model.rooms) {
          if (r.balconyPanel) disposeBalconyPanel(r.balconyPanel);
        }
        for (const b of model.beacons) disposeBeacon(b);
        scene.remove(model.scene);
      }
      effects.dispose();
      selection.geometry.dispose();
      (selection.material as THREE.Material).dispose();
      selectionRingGeo.dispose();
      selectionRingMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      modelRef.current = null;
    };
  }, [webglError]);

  // ── Starea camerelor + panouri luminoase de balcon + beacone de alertă ──
  useEffect(() => {
    const model = modelRef.current;
    if (!model || status !== "ready") return;
    applyRoomStates(
      model,
      placement,
      activeFilter,
      selectedUnitId,
      lighting,
      hitTargetsRef.current,
      bodyToRoomRef.current,
    );
  }, [placement, activeFilter, selectedUnitId, lighting, status]);

  if (webglError || status === "failed") {
    return (
      <Suspense fallback={<div className="h-[520px] w-full rounded-[26px] bg-slate-900/10" />}>
        <LegacyBuilding3D {...props} />
      </Suspense>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[26px] border border-[#163661]/35 shadow-[0_24px_60px_-24px_rgba(6,22,48,0.55)] select-none transition-[background] duration-700 ${
        tall ? "h-[580px] sm:h-[700px]" : "h-[460px] sm:h-[580px]"
      }`}
      style={{ background: LIGHTING_BACKGROUNDS[lighting] }}
      aria-label="Model 3D interactiv Hotel Radu"
    >
      <div ref={mountRef} className="h-full w-full" />

      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#071a38]/55 backdrop-blur-xs text-white">
          <Box size={24} className="text-sky-300 animate-bounce" />
          <span className="text-[13px] font-semibold">Se asamblează modelul 3D Hotel Radu…</span>
        </div>
      )}

      {/* Top-Left Live Brand Badge + Compact Legend */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 sm:left-5 sm:top-5 flex flex-col gap-2 max-w-[300px]">
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-[#071a38]/75 px-3.5 py-1.5 backdrop-blur-md text-white shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
          <Box size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em]">
            Digital Twin 3D · {activeFloorCount} etaje
          </span>
        </div>
        <div className="hidden sm:inline-flex items-center gap-2.5 self-start rounded-xl border border-white/15 bg-[#071a38]/60 px-3 py-1.5 text-[10.5px] font-semibold text-sky-100/95 backdrop-blur-md">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Liberă
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-400" /> Rezervată
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Curățenie
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" /> Alertă
          </span>
        </div>
      </div>

      {/* Top-Right Controls: Lighting + Explode + Live Scan + Drone Tour */}
      <div className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 flex flex-wrap items-center justify-end gap-1.5 max-w-[68%]">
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
                  active ? "bg-sky-400 text-[#05142d] shadow-xs" : "bg-transparent text-sky-100 hover:bg-white/10"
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
          onClick={() => modelRef.current?.triggerScan()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#071a38]/75 px-3 py-2 text-[11.5px] font-bold text-white backdrop-blur-md transition hover:border-sky-300/60 hover:bg-[#0c264f]/90 cursor-pointer"
          title="Trimite o undă de scanare live prin toate etajele"
        >
          <Radar size={13} className="text-sky-300" aria-hidden="true" />
          <span className="hidden lg:inline">Scanare live</span>
        </button>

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
          onClick={() => setDroneTour((v) => !v)}
          aria-pressed={droneTour}
          aria-label={droneTour ? "Oprește turul cu drona" : "Pornește turul cinematic cu drona"}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] font-bold backdrop-blur-md transition cursor-pointer ${
            droneTour
              ? "border-emerald-300 bg-emerald-400 text-[#05142d]"
              : "border-white/20 bg-[#071a38]/75 text-white hover:bg-[#0c264f]/90"
          }`}
        >
          {droneTour ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          <span className="hidden md:inline">Tur dronă</span>
        </button>
      </div>

      {/* Bottom-Left Real Floor Selector (only real boutique floors) */}
      <div className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 flex flex-wrap items-center gap-1.5 max-w-[60%]">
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
          Toate ({realFloorsAsc.length})
        </button>
        {realFloorsDesc.map((fl) => {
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

      {/* Bottom-Right Camera Presets */}
      <div className="hidden sm:flex absolute bottom-5 right-5 items-center gap-1 rounded-xl border border-white/20 bg-[#071a38]/75 p-1 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setCamera("isometric")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          <Compass size={12} aria-hidden="true" />
          Izometric
        </button>
        <button
          type="button"
          onClick={() => setCamera("front")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          <Eye size={12} aria-hidden="true" />
          Fațadă
        </button>
        <button
          type="button"
          onClick={() => setCamera("pool")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          <Waves size={12} aria-hidden="true" />
          Piscină
        </button>
        <button
          type="button"
          onClick={() => setCamera("top")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          De sus
        </button>
        <button
          type="button"
          onClick={() => {
            setExploded(false);
            setIsolatedFloor(null);
            setDroneTour(false);
            setCamera("isometric");
          }}
          aria-label="Resetează camera 3D"
          className="inline-flex items-center justify-center rounded-lg bg-transparent border-none p-1.5 text-sky-200 hover:bg-white/15 cursor-pointer"
        >
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>

      {/* Hover Glassmorphic Room Inspector */}
      {hovered && (
        <div
          className="pointer-events-none absolute z-20 w-64 rounded-2xl border border-white/25 bg-[#071a38]/92 p-3.5 text-white shadow-2xl backdrop-blur-xl"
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
            {sanitizeUnitTitle(hovered.unit.room_title)}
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
            Click pentru detalii și recomandare AI →
          </span>
        </div>
      )}
    </div>
  );
}
