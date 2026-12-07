import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BedDouble, BarChart3, TrendingDown, TrendingUp } from "lucide-react";
import { Card, Skeleton } from "../admin/ui";
import type { BusinessComparison, MonthlyBusinessReport } from "../../types/analytics";
import { formatNum, formatRon, periodLabel } from "./shared";

const INDIGO = "#4f46e5";
const NAVY = "#0d2c5c";
const SLATE_BAR = "#94a3b8";

export default function AnalyticsCharts({
  report,
  compare,
  loading,
}: {
  report?: MonthlyBusinessReport | null;
  compare?: BusinessComparison | null;
  loading: boolean;
}) {
  const rooms = Object.entries(report?.top_booked_rooms ?? {})
    .map(([name, count]) => {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(name);
      return { name: isUuid ? "Cameră Standard" : name, count };
    })
    .sort((a, b) => b.count - a.count);

  const cur = periodLabel(compare?.current_period) || "Luna curentă";
  const prev = periodLabel(compare?.previous_period) || "Luna anterioară";

  const volumeCmp = compare
    ? [
        { metric: "Rezervări", [cur]: compare.current_bookings, [prev]: compare.previous_bookings },
        { metric: "Total Oaspeți", [cur]: compare.current_total_guests, [prev]: compare.previous_total_guests },
      ]
    : [];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* ── CARD 1: TOP TIPURI DE CAMERE ── */}
      <Card className="p-6 border-slate-200/80 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
              <BedDouble size={18} />
            </span>
            <div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 leading-tight">
                Top Camere Solicitate
              </h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Distribuția rezervărilor pe tipuri de camere</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50 px-3 py-1 text-[11.5px] font-bold text-indigo-700">
            <BedDouble size={13} />
            {report?.total_room_nights ?? 0} nopți vândute
          </span>
        </div>

        {loading ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : rooms.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center px-4">
            <BedDouble size={32} className="text-slate-300 mb-2" />
            <p className="text-sm font-bold text-slate-800">Nu există rezervări în această perioadă</p>
            <p className="text-xs text-slate-500 mt-0.5">Selectează o altă lună din selectorul de perioadă.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={Math.max(220, rooms.length * 48)}>
            <BarChart data={rooms} layout="vertical" margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tick={{ fontSize: 12, fill: "#0f172a", fontWeight: 600 }}
              />
              <Tooltip
                formatter={(v) => [`${formatNum(Number(v))} rezervări`, "Volum"]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                }}
              />
              <Bar dataKey="count" fill={INDIGO} radius={[0, 8, 8, 0]} barSize={24} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* ── CARD 2: EVOLUȚIE COMPARATIVĂ ── */}
      <Card className="p-6 border-slate-200/80 shadow-xs flex flex-col justify-between">
        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
              <BarChart3 size={18} />
            </span>
            <div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 leading-tight">
                Evoluție Lunară ({cur} vs {prev})
              </h3>
              <p className="text-[12.5px] text-slate-500 mt-0.5">Comparația vânzărilor și a volumului de oaspeți</p>
            </div>
          </div>

          {compare && (
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Încasări Lunare</span>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {formatRon(compare.current_revenue_ron)}
                </div>
                <div className="mt-1 text-[11.5px] text-slate-500">
                  anterior: {formatRon(compare.previous_revenue_ron)}
                </div>
              </div>

              <div
                className={`rounded-xl border p-3.5 ${
                  compare.revenue_growth_pct >= 0
                    ? "border-emerald-200/80 bg-emerald-50/60"
                    : "border-rose-200/80 bg-rose-50/60"
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">Variație Venituri</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {compare.revenue_growth_pct >= 0 ? (
                    <TrendingUp size={17} className="text-emerald-600" />
                  ) : (
                    <TrendingDown size={17} className="text-rose-600" />
                  )}
                  <span
                    className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold tabular-nums ${
                      compare.revenue_growth_pct >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {compare.revenue_growth_pct >= 0 ? "+" : ""}
                    {compare.revenue_growth_pct.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}%
                  </span>
                </div>
                <div className="mt-1 text-[11.5px] text-slate-600">
                  {compare.current_bookings} vs {compare.previous_bookings} rezervări
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <Skeleton className="h-44 rounded-xl" />
          ) : volumeCmp.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">Date insuficiente pentru comparație.</p>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={volumeCmp} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 12, fill: "#0f172a", fontWeight: 600 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  formatter={(v) => Number(v).toLocaleString("ro-RO")}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: "8px" }} />
                <Bar dataKey={prev} fill={SLATE_BAR} radius={[8, 8, 0, 0]} barSize={28} />
                <Bar dataKey={cur} fill={NAVY} radius={[8, 8, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
}
