import { Sparkles, BrushCleaning, SearchCode, Wrench, PackagePlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import type { CleanState } from "../../types/housekeeping";

interface HousekeepingCardActionsProps {
  unit: HousekeepingUnit;
  cleanState: CleanState;
  updating: boolean;
  onStatusChange: (
    unit: HousekeepingUnit,
    payload: {
      status: "active" | "cleaning" | "maintenance";
      clean_status?: "clean" | "dirty" | "inspecting";
    },
    successText: string,
  ) => void;
  onReportMaintenance: () => void;
  onReportLostFound: () => void;
}

type ActionDef = {
  state: CleanState;
  label: string;
  icon: LucideIcon;
  payload: { status: "active" | "cleaning" | "maintenance"; clean_status?: "clean" | "dirty" | "inspecting" };
  success: string;
  activeBg: string;
  activeIcon: string;
};

const ACTIONS: ActionDef[] = [
  {
    state: "clean",
    label: "Curată",
    icon: Sparkles,
    payload: { status: "active", clean_status: "clean" },
    success: "marcată Curată",
    activeBg: "bg-white text-[#0f2950] shadow-[0_2px_8px_rgba(15,41,80,0.10)] ring-1 ring-[#0f2950]/12",
    activeIcon: "text-emerald-600",
  },
  {
    state: "dirty",
    label: "Curățat",
    icon: BrushCleaning,
    payload: { status: "cleaning", clean_status: "dirty" },
    success: "marcată Necesită Curățenie",
    activeBg: "bg-amber-50 text-amber-900 shadow-[0_2px_8px_rgba(180,83,9,0.12)] ring-1 ring-amber-300/80",
    activeIcon: "text-amber-600",
  },
  {
    state: "inspecting",
    label: "Inspecție",
    icon: SearchCode,
    payload: { status: "cleaning", clean_status: "inspecting" },
    success: "pusă În Inspecție",
    activeBg: "bg-sky-50 text-[#0f2950] shadow-[0_2px_8px_rgba(2,132,199,0.12)] ring-1 ring-sky-300/80",
    activeIcon: "text-[#0284c7]",
  },
  {
    state: "maintenance",
    label: "Tehnic",
    icon: Wrench,
    payload: { status: "maintenance" },
    success: "trecută În Mentenanță",
    activeBg: "bg-rose-50 text-rose-800 shadow-[0_2px_8px_rgba(190,18,60,0.12)] ring-1 ring-rose-300/80",
    activeIcon: "text-rose-600",
  },
];

export default function HousekeepingCardActions({
  unit,
  cleanState,
  updating,
  onStatusChange,
  onReportMaintenance,
  onReportLostFound,
}: HousekeepingCardActionsProps) {
  return (
    <div className="mt-auto pt-3.5 flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#f4f7fb] p-1 border border-slate-200/75">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          const isActive = cleanState === a.state;
          return (
            <button
              key={a.label}
              type="button"
              disabled={updating}
              onClick={() => onStatusChange(unit, a.payload, a.success)}
              className={`flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 px-1 text-[10.5px] font-bold transition-all border-none cursor-pointer disabled:opacity-50 ${
                isActive
                  ? a.activeBg
                  : "bg-transparent text-slate-500 hover:text-[#0f2950] hover:bg-white/70"
              }`}
            >
              <Icon size={13} className={isActive ? a.activeIcon : "text-slate-400"} />
              <span className="truncate max-w-full">{a.label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5">
        <button
          type="button"
          onClick={onReportMaintenance}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-700 px-3 py-1.5 text-[11.5px] font-bold text-slate-600 transition cursor-pointer"
        >
          <Wrench size={12} className="text-rose-500" />
          <span>Defecțiune</span>
        </button>
        <button
          type="button"
          onClick={onReportLostFound}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white hover:border-sky-200 hover:bg-sky-50/60 hover:text-[#0369a1] px-3 py-1.5 text-[11.5px] font-bold text-slate-600 transition cursor-pointer"
        >
          <PackagePlus size={12} className="text-[#0284c7]" />
          <span>Obiect găsit</span>
        </button>
      </div>
    </div>
  );
}
