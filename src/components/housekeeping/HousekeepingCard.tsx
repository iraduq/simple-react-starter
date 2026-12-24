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
import { formatCleanedTime, sanitizeRoomTitle } from "./housekeepingHelpers";

const STATE_STYLE = {
  clean: {
    bar: "bg-gradient-to-r from-[#0284c7] to-emerald-500",
    pill: "bg-emerald-50/85 text-emerald-700 border-emerald-200/75",
    dot: "bg-emerald-500",
    plate: "bg-[#f4f8fd] border-[#dce6f2] text-[#133466]",
  },
  dirty: {
    bar: "bg-amber-400",
    pill: "bg-amber-50/90 text-amber-800 border-amber-200/80",
    dot: "bg-amber-500",
    plate: "bg-amber-50/60 border-amber-200/80 text-[#133466]",
  },
  inspecting: {
    bar: "bg-[#0284c7]",
    pill: "bg-sky-50/90 text-[#0369a1] border-sky-200/80",
    dot: "bg-[#0284c7]",
    plate: "bg-sky-50/70 border-sky-200/80 text-[#133466]",
  },
  maintenance: {
    bar: "bg-rose-500",
    pill: "bg-rose-50/90 text-rose-700 border-rose-200/80",
    dot: "bg-rose-500",
    plate: "bg-rose-50/65 border-rose-200/80 text-rose-900",
  },
} as const;

const REASON_BADGE: Record<string, { label: string; cls: string }> = {
  turnover: {
    label: "Turn-over",
    cls: "bg-rose-50 text-rose-700 border-rose-200/80",
  },
  checkout: {
    label: "Check-out",
    cls: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  stayover: {
    label: "Refresh",
    cls: "bg-sky-50 text-[#0369a1] border-sky-200/80",
  },
};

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
  const cleanTitle = sanitizeRoomTitle(roomTitle(unit));
  const reasonMeta =
    cleanState !== "clean" && unit.cleaning_reason
      ? REASON_BADGE[unit.cleaning_reason] ?? null
      : null;
  const cleanedLabel = cleanState === "clean" ? formatCleanedTime(unit.last_cleaned_at) : null;

  const isVacantSimple =
    occupancy === "vacant" &&
    !unit.notes &&
    !unit.guest_name &&
    !(unit.next_checkin_today && unit.next_guest_name);

  const occHighlight =
    occupancy === "checkout_today"
      ? "bg-rose-50/70 border-rose-200/75 text-rose-800"
      : occupancy === "checkin_today"
        ? "bg-sky-50/75 border-sky-200/75 text-[#0369a1]"
        : "bg-[#f4f8fd] border-[#dce6f2] text-[#133466]";

  return (
    <article className="group h-full min-h-[232px] w-full min-w-0 rounded-[20px] border border-[#dce6f2] bg-white overflow-hidden flex flex-col shadow-[0_8px_24px_-18px_rgba(15,41,80,0.22)] transition-all duration-200 hover:border-[#0284c7]/55 hover:shadow-[0_14px_32px_-18px_rgba(15,41,80,0.26)]">
      {/* Subtle top status hairline */}
      <div className={`h-[3px] w-full shrink-0 ${st.bar}`} />

      <div className="p-4 sm:p-5 flex-1 flex flex-col min-h-0">
        {/* 1. Identity Header */}
        <div className="flex items-start gap-3 min-w-0 shrink-0">
          <div
            className={`flex h-11 w-[56px] shrink-0 flex-col items-center justify-center rounded-xl border ${st.plate}`}
          >
            <span className="text-[8.5px] font-bold uppercase tracking-[0.12em] text-slate-400 leading-none">
              Et. {floor}
            </span>
            <span className="mt-0.5 font-mono text-[14.5px] font-bold leading-tight tracking-tight truncate max-w-full px-1">
              {unitNumber(unit)}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 truncate text-[15px] font-bold text-[#133466] leading-snug"
              title={cleanTitle}
            >
              {cleanTitle}
            </h3>

            <div className="mt-1.5 flex items-center gap-1.5 overflow-hidden">
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${st.pill}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                {meta.label}
              </span>

              {reasonMeta && (
                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${reasonMeta.cls}`}
                >
                  {reasonMeta.label}
                </span>
              )}

              {ticketsCount > 0 && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200/80 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                  <AlertTriangle size={10} /> {ticketsCount} tichet{ticketsCount > 1 ? "e" : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Occupancy & Context Slot (uniform height across every card) */}
        <div className="mt-3.5 h-[52px] shrink-0 flex items-center">
          {isVacantSimple ? (
            <div className="w-full flex items-center justify-between gap-2 py-2.5 px-1 border-y border-[#eef3f9] text-[12px]">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 truncate">
                <CheckCircle2 size={13} className="text-slate-400 shrink-0" />
                <span>Cameră liberă</span>
              </span>
              <span className="text-[11px] font-medium text-slate-400 truncate">
                {cleanedLabel || (cleanState === "dirty" ? "În așteptare" : "Disponibilă")}
              </span>
            </div>
          ) : (
            <div className={`w-full h-full flex flex-col justify-center rounded-xl border px-3 py-1.5 text-[12px] ${occHighlight}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold truncate">
                  {occupancy === "checkout_today" ? (
                    <>
                      <CalendarClock size={13} className="text-rose-600 shrink-0" />
                      <span className="truncate">
                        {unit.next_checkin_today ? "Turn-over azi" : "Check-out azi"}
                      </span>
                    </>
                  ) : occupancy === "checkin_today" ? (
                    <>
                      <UserCheck size={13} className="text-[#0284c7] shrink-0" />
                      <span className="truncate">Sosire azi</span>
                    </>
                  ) : occupancy === "occupied" ? (
                    <>
                      <UserCheck size={13} className="text-[#133466] shrink-0" />
                      <span className="truncate">Oaspete cazat</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={13} className="text-slate-400 shrink-0" />
                      <span className="truncate text-slate-600">Cameră liberă</span>
                    </>
                  )}
                </span>

                {(unit.check_in || unit.check_out) && (
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums shrink-0">
                    {formatShortDate(unit.check_in)} – {formatShortDate(unit.check_out)}
                  </span>
                )}
              </div>

              {unit.notes ? (
                <p
                  className="mt-1 mb-0 flex items-center gap-1.5 truncate text-[11.5px] text-slate-600"
                  title={unit.notes}
                >
                  <FileText size={11} className="text-[#0284c7] shrink-0" />
                  <span className="truncate">{unit.notes}</span>
                </p>
              ) : unit.next_checkin_today && unit.next_guest_name ? (
                <p className="mt-1 mb-0 truncate text-[11.5px] text-slate-600">
                  Urmează azi: <span className="font-semibold text-[#133466]">{unit.next_guest_name}</span>
                </p>
              ) : unit.guest_name ? (
                <p className="mt-1 mb-0 truncate text-[11.5px] text-slate-600">
                  Oaspete: <span className="font-semibold text-[#133466]">{unit.guest_name}</span>
                </p>
              ) : null}
            </div>
          )}
        </div>

        {/* 3. Status Switcher & Lightweight Footer */}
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
