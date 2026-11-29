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
  idle: string;
};

const ACTIONS: ActionDef[] = [
  {
    state: "clean" as CleanState,
    label: "Curată",
    icon: Sparkles,
    payload: { status: "active", clean_status: "clean" },
    success: "marcată Curată",
    active: "bg-[#1f6b45] text-white border-[#1f6b45]",
    idle: "text-[#1f6b45] border-[#1f6b45]/20 bg-[#e6f2ea]/60 hover:bg-[#e6f2ea]",
  },
  {
    state: "dirty" as CleanState,
    label: "Curățat",
    icon: BrushCleaning,
    payload: { status: "cleaning", clean_status: "dirty" },
    success: "marcată Necesită Curățenie",
    active: "bg-[#c69a3f] text-white border-[#c69a3f]",
    idle: "text-amber-800 border-amber-200 bg-amber-50/60 hover:bg-amber-50",
  },
  {
    state: "inspecting" as CleanState,
    label: "Inspecție",
    icon: SearchCode,
    payload: { status: "cleaning", clean_status: "inspecting" },
    success: "pusă În Inspecție",
    active: "bg-[#003580] text-white border-[#003580]",
    idle: "text-[#003580] border-blue-200 bg-blue-50/60 hover:bg-blue-50",
  },
  {
    state: "maintenance" as CleanState,
    label: "Tehnic",
    icon: Wrench,
    payload: { status: "maintenance" },
    success: "trecută În Mentenanță",
    active: "bg-rose-600 text-white border-rose-600",
    idle: "text-rose-700 border-rose-200 bg-rose-50/60 hover:bg-rose-50",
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
    <>
      <div className="grid grid-cols-4 gap-1.5">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          const isActive = cleanState === a.state;
          return (
            <button
              key={a.label}
              type="button"
              disabled={updating}
              onClick={() => onStatusChange(unit, a.payload, a.success)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2 px-1 text-[10px] font-bold uppercase tracking-[0.2em] transition-all cursor-pointer disabled:opacity-50 ${
                isActive ? `${a.active} shadow-sm` : a.idle
              }`}
            >
              <Icon size={13} />
              <span>{a.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#eef2f7] pt-3.5">
        <button
          type="button"
          onClick={onReportMaintenance}
          className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-rose-700 hover:underline cursor-pointer"
        >
          <Wrench size={12} />
          <span>Raportează defecțiune</span>
        </button>
        <button
          type="button"
          onClick={onReportLostFound}
          className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#c69a3f] hover:underline cursor-pointer"
        >
          <PackagePlus size={12} />
          <span>Obiect găsit</span>
        </button>
      </div>
    </>
  );
}
