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

const STATE_STYLE = {
  clean: {
    pill: "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20",
    dot: "bg-[#1f6b45]",
    badge: "bg-[#e6f2ea] border-[#1f6b45]/25 text-[#1f6b45]",
    bar: "bg-[#1f6b45]",
  },
  dirty: {
    pill: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-[#c69a3f]",
    badge: "bg-amber-50 border-amber-200 text-amber-800",
    bar: "bg-[#c69a3f]",
  },
  inspecting: {
    pill: "bg-blue-50 text-[#003580] border-blue-200",
    dot: "bg-[#003580]",
    badge: "bg-blue-50 border-blue-200 text-[#003580]",
    bar: "bg-[#003580]",
  },
  maintenance: {
    pill: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-600",
    badge: "bg-rose-50 border-rose-200 text-rose-700",
    bar: "bg-rose-500",
  },
} as const;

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
  const st = STATE_STYLE[cleanState as keyof typeof STATE_STYLE] ?? STATE_STYLE.dirty;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.15), ease: EASE }}
      className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white p-5 shadow-[0_1px_2px_rgba(13,44,92,0.04),0_12px_32px_rgba(13,44,92,0.05)] transition-all duration-200 hover:border-slate-300"
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${st.bar}`} />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`flex h-12 w-13 shrink-0 flex-col items-center justify-center rounded-xl border ${st.badge}`}>
            <span className="text-[8.5px] font-bold uppercase tracking-wider opacity-70">Et. {floor}</span>
            <span className="font-mono text-[18px] font-extrabold leading-tight">{unitNumber(unit)}</span>
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="truncate !font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold leading-snug text-slate-900"
              title={roomTitle(unit)}
            >
              {roomTitle(unit)}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${st.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot} ${cleanState === "dirty" ? "animate-pulse" : ""}`} />
                {meta.label}
              </span>
              {ticketsCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                  <AlertTriangle size={10} /> {ticketsCount} tichet{ticketsCount > 1 ? "e" : ""}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className={`min-h-[52px] flex flex-col justify-center rounded-xl border px-3.5 py-2.5 text-[12px] ${
          occupancy === "checkout_today"
            ? "border-rose-200 bg-rose-50/60"
            : occupancy === "checkin_today"
              ? "border-blue-200 bg-blue-50/60"
              : occupancy === "occupied"
                ? "border-[#1f6b45]/20 bg-[#e6f2ea]/60"
                : "border-slate-200/70 bg-slate-50/70"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold">
            {occupancy === "checkout_today" ? (
              <>
                <CalendarClock size={13} className="text-rose-700" />
                <span className="text-rose-700">Check-out azi · Prioritate</span>
              </>
            ) : occupancy === "checkin_today" ? (
              <>
                <UserCheck size={13} className="text-[#003580]" />
                <span className="text-[#003580]">Sosire oaspete azi</span>
              </>
            ) : occupancy === "occupied" ? (
              <>
                <UserCheck size={13} className="text-[#1f6b45]" />
                <span className="text-[#1f6b45]">Oaspete cazat acum</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={13} className="text-slate-400" />
                <span className="text-slate-600 font-semibold">Cameră liberă</span>
              </>
            )}
          </span>
          {(unit.check_in || unit.check_out) && (
            <span className="text-[11px] font-medium text-slate-500 tabular-nums">
              {formatShortDate(unit.check_in)} – {formatShortDate(unit.check_out)}
            </span>
          )}
        </div>
        {unit.guest_name ? (
          <p className="mt-0.5 truncate text-[11.5px] text-slate-500">
            Oaspete: <span className="font-bold text-slate-900">{unit.guest_name}</span>
          </p>
        ) : (
          <p className="mt-0.5 text-[11px] text-slate-400">Disponibilă pentru cazare sau pregătire</p>
        )}
      </div>

      {unit.notes && (
        <p className="rounded-xl border border-amber-200/70 bg-amber-50/50 px-3 py-2 text-[11.5px] text-slate-700">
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
