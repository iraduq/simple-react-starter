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
  Focus,
  Layers,
  Moon,
  Pause,
  Play,
  Radar,
  RotateCcw,
  Ship,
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
import { STATE_3D_COLORS } from "./hotel3dTextures";
import {
  createAnimatedOceanSurface,
  createAtmosphericSkyDome,
  createPoolCausticsShader,
  evaluateSolarAtmosphere,
  type SolarAtmosphere,
} from "./hotel3dShaders";
import {
  createFullBayRoomDisplay,
  sanitizeUnitTitle,
  type RoomBayDisplay,
} from "./hotel3dRoomBay";
import { createAmbientEffects, type AmbientEffectsBundle } from "./hotel3dEffects";

const LegacyBuilding3D = lazy(() => import("./HotelBuilding3D"));

export interface HotelBuildingModelProps {
  floors: HotelMapFloor[];
  activeFilter: HotelUnitState | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: HotelMapUnit) => void;
  tall?: boolean;
}

type CameraPreset = "isometric" | "front" | "pool" | "sea" | "top";

const MODEL_URL = "/models/hotel_radu.glb";
const MODEL_TOTAL_FLOORS = 23;
const MAX_DISPLAY_FLOORS = 6;
const ROOMS_PER_FLOOR = 36;
const FLOOR_HEIGHT = 3;
const GROUND_HEIGHT = 5;
const EXPLODE_GAP = 3.4;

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
  bayDisplay: RoomBayDisplay | null;
}

interface ModelRefs {
  scene: THREE.Object3D;
  rooms: RoomNode[];
  byUnitId: Map<string, RoomNode>;
  floorGroups: Map<number, { group: THREE.Object3D; baseY: number }>;
  palms: { obj: THREE.Object3D; phase: number; baseRotX: number; baseRotZ: number }[];
  cornerVerticals: THREE.Object3D[];
  glowMaterials: { material: THREE.MeshStandardMaterial; max: number; kind: string }[];
  effects: AmbientEffectsBundle;
  setCamera: (preset: CameraPreset | { floorIndex: number } | { unitId: string }) => void;
  triggerScan: () => void;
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

function formatSolarClock(hour: number): string {
  const wrapped = ((hour % 24) + 24) % 24;
  const h = Math.floor(wrapped);
  const m = Math.floor((wrapped - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function applyRoomStates(
  model: ModelRefs,
  placement: { floor: number; slot: number; unit: HotelMapUnit }[],
  activeFilter: HotelUnitState | null,
  selectedUnitId: string | null,
  focusActiveOnly: boolean,
  hitTargets: THREE.Mesh[],
  bodyToRoom: Map<string, RoomNode>,
): void {
  const bySlot = new Map<string, HotelMapUnit>();
  for (const p of placement) bySlot.set(roomNodeName(p.floor, p.slot), p.unit);

  model.byUnitId.clear();

  for (const room of model.rooms) {
    if (room.bayDisplay) {
      const idx = hitTargets.indexOf(room.bayDisplay.hitMesh);
      if (idx !== -1) hitTargets.splice(idx, 1);
      bodyToRoom.delete(room.bayDisplay.hitMesh.uuid);
      room.bayDisplay.dispose();
      room.bayDisplay = null;
    }

    const unit = bySlot.get(room.group.name) ?? null;
    room.unit = unit;
    if (unit) model.byUnitId.set(unit.unit_id, room);

    const body = asStandard(room.body.material);
    const glass = room.glass ? asStandard(room.glass.material) : null;
    const dimmed = Boolean(activeFilter && (!unit || unit.state !== activeFilter));

    if (body) {
      if (unit) {
        body.transparent = dimmed;
        body.opacity = dimmed ? 0.14 : 1;
        body.depthWrite = !dimmed;
        const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
        const strength =
          unit.state === "free" ? 0.55 : unit.state === "occupied" ? 0.72 : 0.92;
        body.color.copy(room.baseColor).lerp(new THREE.Color(palette.hex), strength);
        body.emissive.set(palette.emissive);
        body.emissiveIntensity =
          unit.state === "alert"
            ? 0.95
            : unit.state === "cleaning"
              ? 0.45
              : unit.state === "occupied"
                ? 0.42
                : 0.25;
      } else {
        // Module neocupate/decorative: în modul „Focus camere” devin sticlă arhitecturală închisă elegantă
        body.transparent = focusActiveOnly;
        body.opacity = focusActiveOnly ? 0.34 : 1;
        body.depthWrite = !focusActiveOnly;
        body.color
          .copy(room.baseColor)
          .lerp(new THREE.Color(focusActiveOnly ? "#0f2950" : "#e2e8f0"), focusActiveOnly ? 0.72 : 0.2);
        body.emissive.set("#000000");
        body.emissiveIntensity = 0;
      }
    }

    if (glass) {
      glass.transparent = true;
      glass.opacity = dimmed ? 0.1 : focusActiveOnly && !unit ? 0.18 : Math.max(glass.opacity, 0.38);
    }

    // Fațadă Smart Glass 2.94m × 2.64m care umple 100% din modulul camerei (placă-la-placă, stâlp-la-stâlp!)
    if (unit) {
      const isSelected = unit.unit_id === selectedUnitId;
      const bay = createFullBayRoomDisplay(unit, dimmed, isSelected);
      const localZ = room.outward === 1 ? 4.18 : -3.55;
      bay.group.position.set(0, 1.34, localZ);
      if (room.outward === -1) bay.group.rotation.y = Math.PI;
      room.group.add(bay.group);
      room.bayDisplay = bay;
      hitTargets.push(bay.hitMesh);
      bodyToRoom.set(bay.hitMesh.uuid, room);
    }
  }
}

export default function HotelBuildingModel(props: HotelBuildingModelProps) {
  const { floors, activeFilter, selectedUnitId, onSelectUnit, tall = false } = props;
  const mountRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<ModelRefs | null>(null);
  const hitTargetsRef = useRef<THREE.Mesh[]>([]);
  const bodyToRoomRef = useRef<Map<string, RoomNode>>(new Map());

  // 19.2 = apus auriu Eforie Nord (super fotogenic!)
  const [solarHour, setSolarHour] = useState<number>(19.2);
  const [solarCycle, setSolarCycle] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [focusActiveOnly, setFocusActiveOnly] = useState(false);
  const [droneTour, setDroneTour] = useState(false);
  const [isolatedFloor, setIsolatedFloor] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ unit: HotelMapUnit; x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [webglError] = useState<boolean>(() => !hasWebGLSupport());

  const { activeFloorCount, realFloorsAsc, realFloorsDesc, placement, firstAlertUnit } = useMemo(() => {
    const asc = [...floors].sort((a, b) => a.floor - b.floor);
    const realistic = asc.filter((f) => f.floor >= 1 && f.floor <= MAX_DISPLAY_FLOORS);
    const maxRealistic = realistic.reduce((m, f) => Math.max(m, f.floor), 0);
    const count = Math.min(MAX_DISPLAY_FLOORS, Math.max(5, maxRealistic));

    // Grupăm toate unitățile pe etajele reale (fără ca un etaj de test gen 23 să lungească clădirea sau să stea separat aiurea)
    const buckets = new Map<number, HotelMapUnit[]>();
    for (let f = 1; f <= count; f++) buckets.set(f, []);

    let alertUnit: HotelMapUnit | null = null;
    for (const fl of asc) {
      const targetFloor =
        fl.floor >= 1 && fl.floor <= count ? fl.floor : fl.floor === 0 ? 1 : count;
      const list = buckets.get(targetFloor) ?? [];
      for (const u of fl.units) {
        list.push(u);
        if (!alertUnit && u.state === "alert") alertUnit = u;
      }
      buckets.set(targetFloor, list);
    }

    const out: { floor: number; slot: number; unit: HotelMapUnit }[] = [];
    for (let f = 1; f <= count; f++) {
      const sorted = [...(buckets.get(f) ?? [])].sort(
        (a, b) => numericUnitKey(a) - numericUnitKey(b),
      );
      // Centrăm frumos și compact toate camerele etajului pe fațada spre mare (sloturile 1..18)
      const frontCount = Math.min(18, sorted.length);
      const startSlot = Math.max(1, Math.floor((18 - frontCount) / 2) + 1);
      sorted.slice(0, ROOMS_PER_FLOOR).forEach((unit, idx) => {
        const slot = idx < 18 ? startSlot + idx : 19 + (idx - 18);
        out.push({ floor: f, slot: Math.min(ROOMS_PER_FLOOR, slot), unit });
      });
    }

    const displayFloors = realistic.length > 0 ? realistic : asc.slice(0, count);
    return {
      activeFloorCount: count,
      realFloorsAsc: displayFloors,
      realFloorsDesc: [...displayFloors].reverse(),
      placement: out,
      firstAlertUnit: alertUnit,
    };
  }, [floors]);

  const activeFloorCountRef = useRef(activeFloorCount);
  useEffect(() => {
    activeFloorCountRef.current = activeFloorCount;
  }, [activeFloorCount]);

  const live = useRef({
    solarHour,
    solarCycle,
    exploded,
    focusActiveOnly,
    droneTour,
    isolatedFloor,
    activeFilter,
    selectedUnitId,
    onSelectUnit,
    activeFloorCount,
  });
  useEffect(() => {
    live.current = {
      solarHour,
      solarCycle,
      exploded,
      focusActiveOnly,
      droneTour,
      isolatedFloor,
      activeFilter,
      selectedUnitId,
      onSelectUnit,
      activeFloorCount,
    };
  }, [
    solarHour,
    solarCycle,
    exploded,
    focusActiveOnly,
    droneTour,
    isolatedFloor,
    activeFilter,
    selectedUnitId,
    onSelectUnit,
    activeFloorCount,
  ]);

  // Când „Ciclu 24h” e activ, sincronizăm ceasul din UI la ~4Hz ca slider-ul să se miște lin fără overhead
  useEffect(() => {
    if (!solarCycle) return;
    const id = window.setInterval(() => {
      setSolarHour((h) => (h + 0.14) % 24);
    }, 160);
    return () => window.clearInterval(id);
  }, [solarCycle]);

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
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      void Promise.resolve().then(() => setStatus("failed"));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.85));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 580);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const floorCount = activeFloorCountRef.current;
    const towerTopY = GROUND_HEIGHT + floorCount * FLOOR_HEIGHT + 6;
    const towerCenterY = GROUND_HEIGHT + floorCount * FLOOR_HEIGHT * 0.52;

    const scene = new THREE.Scene();
    const atmo: SolarAtmosphere = evaluateSolarAtmosphere(live.current.solarHour);
    const fog = new THREE.FogExp2(atmo.fogColor.getHex(), atmo.fogDensity);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 800) / (container.clientHeight || 580),
      0.5,
      950,
    );
    // Zbor cinematografic de intrare dinspre Marea Neagră
    camera.position.set(82, 46, 114);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.target.set(0, towerCenterY, 6);
    controls.minDistance = 16;
    controls.maxDistance = 185;
    controls.maxPolarAngle = Math.PI * 0.485;

    const hemi = new THREE.HemisphereLight(atmo.hemiSky, atmo.hemiGround, atmo.hemiIntensity);
    const sun = new THREE.DirectionalLight(atmo.sunColor, atmo.sunIntensity);
    sun.position.set(...atmo.sunPos);
    const rimLight = new THREE.DirectionalLight("#38bdf8", 0.5);
    rimLight.position.set(45, 32, -65);
    scene.add(hemi, sun, rimLight);

    // 1. Cupolă de cer 360° GLSL
    const skyDome = createAtmosphericSkyDome();
    scene.add(skyDome.mesh);

    // 2. Marea Neagră animată cu shader GLSL realist
    const ocean = createAnimatedOceanSurface();
    scene.add(ocean.mesh);

    // 3. Shader caustice piscină infinity
    const poolShader = createPoolCausticsShader();

    // 4. Ecosistem marin (veliere, pescăruși, nori, stele, licurici, disc solar/lunar, scaner holografic)
    const effects = createAmbientEffects(towerTopY);
    scene.add(effects.root);

    let cameraCommand: { pos: THREE.Vector3; target: THREE.Vector3 } | null = {
      pos: new THREE.Vector3(38, 22, 60),
      target: new THREE.Vector3(0, towerCenterY, 6),
    };

    let model: ModelRefs | null = null;
    const tmpVec = new THREE.Vector3();

    const presets = (preset: CameraPreset | { floorIndex: number } | { unitId: string }) => {
      const fc = live.current.activeFloorCount;
      const centerY = GROUND_HEIGHT + fc * FLOOR_HEIGHT * 0.52;
      if (typeof preset === "object" && "unitId" in preset) {
        const room = model?.byUnitId.get(preset.unitId);
        if (room) {
          room.group.getWorldPosition(tmpVec);
          cameraCommand = {
            pos: new THREE.Vector3(
              tmpVec.x + room.outward * 11,
              tmpVec.y + 4.5,
              tmpVec.z + room.outward * 22,
            ),
            target: new THREE.Vector3(tmpVec.x, tmpVec.y + 1.35, tmpVec.z + room.outward * 3.5),
          };
        }
        return;
      }
      if (typeof preset === "object") {
        const y =
          GROUND_HEIGHT +
          (preset.floorIndex - 0.5) * FLOOR_HEIGHT +
          (live.current.exploded ? preset.floorIndex * EXPLODE_GAP : 0);
        cameraCommand = { pos: new THREE.Vector3(28, y + 8, 50), target: new THREE.Vector3(0, y, 2) };
      } else if (preset === "front") {
        cameraCommand = { pos: new THREE.Vector3(0, centerY + 2, 66), target: new THREE.Vector3(0, centerY, 4) };
      } else if (preset === "pool") {
        cameraCommand = { pos: new THREE.Vector3(28, 15, 74), target: new THREE.Vector3(0, 5, 34) };
      } else if (preset === "sea") {
        cameraCommand = { pos: new THREE.Vector3(-42, 18, 92), target: new THREE.Vector3(0, 11, 22) };
      } else if (preset === "top") {
        cameraCommand = { pos: new THREE.Vector3(0, 102, 42), target: new THREE.Vector3(0, 6, 18) };
      } else {
        cameraCommand = { pos: new THREE.Vector3(38, 22, 60), target: new THREE.Vector3(0, centerY, 6) };
      }
    };

    // Variabile de interpolare fluidă pentru atmosferă
    const smoothedAtmo: SolarAtmosphere = evaluateSolarAtmosphere(live.current.solarHour);
    const targetAtmo: SolarAtmosphere = evaluateSolarAtmosphere(live.current.solarHour);
    const targetSunVec = new THREE.Vector3(...smoothedAtmo.sunPos);
    const curSunVec = new THREE.Vector3(...smoothedAtmo.sunPos);
    const targetOrbVec = new THREE.Vector3(...smoothedAtmo.orbPos);
    const curOrbVec = new THREE.Vector3(...smoothedAtmo.orbPos);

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
    const tmpDir = new THREE.Vector3();
    let loadedAt = -1;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const state = live.current;
      const lerpAlpha = reducedMotion ? 1 : Math.min(1, dt * 5.2);

      // 1. Atmosferă solară 24h interpolată fin
      evaluateSolarAtmosphere(state.solarHour, targetAtmo);
      smoothedAtmo.skyTop.lerp(targetAtmo.skyTop, lerpAlpha);
      smoothedAtmo.skyMid.lerp(targetAtmo.skyMid, lerpAlpha);
      smoothedAtmo.skyHorizon.lerp(targetAtmo.skyHorizon, lerpAlpha);
      smoothedAtmo.fogColor.lerp(targetAtmo.fogColor, lerpAlpha);
      smoothedAtmo.fogDensity += (targetAtmo.fogDensity - smoothedAtmo.fogDensity) * lerpAlpha;
      smoothedAtmo.hemiSky.lerp(targetAtmo.hemiSky, lerpAlpha);
      smoothedAtmo.hemiGround.lerp(targetAtmo.hemiGround, lerpAlpha);
      smoothedAtmo.hemiIntensity += (targetAtmo.hemiIntensity - smoothedAtmo.hemiIntensity) * lerpAlpha;
      smoothedAtmo.sunColor.lerp(targetAtmo.sunColor, lerpAlpha);
      smoothedAtmo.sunIntensity += (targetAtmo.sunIntensity - smoothedAtmo.sunIntensity) * lerpAlpha;
      smoothedAtmo.exposure += (targetAtmo.exposure - smoothedAtmo.exposure) * lerpAlpha;
      smoothedAtmo.buildingGlow += (targetAtmo.buildingGlow - smoothedAtmo.buildingGlow) * lerpAlpha;
      smoothedAtmo.starOpacity += (targetAtmo.starOpacity - smoothedAtmo.starOpacity) * lerpAlpha;
      smoothedAtmo.fireflyOpacity += (targetAtmo.fireflyOpacity - smoothedAtmo.fireflyOpacity) * lerpAlpha;
      smoothedAtmo.waterDeep.lerp(targetAtmo.waterDeep, lerpAlpha);
      smoothedAtmo.waterShallow.lerp(targetAtmo.waterShallow, lerpAlpha);
      smoothedAtmo.waterSunSpec.lerp(targetAtmo.waterSunSpec, lerpAlpha);
      smoothedAtmo.cloudTint.lerp(targetAtmo.cloudTint, lerpAlpha);
      smoothedAtmo.orbColor.lerp(targetAtmo.orbColor, lerpAlpha);
      smoothedAtmo.haloColor.lerp(targetAtmo.haloColor, lerpAlpha);

      targetSunVec.set(...targetAtmo.sunPos);
      curSunVec.lerp(targetSunVec, lerpAlpha);
      targetOrbVec.set(...targetAtmo.orbPos);
      curOrbVec.lerp(targetOrbVec, lerpAlpha);

      fog.color.copy(smoothedAtmo.fogColor);
      fog.density = smoothedAtmo.fogDensity;
      hemi.color.copy(smoothedAtmo.hemiSky);
      hemi.groundColor.copy(smoothedAtmo.hemiGround);
      hemi.intensity = smoothedAtmo.hemiIntensity;
      sun.color.copy(smoothedAtmo.sunColor);
      sun.intensity = smoothedAtmo.sunIntensity;
      sun.position.copy(curSunVec);
      renderer.toneMappingExposure = smoothedAtmo.exposure;

      // Actualizare uniforme GLSL cer, mare și piscină
      skyDome.uniforms.uTopColor.value.copy(smoothedAtmo.skyTop);
      skyDome.uniforms.uMidColor.value.copy(smoothedAtmo.skyMid);
      skyDome.uniforms.uHorizonColor.value.copy(smoothedAtmo.skyHorizon);
      skyDome.uniforms.uSunDir.value.copy(curOrbVec).normalize();
      skyDome.uniforms.uSunColor.value.copy(smoothedAtmo.orbColor);

      ocean.uniforms.uTime.value = reducedMotion ? 0 : t;
      ocean.uniforms.uDeepColor.value.copy(smoothedAtmo.waterDeep);
      ocean.uniforms.uShallowColor.value.copy(smoothedAtmo.waterShallow);
      ocean.uniforms.uSpecColor.value.copy(smoothedAtmo.waterSunSpec);
      ocean.uniforms.uSunDir.value.copy(curSunVec).normalize();

      poolShader.uniforms.uTime.value = reducedMotion ? 0 : t;
      poolShader.uniforms.uGlow.value = smoothedAtmo.buildingGlow;

      // 2. Cameră: Tur dronă cinematic sau fly-to preset
      if (state.droneTour && !reducedMotion) {
        const angle = t * 0.2;
        const radius = 58 + Math.sin(t * 0.34) * 14;
        const camY = 20 + Math.sin(t * 0.42) * 9;
        camera.position.lerp(
          tmp.set(Math.sin(angle) * radius, camY, Math.cos(angle) * radius + 12),
          0.032,
        );
        controls.target.lerp(
          tmpDir.set(0, GROUND_HEIGHT + state.activeFloorCount * FLOOR_HEIGHT * 0.48, 8),
          0.045,
        );
      } else if (cameraCommand) {
        camera.position.lerp(cameraCommand.pos, reducedMotion ? 1 : 0.072);
        controls.target.lerp(cameraCommand.target, reducedMotion ? 1 : 0.088);
        if (camera.position.distanceTo(cameraCommand.pos) < 0.32) cameraCommand = null;
      }
      controls.update();

      // 3. Efecte ambientale (soare/lună, stele, licurici, pescăruși, veliere, nori)
      effects.celestialOrb.position.copy(curOrbVec);
      effects.celestialMat.color.copy(smoothedAtmo.orbColor);
      effects.celestialHaloMat.color.copy(smoothedAtmo.haloColor);
      effects.celestialHalo.scale.setScalar(1 + Math.sin(t * 1.4) * 0.08);
      effects.cloudMat.color.copy(smoothedAtmo.cloudTint);

      effects.starsMat.opacity = smoothedAtmo.starOpacity;
      effects.stars.visible = smoothedAtmo.starOpacity > 0.02;
      if (!reducedMotion && effects.stars.visible) {
        effects.stars.rotation.y = t * 0.006;
      }

      effects.firefliesMat.opacity =
        smoothedAtmo.fireflyOpacity * (0.72 + 0.28 * Math.sin(t * 2.1));
      effects.fireflies.visible = smoothedAtmo.fireflyOpacity > 0.04;
      if (!reducedMotion && effects.fireflies.visible) {
        effects.fireflies.position.y = Math.sin(t * 1.0) * 0.65;
        effects.fireflies.position.x = Math.cos(t * 0.65) * 0.85;
      }

      if (!reducedMotion) {
        for (const g of effects.gulls) {
          const a = t * g.speed + g.phase;
          const x = Math.cos(a) * g.radiusX;
          const z = Math.sin(a) * g.radiusZ + 22;
          const y = g.baseY + Math.sin(t * 1.4 + g.phase) * 1.3;
          g.group.position.set(x, y, z);
          g.group.rotation.y = -a;
          const flap = Math.sin(t * g.wingSpeed + g.phase) * 0.44;
          g.leftWing.rotation.z = flap;
          g.rightWing.rotation.z = -flap;
        }

        for (const y of effects.yachts) {
          const rawX = y.baseX + t * y.speed;
          const span = y.rangeX * 2;
          const wrappedX = ((((rawX + y.rangeX) % span) + span) % span) - y.rangeX;
          y.group.position.x = wrappedX;
          y.group.position.y = 0.28 + Math.sin(t * 1.4 + y.bobPhase) * 0.16;
          y.group.rotation.z = Math.sin(t * 1.1 + y.bobPhase) * 0.045;
          y.group.rotation.x = Math.cos(t * 0.9 + y.bobPhase) * 0.03;
          y.beaconMat.opacity = 0.35 + smoothedAtmo.buildingGlow * 0.65;
        }

        for (const c of effects.clouds) {
          c.group.position.x =
            ((c.baseX + t * c.speed + c.rangeX) % (c.rangeX * 2)) - c.rangeX;
          c.group.position.y += Math.sin(t * 0.5 + c.bobPhase) * 0.003;
        }
      }

      // 4. Clădire, asamblare etaje, palmieri, lumini și Smart Glass camere
      if (model) {
        const fc = state.activeFloorCount;
        const sinceLoad = loadedAt >= 0 ? t - loadedAt : 10;

        // Planul holografic de scanare verticală
        const scan = model.effects.scanPlane;
        if (scan.active && !reducedMotion) {
          scan.progress += dt * 0.42;
          const maxY =
            GROUND_HEIGHT + fc * FLOOR_HEIGHT + (state.exploded ? fc * EXPLODE_GAP : 0) + 6;
          if (scan.progress >= 1) {
            scan.active = false;
            scan.mesh.visible = false;
          } else {
            scan.mesh.visible = true;
            scan.mesh.position.y = scan.progress * maxY;
            const fade = Math.sin(scan.progress * Math.PI);
            scan.material.opacity = fade * 0.32;
            scan.ringMat.opacity = fade * 0.92;
          }
        }

        // Etaje 1..fc cu asamblare cinematografică la intrare + separare + izolare
        for (let f = 1; f <= MODEL_TOTAL_FLOORS; f++) {
          const entry = model.floorGroups.get(f);
          if (!entry) continue;
          const withinHotel = f <= fc;
          const iso = state.isolatedFloor;
          entry.group.visible = withinHotel && (iso === null || f === iso);
          if (!withinHotel) continue;

          const delay = f * 0.1;
          const p = reducedMotion ? 1 : Math.min(1, Math.max(0, (sinceLoad - delay) / 0.8));
          const easeOut = 1 - Math.pow(1 - p, 3);
          const introDrop = (1 - easeOut) * (12 + f * 2.5);
          const lift = state.exploded ? f * EXPLODE_GAP : 0;
          const targetY = entry.baseY + lift + introDrop;
          entry.group.position.y += (targetY - entry.group.position.y) * (reducedMotion ? 1 : 0.15);
        }

        const ground = model.floorGroups.get(0);
        if (ground) ground.group.visible = true;

        // Etaj tehnic (floor_24) și Acoperiș (roof) lipite la milimetru peste ultimul etaj real
        const topFloorY = GROUND_HEIGHT + fc * FLOOR_HEIGHT;
        const explodeTop = state.exploded ? (fc + 1) * EXPLODE_GAP : 0;
        const crownDelay = (fc + 1) * 0.1;
        const crownP = reducedMotion ? 1 : Math.min(1, Math.max(0, (sinceLoad - crownDelay) / 0.85));
        const crownEase = 1 - Math.pow(1 - crownP, 3);
        const crownDrop = (1 - crownEase) * 18;

        const techFloor = model.floorGroups.get(MODEL_TOTAL_FLOORS + 1);
        if (techFloor) {
          techFloor.group.visible = state.isolatedFloor === null;
          const targetY = topFloorY + explodeTop + crownDrop;
          techFloor.group.position.y += (targetY - techFloor.group.position.y) * (reducedMotion ? 1 : 0.15);
        }

        const roof = model.scene.getObjectByName("roof");
        if (roof) {
          roof.visible = state.isolatedFloor === null;
          const targetY = topFloorY + 3 + explodeTop + crownDrop;
          roof.position.y += (targetY - roof.position.y) * (reducedMotion ? 1 : 0.15);
        }

        // Coloane de colț exact până la acoperiș (maxY = 77 în glb)
        const desiredColHeight = topFloorY + 3 + explodeTop;
        const colScaleY = Math.max(0.15, desiredColHeight / 77);
        for (const cv of model.cornerVerticals) {
          cv.visible = state.isolatedFloor === null;
          cv.scale.y += (colScaleY - cv.scale.y) * 0.15;
        }

        // Palmieri în briza mării
        if (!reducedMotion) {
          for (const palm of model.palms) {
            palm.obj.rotation.z = palm.baseRotZ + Math.sin(t * 1.35 + palm.phase) * 0.032;
            palm.obj.rotation.x = palm.baseRotX + Math.cos(t * 0.95 + palm.phase) * 0.022;
          }
        }

        // Lumini arhitecturale + far de acoperiș
        for (const g of model.glowMaterials) {
          if (g.kind === "beacon") {
            const blink = Math.pow(Math.max(0, Math.sin(t * 3.4)), 6);
            g.material.emissiveIntensity = 0.35 + blink * 3.2;
          } else if (g.kind === "pool") {
            g.material.emissiveIntensity =
              g.max * Math.max(0.35, smoothedAtmo.buildingGlow) * (0.82 + 0.18 * Math.sin(t * 2.1));
          } else {
            const breathe = 0.9 + 0.1 * Math.sin(t * 1.6);
            g.material.emissiveIntensity = g.max * smoothedAtmo.buildingGlow * breathe;
          }
        }

        // Camere Smart Glass: slide-out la hover/selecție + undă discretă de lumină pe alertă/curățenie
        const selectedRoom = state.selectedUnitId ? model.byUnitId.get(state.selectedUnitId) : undefined;
        for (const room of model.rooms) {
          if (room.floorIndex > fc) continue;
          const isHovered = room === hoveredRoom;
          const isSel = room === selectedRoom;
          const targetPop = isHovered ? 0.95 : isSel ? 0.65 : 0;
          room.popped += (targetPop - room.popped) * 0.18;
          room.group.position.z = room.outward * room.popped + (room.group.userData.baseZ as number);

          const unit = room.unit;
          const material = asStandard(room.body.material);
          if (unit && material && unit.state === "alert") {
            material.emissiveIntensity = 0.65 + 0.55 * Math.sin(t * 4.2);
          }

          const lightMat = room.light && asStandard(room.light.material);
          if (lightMat) {
            const targetLight = unit?.occupied
              ? 2.6 * Math.max(0.3, smoothedAtmo.buildingGlow)
              : 0.15 * smoothedAtmo.buildingGlow;
            lightMat.emissiveIntensity += (targetLight - lightMat.emissiveIntensity) * 0.12;
          }

          // Animații integrate direct în fațada camerei (fără obiecte plutitoare care să blocheze textul!)
          if (unit && room.bayDisplay && !reducedMotion) {
            const bay = room.bayDisplay;
            if (unit.state === "alert") {
              const pulse = 0.5 + 0.5 * Math.sin(t * 4.8);
              bay.frameMat.opacity = 0.55 + pulse * 0.45;
              bay.topLedMat.opacity = 0.55 + pulse * 0.45;
              const sweep = ((t * 0.75) % 1) * 2.2 - 1.1;
              bay.shimmerMesh.position.y = sweep;
              bay.shimmerMat.opacity = Math.sin(((sweep + 1.1) / 2.2) * Math.PI) * 0.28;
            } else if (unit.state === "cleaning") {
              const sweep = ((t * 0.45 + room.floorIndex * 0.25) % 1) * 2.2 - 1.1;
              bay.shimmerMesh.position.y = sweep;
              bay.shimmerMat.opacity = Math.sin(((sweep + 1.1) / 2.2) * Math.PI) * 0.18;
            } else if (isSel || isHovered) {
              bay.frameMat.opacity = 0.8 + 0.2 * Math.sin(t * 4.0);
              bay.shimmerMat.opacity = 0;
            } else {
              bay.shimmerMat.opacity = 0;
            }
          }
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
            if (f >= 1 && f <= activeFloorCountRef.current && !reducedMotion) {
              group.position.y = origBaseY + 14 + f * 2.5;
            }
          }
        }

        const topY = GROUND_HEIGHT + activeFloorCountRef.current * FLOOR_HEIGHT;
        const techFloor = floorGroups.get(MODEL_TOTAL_FLOORS + 1);
        if (techFloor) techFloor.group.position.y = topY + (reducedMotion ? 0 : 18);
        const roofObj = root.getObjectByName("roof");
        if (roofObj) roofObj.position.y = topY + 3 + (reducedMotion ? 0 : 18);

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
              bayDisplay: null,
            };
            rooms.push(room);
            if (f <= MAX_DISPLAY_FLOORS) {
              hitTargets.push(body);
              bodyToRoom.set(body.uuid, room);
            }
          }
        }

        // Înlocuim materialul piscinei cu shaderul GLSL de caustice + ascundem marea statică veche ca să strălucească oceanul nostru GLSL!
        const poolNode = root.getObjectByName("pool_water");
        if (poolNode) {
          poolNode.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = poolShader.material;
            }
          });
        }
        const staticSea = root.getObjectByName("sea");
        if (staticSea) staticSea.visible = false;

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
                  max: Math.max(material.emissiveIntensity || 1.2, 1.65),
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
          effects,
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
          if (r.bayDisplay) r.bayDisplay.dispose();
        }
        scene.remove(model.scene);
      }
      skyDome.dispose();
      ocean.dispose();
      poolShader.dispose();
      effects.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      modelRef.current = null;
    };
  }, [webglError]);

  // ── Starea camerelor + fațade Smart Glass ──
  useEffect(() => {
    const model = modelRef.current;
    if (!model || status !== "ready") return;
    applyRoomStates(
      model,
      placement,
      activeFilter,
      selectedUnitId,
      focusActiveOnly,
      hitTargetsRef.current,
      bodyToRoomRef.current,
    );
  }, [placement, activeFilter, selectedUnitId, focusActiveOnly, status]);

  if (webglError || status === "failed") {
    return (
      <Suspense fallback={<div className="h-[540px] w-full rounded-[26px] bg-slate-900/10" />}>
        <LegacyBuilding3D {...props} />
      </Suspense>
    );
  }

  const activeTimePreset =
    solarHour >= 10 && solarHour <= 16
      ? "day"
      : solarHour > 16 && solarHour < 21
        ? "sunset"
        : "night";

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[26px] border border-[#163661]/35 shadow-[0_24px_60px_-24px_rgba(6,22,48,0.55)] select-none ${
        tall ? "h-[600px] sm:h-[720px]" : "h-[480px] sm:h-[600px]"
      }`}
      aria-label="Model 3D interactiv Hotel Radu"
    >
      <div ref={mountRef} className="h-full w-full" />

      {status === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#071a38]/65 backdrop-blur-xs text-white">
          <Box size={24} className="text-sky-300 animate-bounce" />
          <span className="text-[13px] font-semibold">Se asamblează Digital Twin 3D Hotel Radu…</span>
        </div>
      )}

      {/* Top-Left Brand + Live Legend + Alert Jump */}
      <div className="absolute left-3.5 top-3.5 sm:left-5 sm:top-5 flex flex-col gap-2 max-w-[330px]">
        <div className="pointer-events-none inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-[#071a38]/75 px-3.5 py-1.5 backdrop-blur-md text-white shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
          <Box size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-bold uppercase tracking-[0.14em]">
            Digital Twin 3D · {activeFloorCount} etaje
          </span>
        </div>

        <div className="pointer-events-none hidden sm:inline-flex items-center gap-2.5 self-start rounded-xl border border-white/15 bg-[#071a38]/65 px-3 py-1.5 text-[10.5px] font-semibold text-sky-100/95 backdrop-blur-md">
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

        {firstAlertUnit && (
          <button
            type="button"
            onClick={() => {
              setIsolatedFloor(null);
              onSelectUnit(firstAlertUnit);
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-rose-400/60 bg-rose-600/85 hover:bg-rose-500 px-3 py-1.5 text-[11px] font-bold text-white shadow-lg backdrop-blur-md transition cursor-pointer"
          >
            <AlertTriangle size={12} className="animate-pulse shrink-0" />
            <span>Sari la alerta din camera {firstAlertUnit.unit_number}</span>
          </button>
        )}
      </div>

      {/* Top-Right Studio Controls */}
      <div className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 flex flex-wrap items-center justify-end gap-1.5 max-w-[70%]">
        {/* Solar Presets + Live 24h Scrubber */}
        <div
          className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-[#071a38]/75 p-1 backdrop-blur-md"
          role="group"
          aria-label="Iluminare și oră scenă 3D"
        >
          {(
            [
              { key: "day", label: "Zi", hour: 13.0, icon: Sun },
              { key: "sunset", label: "Apus", hour: 19.2, icon: Sunrise },
              { key: "night", label: "Noapte", hour: 23.0, icon: Moon },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = !solarCycle && activeTimePreset === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setSolarCycle(false);
                  setSolarHour(item.hour);
                }}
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

          <div className="hidden xl:flex items-center gap-2 pl-2 pr-1.5 border-l border-white/15">
            <input
              type="range"
              min={0}
              max={23.9}
              step={0.1}
              value={solarHour}
              aria-label="Ora zilei în scena 3D"
              onChange={(e) => {
                setSolarCycle(false);
                setSolarHour(Number(e.target.value));
              }}
              className="w-20 accent-sky-400 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => setSolarCycle((v) => !v)}
              aria-pressed={solarCycle}
              title="Pornește sau oprește ciclul solar 24h"
              className={`rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-bold border-none cursor-pointer tabular-nums transition ${
                solarCycle
                  ? "bg-amber-400 text-[#05142d]"
                  : "bg-white/10 text-sky-100 hover:bg-white/20"
              }`}
            >
              {formatSolarClock(solarHour)}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setFocusActiveOnly((v) => !v)}
          aria-pressed={focusActiveOnly}
          title="Estompează modulele decorative ca să evidențieze clar camerele reale"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] font-bold backdrop-blur-md transition cursor-pointer ${
            focusActiveOnly
              ? "border-sky-300 bg-sky-400 text-[#05142d]"
              : "border-white/20 bg-[#071a38]/75 text-white hover:bg-[#0c264f]/90"
          }`}
        >
          <Focus size={13} aria-hidden="true" />
          <span className="hidden lg:inline">Focus camere</span>
        </button>

        <button
          type="button"
          onClick={() => modelRef.current?.triggerScan()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#071a38]/75 px-3 py-2 text-[11.5px] font-bold text-white backdrop-blur-md transition hover:border-sky-300/60 hover:bg-[#0c264f]/90 cursor-pointer"
          title="Trimite o undă de scanare holografică prin toate etajele"
        >
          <Radar size={13} className="text-sky-300" aria-hidden="true" />
          <span className="hidden xl:inline">Scanare</span>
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

      {/* Bottom-Left Real Floor Selector */}
      <div className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 flex flex-wrap items-center gap-1.5 max-w-[55%]">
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
          onClick={() => setCamera("sea")}
          className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer"
        >
          <Ship size={12} aria-hidden="true" />
          Mare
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
            setFocusActiveOnly(false);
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
              {hovered.unit.state === "occupied"
                ? "Rezervată"
                : STATE_CONFIG[hovered.unit.state]?.label ?? hovered.unit.state}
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
