import { AlertTriangle, CalendarClock, CheckCircle2, FileText, UserCheck } from "lucide-react";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import {
  extractFloor,
  formatShortDate,
  normalizedCleanState,
  roomTitle,
  stateMeta,
  unitNumber,
} from "../../types/housekeeping";
import HousekeepingCardActions from "./HousekeepingCardActions";

const STATE_STYLE = {
  clean: {
    topBar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    avatar: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
  },
  dirty: {
    topBar: "bg-gradient-to-r from-amber-500 to-orange-500",
    avatar: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-xs",
    pill: "bg-orange-50 text-orange-700 border-orange-200/80",
    dot: "bg-orange-500",
  },
  inspecting: {
    topBar: "bg-gradient-to-r from-blue-500 to-indigo-500",
    avatar: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-xs",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    dot: "bg-indigo-500",
  },
  maintenance: {
    topBar: "bg-gradient-to-r from-rose-500 to-pink-500",
    avatar: "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xs",
    pill: "bg-rose-50 text-rose-700 border-rose-200/80",
    dot: "bg-rose-500",
  },
} as const;

export default function HousekeepingCard({
  unit,
  updating,
  onStatusChange,
  onReportMaintenance,
  onReportLostFound,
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
  index?: number;
}) {
  const cleanState = normalizedCleanState(unit);
  const meta = stateMeta(cleanState);
  const floor = extractFloor(unit);
  const occupancy = unit.occupancy_state || "vacant";
  const ticketsCount = unit.open_tickets_count || 0;
  const st = STATE_STYLE[cleanState as keyof typeof STATE_STYLE] ?? STATE_STYLE.dirty;
  const rawTitle = roomTitle(unit);
  const cleanTitle = !rawTitle || /^([a-zA-Z0-9])\1{5,}$/.test(rawTitle.trim()) ? "Cameră Hotel Radu" : rawTitle;

  const occStyle =
    occupancy === "checkout_today"
      ? "border-rose-200/80 bg-rose-50/55"
      : occupancy === "checkin_today"
        ? "border-indigo-200/80 bg-indigo-50/55"
        : occupancy === "occupied"
          ? "border-emerald-200/80 bg-emerald-50/55"
          : "border-slate-200/70 bg-slate-50/85";

  return (
    <article className="group rounded-2xl border border-slate-200/80 bg-white overflow-hidden flex flex-col sm:h-[316px] transition-all duration-200 hover:border-slate-300 hover:shadow-[0_14px_34px_rgba(13,44,92,0.08)]">
      <div className={`h-1 w-full shrink-0 ${st.topBar}`} />

      <div className="p-5 flex-1 flex flex-col min-h-0">
        {/* 1. Unit Identity Header */}
        <div className="flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl ${st.avatar}`}>
              <span className="text-[8.5px] font-bold uppercase tracking-wider opacity-85">Et. {floor}</span>
              <span className="font-mono text-[16px] font-extrabold leading-tight">{unitNumber(unit)}</span>
            </div>

            <div className="min-w-0">
              <h3
                className="!font-['Plus_Jakarta_Sans',sans-serif] truncate text-[15px] font-extrabold text-slate-900 leading-snug"
                title={cleanTitle}
              >
                {cleanTitle}
              </h3>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${st.pill}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot} ${cleanState === "dirty" ? "animate-pulse" : ""}`} />
                  {meta.label}
                </span>
                {ticketsCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10.5px] font-bold text-rose-700">
                    <AlertTriangle size={10} /> {ticketsCount} tichet{ticketsCount > 1 ? "e" : ""}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. Occupancy & Notes Slot (uniform height) */}
        <div className={`mt-4 h-[74px] shrink-0 flex flex-col justify-center rounded-xl border px-3.5 py-2.5 text-[12px] ${occStyle}`}>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold truncate">
              {occupancy === "checkout_today" ? (
                <>
                  <CalendarClock size={13} className="text-rose-600 shrink-0" />
                  <span className="text-rose-700 truncate">Check-out azi · Prioritate</span>
                </>
              ) : occupancy === "checkin_today" ? (
                <>
                  <UserCheck size={13} className="text-indigo-600 shrink-0" />
                  <span className="text-indigo-700 truncate">Sosire oaspete azi</span>
                </>
              ) : occupancy === "occupied" ? (
                <>
                  <UserCheck size={13} className="text-emerald-600 shrink-0" />
                  <span className="text-emerald-700 truncate">Oaspete cazat acum</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} className="text-slate-400 shrink-0" />
                  <span className="text-slate-700 truncate">Cameră liberă</span>
                </>
              )}
            </span>
            {(unit.check_in || unit.check_out) && (
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums shrink-0">
                {formatShortDate(unit.check_in)} – {formatShortDate(unit.check_out)}
              </span>
            )}
          </div>

          {unit.notes ? (
            <p className="mt-1 flex items-center gap-1.5 truncate text-[11.5px] text-slate-600" title={unit.notes}>
              <FileText size={11} className="text-indigo-500 shrink-0" />
              <span className="truncate">{unit.notes}</span>
            </p>
          ) : unit.guest_name ? (
            <p className="mt-1 truncate text-[11.5px] text-slate-500">
              Oaspete: <span className="font-bold text-slate-800">{unit.guest_name}</span>
            </p>
          ) : (
            <p className="mt-1 truncate text-[11.5px] text-slate-400">Disponibilă pentru cazare sau pregătire</p>
          )}
        </div>

        {/* 3. Segmented Status Control & Action Footer */}
        <HousekeepingCardActions
          unit={unit}
          cleanState={cleanState}
          updating={updating}
          onStatusChange={onStatusChange}
          onReportMaintenance={onReportMaintenance}
          onReportLostFound={onReportLostFound}
        />
      </div>
    </article>
  );
}
