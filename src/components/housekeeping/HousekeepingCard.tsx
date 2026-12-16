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
    pill: "bg-[#f2f8fd] text-[#0f2950] border-sky-200/80",
    dot: "bg-emerald-500",
    plate: "from-[#0f2950] to-[#163a70] text-white",
    cardBorder: "border-slate-200/85 hover:border-sky-300/80",
  },
  dirty: {
    pill: "bg-amber-50/90 text-amber-800 border-amber-200/85",
    dot: "bg-amber-500",
    plate: "from-[#0f2950] to-[#1d4278] text-white ring-2 ring-amber-400/50",
    cardBorder: "border-amber-200/90 hover:border-amber-300",
  },
  inspecting: {
    pill: "bg-sky-50 text-[#0369a1] border-sky-200/90",
    dot: "bg-[#0284c7]",
    plate: "from-[#0f2950] to-[#0284c7] text-white",
    cardBorder: "border-sky-200/90 hover:border-sky-300",
  },
  maintenance: {
    pill: "bg-rose-50 text-rose-700 border-rose-200/90",
    dot: "bg-rose-500",
    plate: "from-[#3b1526] to-rose-700 text-white",
    cardBorder: "border-rose-200/90 hover:border-rose-300",
  },
} as const;

const REASON_BADGE: Record<string, { label: string; cls: string }> = {
  turnover: {
    label: "Turn-over urgent",
    cls: "bg-rose-50 text-rose-700 border-rose-200/90",
  },
  checkout: {
    label: "Curățenie check-out",
    cls: "bg-amber-50 text-amber-800 border-amber-200/85",
  },
  stayover: {
    label: "Refresh zilnic",
    cls: "bg-sky-50 text-[#0369a1] border-sky-200/85",
  },
};

function formatCleanedTime(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const isSameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  const time = d.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
  return isSameDay ? `Curățată azi ${time}` : `Curățată ${d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" })}`;
}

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
  const rawTitle = (roomTitle(unit) || "").trim();
  const looksCorrupted = !rawTitle || /(.)\1{7,}/.test(rawTitle);
  const cleanTitle = looksCorrupted ? "Cameră Hotel Radu" : rawTitle;
  const reasonMeta =
    cleanState !== "clean" && unit.cleaning_reason
      ? REASON_BADGE[unit.cleaning_reason] ?? null
      : null;
  const cleanedLabel = cleanState === "clean" ? formatCleanedTime(unit.last_cleaned_at) : null;

  const occStyle =
    occupancy === "checkout_today"
      ? "border-rose-200/80 bg-rose-50/50 border-l-[3px] border-l-rose-500"
      : occupancy === "checkin_today"
        ? "border-sky-200/80 bg-sky-50/55 border-l-[3px] border-l-[#0284c7]"
        : occupancy === "occupied"
          ? "border-slate-200/80 bg-[#f6f9fd] border-l-[3px] border-l-[#0f2950]"
          : "border-slate-200/70 bg-[#f8fafd]";

  return (
    <article
      className={`group rounded-2xl border bg-white overflow-hidden flex flex-col sm:h-[304px] shadow-[0_6px_22px_-16px_rgba(15,41,80,0.22)] transition-all duration-200 hover:shadow-[0_16px_36px_-18px_rgba(15,41,80,0.24)] ${st.cardBorder}`}
    >
      <div className="p-5 flex-1 flex flex-col min-h-0">
        {/* 1. Unit Identity Header */}
        <div className="flex items-center gap-3.5 min-w-0 shrink-0">
          <div
            className={`flex h-12 min-w-[50px] px-2 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br shadow-[0_8px_18px_-10px_rgba(15,41,80,0.55)] ${st.plate}`}
          >
            <span className="text-[8.5px] font-bold uppercase tracking-[0.14em] text-sky-200/90 leading-none">
              Et. {floor}
            </span>
            <span className="mt-0.5 font-mono text-[15px] font-extrabold leading-tight tracking-tight">
              {unitNumber(unit)}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 truncate text-[15px] font-extrabold text-[#0f2950] leading-snug"
              title={cleanTitle}
            >
              {cleanTitle}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${st.pill}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${st.dot} ${cleanState === "dirty" ? "animate-pulse" : ""}`}
                />
                {meta.label}
              </span>
              {reasonMeta && (
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${reasonMeta.cls}`}
                >
                  {reasonMeta.label}
                </span>
              )}
              {ticketsCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10.5px] font-bold text-rose-700">
                  <AlertTriangle size={10} /> {ticketsCount} tichet{ticketsCount > 1 ? "e" : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Occupancy & Notes Slot */}
        <div
          className={`mt-4 h-[68px] shrink-0 flex flex-col justify-center rounded-xl border px-3.5 py-2 text-[12px] ${occStyle}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold truncate">
              {occupancy === "checkout_today" ? (
                <>
                  <CalendarClock size={13} className="text-rose-600 shrink-0" />
                  <span className="text-rose-700 truncate">
                    {unit.next_checkin_today
                      ? "Turn-over azi · Check-out + Sosire"
                      : "Check-out azi · Prioritate"}
                  </span>
                </>
              ) : occupancy === "checkin_today" ? (
                <>
                  <UserCheck size={13} className="text-[#0284c7] shrink-0" />
                  <span className="text-[#0369a1] truncate">Sosire oaspete azi</span>
                </>
              ) : occupancy === "occupied" ? (
                <>
                  <UserCheck size={13} className="text-[#0f2950] shrink-0" />
                  <span className="text-[#0f2950] truncate">Oaspete cazat acum</span>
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
            <p className="mt-1 mb-0 flex items-center gap-1.5 truncate text-[11.5px] text-slate-600" title={unit.notes}>
              <FileText size={11} className="text-[#0284c7] shrink-0" />
              <span className="truncate">{unit.notes}</span>
            </p>
          ) : unit.next_checkin_today && unit.next_guest_name ? (
            <p className="mt-1 mb-0 truncate text-[11.5px] text-slate-600">
              Urmează azi: <span className="font-bold text-[#0f2950]">{unit.next_guest_name}</span>
            </p>
          ) : unit.guest_name ? (
            <p className="mt-1 mb-0 truncate text-[11.5px] text-slate-500">
              Oaspete: <span className="font-bold text-[#0f2950]">{unit.guest_name}</span>
            </p>
          ) : (
            <p className="mt-1 mb-0 truncate text-[11.5px] text-slate-400">
              {cleanedLabel || "Disponibilă pentru cazare sau pregătire"}
            </p>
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
