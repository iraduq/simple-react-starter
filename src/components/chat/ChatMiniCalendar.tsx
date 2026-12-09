import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { API_URL } from "../../lib/config";
import { type CurrencyCode, formatChatMoney } from "./chatTypes";

type CalDay = {
  date: string;
  day: number;
  weekday: number;
  occupied: boolean;
  is_past: boolean;
  units_left: number;
  price_ron: number;
  is_cheap: boolean;
};

const MONTHS_RO = [
  "Ianuarie",
  "Februarie",
  "Martie",
  "Aprilie",
  "Mai",
  "Iunie",
  "Iulie",
  "August",
  "Septembrie",
  "Octombrie",
  "Noiembrie",
  "Decembrie",
];
const WEEKDAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];

export default function ChatMiniCalendar({
  roomId,
  checkIn,
  checkOut,
  currency,
  onSelectRange,
}: {
  roomId: string;
  checkIn: string;
  checkOut: string;
  currency: CurrencyCode;
  onSelectRange: (ci: string, co: string) => void;
}) {
  const initial = checkIn ? new Date(`${checkIn}T00:00:00`) : new Date();
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth() + 1);
  const [days, setDays] = useState<CalDay[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(
      `${API_URL.replace(/\/$/, "")}/api/chat/room-calendar?room_id=${encodeURIComponent(
        roomId,
      )}&year=${year}&month=${month}`,
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.days) return;
        setDays(data.days as CalDay[]);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [roomId, year, month]);

  const moveMonth = (delta: number) => {
    const next = new Date(year, month - 1 + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth() + 1);
  };

  const handleDayTap = (d: CalDay) => {
    if (d.occupied) return;
    if (!checkIn || (checkIn && checkOut)) {
      onSelectRange(d.date, "");
      return;
    }
    if (d.date <= checkIn) {
      onSelectRange(d.date, "");
      return;
    }
    // Verifică să nu existe zile ocupate în mijloc
    const hasBlockedInside = days.some(
      (x) => x.date >= checkIn && x.date < d.date && x.occupied,
    );
    if (hasBlockedInside) {
      onSelectRange(d.date, "");
      return;
    }
    onSelectRange(checkIn, d.date);
  };

  const firstWeekday = days[0]?.weekday ?? 0;

  return (
    <div className="rounded-2xl border border-sky-100 bg-white/95 p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => moveMonth(-1)}
          aria-label="Luna anterioară"
          className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50 cursor-pointer"
        >
          <ChevronLeft size={14} />
        </button>
        <span className="text-[12.5px] font-extrabold text-[#0f2950]">
          {MONTHS_RO[month - 1]} {year}
        </span>
        <button
          type="button"
          onClick={() => moveMonth(1)}
          aria-label="Luna următoare"
          className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50 cursor-pointer"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1">
        {WEEKDAYS.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>

      {loading && days.length === 0 ? (
        <div className="flex h-36 items-center justify-center text-[#0284c7]">
          <Loader2 size={18} className="animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <span key={`pad-${i}`} />
          ))}
          {days.map((d) => {
            const isStart = d.date === checkIn;
            const isEnd = d.date === checkOut;
            const inRange =
              Boolean(checkIn && checkOut) &&
              d.date > checkIn &&
              d.date < checkOut;

            return (
              <button
                key={d.date}
                type="button"
                disabled={d.occupied}
                title={
                  d.occupied
                    ? "Indisponibil"
                    : `${d.date} · ${formatChatMoney(d.price_ron, currency)} / noapte`
                }
                onClick={() => handleDayTap(d)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold transition-all border ${
                  d.occupied
                    ? "border-transparent bg-slate-100/90 text-slate-300 line-through cursor-not-allowed"
                    : isStart || isEnd
                      ? "border-[#0284c7] bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs cursor-pointer"
                      : inRange
                        ? "border-sky-200 bg-sky-100/80 text-[#0f2950] cursor-pointer"
                        : d.is_cheap
                          ? "border-emerald-200/80 bg-emerald-50/75 text-[#0f2950] hover:border-emerald-400 cursor-pointer"
                          : "border-slate-100 bg-white text-[#0f2950] hover:border-sky-300 hover:bg-sky-50 cursor-pointer"
                }`}
              >
                <span className="leading-none tabular-nums">{d.day}</span>
                {!d.occupied && d.is_cheap && !isStart && !isEnd && (
                  <span className="mt-0.5 text-[8px] leading-none" aria-label="Tarif mic">
                    💚
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <span>💚</span> Zile cu tarif redus
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-200 inline-block" /> Ocupat
        </span>
      </div>
    </div>
  );
}
