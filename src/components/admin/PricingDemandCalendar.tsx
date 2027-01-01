import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { get, post, errMsg, money } from "../../lib/admin";
import { useFiscalSettings } from "../../lib/fiscalSettings";
import { useToast } from "../Toast";
import { Badge, Card } from "./ui";

interface DemandDay {
  date: string;
  day: number;
  weekday: number;
  is_weekend: boolean;
  holiday_name?: string | null;
  is_holiday: boolean;
  is_bridge_day: boolean;
  demand_tier: "low" | "normal" | "high" | "peak" | string;
  rooms_booked: number;
  rooms_available: number;
  occupancy_pct: number;
  base_price: number;
  final_price: number;
  has_override: boolean;
  breakdown: {
    base_price: number;
    season_multiplier: number;
    weekend_multiplier: number;
    holiday_multiplier: number;
    holiday_name?: string | null;
    occupancy_multiplier: number;
    lead_time_multiplier: number;
    los_multiplier: number;
    override_applied?: number;
  };
}

interface HolidayItem {
  date: string;
  name: string;
  multiplier: number;
  demand_tier: string;
  is_holiday: boolean;
  is_bridge_day: boolean;
  source?: string;
}

interface DemandCalendarResponse {
  room_id: string;
  room_title: string;
  base_price: number;
  year: number;
  month: number;
  snapshots_present: number;
  days: DemandDay[];
  year_holidays: HolidayItem[];
}

const WEEKDAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];

function fmtMultPct(mult: number): { text: string; tone: "up" | "down" | "flat" } {
  const delta = Math.round((mult - 1) * 100);
  if (delta > 0) return { text: `+${delta}%`, tone: "up" };
  if (delta < 0) return { text: `${delta}%`, tone: "down" };
  return { text: "Standard", tone: "flat" };
}

function fmtLongDateRo(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ro-RO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function PricingDemandCalendar({ roomId }: { roomId: string }) {
  const { toast } = useToast();
  const { vatLabel, vatMultiplier } = useFiscalSettings();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState<DemandCalendarResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshingSnap, setRefreshingSnap] = useState(false);
  const [selected, setSelected] = useState<DemandDay | null>(null);

  const loadDemand = useCallback(async () => {
    if (!roomId) return;
    setLoading(true);
    try {
      const res = await get<DemandCalendarResponse>(
        `/api/pricing/demand-calendar?room_id=${encodeURIComponent(roomId)}&year=${year}&month=${month}`,
      );
      setData(res);
      setSelected((prev) => {
        if (!res.days?.length) return null;
        if (prev) {
          const same = res.days.find((d) => d.date === prev.date);
          if (same) return same;
        }
        return res.days.find((d) => d.is_holiday || d.demand_tier === "peak") || res.days[0];
      });
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setLoading(false);
    }
  }, [roomId, year, month, toast]);

  useEffect(() => {
    void loadDemand();
  }, [loadDemand]);

  const handleRefreshSnapshots = async () => {
    setRefreshingSnap(true);
    try {
      await post("/api/pricing/refresh-snapshots", {});
      toast("Ocuparea zilnică a fost recalculată.", "success");
      await loadDemand();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setRefreshingSnap(false);
    }
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  };

  if (!roomId) return null;

  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString("ro-RO", {
    month: "long",
    year: "numeric",
  });

  const firstWeekday = data?.days?.[0]?.weekday ?? 0;

  const breakdownItems = selected
    ? [
        {
          label: "Tarif de bază",
          value: money(selected.breakdown.base_price),
          sub: "Preț standard",
          tone: "flat" as const,
        },
        {
          label: "Sezon",
          ...(() => {
            const f = fmtMultPct(selected.breakdown.season_multiplier);
            return { value: f.text, sub: `×${selected.breakdown.season_multiplier.toFixed(2)}`, tone: f.tone };
          })(),
        },
        {
          label: "Weekend",
          ...(() => {
            const f = fmtMultPct(selected.breakdown.weekend_multiplier);
            return { value: f.text, sub: selected.is_weekend ? "Vineri–Duminică" : "Zi lucrătoare", tone: f.tone };
          })(),
        },
        {
          label: "Sărbătoare / Punte",
          ...(() => {
            const f = fmtMultPct(selected.breakdown.holiday_multiplier);
            return {
              value: f.text,
              sub: selected.holiday_name ? selected.holiday_name : "Fără eveniment",
              tone: f.tone,
            };
          })(),
        },
        {
          label: "Ocupare cameră",
          ...(() => {
            const f = fmtMultPct(selected.breakdown.occupancy_multiplier);
            return {
              value: f.text,
              sub: `${selected.rooms_booked}/${selected.rooms_available || "—"} ocupate (${Math.round(selected.occupancy_pct)}%)`,
              tone: f.tone,
            };
          })(),
        },
        {
          label: "Avans rezervare",
          ...(() => {
            const f = fmtMultPct(selected.breakdown.lead_time_multiplier);
            return { value: f.text, sub: `×${selected.breakdown.lead_time_multiplier.toFixed(2)}`, tone: f.tone };
          })(),
        },
      ]
    : [];

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-200/80 bg-orange-50 text-orange-600">
            <Flame size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-extrabold text-slate-900 truncate">
              Calendar cerere și sărbători · {data?.room_title || "Cameră"}
            </h3>
            <p className="text-[12px] text-slate-500 mt-0.5">
              Selectează orice zi pentru a vedea descompunerea exactă a tarifului dinamic.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefreshSnapshots()}
            disabled={refreshingSnap}
            title="Recalculează gradul zilnic de ocupare pe următoarele 90 de zile"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-extrabold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={13} className={refreshingSnap ? "animate-spin text-indigo-600" : "text-indigo-600"} />
            {refreshingSnap ? "Recalculez..." : "Actualizează ocupare"}
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="min-w-[132px] text-center text-[13px] font-extrabold capitalize text-slate-900">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="grid grid-cols-7 gap-1.5 mb-1.5">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="text-center text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 py-1">
              {wd}
            </div>
          ))}
        </div>

        <div className={`grid grid-cols-7 gap-1.5 ${loading ? "opacity-50" : ""}`}>
          {Array.from({ length: firstWeekday }).map((_, idx) => (
            <div key={`pad-${idx}`} className="h-[84px] rounded-xl bg-slate-50/50" />
          ))}
          {(data?.days || []).map((d) => {
            const isSelected = selected?.date === d.date;
            const tierCls =
              d.demand_tier === "peak"
                ? "border-rose-200/80 bg-rose-50/40"
                : d.demand_tier === "high"
                  ? "border-indigo-200/70 bg-indigo-50/35"
                  : "border-slate-200/80 bg-white";

            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelected(d)}
                className={`h-[84px] rounded-xl border p-2 text-left flex flex-col justify-between transition cursor-pointer ${tierCls} ${
                  isSelected
                    ? "ring-2 ring-[#0d2c5c] border-[#0d2c5c] shadow-sm"
                    : "hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[12px] font-extrabold text-slate-900">{d.day}</span>
                  {d.is_holiday ? (
                    <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[8.5px] font-extrabold text-white leading-none">
                      LIBER
                    </span>
                  ) : d.is_bridge_day ? (
                    <span className="rounded-md bg-sky-600 px-1.5 py-0.5 text-[8.5px] font-extrabold text-white leading-none">
                      PUNTE
                    </span>
                  ) : d.is_weekend ? (
                    <span className="text-[9px] font-bold text-slate-400">WKND</span>
                  ) : null}
                </div>

                {d.holiday_name && (
                  <div className="truncate text-[9.5px] font-bold text-indigo-700" title={d.holiday_name}>
                    {d.holiday_name}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="text-[12px] font-extrabold text-[#0d2c5c] leading-none tabular-nums">
                    {money(d.final_price)}
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="h-1 flex-1 rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          d.occupancy_pct >= 80
                            ? "bg-rose-500"
                            : d.occupancy_pct >= 60
                              ? "bg-indigo-500"
                              : "bg-emerald-500"
                        }`}
                        style={{ width: `${Math.min(100, Math.max(4, d.occupancy_pct))}%` }}
                      />
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 tabular-nums">
                      {Math.round(d.occupancy_pct)}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div className="overflow-hidden rounded-2xl border border-[#cce3f9] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#eef6ff] border-b border-[#cce3f9] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0d2c5c] text-white">
                <Sparkles size={13} />
              </span>
              <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-extrabold capitalize text-[#081c3b]">
                {fmtLongDateRo(selected.date)}
              </span>
              {selected.holiday_name && (
                <span className="rounded-full bg-white border border-[#cce3f9] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0f2950]">
                  {selected.holiday_name}
                </span>
              )}
              {selected.has_override && <Badge tone="navy">Override manual</Badge>}
            </div>
            <div className="flex flex-col items-end">
              <div className="flex items-baseline gap-1">
                <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-[#0d2c5c] tabular-nums">
                  {money(selected.final_price)}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">/ noapte (fără TVA)</span>
              </div>
              <span className="text-[11px] font-bold text-[#0284c7] tabular-nums">
                Client final cu {vatLabel}: {money(Math.round(selected.final_price * vatMultiplier))}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {breakdownItems.map((item) => (
              <div key={item.label} className="p-3.5 space-y-1">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {item.label}
                </div>
                <div
                  className={`text-[15px] font-extrabold tabular-nums ${
                    item.tone === "up"
                      ? "text-orange-600"
                      : item.tone === "down"
                        ? "text-emerald-700"
                        : "text-slate-900"
                  }`}
                >
                  {item.value}
                </div>
                <div className="truncate text-[11px] text-slate-500" title={item.sub}>
                  {item.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
