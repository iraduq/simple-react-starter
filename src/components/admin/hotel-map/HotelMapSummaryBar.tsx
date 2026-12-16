import { X } from "lucide-react";
import {
  STATE_CONFIG,
  STATE_ORDER,
  type HotelMapSummary,
  type HotelUnitState,
} from "./types";

interface HotelMapSummaryBarProps {
  summary: HotelMapSummary;
  activeFilter: HotelUnitState | null;
  onToggleFilter: (state: HotelUnitState) => void;
  onClearFilter: () => void;
}

const COUNTER_ACCENT: Record<
  HotelUnitState,
  {
    iconBg: string;
    activeCard: string;
    numCls: string;
    bar: string;
  }
> = {
  alert: {
    iconBg: "bg-red-50 text-red-600 border-red-100",
    activeCard: "border-red-300 ring-2 ring-red-500/20 bg-red-50/35",
    numCls: "text-red-700",
    bar: "bg-red-500",
  },
  cleaning: {
    iconBg: "bg-orange-50 text-orange-600 border-orange-100",
    activeCard: "border-orange-300 ring-2 ring-orange-500/20 bg-orange-50/35",
    numCls: "text-[#0f2950]",
    bar: "bg-orange-400",
  },
  occupied: {
    iconBg: "bg-sky-50 text-[#0284c7] border-sky-100",
    activeCard: "border-sky-300 ring-2 ring-[#0284c7]/20 bg-sky-50/40",
    numCls: "text-[#0f2950]",
    bar: "bg-[#0284c7]",
  },
  free: {
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
    activeCard: "border-emerald-300 ring-2 ring-emerald-500/20 bg-emerald-50/35",
    numCls: "text-[#0f2950]",
    bar: "bg-emerald-500",
  },
  out_of_service: {
    iconBg: "bg-slate-100 text-slate-600 border-slate-200/80",
    activeCard: "border-slate-400 ring-2 ring-slate-400/25 bg-slate-50",
    numCls: "text-slate-700",
    bar: "bg-slate-400",
  },
};

export default function HotelMapSummaryBar({
  summary,
  activeFilter,
  onToggleFilter,
  onClearFilter,
}: HotelMapSummaryBarProps) {
  return (
    <div className="space-y-2.5">
      <div
        role="group"
        aria-label="Filtre după starea camerelor"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {STATE_ORDER.map((stateKey) => {
          const cfg = STATE_CONFIG[stateKey];
          const accent = COUNTER_ACCENT[stateKey];
          const Icon = cfg.icon;
          const count = summary[stateKey] ?? 0;
          const isActive = activeFilter === stateKey;

          return (
            <button
              key={stateKey}
              type="button"
              aria-pressed={isActive}
              onClick={() => onToggleFilter(stateKey)}
              className={`group relative overflow-hidden flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                isActive
                  ? `${accent.activeCard} shadow-[0_10px_24px_-14px_rgba(15,41,80,0.22)]`
                  : "border-[#e1e8f0] bg-white shadow-[0_1px_2px_rgba(13,44,92,0.04),0_10px_26px_rgba(13,44,92,0.04)] hover:border-sky-300/80 hover:-translate-y-0.5"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[3px] ${accent.bar} ${
                  isActive ? "opacity-100" : "opacity-65 group-hover:opacity-100"
                } transition-opacity`}
              />
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500 truncate">
                  <span
                    className={`h-1.5 w-1.5 rounded-full shrink-0 ${cfg.dotCls} ${
                      cfg.pulse && count > 0 ? "motion-safe:animate-pulse" : ""
                    }`}
                  />
                  <span className="truncate">{cfg.pluralLabel}</span>
                </span>
                <span
                  className={`mt-1.5 block text-[26px] font-extrabold leading-none tabular-nums tracking-tight ${accent.numCls}`}
                >
                  {count}
                </span>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accent.iconBg}`}
              >
                <Icon size={17} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      {activeFilter && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-[#f4f9ff] px-4 py-2 text-[12px] text-[#0f2950]">
          <span>
            Filtru activ: sunt evidențiate camerele cu starea{" "}
            <strong className="font-extrabold">{STATE_CONFIG[activeFilter].pluralLabel}</strong>.
          </span>
          <button
            type="button"
            onClick={onClearFilter}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/50 transition cursor-pointer shrink-0"
          >
            <X size={12} aria-hidden="true" />
            Arată toate
          </button>
        </div>
      )}
    </div>
  );
}
