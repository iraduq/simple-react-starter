import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BedDouble,
  BrushCleaning,
  Building2,
  Frown,
  Wrench,
} from "lucide-react";
import {
  STATE_CONFIG,
  buildUnitAriaLabel,
  floorLabel,
  type HotelMapFloor,
  type HotelMapUnit,
  type HotelUnitState,
} from "./types";

interface HotelBuildingViewProps {
  floors: HotelMapFloor[];
  activeFilter: HotelUnitState | null;
  selectedUnitId: string | null;
  changedUnitIds: Set<string>;
  onSelectUnit: (unit: HotelMapUnit) => void;
}

const HATCH_STYLE: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(-45deg, rgba(148,163,184,0.14) 0px, rgba(148,163,184,0.14) 6px, rgba(248,250,252,0.96) 6px, rgba(248,250,252,0.96) 12px)",
};

const WINDOW_STYLE: Record<
  HotelUnitState,
  {
    lintel: string;
    card: string;
    pill: string;
    number: string;
    dot: string;
    pulse?: boolean;
    hatched?: boolean;
  }
> = {
  alert: {
    lintel: "bg-gradient-to-r from-red-500 to-rose-500",
    card: "bg-white border-red-200/95 hover:border-red-400 shadow-[0_8px_22px_-14px_rgba(220,38,38,0.28)]",
    pill: "bg-red-50 text-red-700 border-red-200/80",
    number: "text-[#0f2950]",
    dot: "bg-red-500",
    pulse: true,
  },
  cleaning: {
    lintel: "bg-gradient-to-r from-orange-400 to-amber-500",
    card: "bg-white border-orange-200/90 hover:border-orange-400 shadow-[0_6px_20px_-14px_rgba(234,88,12,0.22)]",
    pill: "bg-orange-50 text-orange-700 border-orange-200/80",
    number: "text-[#0f2950]",
    dot: "bg-orange-500",
  },
  occupied: {
    lintel: "bg-gradient-to-r from-[#0f2950] to-[#0284c7]",
    card: "bg-white border-sky-200/90 hover:border-[#0284c7] shadow-[0_6px_20px_-14px_rgba(2,132,199,0.22)]",
    pill: "bg-sky-50 text-[#0369a1] border-sky-200/80",
    number: "text-[#0f2950]",
    dot: "bg-[#0284c7]",
  },
  free: {
    lintel: "bg-gradient-to-r from-emerald-500 to-teal-500",
    card: "bg-white border-[#e1e8f0] hover:border-emerald-300 shadow-[0_6px_20px_-16px_rgba(15,41,80,0.2)]",
    pill: "bg-emerald-50/85 text-emerald-700 border-emerald-200/75",
    number: "text-[#0f2950]",
    dot: "bg-emerald-500",
  },
  out_of_service: {
    lintel: "bg-slate-400",
    card: "bg-slate-50 border-slate-300/90 hover:border-slate-400",
    pill: "bg-white/90 text-slate-600 border-slate-300/80",
    number: "text-slate-600",
    dot: "bg-slate-400",
    hatched: true,
  },
};

export default function HotelBuildingView({
  floors,
  activeFilter,
  selectedUnitId,
  changedUnitIds,
  onSelectUnit,
}: HotelBuildingViewProps) {
  const reducedMotion = useReducedMotion();
  const sortedFloors = [...floors].sort((a, b) => b.floor - a.floor);

  return (
    <div className="mx-auto w-full max-w-[1320px]">
      {/* Architectural coastal roof pediment */}
      <div className="relative px-3 sm:px-8">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 44"
          preserveAspectRatio="none"
          className="block h-7 sm:h-9 w-full"
        >
          <path
            d="M24 44 L600 4 L1176 44 Z"
            fill="url(#raduRoofFill)"
            stroke="#cbd9ea"
            strokeWidth="1.5"
          />
          <path
            d="M84 44 L600 10 L1116 44"
            fill="none"
            stroke="#0284c7"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          <defs>
            <linearGradient id="raduRoofFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e6f1fc" />
              <stop offset="100%" stopColor="#ffffff" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Main building shell */}
      <div className="overflow-hidden rounded-[26px] border border-[#dce6f2] bg-white shadow-[0_18px_48px_-28px_rgba(13,44,92,0.2)]">
        {/* Cornice header */}
        <div className="relative overflow-hidden border-b border-[#e5edf6] bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#13386e] px-5 py-3.5 text-white">
          <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#38bdf8]/15 blur-2xl" />
          <div className="relative flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-sky-300">
                <Building2 size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-300">
                  Hotel Radu · Eforie Nord
                </p>
                <p className="m-0 text-[13px] font-bold text-white truncate">
                  Secțiune clădire · {sortedFloors.length}{" "}
                  {sortedFloors.length === 1 ? "nivel" : "niveluri"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] font-semibold text-sky-100/85">
              <span className="inline-flex items-center gap-1">
                <BedDouble size={12} className="text-sky-300" aria-hidden="true" /> Ocupată
              </span>
              <span className="inline-flex items-center gap-1">
                <BrushCleaning size={12} className="text-amber-300" aria-hidden="true" /> Curățenie
              </span>
              <span className="inline-flex items-center gap-1">
                <Wrench size={12} className="text-slate-300" aria-hidden="true" /> Tichet
              </span>
              <span className="inline-flex items-center gap-1">
                <Frown size={12} className="text-rose-300" aria-hidden="true" /> Plângere
              </span>
            </div>
          </div>
        </div>

        {/* Floors stack (top floor first, Parter at bottom) */}
        <div className="divide-y divide-[#e8eff7] bg-[#f8fafd]/65">
          {sortedFloors.map((floorGroup) => {
            const alertCount = floorGroup.units.filter((u) => u.state === "alert").length;
            return (
              <section
                key={floorGroup.floor}
                aria-label={floorLabel(floorGroup.floor)}
                className="p-4 sm:p-5"
              >
                <div className="flex flex-col gap-3.5 md:flex-row md:items-start">
                  {/* Architectural floor marker */}
                  <div className="flex items-center justify-between gap-2 md:w-32 md:shrink-0 md:flex-col md:items-start md:pt-1">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-[#0f2950] shadow-2xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]" />
                        {floorLabel(floorGroup.floor)}
                      </span>
                      <p className="m-0 mt-1.5 pl-1 text-[11.5px] font-semibold text-slate-400">
                        {floorGroup.units.length}{" "}
                        {floorGroup.units.length === 1 ? "cameră" : "camere"}
                      </p>
                    </div>
                    {alertCount > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[10.5px] font-bold text-red-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-safe:animate-pulse" />
                        {alertCount} {alertCount === 1 ? "alertă" : "alerte"}
                      </span>
                    )}
                  </div>

                  {/* Room windows grid */}
                  <div className="grid flex-1 min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {floorGroup.units.map((unit) => {
                      const cfg = STATE_CONFIG[unit.state] ?? STATE_CONFIG.free;
                      const win = WINDOW_STYLE[unit.state] ?? WINDOW_STYLE.free;
                      const StateIcon = cfg.icon;
                      const isDimmed = Boolean(activeFilter && unit.state !== activeFilter);
                      const isSelected = selectedUnitId === unit.unit_id;
                      const justChanged = changedUnitIds.has(unit.unit_id);
                      const needsCleaningIcon =
                        unit.state === "cleaning" ||
                        unit.clean_status === "dirty" ||
                        unit.clean_status === "inspecting";
                      const rawTitle = (unit.room_title || "").trim();
                      const displayTitle =
                        !rawTitle || /(.)\1{7,}/.test(rawTitle)
                          ? "Cameră Hotel Radu"
                          : rawTitle;

                      return (
                        <motion.button
                          key={unit.unit_id}
                          type="button"
                          data-unit-state={unit.state}
                          data-unit-number={unit.unit_number}
                          data-dimmed={isDimmed ? "true" : "false"}
                          aria-label={buildUnitAriaLabel(unit)}
                          aria-pressed={isSelected}
                          onClick={() => onSelectUnit(unit)}
                          style={win.hatched ? HATCH_STYLE : undefined}
                          animate={
                            justChanged && !reducedMotion
                              ? { scale: [1, 1.04, 1] }
                              : { scale: 1 }
                          }
                          transition={{ duration: 0.45 }}
                          className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 pt-4 text-left transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] focus-visible:ring-offset-2 ${win.card} ${
                            isDimmed
                              ? "opacity-30 saturate-50"
                              : "hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgba(15,41,80,0.24)]"
                          } ${isSelected ? "ring-2 ring-[#0284c7] ring-offset-2 border-[#0284c7]" : ""} ${
                            justChanged ? "ring-4 ring-sky-400/50" : ""
                          }`}
                        >
                          {/* Subtle architectural lintel accent bar */}
                          <span
                            aria-hidden="true"
                            className={`absolute inset-x-0 top-0 h-[3.5px] ${win.lintel} ${
                              win.pulse ? "motion-safe:animate-pulse" : ""
                            }`}
                          />

                          {/* Header: room number + refined soft pill */}
                          <div className="flex items-start justify-between gap-1.5">
                            <span
                              className={`font-mono text-[21px] font-extrabold leading-none tracking-tight tabular-nums ${win.number}`}
                            >
                              {unit.unit_number}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold leading-tight shrink-0 ${win.pill}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${win.dot} ${
                                  win.pulse ? "motion-safe:animate-pulse" : ""
                                }`}
                              />
                              <StateIcon size={10} className="sr-only" aria-hidden="true" />
                              <span>{cfg.label}</span>
                            </span>
                          </div>

                          {/* Room type */}
                          <span
                            className="mt-2 block truncate text-[12px] font-medium text-slate-500"
                            title={displayTitle}
                          >
                            {displayTitle}
                          </span>

                          {/* Window sill: calm micro-indicators */}
                          <div className="mt-3 flex min-h-[26px] flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2">
                            {unit.occupied && (
                              <span
                                title="Cameră ocupată"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-sky-50 text-[#0369a1] border border-sky-200/70"
                              >
                                <BedDouble size={12} aria-hidden="true" />
                              </span>
                            )}
                            {needsCleaningIcon && (
                              <span
                                title="Necesită curățenie / inspecție"
                                className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-orange-50 text-orange-600 border border-orange-200/70"
                              >
                                <BrushCleaning size={12} aria-hidden="true" />
                              </span>
                            )}
                            {(unit.tickets.length > 0 || unit.state === "out_of_service") && (
                              <span
                                title={
                                  unit.tickets.length > 0
                                    ? `${unit.tickets.length} tichete mentenanță`
                                    : "Mentenanță / indisponibilă"
                                }
                                className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-slate-100 px-1.5 text-[10px] font-bold text-slate-700 border border-slate-200/80"
                              >
                                <Wrench size={11} aria-hidden="true" />
                                {unit.tickets.length > 0 && <span>{unit.tickets.length}</span>}
                              </span>
                            )}
                            {unit.complaints.length > 0 && (
                              <span
                                title={`${unit.complaints.length} plângeri active`}
                                className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-red-50 px-1.5 text-[10px] font-bold text-red-700 border border-red-200/80"
                              >
                                <Frown size={11} aria-hidden="true" />
                                <span>{unit.complaints.length}</span>
                              </span>
                            )}
                            {unit.arrival_today && (
                              <span
                                title="Sosire azi"
                                className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-emerald-50 px-1.5 text-[10px] font-bold text-emerald-700 border border-emerald-200/80"
                              >
                                <ArrowDownLeft size={11} aria-hidden="true" />
                                <span className="sr-only">Sosire azi</span>
                              </span>
                            )}
                            {unit.departure_today && (
                              <span
                                title="Plecare azi"
                                className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-amber-50 px-1.5 text-[10px] font-bold text-amber-800 border border-amber-200/80"
                              >
                                <ArrowUpRight size={11} aria-hidden="true" />
                                <span className="sr-only">Plecare azi</span>
                              </span>
                            )}
                            {!unit.occupied &&
                              !needsCleaningIcon &&
                              unit.tickets.length === 0 &&
                              unit.complaints.length === 0 &&
                              !unit.arrival_today &&
                              !unit.departure_today &&
                              unit.state === "free" && (
                                <span className="text-[11px] font-medium text-slate-400">
                                  Disponibilă check-in
                                </span>
                              )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Clean architectural base */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5edf6] bg-white px-5 py-3 text-[11px] font-semibold text-slate-400">
          <span className="uppercase tracking-[0.16em] text-[#0f2950]/70 font-bold">
            Parter · Recepție &amp; Acces principal
          </span>
          <span>Apasă pe orice cameră pentru detalii și recomandare</span>
        </div>
      </div>
    </div>
  );
}
