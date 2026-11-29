import { motion } from "framer-motion";
import { CheckCircle2, CalendarClock, AlertTriangle, UserCheck } from "lucide-react";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import {
  extractFloor,
  formatShortDate,
  normalizedCleanState,
  roomTitle,
  stateMeta,
  unitNumber,
  EASE,
} from "../../types/housekeeping";
import HousekeepingCardActions from "./HousekeepingCardActions";

export default function HousekeepingCard({
  unit,
  updating,
  onStatusChange,
  onReportMaintenance,
  onReportLostFound,
  index,
}: {
  unit: HousekeepingUnit;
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
  index: number;
}) {
  const cleanState = normalizedCleanState(unit);
  const meta = stateMeta(cleanState);
  const floor = extractFloor(unit);
  const occupancy = unit.occupancy_state || "vacant";
  const ticketsCount = unit.open_tickets_count || 0;

  const statusDotClass =
    cleanState === "dirty"
      ? "bg-[#0d2c5c]"
      : cleanState === "inspecting"
        ? "bg-[#0d2c5c]"
        : cleanState === "maintenance"
          ? "bg-[#8c2f39]"
          : "bg-[#1f6b45]";

  const statusPillClass =
    cleanState === "dirty"
      ? "bg-[#eef2f7] text-[#0d2c5c] border-[#e1e8f0]"
      : cleanState === "inspecting"
        ? "bg-[#eef2f7] text-[#0d2c5c] border-[#e1e8f0]"
        : cleanState === "maintenance"
          ? "bg-[#8c2f39]/10 text-[#8c2f39] border-[#8c2f39]/20"
          : "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: Math.min(index * 0.02, 0.15),
        ease: EASE,
      }}
      className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white p-5 shadow-xs transition-all duration-200 hover:border-[#0d2c5c] hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-12 w-13 shrink-0 flex-col items-center justify-center rounded-xl bg-[#0d2c5c] text-white shadow-xs">
            <span className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#94a3b8]">
              Et. {floor}
            </span>
            <span className="font-mono text-[18px] font-bold leading-tight text-white">
              {unitNumber(unit)}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="truncate font-['Outfit',sans-serif] text-[16px] font-bold leading-snug text-[#0d2c5c]"
              title={roomTitle(unit)}
            >
              {roomTitle(unit)}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${statusPillClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`} />
                {meta.label}
              </span>
              {ticketsCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#8c2f39]/10 px-2 py-0.5 text-[10px] font-bold text-[#8c2f39]">
                  <AlertTriangle size={10} /> {ticketsCount} tichet{ticketsCount > 1 ? "e" : ""}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-[52px] flex flex-col justify-center rounded-xl border border-[#e1e8f0] bg-[#f8fafd] px-3.5 py-2.5 text-[12px]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0d2c5c]">
            {occupancy === "checkout_today" ? (
              <>
                <CalendarClock size={13} className="text-[#8c2f39]" />
                <span className="text-[#8c2f39] font-bold">Check-out azi · Prioritate</span>
              </>
            ) : occupancy === "checkin_today" ? (
              <>
                <UserCheck size={13} className="text-[#0d2c5c]" />
                <span>Sosire oaspete azi</span>
              </>
            ) : occupancy === "occupied" ? (
              <>
                <UserCheck size={13} className="text-[#1f6b45]" />
                <span className="text-[#1f6b45]">Oaspete cazat acum</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={13} className="text-[#6b7c99]" />
                <span className="text-[#4f6280] font-medium">Cameră liberă</span>
              </>
            )}
          </span>
          {(unit.check_in || unit.check_out) && (
            <span className="text-[11px] font-medium text-[#6b7c99] tabular-nums">
              {formatShortDate(unit.check_in)} – {formatShortDate(unit.check_out)}
            </span>
          )}
        </div>
        {unit.guest_name ? (
          <p className="mt-0.5 truncate text-[11.5px] text-[#4f6280]">
            Oaspete: <span className="font-semibold text-[#0d2c5c]">{unit.guest_name}</span>
          </p>
        ) : (
          <p className="mt-0.5 text-[11px] text-[#6b7c99]">
            Disponibilă pentru cazare sau pregătire
          </p>
        )}
      </div>

      {unit.notes && (
        <p className="rounded-xl border border-[#e1e8f0] bg-white px-3 py-2 text-[11.5px] text-[#4f6280]">
          {unit.notes}
        </p>
      )}

      <HousekeepingCardActions
        unit={unit}
        cleanState={cleanState}
        updating={updating}
        onStatusChange={onStatusChange}
        onReportMaintenance={onReportMaintenance}
        onReportLostFound={onReportLostFound}
      />
    </motion.div>
  );
}
