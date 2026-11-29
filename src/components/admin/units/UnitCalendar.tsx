import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dateFmt, type RoomBooking } from "../../../lib/admin";
import { DAYS_SHORT, MONTHS, departureMap, guestOf, isoOf, occupancyMap } from "./unitsHelpers";

export default function UnitCalendar({ bookings }: { bookings: RoomBooking[] }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const occ = useMemo(() => occupancyMap(bookings), [bookings]);
  const dep = useMemo(() => departureMap(bookings), [bookings]);

  const firstDow = new Date(year, month, 1).getDay();
  const offset = firstDow === 0 ? 6 : firstDow - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const todayIso = isoOf(today.getFullYear(), today.getMonth(), today.getDate());

  const prev = () => (month === 0 ? (setMonth(11), setYear(year - 1)) : setMonth(month - 1));
  const next = () => (month === 11 ? (setMonth(0), setYear(year + 1)) : setMonth(month + 1));

  const busyDays = cells.filter((d) => d !== null && occ.has(isoOf(year, month, d as number))).length;
  const pct = Math.round((busyDays / daysInMonth) * 100);

  const navBtn =
    "w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center justify-center transition cursor-pointer";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button type="button" onClick={prev} className={navBtn}>
          <ChevronLeft size={15} />
        </button>
        <div className="text-center">
          <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-extrabold text-slate-900">
            {MONTHS[month]} {year}
          </p>
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            {busyDays} nopți ocupate · <span className="text-[#003580]">{pct}%</span>
          </p>
        </div>
        <button type="button" onClick={next} className={navBtn}>
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="grid grid-cols-7">
        {DAYS_SHORT.map((d) => (
          <span key={d} className="py-1 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {d}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <span key={`e-${i}`} />;
          const iso = isoOf(year, month, d);
          const b = occ.get(iso);
          const out = !b ? dep.get(iso) : undefined;
          const isToday = iso === todayIso;
          return (
            <span
              key={d}
              title={
                b
                  ? `${guestOf(b)} · ${dateFmt(b.check_in)} → ${dateFmt(b.check_out)}${b.booking_code ? ` · ${b.booking_code}` : ""}`
                  : out
                    ? `Plecare (check-out) · ${guestOf(out)}${out.booking_code ? ` · ${out.booking_code}` : ""}`
                    : "Liberă"
              }
              className={`flex h-8 items-center justify-center rounded-lg text-[12px] tabular-nums transition ${
                b
                  ? b.status === "pending"
                    ? "bg-amber-100 font-bold text-amber-800"
                    : "bg-[#003580] font-bold text-white"
                  : out
                    ? "bg-rose-50 font-bold text-rose-700 border border-rose-200"
                    : "text-slate-500 hover:bg-slate-50"
              } ${isToday ? "ring-2 ring-[#c69a3f] ring-offset-1" : ""}`}
            >
              {d}
            </span>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10.5px] font-semibold text-slate-500">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-[#003580]" /> Ocupată</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-amber-100 border border-amber-200" /> În așteptare</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-rose-50 border border-rose-200" /> Plecare</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded ring-2 ring-[#c69a3f]" /> Azi</span>
      </div>
    </div>
  );
}
