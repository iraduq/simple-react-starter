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
    "repeating-linear-gradient(-45deg, rgba(100,116,139,0.14) 0px, rgba(100,116,139,0.14) 6px, rgba(241,245,249,0.92) 6px, rgba(241,245,249,0.92) 12px)",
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
    <div className="mx-auto w-full max-w-[1280px]">
      {/* Stylized architectural roof */}
      <div className="relative overflow-hidden rounded-t-[28px] border border-b-0 border-slate-200/90 bg-gradient-to-b from-[#081c3b] via-[#0f2950] to-[#14376b] px-4 pt-5 pb-4 sm:px-7">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 72"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 w-full opacity-25"
        >
          <path
            d="M0 72 L600 8 L1200 72 Z"
            fill="url(#hotelRoofGrad)"
          />
          <defs>
            <linearGradient id="hotelRoofGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#0f2950" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative flex flex-wrap items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-sky-300">
              <Building2 size={16} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">
                Hotel Radu · Eforie Nord
              </p>
              <p className="m-0 text-[13.5px] font-extrabold tracking-tight text-white truncate">
                Secțiune clădire live · {sortedFloors.length}{" "}
                {sortedFloors.length === 1 ? "nivel" : "niveluri"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-sky-100/90">
            <span className="inline-flex items-center gap-1">
              <BedDouble size={12} aria-hidden="true" /> Ocupată
            </span>
            <span className="inline-flex items-center gap-1">
              <BrushCleaning size={12} aria-hidden="true" /> Curățenie
            </span>
            <span className="inline-flex items-center gap-1">
              <Wrench size={12} aria-hidden="true" /> Tichet
            </span>
            <span className="inline-flex items-center gap-1">
              <Frown size={12} aria-hidden="true" /> Plângere
            </span>
          </div>
        </div>
      </div>

      {/* Building facade & floor slabs */}
      <div className="border-x border-slate-200/90 bg-gradient-to-b from-[#f4f7fb] to-[#eef3f9] divide-y divide-slate-200/90">
        {sortedFloors.map((floorGroup) => {
          const alertCount = floorGroup.units.filter((u) => u.state === "alert").length;
          return (
            <section
              key={floorGroup.floor}
              aria-label={floorLabel(floorGroup.floor)}
              className="p-3.5 sm:p-5"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start">
                {/* Floor label column */}
                <div className="flex items-center justify-between gap-2 md:w-32 md:shrink-0 md:flex-col md:items-start md:pt-1">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2950] px-2.5 py-1 text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-white shadow-2xs">
                      {floorLabel(floorGroup.floor)}
                    </span>
                    <p className="m-0 mt-1.5 text-[11.5px] font-semibold text-slate-500">
                      {floorGroup.units.length}{" "}
                      {floorGroup.units.length === 1 ? "cameră" : "camere"}
                    </p>
                  </div>
                  {alertCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-200 px-2 py-0.5 text-[10.5px] font-bold text-red-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500 motion-safe:animate-pulse" />
                      {alertCount} {alertCount === 1 ? "alertă" : "alerte"}
                    </span>
                  )}
                </div>

                {/* Room "windows" grid */}
                <div className="grid flex-1 min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                  {floorGroup.units.map((unit) => {
                    const cfg = STATE_CONFIG[unit.state] ?? STATE_CONFIG.free;
                    const StateIcon = cfg.icon;
                    const isDimmed = Boolean(activeFilter && unit.state !== activeFilter);
                    const isSelected = selectedUnitId === unit.unit_id;
                    const justChanged = changedUnitIds.has(unit.unit_id);
                    const needsCleaningIcon =
                      unit.state === "cleaning" ||
                      unit.clean_status === "dirty" ||
                      unit.clean_status === "inspecting";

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
                        style={cfg.hatched ? HATCH_STYLE : undefined}
                        animate={
                          justChanged && !reducedMotion
                            ? { scale: [1, 1.05, 1] }
                            : { scale: 1 }
                        }
                        transition={{ duration: 0.45 }}
                        className={`group relative flex flex-col justify-between rounded-2xl border-2 p-3 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] focus-visible:ring-offset-2 ${cfg.windowSurface} ${cfg.windowBorder} ${
                          isDimmed ? "opacity-30 saturate-50" : "shadow-[0_6px_18px_-14px_rgba(15,41,80,0.35)] hover:-translate-y-0.5 hover:shadow-md"
                        } ${isSelected ? "ring-2 ring-[#0f2950] ring-offset-2" : ""} ${
                          justChanged ? "ring-4 ring-sky-400/60" : ""
                        }`}
                      >
                        {/* Window top sash: room number + state pulse/icon */}
                        <div className="flex items-start justify-between gap-1.5">
                          <span
                            className={`font-mono text-[22px] font-black leading-none tracking-tight ${cfg.windowNumber}`}
                          >
                            {unit.unit_number}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold leading-tight shrink-0 ${cfg.badgeCls} ${
                              cfg.pulse ? "motion-safe:animate-pulse" : ""
                            }`}
                          >
                            <StateIcon size={10} aria-hidden="true" />
                            <span>{cfg.label}</span>
                          </span>
                        </div>

                        {/* Room type */}
                        <span
                          className="mt-1.5 block truncate text-[11.5px] font-semibold text-slate-600"
                          title={unit.room_title}
                        >
                          {unit.room_title}
                        </span>

                        {/* Window sill: micro-icons */}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-black/8 pt-2">
                          {unit.occupied && (
                            <span
                              title="Cameră ocupată"
                              className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/85 text-[#0f2950] border border-slate-200/80"
                            >
                              <BedDouble size={12} aria-hidden="true" />
                            </span>
                          )}
                          {needsCleaningIcon && (
                            <span
                              title="Necesită curățenie / inspecție"
                              className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white/85 text-orange-600 border border-orange-200/80"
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
                              className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-white/85 px-1.5 text-[10px] font-extrabold text-slate-700 border border-slate-200/80"
                            >
                              <Wrench size={11} aria-hidden="true" />
                              {unit.tickets.length > 0 && <span>{unit.tickets.length}</span>}
                            </span>
                          )}
                          {unit.complaints.length > 0 && (
                            <span
                              title={`${unit.complaints.length} plângeri active`}
                              className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-white/90 px-1.5 text-[10px] font-extrabold text-red-700 border border-red-200"
                            >
                              <Frown size={11} aria-hidden="true" />
                              <span>{unit.complaints.length}</span>
                            </span>
                          )}
                          {unit.arrival_today && (
                            <span
                              title="Sosire azi"
                              className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-emerald-100/90 px-1.5 text-[10px] font-bold text-emerald-800 border border-emerald-200"
                            >
                              <ArrowDownLeft size={11} aria-hidden="true" />
                              <span className="sr-only">Sosire azi</span>
                            </span>
                          )}
                          {unit.departure_today && (
                            <span
                              title="Plecare azi"
                              className="inline-flex h-6 items-center gap-0.5 rounded-lg bg-amber-100/90 px-1.5 text-[10px] font-bold text-amber-900 border border-amber-200"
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
                              <span className="text-[10.5px] font-semibold text-emerald-800/80">
                                Pregătită de check-in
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

      {/* Building foundation base */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border border-t-0 border-slate-300/90 bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0f2950] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-sky-200/85">
        <span>Recepție &amp; Acces principal</span>
        <span>Click pe orice cameră pentru detalii și recomandare</span>
      </div>
    </div>
  );
}
