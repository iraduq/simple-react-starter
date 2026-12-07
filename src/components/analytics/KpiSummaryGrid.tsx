import { BedDouble, CalendarCheck, Users, Wallet, Percent, Hotel } from "lucide-react";
import { Card, Skeleton } from "../admin/ui";
import type { BusinessComparison, MonthlyBusinessReport } from "../../types/analytics";
import { GrowthBadge, formatNum, formatRon } from "./shared";

export default function KpiSummaryGrid({
  report,
  compare,
  loading,
  year = 2026,
  month = 11,
  totalUnits = 17,
}: {
  report?: MonthlyBusinessReport | null;
  compare?: BusinessComparison | null;
  loading: boolean;
  year?: number;
  month?: number;
  totalUnits?: number;
}) {
  if (loading)
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-40 rounded-2xl" />
        ))}
      </div>
    );

  const daysInMonth = new Date(year, month, 0).getDate();
  const capacityNights = totalUnits * daysInMonth;
  const roomNights = report?.total_room_nights ?? 0;
  const occupancyPct =
    capacityNights > 0 ? Math.min(100, Math.round((roomNights / capacityNights) * 100)) : 0;
  const revPar =
    capacityNights > 0 ? Math.round((report?.total_revenue_ron ?? 0) / capacityNights) : 0;
  const bookingsCount = report?.total_bookings ?? 0;
  const alos =
    bookingsCount > 0 ? (roomNights / bookingsCount).toFixed(1) : "0";
  const guests = (report?.total_guests_adults ?? 0) + (report?.total_guests_children ?? 0);

  const items = [
    {
      label: "Venituri Totale",
      icon: Wallet,
      value: formatRon(report?.total_revenue_ron),
      badge: compare?.revenue_growth_pct,
      sub: "Valoare rezervări confirmate",
      bar: "from-emerald-500 to-teal-500",
      iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-600",
      valCls: "text-emerald-700",
    },
    {
      label: "Grad Ocupare",
      icon: Percent,
      value: `${occupancyPct}%`,
      badge: undefined,
      sub: `${formatNum(roomNights)} / ${capacityNights} nopți`,
      bar: "from-indigo-500 to-blue-500",
      iconCls: "bg-indigo-50 border-indigo-200/80 text-indigo-600",
      valCls: "text-indigo-700",
      progress: occupancyPct,
    },
    {
      label: "Tarif Mediu (ADR)",
      icon: BedDouble,
      value: formatRon(report?.adr_ron),
      badge: undefined,
      sub: "Venit mediu per noapte vândută",
      bar: "from-sky-500 to-cyan-500",
      iconCls: "bg-sky-50 border-sky-200/80 text-sky-600",
      valCls: "text-sky-700",
    },
    {
      label: "RevPAR Hotel",
      icon: Hotel,
      value: `${formatRon(revPar)}/zi`,
      badge: undefined,
      sub: `Raportat la ${totalUnits} unități fizice`,
      bar: "from-[#0d2c5c] to-blue-600",
      iconCls: "bg-slate-100 border-slate-200/90 text-[#0d2c5c]",
      valCls: "text-[#0d2c5c]",
    },
    {
      label: "Sejururi și Nopți",
      icon: CalendarCheck,
      value: `${formatNum(bookingsCount)} rez.`,
      badge: compare?.bookings_growth_pct,
      sub: `Durată medie: ${alos} nopți`,
      bar: "from-amber-500 to-orange-500",
      iconCls: "bg-orange-50 border-orange-200/80 text-orange-600",
      valCls: "text-orange-600",
    },
    {
      label: "Total Oaspeți",
      icon: Users,
      value: `${formatNum(guests)}`,
      badge: compare?.guests_growth_pct,
      sub: `${formatNum(report?.total_guests_adults)} adulți · ${formatNum(report?.total_guests_children)} copii`,
      bar: "from-violet-500 to-purple-500",
      iconCls: "bg-violet-50 border-violet-200/80 text-violet-600",
      valCls: "text-violet-700",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {items.map(({ label, icon: Icon, value, badge, sub, bar, iconCls, valCls, progress }) => (
        <Card
          key={label}
          className="relative overflow-hidden border-slate-200/80 flex flex-col justify-between transition-all hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(13,44,92,0.07)]"
        >
          <div className={`h-1 w-full bg-gradient-to-r ${bar}`} />
          <div className="p-4 flex flex-col justify-between flex-1">
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {label}
                </span>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconCls}`}>
                  <Icon size={16} />
                </span>
              </div>
              <div className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold leading-tight tabular-nums ${valCls}`}>
                {value}
              </div>
              {sub && <div className="mt-1.5 text-[11.5px] font-medium text-slate-500 leading-snug">{sub}</div>}
              {progress !== undefined && (
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 transition-all duration-500"
                    style={{ width: `${Math.max(4, progress)}%` }}
                  />
                </div>
              )}
            </div>
            {badge !== undefined && (
              <div className="mt-3 pt-2.5 border-t border-slate-100">
                <GrowthBadge pct={badge} />
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
