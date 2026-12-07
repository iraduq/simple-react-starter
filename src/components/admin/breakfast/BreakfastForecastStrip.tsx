import React from "react";
import { Check } from "lucide-react";
import { Card } from "../ui";
import type { ForecastDay } from "./breakfastTypes";

export default function BreakfastForecastStrip({
  forecast,
  selectedDate,
  onSelectDate,
}: {
  forecast: ForecastDay[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}) {
  if (forecast.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {forecast.map((day) => {
        const active = day.date === selectedDate;
        const dayPct = day.tasks_count > 0 ? Math.round((day.served_count / day.tasks_count) * 100) : 0;
        const barCls =
          day.tasks_count > 0 && day.served_count === day.tasks_count
            ? "bg-gradient-to-r from-emerald-500 to-teal-500"
            : active
              ? "bg-[#0d2c5c]"
              : day.total_portions > 0
                ? "bg-gradient-to-r from-indigo-500 to-sky-500"
                : "bg-slate-200";
        return (
          <button
            key={day.date}
            type="button"
            onClick={() => onSelectDate(day.date)}
            className="text-left cursor-pointer group"
          >
            <Card
              className={`relative overflow-hidden transition-all ${
                active ? "border-[#0d2c5c]/70 ring-4 ring-[#0d2c5c]/10" : "hover:border-slate-300"
              }`}
            >
              <div className={`h-1 w-full ${barCls}`} />
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-[0.14em] truncate ${
                      active ? "text-[#0d2c5c]" : "text-slate-400"
                    }`}
                  >
                    {day.label}
                  </span>
                  {active ? (
                    <span className="w-4 h-4 rounded-full bg-[#0d2c5c] text-white flex items-center justify-center shrink-0">
                      <Check size={10} strokeWidth={3} />
                    </span>
                  ) : day.tasks_count > 0 ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/80 text-[10px] font-extrabold text-slate-600 tabular-nums shrink-0">
                      {day.served_count}/{day.tasks_count}
                    </span>
                  ) : null}
                </div>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <span
                    className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold leading-none tabular-nums ${
                      active
                        ? "text-[#0d2c5c]"
                        : day.total_portions > 0
                          ? "text-slate-900"
                          : "text-slate-300"
                    }`}
                  >
                    {day.total_portions}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {day.total_portions === 1 ? "porție" : "porții"}
                  </span>
                </div>
                <p className="mt-1 text-[10.5px] font-medium text-slate-400 truncate">
                  {day.tasks_count === 0
                    ? "Fără programări"
                    : `${day.tasks_count} ${day.tasks_count === 1 ? "serviciu" : "servicii"}`}
                </p>
                <div className="mt-2.5 h-1 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      dayPct === 100 ? "bg-emerald-500" : "bg-indigo-500"
                    }`}
                    style={{ width: `${day.tasks_count > 0 ? Math.max(dayPct, 8) : 0}%` }}
                  />
                </div>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
