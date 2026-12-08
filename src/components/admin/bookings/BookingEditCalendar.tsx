import React from "react";
import { AlertTriangle, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import type { EditAvailabilityData } from "./bookingTypes";

export default function BookingEditCalendar(props: {
  calMonth: string;
  onShiftMonth: (delta: number) => void;
  calendarDays: Array<{ dateStr: string | null; dayNum?: number; isOccupied?: boolean }>;
  checkIn: string;
  checkOut: string;
  onDayClick: (dateStr: string) => void;
  availLoading: boolean;
  availData: EditAvailabilityData | null;
}) {
  const { calMonth, onShiftMonth, calendarDays, checkIn, checkOut, onDayClick, availLoading, availData } = props;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-[#0284c7]" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f2950]">
              Calendar disponibilitate
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => onShiftMonth(-1)} className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50 cursor-pointer">
              <ChevronLeft size={14} />
            </button>
            <span className="text-xs font-extrabold text-[#0f2950] min-w-[110px] text-center capitalize">
              {new Date(`${calMonth}-01T12:00:00Z`).toLocaleDateString("ro-RO", { month: "long", year: "numeric" })}
            </span>
            <button type="button" onClick={() => onShiftMonth(1)} className="p-1.5 rounded-lg border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50 cursor-pointer">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[10.5px] font-extrabold uppercase text-slate-400 mb-2">
          {["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"].map((d) => <span key={d}>{d}</span>)}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarDays.map((cell, idx) => {
            if (!cell.dateStr) return <div key={`empty-${idx}`} className="h-9" />;
            const isStart = cell.dateStr === checkIn;
            const isEnd = cell.dateStr === checkOut;
            const inRange = Boolean(checkIn && checkOut) && cell.dateStr > checkIn && cell.dateStr < checkOut;
            return (
              <button
                key={cell.dateStr}
                type="button"
                disabled={cell.isOccupied && !isStart && !isEnd}
                onClick={() => onDayClick(cell.dateStr!)}
                className={`h-9 rounded-lg text-xs font-bold transition cursor-pointer ${
                  isStart || isEnd
                    ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-sm"
                    : inRange
                      ? "bg-sky-50 border border-sky-200 text-[#0f2950]"
                      : cell.isOccupied
                        ? "bg-rose-50 text-rose-400 line-through cursor-not-allowed border border-rose-100"
                        : "bg-white text-[#0f2950] border border-emerald-200 hover:border-[#0284c7] hover:bg-sky-50"
                }`}
              >
                {cell.dayNum}
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-3 border-t border-slate-200/70">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-white border border-emerald-400 inline-block" /> Liberă</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-100 border border-rose-200 inline-block" /> Ocupată</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#0d2c5c] inline-block" /> Selectată</span>
          </div>
          <span>Click check-in, apoi check-out</span>
        </div>
      </div>

      {availLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs text-slate-600 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          Se verifică disponibilitatea în timp real...
        </div>
      ) : availData ? (
        <div className={`flex items-start gap-2.5 rounded-2xl border p-4 text-xs font-semibold ${availData.can_save ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
          {availData.can_save ? <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-700" /> : <AlertTriangle size={18} className="shrink-0 mt-0.5 text-rose-700" />}
          <span className="leading-relaxed">{availData.message}</span>
        </div>
      ) : null}
    </div>
  );
}
