import { Sparkles, BrushCleaning, SearchCode, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { CleanState } from "../../types/housekeeping";

export type HousekeepingActionDef = {
  state: CleanState;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  payload: { status: "active" | "cleaning" | "maintenance"; clean_status?: "clean" | "dirty" | "inspecting" };
  success: string;
  activeIcon: string;
  activeDot: string;
};

export const HOUSEKEEPING_ACTIONS: HousekeepingActionDef[] = [
  {
    state: "clean",
    label: "Curată",
    shortLabel: "Curată",
    icon: Sparkles,
    payload: { status: "active", clean_status: "clean" },
    success: "marcată Curată",
    activeIcon: "text-emerald-600",
    activeDot: "bg-emerald-500",
  },
  {
    state: "dirty",
    label: "De curățat",
    shortLabel: "Curățat",
    icon: BrushCleaning,
    payload: { status: "cleaning", clean_status: "dirty" },
    success: "marcată Necesită Curățenie",
    activeIcon: "text-amber-600",
    activeDot: "bg-amber-500",
  },
  {
    state: "inspecting",
    label: "Inspecție",
    shortLabel: "Inspecție",
    icon: SearchCode,
    payload: { status: "cleaning", clean_status: "inspecting" },
    success: "pusă În Inspecție",
    activeIcon: "text-[#0284c7]",
    activeDot: "bg-[#0284c7]",
  },
  {
    state: "maintenance",
    label: "Tehnic",
    shortLabel: "Tehnic",
    icon: Wrench,
    payload: { status: "maintenance" },
    success: "trecută În Mentenanță",
    activeIcon: "text-rose-600",
    activeDot: "bg-rose-500",
  },
];

export function sanitizeRoomTitle(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "Cameră Hotel Radu";
  if (/(.{1,3})\1{4,}/i.test(trimmed)) return "Cameră Hotel Radu";
  if (trimmed.length > 42 && !trimmed.includes(" ")) return "Cameră Hotel Radu";
  return trimmed;
}

export function formatCleanedTime(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const isSameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const time = d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
  return isSameDay
    ? `Curățată azi ${time}`
    : `Curățată ${d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" })}`;
}
