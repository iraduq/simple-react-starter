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
  active: string;
};

const ACTIONS: ActionDef[] = [
  {
    state: "clean" as CleanState,
    label: "Curată",
    icon: Sparkles,
    payload: { status: "active", clean_status: "clean" },
    success: "marcată Curată",
    active: "bg-emerald-600 text-white shadow-xs",
  },
  {
    state: "dirty" as CleanState,
    label: "Curățat",
    icon: BrushCleaning,
    payload: { status: "cleaning", clean_status: "dirty" },
    success: "marcată Necesită Curățenie",
    active: "bg-orange-500 text-white shadow-xs",
  },
  {
    state: "inspecting" as CleanState,
    label: "Inspecție",
    icon: SearchCode,
    payload: { status: "cleaning", clean_status: "inspecting" },
    success: "pusă În Inspecție",
    active: "bg-indigo-600 text-white shadow-xs",
  },
  {
    state: "maintenance" as CleanState,
    label: "Tehnic",
    icon: Wrench,
    payload: { status: "maintenance" },
    success: "trecută În Mentenanță",
    active: "bg-rose-600 text-white shadow-xs",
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
    <div className="mt-auto pt-4 flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          const isActive = cleanState === a.state;
          return (
            <button
              key={a.label}
              type="button"
              disabled={updating}
              onClick={() => onStatusChange(unit, a.payload, a.success)}
              className={`flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 px-1 text-[10.5px] font-bold transition-all cursor-pointer disabled:opacity-50 ${
                isActive ? a.active : "text-slate-500 hover:text-slate-800 hover:bg-white/70"
              }`}
            >
              <Icon size={13} />
              <span className="truncate max-w-full">{a.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={onReportMaintenance}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/70 hover:bg-rose-100/70 px-3 py-1.5 text-[11px] font-extrabold text-rose-700 transition cursor-pointer"
        >
          <Wrench size={12} />
          <span>Defecțiune</span>
        </button>
        <button
          type="button"
          onClick={onReportLostFound}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 px-3 py-1.5 text-[11px] font-extrabold text-slate-700 transition cursor-pointer"
        >
          <PackagePlus size={12} className="text-indigo-600" />
          <span>Obiect găsit</span>
        </button>
      </div>
    </div>
  );
}
