import { Sparkles, BrushCleaning, SearchCode, Wrench, PackagePlus } from "lucide-react";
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
      <div className="rounded-xl bg-[#f0f4f9] p-1 border border-[#e1e8f0] grid grid-cols-4 gap-1">
        <button
          type="button"
          disabled={updating}
          onClick={() =>
            onStatusChange(
              unit,
              { status: "active", clean_status: "clean" },
              "marcată Curată",
            )
          }
          className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-all cursor-pointer disabled:opacity-50 ${
            cleanState === "clean"
              ? "bg-white text-[#1f6b45] shadow-xs"
              : "text-[#6b7c99] hover:text-[#1f6b45] hover:bg-white/60"
          }`}
        >
          <Sparkles size={13} />
          <span>Curată</span>
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={() =>
            onStatusChange(
              unit,
              { status: "cleaning", clean_status: "dirty" },
              "marcată Necesită Curățenie",
            )
          }
          className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-all cursor-pointer disabled:opacity-50 ${
            cleanState === "dirty"
              ? "bg-white text-[#0d2c5c] shadow-xs"
              : "text-[#6b7c99] hover:text-[#0d2c5c] hover:bg-white/60"
          }`}
        >
          <BrushCleaning size={13} />
          <span>Curățat</span>
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={() =>
            onStatusChange(
              unit,
              { status: "cleaning", clean_status: "inspecting" },
              "pusă În Inspecție",
            )
          }
          className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-all cursor-pointer disabled:opacity-50 ${
            cleanState === "inspecting"
              ? "bg-white text-[#0d2c5c] shadow-xs"
              : "text-[#6b7c99] hover:text-[#0d2c5c] hover:bg-white/60"
          }`}
        >
          <SearchCode size={13} />
          <span>Inspecție</span>
        </button>

        <button
          type="button"
          disabled={updating}
          onClick={() =>
            onStatusChange(unit, { status: "maintenance" }, "trecută În Mentenanță")
          }
          className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 px-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-all cursor-pointer disabled:opacity-50 ${
            cleanState === "maintenance"
              ? "bg-white text-[#8c2f39] shadow-xs"
              : "text-[#6b7c99] hover:text-[#8c2f39] hover:bg-white/60"
          }`}
        >
          <Wrench size={13} />
          <span>Tehnic</span>
        </button>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#eef2f7] pt-3 text-[11px]">
        <button
          type="button"
          onClick={onReportMaintenance}
          className="inline-flex items-center gap-1.5 font-semibold text-[#4f6280] transition-colors hover:text-[#0d2c5c] cursor-pointer"
        >
          <Wrench size={12} className="text-[#0d2c5c]" />
          <span>Raportează defecțiune</span>
        </button>
        <span className="h-3 w-[1px] bg-[#e1e8f0]" aria-hidden="true" />
        <button
          type="button"
          onClick={onReportLostFound}
          className="inline-flex items-center gap-1.5 font-semibold text-[#4f6280] transition-colors hover:text-[#0d2c5c] cursor-pointer"
        >
          <PackagePlus size={12} className="text-[#0d2c5c]" />
          <span>Obiect găsit</span>
        </button>
      </div>
    </>
  );
}
