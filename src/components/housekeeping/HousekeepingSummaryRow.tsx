import { Building2, CalendarClock, Sparkles } from "lucide-react";
import { Badge, Card } from "../admin/ui";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import { extractFloor, normalizedCleanState } from "../../types/housekeeping";

export default function HousekeepingSummaryRow({
  units,
  counts,
  floors,
  floorFilter,
  onSelectFloor,
}: {
  units: HousekeepingUnit[];
  counts: {
    all: number;
    clean: number;
    dirty: number;
    inspecting: number;
    maintenance: number;
    checkoutToday: number;
    openTickets: number;
  };
  floors: number[];
  floorFilter: number | "all";
  onSelectFloor: (fl: number | "all") => void;
}) {
  const total = Math.max(1, counts.all);
  const cleanPct = Math.round((counts.clean / total) * 100);
  const dirtyPct = Math.round((counts.dirty / total) * 100);
  const inspPct = Math.round((counts.inspecting / total) * 100);
  const maintPct = Math.round((counts.maintenance / total) * 100);

  let checkinToday = 0;
  let occupied = 0;
  let vacant = 0;
  units.forEach((u) => {
    const occ = u.occupancy_state || "vacant";
    if (occ === "checkin_today") checkinToday++;
    else if (occ === "occupied") occupied++;
    else if (occ !== "checkout_today") vacant++;
  });

  const floorStats = floors.slice(0, 4).map((fl) => {
    const flUnits = units.filter((u) => extractFloor(u) === fl);
    const flClean = flUnits.filter((u) => normalizedCleanState(u) === "clean").length;
    return { floor: fl, total: flUnits.length, clean: flClean, pct: flUnits.length ? Math.round((flClean / flUnits.length) * 100) : 0 };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
      <Card className="h-full p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-[#0284c7] flex items-center justify-center shrink-0">
                <Sparkles size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-[#0f2950] leading-tight truncate">
                  Progres igienizare
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status global camere</span>
              </div>
            </div>
            <Badge tone="navy">{cleanPct}% curate</Badge>
          </div>

          <div className="flex items-center gap-1 h-2.5 w-full rounded-full overflow-hidden bg-slate-100">
            {cleanPct > 0 && <div className="h-full rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] transition-all" style={{ width: `${cleanPct}%` }} />}
            {inspPct > 0 && <div className="h-full rounded-full bg-sky-400 transition-all" style={{ width: `${inspPct}%` }} />}
            {dirtyPct > 0 && <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${dirtyPct}%` }} />}
            {maintPct > 0 && <div className="h-full rounded-full bg-rose-500 transition-all" style={{ width: `${maintPct}%` }} />}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3.5 text-[11.5px] font-bold">
            <div className="rounded-xl bg-[#f4f8fd] border border-sky-200/70 px-2.5 py-1.5 flex items-center justify-between text-[#0f2950]">
              <span>Curate</span><span className="tabular-nums">{cleanPct}%</span>
            </div>
            <div className="rounded-xl bg-amber-50/80 border border-amber-200/70 px-2.5 py-1.5 flex items-center justify-between text-amber-800">
              <span>De curățat</span><span className="tabular-nums">{dirtyPct}%</span>
            </div>
            <div className="rounded-xl bg-sky-50/80 border border-sky-200/70 px-2.5 py-1.5 flex items-center justify-between text-[#0369a1]">
              <span>Inspecție</span><span className="tabular-nums">{inspPct}%</span>
            </div>
            <div className="rounded-xl bg-rose-50/80 border border-rose-200/70 px-2.5 py-1.5 flex items-center justify-between text-rose-700">
              <span>Mentenanță</span><span className="tabular-nums">{maintPct}%</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span>Grad pregătire</span>
          <span className="text-[#0f2950]">{counts.clean} / {counts.all} camere</span>
        </div>
      </Card>

      <Card className="h-full p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-[#0284c7] flex items-center justify-center shrink-0">
                <CalendarClock size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-[#0f2950] leading-tight truncate">
                  Priorități și ocupare
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Flux check-in / check-out</span>
              </div>
            </div>
            <Badge tone="navy">{counts.checkoutToday} check-out</Badge>
          </div>
          <div className="space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Check-out azi (prioritate):</span>
              <span className="font-extrabold text-rose-600 tabular-nums">{counts.checkoutToday}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Sosiri / check-in azi:</span>
              <span className="font-extrabold text-[#0284c7] tabular-nums">{checkinToday}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Camere ocupate acum:</span>
              <span className="font-bold text-[#0f2950] tabular-nums">{occupied}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Camere libere / vacante:</span>
              <span className="font-bold text-slate-900 tabular-nums">{vacant}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span>Tichete tehnice deschise</span>
          <span className={counts.openTickets > 0 ? "text-rose-600" : "text-emerald-700"}>
            {counts.openTickets > 0 ? `${counts.openTickets} active` : "Niciunul"}
          </span>
        </div>
      </Card>

      <Card className="h-full p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/70 text-[#0d2c5c] flex items-center justify-center shrink-0">
                <Building2 size={16} />
              </div>
              <div className="min-w-0">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                  Situație pe etaje
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Apasă pentru filtrare</span>
              </div>
            </div>
            <Badge tone="navy">{floors.length} etaje</Badge>
          </div>
          <div className="space-y-2.5">
            {floorStats.map((fs) => {
              const active = floorFilter === fs.floor;
              return (
                <button
                  key={fs.floor}
                  type="button"
                  onClick={() => onSelectFloor(active ? "all" : fs.floor)}
                  className={`w-full text-left rounded-xl px-2.5 py-1.5 transition border-none cursor-pointer ${
                    active ? "bg-sky-50/90 ring-1 ring-sky-200" : "bg-transparent hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between text-[12px] mb-1">
                    <span className={`font-bold ${active ? "text-[#0369a1]" : "text-[#0f2950]"}`}>Etajul {fs.floor}</span>
                    <span className="font-extrabold text-[#0f2950] tabular-nums">
                      {fs.clean}/{fs.total} <span className="text-slate-400 font-semibold text-[10.5px]">curate</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#0f2950] to-[#0284c7] transition-all duration-500" style={{ width: `${fs.pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span>Filtru activ</span>
          <span className="text-[#0d2c5c]">{floorFilter === "all" ? "Toate etajele" : `Etajul ${floorFilter}`}</span>
        </div>
      </Card>
    </div>
  );
}
