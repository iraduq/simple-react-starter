import {
  AlertTriangle,
  Ban,
  BedDouble,
  BrushCleaning,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

export type HotelUnitState =
  | "alert"
  | "out_of_service"
  | "cleaning"
  | "occupied"
  | "free";

export type HotelUnitCleanStatus = "clean" | "dirty" | "inspecting";

export interface HotelMapTicket {
  code: string;
  title: string;
  category: string;
  priority: string;
  status: string;
}

export interface HotelMapComplaint {
  id: number;
  category: string;
  severity: string;
  summary: string | null;
}

export interface HotelMapUnit {
  unit_id: string;
  unit_number: string;
  room_title: string;
  state: HotelUnitState;
  clean_status: HotelUnitCleanStatus;
  occupied: boolean;
  arrival_today: boolean;
  departure_today: boolean;
  guest_name: string | null;
  urgent_tickets: number;
  tickets: HotelMapTicket[];
  complaints: HotelMapComplaint[];
}

export interface HotelMapFloor {
  floor: number;
  units: HotelMapUnit[];
}

export interface HotelMapSummary {
  alert: number;
  out_of_service: number;
  cleaning: number;
  occupied: number;
  free: number;
}

export interface HotelMapResponse {
  generated_at: string;
  summary: HotelMapSummary;
  floors: HotelMapFloor[];
}

export interface UnitInsightResponse {
  unit_id: string;
  summary: string;
  recommendations: string[];
  engine: "ai" | "rules";
}

export interface StateVisualConfig {
  key: HotelUnitState;
  label: string;
  pluralLabel: string;
  icon: LucideIcon;
  counterBg: string;
  counterBorder: string;
  counterText: string;
  counterActiveRing: string;
  windowSurface: string;
  windowBorder: string;
  windowNumber: string;
  badgeCls: string;
  dotCls: string;
  hatched?: boolean;
  pulse?: boolean;
}

export const STATE_ORDER: HotelUnitState[] = [
  "alert",
  "cleaning",
  "occupied",
  "free",
  "out_of_service",
];

export const STATE_CONFIG: Record<HotelUnitState, StateVisualConfig> = {
  alert: {
    key: "alert",
    label: "Alertă",
    pluralLabel: "Alerte",
    icon: AlertTriangle,
    counterBg: "bg-red-50/90",
    counterBorder: "border-red-200/90",
    counterText: "text-red-700",
    counterActiveRing: "ring-2 ring-red-500 border-red-400 bg-red-100/80",
    windowSurface: "bg-gradient-to-b from-red-50 to-rose-100/75",
    windowBorder: "border-red-400 hover:border-red-500",
    windowNumber: "text-red-950",
    badgeCls: "bg-red-600 text-white",
    dotCls: "bg-red-500",
    pulse: true,
  },
  cleaning: {
    key: "cleaning",
    label: "Curățenie",
    pluralLabel: "În curățenie",
    icon: BrushCleaning,
    counterBg: "bg-orange-50/90",
    counterBorder: "border-orange-200/90",
    counterText: "text-orange-700",
    counterActiveRing: "ring-2 ring-orange-500 border-orange-400 bg-orange-100/80",
    windowSurface: "bg-gradient-to-b from-orange-50 to-amber-100/70",
    windowBorder: "border-orange-300 hover:border-orange-500",
    windowNumber: "text-orange-950",
    badgeCls: "bg-orange-500 text-white",
    dotCls: "bg-orange-500",
  },
  occupied: {
    key: "occupied",
    label: "Ocupată",
    pluralLabel: "Ocupate",
    icon: BedDouble,
    counterBg: "bg-sky-50/90",
    counterBorder: "border-sky-200/90",
    counterText: "text-sky-800",
    counterActiveRing: "ring-2 ring-sky-500 border-sky-400 bg-sky-100/80",
    windowSurface: "bg-gradient-to-b from-sky-50 to-blue-100/70",
    windowBorder: "border-sky-300 hover:border-sky-500",
    windowNumber: "text-[#0f2950]",
    badgeCls: "bg-sky-600 text-white",
    dotCls: "bg-sky-500",
  },
  free: {
    key: "free",
    label: "Liberă",
    pluralLabel: "Libere",
    icon: CheckCircle2,
    counterBg: "bg-emerald-50/90",
    counterBorder: "border-emerald-200/90",
    counterText: "text-emerald-700",
    counterActiveRing: "ring-2 ring-emerald-500 border-emerald-400 bg-emerald-100/80",
    windowSurface: "bg-gradient-to-b from-emerald-50 to-emerald-100/65",
    windowBorder: "border-emerald-300 hover:border-emerald-500",
    windowNumber: "text-emerald-950",
    badgeCls: "bg-emerald-600 text-white",
    dotCls: "bg-emerald-500",
  },
  out_of_service: {
    key: "out_of_service",
    label: "Indisponibilă",
    pluralLabel: "Indisponibile",
    icon: Ban,
    counterBg: "bg-slate-100/90",
    counterBorder: "border-slate-300/90",
    counterText: "text-slate-700",
    counterActiveRing: "ring-2 ring-slate-500 border-slate-500 bg-slate-200/80",
    windowSurface: "bg-slate-100",
    windowBorder: "border-slate-300 hover:border-slate-500",
    windowNumber: "text-slate-700",
    badgeCls: "bg-slate-600 text-white",
    dotCls: "bg-slate-500",
    hatched: true,
  },
};

export function floorLabel(floor: number): string {
  return floor === 0 ? "Parter" : `Etajul ${floor}`;
}

export function cleanStatusLabel(cleanStatus: HotelUnitCleanStatus): string {
  switch (cleanStatus) {
    case "clean":
      return "Curată";
    case "inspecting":
      return "În inspecție";
    default:
      return "De curățat";
  }
}

export function unitFingerprint(unit: HotelMapUnit): string {
  return JSON.stringify([
    unit.state,
    unit.clean_status,
    unit.occupied,
    unit.arrival_today,
    unit.departure_today,
    unit.guest_name,
    unit.urgent_tickets,
    unit.tickets.map((t) => `${t.code}:${t.status}:${t.priority}`),
    unit.complaints.map((c) => `${c.id}:${c.severity}:${c.category}`),
  ]);
}

export function buildUnitAriaLabel(unit: HotelMapUnit): string {
  const cfg = STATE_CONFIG[unit.state] ?? STATE_CONFIG.free;
  const parts: string[] = [
    `Camera ${unit.unit_number}`,
    unit.room_title,
    `stare: ${cfg.label}`,
    `curățenie: ${cleanStatusLabel(unit.clean_status)}`,
  ];
  if (unit.occupied) parts.push("ocupată");
  if (unit.arrival_today) parts.push("sosire azi");
  if (unit.departure_today) parts.push("plecare azi");
  if (unit.tickets.length > 0) {
    parts.push(`${unit.tickets.length} ${unit.tickets.length === 1 ? "tichet" : "tichete"}`);
  }
  if (unit.complaints.length > 0) {
    parts.push(`${unit.complaints.length} ${unit.complaints.length === 1 ? "plângere" : "plângeri"}`);
  }
  return parts.join(", ");
}
