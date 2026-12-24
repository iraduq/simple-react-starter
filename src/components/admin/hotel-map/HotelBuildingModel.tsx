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
  RotateCcw,
  Sun,
  Sunrise,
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

const LegacyBuilding3D = lazy(() => import("./HotelBuilding3D"));

export interface HotelBuildingModelProps {
  floors: HotelMapFloor[];
  activeFilter: HotelUnitState | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: HotelMapUnit) => void;
  tall?: boolean;
}

type CameraPreset = "isometric" | "front" | "top";

const MODEL_URL = "/models/hotel_radu.glb";
const MODEL_FLOORS = 23; // etaje de camere în model (floor_01 ... floor_23)
const ROOMS_PER_FLOOR = 36; // 18 spre mare + 18 în spate
const FLOOR_HEIGHT = 3;
const GROUND_HEIGHT = 5;
const EXPLODE_GAP = 4;
const TOWER_CENTER_Y = 38;

const LIGHTING_BACKGROUNDS: Record<SceneLightingMode, string> = {
  sunset: "linear-gradient(180deg, #0b1e3d 0%, #1c3d6e 42%, #d97757 86%, #f4b07e 100%)",
  day: "linear-gradient(180deg, #0ea5e9 0%, #7dd3fc 52%, #e0f2fe 100%)",
  night: "linear-gradient(180deg, #020817 0%, #071733 55%, #0f2950 100%)",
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
  /** Cât de aprinse sunt luminile clădirii (0 ziua, 1 noaptea). */
  glow: number;
}

const LIGHTING: Record<SceneLightingMode, LightingSetup> = {
  day: {
    fog: "#bae6fd", fogDensity: 0.0016, hemiSky: "#e0f2fe", hemiGround: "#d6c9a8", hemiIntensity: 1.1,
    sun: "#fff4dc", sunIntensity: 2.6, sunPosition: [60, 120, 90], exposure: 1.0, glow: 0,
  },
  sunset: {
    fog: "#34507a", fogDensity: 0.0022, hemiSky: "#b7c8e8", hemiGround: "#3b4f73", hemiIntensity: 1.0,
    sun: "#ffc08a", sunIntensity: 1.7, sunPosition: [-120, 30, 80], exposure: 1.05, glow: 0.55,
  },
  night: {
    fog: "#071733", fogDensity: 0.0026, hemiSky: "#27407a", hemiGround: "#05101f", hemiIntensity: 0.55,
    sun: "#7aa2ff", sunIntensity: 0.55, sunPosition: [-60, 90, -40], exposure: 1.15, glow: 1,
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
}

interface ModelRefs {
  scene: THREE.Object3D;
  rooms: RoomNode[];
  byUnitId: Map<string, RoomNode>;
  floorGroups: Map<number, { group: THREE.Object3D; baseY: number }>;
  setLighting: (mode: SceneLightingMode) => void;
  sceneLights: { hemi: THREE.HemisphereLight; sun: THREE.DirectionalLight };
  glowMaterials: { material: THREE.MeshStandardMaterial; max: number }[];
  setCamera: (preset: CameraPreset | { floorIndex: number }) => void;
  selection: THREE.LineSegments;
}

/** Testele automate rulează WebGL pe procesor: modelul greu se încarcă doar când un test îl cere explicit. */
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
        modelPromise = null; // permite o nouă încercare la următoarea deschidere
        throw error;
      });
  }
  return modelPromise;
}

/** Numele nodului camerei din model: etajul pe două cifre, apoi poziția pe etaj pe două cifre. */
function roomNodeName(floor: number, slot: number): string {
  return `room_${String(floor).padStart(2, "0")}${String(slot).padStart(2, "0")}`;
}

function numericUnitKey(unit: HotelMapUnit): number {
  const digits = unit.unit_number.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function applyRoomStates(
  model: ModelRefs,
  placement: { floor: number; slot: number; unit: HotelMapUnit }[],
  activeFilter: HotelUnitState | null,
  lighting: SceneLightingMode,
): void {
  const glow = LIGHTING[lighting].glow;
  const bySlot = new Map<string, HotelMapUnit>();
  for (const p of placement) bySlot.set(roomNodeName(p.floor, p.slot), p.unit);

  for (const room of model.rooms) {
    const unit = bySlot.get(room.group.name) ?? null;
    room.unit = unit;
    if (unit) model.byUnitId.set(unit.unit_id, room);
    const body = asStandard(room.body.material);
    const glass = room.glass ? asStandard(room.glass.material) : null;
    const light = room.light ? asStandard(room.light.material) : null;
    const dimmed = Boolean(activeFilter && (!unit || unit.state !== activeFilter));
    if (body) {
      body.transparent = dimmed;
      body.opacity = dimmed ? 0.16 : 1;
      body.depthWrite = !dimmed;
      if (unit) {
        const palette = STATE_3D_COLORS[unit.state] ?? STATE_3D_COLORS.free;
        const strength = unit.state === "free" ? 0.25 : unit.state === "occupied" ? 0.5 : 0.85;
        body.color.copy(room.baseColor).lerp(new THREE.Color(palette.hex), strength);
        body.emissive.set(palette.emissive);
        body.emissiveIntensity = unit.state === "alert" ? 0.7 : unit.state === "free" ? 0 : 0.18;
      } else {
        body.color.copy(room.baseColor).lerp(new THREE.Color("#94a3b8"), 0.35);
        body.emissive.set("#000000");
        body.emissiveIntensity = 0;
      }
    }
    if (glass) {
      glass.transparent = true;
      glass.opacity = dimmed ? 0.1 : Math.max(glass.opacity, 0.35);
    }
    if (light) light.emissiveIntensity = unit?.occupied ? 2.2 * glow : 0.15 * glow;
  }
}

export default function HotelBuildingModel(props: HotelBuildingModelProps) {
  const { floors, activeFilter, selectedUnitId, onSelectUnit, tall = false } = props;
  const mountRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<ModelRefs | null>(null);
  const [lighting, setLighting] = useState<SceneLightingMode>("sunset");
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isolatedFloor, setIsolatedFloor] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ unit: HotelMapUnit; x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [webglError] = useState<boolean>(() => !hasWebGLSupport());

  const sortedFloorsAsc = useMemo(() => [...floors].sort((a, b) => a.floor - b.floor), [floors]);
  const sortedFloorsDesc = useMemo(() => [...sortedFloorsAsc].reverse(), [sortedFloorsAsc]);

  // valori citite din bucla de randare, fără să refacă scena
  const live = useRef({ exploded, autoRotate, isolatedFloor, lighting, activeFilter, selectedUnitId, onSelectUnit });
  useEffect(() => {
    live.current = { exploded, autoRotate, isolatedFloor, lighting, activeFilter, selectedUnitId, onSelectUnit };
  }, [exploded, autoRotate, isolatedFloor, lighting, activeFilter, selectedUnitId, onSelectUnit]);

  // unitățile reale se așază pe camerele din model, în ordinea numerelor
  const placement = useMemo(() => {
    const out: { floor: number; slot: number; unit: HotelMapUnit }[] = [];
    for (const fl of sortedFloorsAsc) {
      if (fl.floor < 1 || fl.floor > MODEL_FLOORS) continue;
      [...fl.units]
        .sort((a, b) => numericUnitKey(a) - numericUnitKey(b))
        .slice(0, ROOMS_PER_FLOOR)
        .forEach((unit, index) => out.push({ floor: fl.floor, slot: index + 1, unit }));
    }
    return out;
  }, [sortedFloorsAsc]);

  const setCamera = useCallback((preset: CameraPreset | { floorIndex: number }) => {
    modelRef.current?.setCamera(preset);
  }, []);

  const focusFloor = (floorNum: number | null) => {
    setIsolatedFloor(floorNum);
    if (floorNum === null) setCamera("isometric");
    else setCamera({ floorIndex: Math.min(MODEL_FLOORS, Math.max(1, floorNum)) });
  };

  // ── Scena: se creează o singură dată ──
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 520);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2("#2a4468", 0.002);
    const camera = new THREE.PerspectiveCamera(
      38, (container.clientWidth || 800) / (container.clientHeight || 520), 0.5, 900,
    );
    camera.position.set(95, 78, 120);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.target.set(0, TOWER_CENTER_Y, 0);
    controls.minDistance = 25;
    controls.maxDistance = 340;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.autoRotateSpeed = 0.9;

    const hemi = new THREE.HemisphereLight("#ffffff", "#444444", 1);
    const sun = new THREE.DirectionalLight("#ffffff", 2);
    scene.add(hemi, sun);

    const selection = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 3.2, 4.4)),
      new THREE.LineBasicMaterial({ color: "#38bdf8" }),
    );
    selection.visible = false;
    scene.add(selection);

    let cameraCommand: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
    const presets = (preset: CameraPreset | { floorIndex: number }) => {
      if (typeof preset === "object") {
        const y = GROUND_HEIGHT + (preset.floorIndex - 0.5) * FLOOR_HEIGHT + (live.current.exploded ? preset.floorIndex * EXPLODE_GAP : 0);
        cameraCommand = { pos: new THREE.Vector3(40, y + 14, 70), target: new THREE.Vector3(0, y, 0) };
      } else if (preset === "front") {
        cameraCommand = { pos: new THREE.Vector3(0, TOWER_CENTER_Y + 4, 150), target: new THREE.Vector3(0, TOWER_CENTER_Y, 0) };
      } else if (preset === "top") {
        cameraCommand = { pos: new THREE.Vector3(0, 190, 55), target: new THREE.Vector3(0, 10, 0) };
      } else {
        cameraCommand = { pos: new THREE.Vector3(95, 78, 120), target: new THREE.Vector3(0, TOWER_CENTER_Y, 0) };
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitTargets: THREE.Mesh[] = [];
    const bodyToRoom = new Map<string, RoomNode>();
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
    let model: ModelRefs | null = null;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const state = live.current;

      if (cameraCommand) {
        camera.position.lerp(cameraCommand.pos, reducedMotion ? 1 : 0.075);
        controls.target.lerp(cameraCommand.target, reducedMotion ? 1 : 0.09);
        if (camera.position.distanceTo(cameraCommand.pos) < 0.4) cameraCommand = null;
      }
      controls.autoRotate = state.autoRotate && !reducedMotion;
      controls.update();

      if (model) {
        // etajele se depărtează sau se ascund pentru izolare
        for (const [index, entry] of model.floorGroups) {
          const lift = state.exploded ? index * EXPLODE_GAP : 0;
          entry.group.position.y += (entry.baseY + lift - entry.group.position.y) * 0.12;
          const iso = state.isolatedFloor;
          entry.group.visible = iso === null || index === iso || index === 0;
        }
        const roof = model.scene.getObjectByName("roof");
        if (roof) {
          const lift = state.exploded ? (MODEL_FLOORS + 1) * EXPLODE_GAP : 0;
          roof.position.y += (lift - roof.position.y) * 0.12;
          roof.visible = state.isolatedFloor === null;
        }

        const selectedRoom = state.selectedUnitId ? model.byUnitId.get(state.selectedUnitId) : undefined;
        for (const room of model.rooms) {
          const target = room === hoveredRoom ? 0.55 : 0;
          room.popped += (target - room.popped) * 0.2;
          room.group.position.z = room.outward * room.popped + (room.group.userData.baseZ as number);

          const unit = room.unit;
          const material = asStandard(room.body.material);
          if (unit && material && unit.state === "alert") {
            material.emissiveIntensity = 0.55 + 0.4 * Math.sin(t * 3.2);
          }
        }
        if (selectedRoom) {
          selectedRoom.group.getWorldPosition(tmp);
          model.selection.position.set(tmp.x, tmp.y + 1.5, tmp.z + selectedRoom.outward * 0.7);
          model.selection.visible = selectedRoom.group.visible && selectedRoom.group.parent?.visible !== false;
        } else {
          model.selection.visible = false;
        }

        const water = model.scene.getObjectByName("pool_water");
        if (water) {
          water.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              const mat = asStandard(child.material);
              if (mat?.map) mat.map.offset.x = (t * 0.015) % 1;
            }
          });
        }
      }
      renderer.render(scene, camera);
    };

    const applyLighting = (mode: SceneLightingMode) => {
      const cfg = LIGHTING[mode];
      scene.fog = new THREE.FogExp2(cfg.fog, cfg.fogDensity);
      hemi.color.set(cfg.hemiSky);
      hemi.groundColor.set(cfg.hemiGround);
      hemi.intensity = cfg.hemiIntensity;
      sun.color.set(cfg.sun);
      sun.intensity = cfg.sunIntensity;
      sun.position.set(...cfg.sunPosition);
      renderer.toneMappingExposure = cfg.exposure;
      if (model) {
        for (const g of model.glowMaterials) g.material.emissiveIntensity = g.max * cfg.glow;
        for (const room of model.rooms) {
          const light = room.light && asStandard(room.light.material);
          if (light) light.emissiveIntensity = room.unit && room.unit.occupied ? 2.2 * cfg.glow : 0.15 * cfg.glow;
        }
      }
    };
    applyLighting(live.current.lighting);
    animate();

    loadModel()
      .then((source) => {
        if (disposed) return;
        const root = source;
        scene.add(root);
        const rooms: RoomNode[] = [];
        const byUnitId = new Map<string, RoomNode>();
        const floorGroups = new Map<number, { group: THREE.Object3D; baseY: number }>();
        const glowMaterials: { material: THREE.MeshStandardMaterial; max: number }[] = [];

        // unitățile din baza de date → camerele din model
        const slotOf = new Map<string, HotelMapUnit>();
        for (const p of placement) slotOf.set(roomNodeName(p.floor, p.slot), p.unit);

        for (let f = 0; f <= MODEL_FLOORS + 1; f++) {
          const group = root.getObjectByName(`floor_${String(f).padStart(2, "0")}`);
          if (group && f >= 1 && f <= MODEL_FLOORS) floorGroups.set(f, { group, baseY: group.position.y });
          if (group && (f === 0 || f === MODEL_FLOORS + 1)) floorGroups.set(f, { group, baseY: group.position.y });
        }

        for (let f = 1; f <= MODEL_FLOORS; f++) {
          for (let s = 1; s <= ROOMS_PER_FLOOR; s++) {
            const name = roomNodeName(f, s);
            const group = root.getObjectByName(name);
            const body = root.getObjectByName(`${name}_body`);
            if (!group || !(body instanceof THREE.Mesh)) continue;
            const bodyMaterial = asStandard(body.material);
            const glassNode = root.getObjectByName(`${name}_glass`);
            const lightNode = root.getObjectByName(`${name}_light`);
            group.userData.baseZ = group.position.z;
            const unit = slotOf.get(name) ?? null;
            const room: RoomNode = {
              unit, group, body, floorIndex: f, outward: s <= 18 ? 1 : -1, popped: 0,
              glass: glassNode instanceof THREE.Mesh ? glassNode : null,
              light: lightNode instanceof THREE.Mesh ? lightNode : null,
              baseColor: bodyMaterial ? bodyMaterial.color.clone() : new THREE.Color("#ffffff"),
            };
            rooms.push(room);
            hitTargets.push(body);
            bodyToRoom.set(body.uuid, room);
            if (unit) byUnitId.set(unit.unit_id, room);
          }
        }

        const glowNames = [/^roof_sign/, /^roof_beacon/, /^pool_light_/, /^corner_led_/, /^floor_\d+_led$/, /^entrance_light$/,
          /^pergola_lights$/, /^garden_light_\d+$/];
        root.traverse((node) => {
          if (!glowNames.some((re) => re.test(node.name)) || !(node instanceof THREE.Mesh)) return;
          const material = asStandard(node.material);
          if (material && !glowMaterials.some((g) => g.material === material)) {
            glowMaterials.push({ material, max: Math.max(material.emissiveIntensity || 1, 1.4) });
          }
        });

        model = {
          scene: root, rooms, byUnitId, floorGroups, selection,
          sceneLights: { hemi, sun }, glowMaterials,
          setLighting: applyLighting, setCamera: presets,
        };
        modelRef.current = model;
        applyLighting(live.current.lighting);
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
      if (model) scene.remove(model.scene); // modelul rămâne în cache pentru următoarea deschidere
      renderer.dispose();
      renderer.domElement.remove();
      modelRef.current = null;
    };
    // scena se creează o dată; datele noi ajung prin efectele de mai jos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglError]);

  // ── Lumina scenei ──
  useEffect(() => {
    modelRef.current?.setLighting(lighting);
  }, [lighting, status]);

  // ── Starea camerelor: culoare, filtru, lumini interioare ──
  useEffect(() => {
    const model = modelRef.current;
    if (!model || status !== "ready") return;
    applyRoomStates(model, placement, activeFilter, lighting);
  }, [placement, activeFilter, lighting, status]);

  if (webglError || status === "failed") {
    // fără WebGL, fără model sau în teste automate rămâne varianta ușoară construită din cod
    return (
      <Suspense fallback={<div className="h-[430px] w-full rounded-[26px] bg-slate-900/10" />}>
        <LegacyBuilding3D {...props} />
      </Suspense>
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
      <div ref={mountRef} className="h-full w-full" />

      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#071a38]/40 text-[13px] font-semibold text-white">
          Se încarcă modelul 3D al hotelului…
        </div>
      )}

      <div className="pointer-events-none absolute left-3.5 top-3.5 sm:left-5 sm:top-5 flex flex-col gap-1.5 max-w-[270px]">
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/20 bg-[#071a38]/75 px-3 py-1.5 backdrop-blur-md text-white shadow-sm">
          <Box size={14} className="text-sky-300 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em]">Digital Twin 3D · Live</span>
        </div>
        <span className="hidden sm:inline-block rounded-lg bg-[#071a38]/55 px-2.5 py-1 text-[11px] font-medium text-sky-100/90 backdrop-blur-sm">
          Trage pentru rotire 360° · Scroll zoom · Click pe cameră
        </span>
      </div>

      <div className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 flex flex-wrap items-center justify-end gap-1.5 max-w-[65%]">
        <div className="inline-flex items-center rounded-xl border border-white/20 bg-[#071a38]/75 p-1 backdrop-blur-md" role="group" aria-label="Iluminare scenă 3D">
          {([
            { key: "day", label: "Zi", icon: Sun },
            { key: "sunset", label: "Apus", icon: Sunrise },
            { key: "night", label: "Noapte", icon: Moon },
          ] as const).map((item) => {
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
          onClick={() => setExploded((v) => !v)}
          aria-pressed={exploded}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[11.5px] font-bold backdrop-blur-md transition cursor-pointer ${
            exploded ? "border-sky-300 bg-sky-400 text-[#05142d]" : "border-white/20 bg-[#071a38]/75 text-white hover:bg-[#0c264f]/90"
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
            autoRotate ? "border-emerald-300 bg-emerald-400 text-[#05142d]" : "border-white/20 bg-[#071a38]/75 text-white hover:bg-[#0c264f]/90"
          }`}
        >
          {autoRotate ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          <span className="hidden md:inline">Auto-rotire</span>
        </button>
      </div>

      <div className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 flex flex-wrap items-center gap-1.5 max-w-[64%]">
        <button
          type="button"
          onClick={() => focusFloor(null)}
          aria-pressed={isolatedFloor === null}
          className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition cursor-pointer ${
            isolatedFloor === null ? "border-sky-300 bg-white text-[#0f2950]" : "border-white/20 bg-[#071a38]/75 text-sky-100 hover:bg-[#0c264f]/90"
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
                active ? "border-sky-300 bg-sky-400 text-[#05142d]" : "border-white/20 bg-[#071a38]/75 text-sky-100 hover:bg-[#0c264f]/90"
              }`}
            >
              {fl.floor === 0 ? "P" : `Et. ${fl.floor}`}
            </button>
          );
        })}
      </div>

      <div className="hidden sm:flex absolute bottom-5 right-5 items-center gap-1.5 rounded-xl border border-white/20 bg-[#071a38]/75 p-1 backdrop-blur-md">
        <button type="button" onClick={() => setCamera("isometric")} className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer">
          <Compass size={12} aria-hidden="true" />
          Izometric
        </button>
        <button type="button" onClick={() => setCamera("front")} className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer">
          <Eye size={12} aria-hidden="true" />
          Fațadă
        </button>
        <button type="button" onClick={() => setCamera("top")} className="inline-flex items-center gap-1 rounded-lg bg-transparent border-none px-2.5 py-1.5 text-[11px] font-bold text-sky-100 hover:bg-white/15 cursor-pointer">
          De sus
        </button>
        <button
          type="button"
          onClick={() => {
            setExploded(false);
            setIsolatedFloor(null);
            setCamera("isometric");
          }}
          aria-label="Resetează camera 3D"
          className="inline-flex items-center justify-center rounded-lg bg-transparent border-none p-1.5 text-sky-200 hover:bg-white/15 cursor-pointer"
        >
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>

      {hovered && (
        <div
          className="pointer-events-none absolute z-20 w-60 rounded-2xl border border-white/25 bg-[#071a38]/92 p-3 text-white shadow-2xl backdrop-blur-xl"
          style={{ left: Math.min(Math.max(12, hovered.x + 16), 540), top: Math.max(64, hovered.y - 24) }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[16px] font-extrabold tracking-tight">Camera {hovered.unit.unit_number}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATE_CONFIG[hovered.unit.state]?.badgeCls ?? "bg-sky-600 text-white"}`}>
              {STATE_CONFIG[hovered.unit.state]?.label ?? hovered.unit.state}
            </span>
          </div>
          <p className="mt-1 mb-0 truncate text-[12px] text-sky-100/85">{hovered.unit.room_title}</p>
          {hovered.unit.guest_name && (
            <p className="mt-1 mb-0 truncate text-[12px] font-semibold text-white">Oaspete: {hovered.unit.guest_name}</p>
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
          <span className="mt-2 block text-[10.5px] font-semibold text-sky-300">Click pentru detalii &amp; recomandare AI →</span>
        </div>
      )}
    </div>
  );
}
