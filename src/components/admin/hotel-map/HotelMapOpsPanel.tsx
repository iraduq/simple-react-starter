import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BedDouble,
  BrushCleaning,
  Building2,
  CalendarClock,
  CheckCircle2,
  HeartHandshake,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  floorLabel,
  STATE_CONFIG,
  type HotelMapFloor,
  type HotelMapResponse,
  type HotelMapUnit,
  type HotelUnitState,
} from "./types";
import { sanitizeUnitTitle } from "./hotel3dRoomBay";

interface HotelMapOpsPanelProps {
  mapData: HotelMapResponse;
  activeFilter: HotelUnitState | null;
  selectedUnitId: string | null;
  onSelectUnit: (unit: HotelMapUnit) => void;
  onNavigateTab?: (tab: "recovery" | "maintenance") => void;
  canAccessRecovery?: boolean;
  canAccessMaintenance?: boolean;
}

const STATE_DOT: Record<HotelUnitState, string> = {
  alert: "bg-rose-500",
  cleaning: "bg-amber-400",
  occupied: "bg-[#0284c7]",
  free: "bg-emerald-500",
  out_of_service: "bg-slate-400",
};

const STATE_CHIP: Record<HotelUnitState, string> = {
  alert: "border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300",
  cleaning: "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-300",
  occupied: "border-sky-200 bg-sky-50 text-[#0369a1] hover:border-sky-300",
  free: "border-emerald-200 bg-emerald-50/75 text-emerald-700 hover:border-emerald-300",
  out_of_service: "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300",
};

export default function HotelMapOpsPanel({
  mapData,
  activeFilter,
  selectedUnitId,
  onSelectUnit,
  onNavigateTab,
  canAccessRecovery = false,
  canAccessMaintenance = false,
}: HotelMapOpsPanelProps) {
  const [query, setQuery] = useState("");

  const {
    allUnits,
    totalCount,
    readyPct,
    occupiedCount,
    occupancyPct,
    arrivalsToday,
    departuresToday,
    openTickets,
    openComplaints,
    priorityUnits,
    displayFloors,
  } = useMemo(() => {
    const units: Array<HotelMapUnit & { floor: number }> = [];
    for (const fl of mapData.floors) {
      for (const u of fl.units) {
        units.push({ ...u, floor: fl.floor });
      }
    }

    const total = units.length;
    const ready = units.filter((u) => u.state === "free" || u.clean_status === "clean").length;
    const occupied = units.filter((u) => u.occupied || u.state === "occupied").length;
    const arrivals = units.filter((u) => u.arrival_today).length;
    const departures = units.filter((u) => u.departure_today).length;
    const tickets = units.reduce((acc, u) => acc + u.tickets.length, 0);
    const complaints = units.reduce((acc, u) => acc + u.complaints.length, 0);

    const priorityScore = (u: HotelMapUnit) => {
      if (u.state === "alert" || u.complaints.length > 0) return 100 + u.complaints.length * 10;
      if (u.urgent_tickets > 0 || u.tickets.length > 0) return 80 + u.tickets.length * 5;
      if (u.state === "cleaning") return 60;
      if (u.departure_today) return 50;
      if (u.arrival_today) return 40;
      return 0;
    };

    const prioritized = units
      .filter((u) => priorityScore(u) > 0)
      .sort((a, b) => priorityScore(b) - priorityScore(a))
      .slice(0, 6);

    // Grupăm etajele realiste (1..6) descrescător pentru matricea de etaje
    const realisticFloors: HotelMapFloor[] = [...mapData.floors]
      .filter((f) => f.floor >= 0 && f.floor <= 8)
      .sort((a, b) => b.floor - a.floor);

    return {
      allUnits: units,
      totalCount: total,
      readyPct: total > 0 ? Math.round((ready / total) * 100) : 0,
      occupiedCount: occupied,
      occupancyPct: total > 0 ? Math.round((occupied / total) * 100) : 0,
      arrivalsToday: arrivals,
      departuresToday: departures,
      openTickets: tickets,
      openComplaints: complaints,
      priorityUnits: prioritized,
      displayFloors: realisticFloors,
    };
  }, [mapData]);

  const filteredDirectory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allUnits
      .filter((u) => {
        if (activeFilter && u.state !== activeFilter) return false;
        if (!q) return true;
        return (
          u.unit_number.toLowerCase().includes(q) ||
          sanitizeUnitTitle(u.room_title).toLowerCase().includes(q) ||
          (u.guest_name || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const order: Record<HotelUnitState, number> = {
          alert: 0,
          cleaning: 1,
          occupied: 2,
          out_of_service: 3,
          free: 4,
        };
        const diff = order[a.state] - order[b.state];
        return diff !== 0 ? diff : a.unit_number.localeCompare(b.unit_number, "ro", { numeric: true });
      });
  }, [allUnits, activeFilter, query]);

  return (
    <div className="space-y-5">
      {/* 1. Compact Operational Telemetry Strip */}
      <div className="rounded-2xl border border-[#dce6f2] bg-white overflow-hidden shadow-[0_8px_24px_-20px_rgba(15,41,80,0.18)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#eef3f9]">
        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
              Grad pregătire camere
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[22px] font-bold text-[#133466] tabular-nums">{readyPct}%</span>
              <span className="text-[11.5px] font-medium text-emerald-600">curate</span>
            </div>
            <div className="mt-2 h-1.5 w-32 rounded-full bg-[#eef3f9] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0284c7] to-emerald-500"
                style={{ width: `${Math.max(4, readyPct)}%` }}
              />
            </div>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={18} />
          </span>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
              Ocupare live
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[22px] font-bold text-[#133466] tabular-nums">
                {occupiedCount}/{totalCount}
              </span>
              <span className="text-[11.5px] font-medium text-[#0284c7] tabular-nums">
                ({occupancyPct}%)
              </span>
            </div>
            <span className="mt-1 block text-[11.5px] text-slate-400">
              {mapData.summary.free} camere libere acum
            </span>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-[#0284c7]">
            <BedDouble size={18} />
          </span>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
              Flux check-in / check-out
            </span>
            <div className="mt-1.5 flex items-center gap-3 text-[13px] font-bold tabular-nums">
              <span className="text-[#0284c7]">{arrivalsToday} sosiri</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#133466]">{departuresToday} plecări</span>
            </div>
            <span className="mt-1 block text-[11.5px] text-slate-400">
              {mapData.summary.cleaning} în pregătire curățenie
            </span>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#133466]">
            <CalendarClock size={18} />
          </span>
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400 block">
              Sesizări și tichete
            </span>
            <div className="mt-1.5 flex items-center gap-3 text-[13px] font-bold tabular-nums">
              <span className={openComplaints > 0 ? "text-rose-600" : "text-emerald-600"}>
                {openComplaints} sesizări
              </span>
              <span className="text-slate-300">·</span>
              <span className={openTickets > 0 ? "text-amber-700" : "text-slate-500"}>
                {openTickets} tichete
              </span>
            </div>
            <span className="mt-1 block text-[11.5px] text-slate-400">
              {openComplaints + openTickets === 0 ? "Totul în parametri normali" : "Apasă pe o cameră pentru detalii AI"}
            </span>
          </div>
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              openComplaints > 0
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-emerald-200/80 bg-emerald-50 text-emerald-600"
            }`}
          >
            {openComplaints > 0 ? <AlertTriangle size={18} /> : <Sparkles size={18} />}
          </span>
        </div>
      </div>

      {/* 2. 3-Column Live Operational Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Col 1: Priorități operative acum */}
        <div className="lg:col-span-4 rounded-2xl border border-[#dce6f2] bg-white overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-20px_rgba(15,41,80,0.16)]">
          <div>
            <div className="px-5 py-4 border-b border-[#eef3f9] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50 text-rose-600">
                  <AlertTriangle size={15} />
                </span>
                <div>
                  <h3 className="m-0 text-[14.5px] font-bold text-[#133466] leading-tight">
                    Priorități acum
                  </h3>
                  <p className="m-0 text-[11.5px] text-slate-400">
                    Click pentru focus 3D și recomandare AI
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#dce6f2] bg-[#f4f8fd] px-2 py-0.5 text-[11px] font-bold text-[#133466] tabular-nums">
                {priorityUnits.length}
              </span>
            </div>

            {priorityUnits.length === 0 ? (
              <div className="p-6 text-center space-y-1.5">
                <CheckCircle2 size={22} className="mx-auto text-emerald-500" />
                <p className="m-0 text-[13px] font-semibold text-[#133466]">
                  Nicio urgență activă
                </p>
                <p className="m-0 text-[12px] text-slate-400">
                  Toate camerele sunt curate și fără sesizări deschise.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#eef3f9]">
                {priorityUnits.map((u) => {
                  const selected = u.unit_id === selectedUnitId;
                  const reason =
                    u.complaints.length > 0
                      ? `${u.complaints.length} ${u.complaints.length === 1 ? "sesizare oaspete" : "sesizări"}`
                      : u.tickets.length > 0
                        ? `${u.tickets.length} ${u.tickets.length === 1 ? "tichet tehnic" : "tichete tehnice"}`
                        : u.state === "cleaning"
                          ? "Necesită curățenie"
                          : u.departure_today
                            ? "Check-out azi"
                            : "Sosire azi";

                  return (
                    <button
                      key={u.unit_id}
                      type="button"
                      onClick={() => onSelectUnit(u)}
                      className={`group w-full px-5 py-3 text-left border-none transition cursor-pointer flex items-center justify-between gap-3 ${
                        selected ? "bg-[#eef6ff]" : "bg-white hover:bg-[#f8fbff]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] font-mono text-[13px] font-bold text-[#133466]">
                          {u.unit_number}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${STATE_DOT[u.state]}`} />
                            <span className="text-[13px] font-bold text-[#133466] truncate">
                              {reason}
                            </span>
                          </div>
                          <span className="block text-[11.5px] text-slate-400 truncate">
                            {sanitizeUnitTitle(u.room_title)}
                            {u.guest_name ? ` · ${u.guest_name}` : ""}
                          </span>
                        </div>
                      </div>
                      <ArrowUpRight
                        size={14}
                        className="text-slate-300 group-hover:text-[#0284c7] shrink-0 transition-colors"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {(canAccessRecovery || canAccessMaintenance) && onNavigateTab && (
            <div className="px-4 py-3 border-t border-[#eef3f9] bg-[#f8fbff] flex flex-wrap gap-2">
              {canAccessRecovery && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("recovery")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#133466] hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer"
                >
                  <HeartHandshake size={13} />
                  <span>Recuperare oaspeți</span>
                </button>
              )}
              {canAccessMaintenance && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("maintenance")}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#133466] hover:border-[#0284c7] hover:text-[#0284c7] transition cursor-pointer"
                >
                  <Wrench size={13} />
                  <span>Mentenanță</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Col 2: Distribuție live pe etaje */}
        <div className="lg:col-span-4 rounded-2xl border border-[#dce6f2] bg-white overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-20px_rgba(15,41,80,0.16)]">
          <div>
            <div className="px-5 py-4 border-b border-[#eef3f9] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-[#0284c7]">
                  <Building2 size={15} />
                </span>
                <div>
                  <h3 className="m-0 text-[14.5px] font-bold text-[#133466] leading-tight">
                    Situație pe etaje
                  </h3>
                  <p className="m-0 text-[11.5px] text-slate-400">
                    Structura stărilor pe fiecare nivel al hotelului
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-[#dce6f2] bg-[#f4f8fd] px-2 py-0.5 text-[11px] font-bold text-[#133466] tabular-nums">
                {displayFloors.length} niveluri
              </span>
            </div>

            <div className="p-5 space-y-3.5">
              {displayFloors.map((fl) => {
                const flTotal = Math.max(1, fl.units.length);
                const freeCnt = fl.units.filter((u) => u.state === "free").length;
                const occCnt = fl.units.filter((u) => u.state === "occupied").length;
                const cleanCnt = fl.units.filter((u) => u.state === "cleaning").length;
                const alertCnt = fl.units.filter((u) => u.state === "alert").length;
                const oosCnt = fl.units.filter((u) => u.state === "out_of_service").length;

                return (
                  <div key={fl.floor} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-bold text-[#133466]">{floorLabel(fl.floor)}</span>
                      <div className="flex items-center gap-2 text-[11px] font-semibold tabular-nums">
                        {alertCnt > 0 && <span className="text-rose-600">{alertCnt} alertă</span>}
                        {cleanCnt > 0 && <span className="text-amber-700">{cleanCnt} curăț.</span>}
                        {occCnt > 0 && <span className="text-[#0284c7]">{occCnt} rez.</span>}
                        <span className="text-emerald-600">{freeCnt} libere</span>
                      </div>
                    </div>

                    <div className="h-2.5 w-full rounded-full bg-[#eef3f9] overflow-hidden flex gap-0.5">
                      {freeCnt > 0 && (
                        <div
                          className="h-full bg-emerald-500 rounded-l-full"
                          style={{ width: `${(freeCnt / flTotal) * 100}%` }}
                        />
                      )}
                      {occCnt > 0 && (
                        <div
                          className="h-full bg-[#0284c7]"
                          style={{ width: `${(occCnt / flTotal) * 100}%` }}
                        />
                      )}
                      {cleanCnt > 0 && (
                        <div
                          className="h-full bg-amber-400"
                          style={{ width: `${(cleanCnt / flTotal) * 100}%` }}
                        />
                      )}
                      {alertCnt > 0 && (
                        <div
                          className="h-full bg-rose-500"
                          style={{ width: `${(alertCnt / flTotal) * 100}%` }}
                        />
                      )}
                      {oosCnt > 0 && (
                        <div
                          className="h-full bg-slate-400"
                          style={{ width: `${(oosCnt / flTotal) * 100}%` }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="px-5 py-3 border-t border-[#eef3f9] bg-[#f8fbff] flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Libere
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0284c7]" /> Rezervate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Curățenie
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Alertă
            </span>
          </div>
        </div>

        {/* Col 3: Acces rapid la orice cameră din 3D */}
        <div className="lg:col-span-4 rounded-2xl border border-[#dce6f2] bg-white overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_-20px_rgba(15,41,80,0.16)]">
          <div className="flex flex-col flex-1 min-h-0">
            <div className="px-5 py-4 border-b border-[#eef3f9] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] text-[#133466]">
                    <BrushCleaning size={15} />
                  </span>
                  <div>
                    <h3 className="m-0 text-[14.5px] font-bold text-[#133466] leading-tight">
                      Acces rapid camere
                    </h3>
                    <p className="m-0 text-[11.5px] text-slate-400">
                      Caută o cameră și zboară direct la balconul ei
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[#dce6f2] bg-[#f4f8fd] px-2 py-0.5 text-[11px] font-bold text-[#133466] tabular-nums">
                  {filteredDirectory.length}
                </span>
              </div>

              <div className="relative">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Caută nr. cameră, tip sau oaspete…"
                  className="w-full h-9 rounded-xl border border-[#dce6f2] bg-[#f8fbff] pl-9 pr-3 text-[12.5px] text-[#133466] outline-none transition focus:border-[#0284c7] focus:bg-white focus:ring-3 focus:ring-[#0284c7]/10 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="p-4 flex flex-wrap gap-2 content-start max-h-[250px] overflow-y-auto">
              {filteredDirectory.length === 0 ? (
                <p className="m-0 py-6 w-full text-center text-[12.5px] text-slate-400">
                  Nicio cameră găsită pentru „{query}”.
                </p>
              ) : (
                filteredDirectory.map((u) => {
                  const selected = u.unit_id === selectedUnitId;
                  const stateLabel =
                    u.state === "occupied"
                      ? "Rezervată"
                      : STATE_CONFIG[u.state]?.label ?? u.state;
                  return (
                    <button
                      key={u.unit_id}
                      type="button"
                      onClick={() => onSelectUnit(u)}
                      title={`Camera ${u.unit_number} · ${sanitizeUnitTitle(u.room_title)} · ${stateLabel}`}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[12px] font-bold transition cursor-pointer tabular-nums ${
                        selected
                          ? "border-[#0284c7] bg-[#0f2950] text-white shadow-xs"
                          : STATE_CHIP[u.state]
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                          selected ? "bg-sky-300" : STATE_DOT[u.state]
                        }`}
                      />
                      <span className="font-mono">{u.unit_number}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="px-5 py-3 border-t border-[#eef3f9] bg-[#f8fbff] text-[11px] text-slate-400">
            Apasă pe orice cameră pentru fly-to 3D și recomandări AI.
          </div>
        </div>
      </div>
    </div>
  );
}
