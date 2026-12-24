import { Wrench, PackagePlus } from "lucide-react";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import type { CleanState } from "../../types/housekeeping";
import { HOUSEKEEPING_ACTIONS } from "./housekeepingHelpers";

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

export default function HousekeepingCardActions({
  unit,
  cleanState,
  updating,
  onStatusChange,
  onReportMaintenance,
  onReportLostFound,
}: HousekeepingCardActionsProps) {
  return (
    <div className="mt-auto pt-3 flex flex-col gap-2.5">
      <div
        className="grid grid-cols-4 gap-1 rounded-xl bg-[#f4f8fd] p-1 border border-[#e3ecf7]"
        role="group"
        aria-label="Schimbă starea camerei"
      >
        {HOUSEKEEPING_ACTIONS.map((a) => {
          const Icon = a.icon;
          const isActive = cleanState === a.state;
          return (
            <button
              key={a.state}
              type="button"
              disabled={updating}
              aria-pressed={isActive}
              onClick={() => onStatusChange(unit, a.payload, a.success)}
              className={`min-w-0 flex flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 px-1 text-[10.5px] font-semibold transition-all border-none cursor-pointer disabled:opacity-50 ${
                isActive
                  ? "bg-white text-[#133466] shadow-[0_2px_8px_rgba(15,41,80,0.09)] ring-1 ring-[#d3e1f1]"
                  : "bg-transparent text-slate-500 hover:text-[#133466] hover:bg-white/65"
              }`}
            >
              <Icon size={13} className={isActive ? a.activeIcon : "text-slate-400"} />
              <span className="truncate max-w-full">{a.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#eef3f9]">
        <button
          type="button"
          onClick={onReportMaintenance}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] font-semibold text-slate-500 hover:bg-rose-50/80 hover:text-rose-700 bg-transparent border-none transition cursor-pointer"
        >
          <Wrench size={12} className="text-rose-400" />
          <span>Defecțiune</span>
        </button>

        <span className="h-3.5 w-px bg-[#e6eef8]" aria-hidden="true" />

        <button
          type="button"
          onClick={onReportLostFound}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11.5px] font-semibold text-slate-500 hover:bg-[#eef5fc] hover:text-[#0369a1] bg-transparent border-none transition cursor-pointer"
        >
          <PackagePlus size={12} className="text-[#0284c7]" />
          <span>Obiect găsit</span>
        </button>
      </div>
    </div>
  );
}
