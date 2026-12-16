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

export default function HotelMapSummaryBar({
  summary,
  activeFilter,
  onToggleFilter,
  onClearFilter,
}: HotelMapSummaryBarProps) {
  return (
    <div className="space-y-2">
      <div
        role="group"
        aria-label="Filtre după starea camerelor"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
      >
        {STATE_ORDER.map((stateKey) => {
          const cfg = STATE_CONFIG[stateKey];
          const Icon = cfg.icon;
          const count = summary[stateKey] ?? 0;
          const isActive = activeFilter === stateKey;

          return (
            <button
              key={stateKey}
              type="button"
              aria-pressed={isActive}
              onClick={() => onToggleFilter(stateKey)}
              className={`group relative flex items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-3 text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284c7] ${
                isActive
                  ? cfg.counterActiveRing
                  : `${cfg.counterBg} ${cfg.counterBorder} hover:shadow-sm`
              }`}
            >
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-600 truncate">
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${cfg.dotCls} ${
                      cfg.pulse && count > 0 ? "motion-safe:animate-pulse" : ""
                    }`}
                  />
                  <span className="truncate">{cfg.pluralLabel}</span>
                </span>
                <span
                  className={`mt-1 block text-[24px] font-extrabold leading-none tabular-nums ${cfg.counterText}`}
                >
                  {count}
                </span>
              </div>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 border border-white/80 shadow-2xs ${cfg.counterText}`}
              >
                <Icon size={17} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      {activeFilter && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2 text-[12px] text-[#0f2950]">
          <span>
            Sunt evidențiate camerele cu starea{" "}
            <strong>{STATE_CONFIG[activeFilter].pluralLabel}</strong>.
          </span>
          <button
            type="button"
            onClick={onClearFilter}
            className="inline-flex items-center gap-1 rounded-lg bg-white border border-sky-200 px-2.5 py-1 text-[11.5px] font-bold text-[#0f2950] hover:bg-sky-100/60 transition cursor-pointer shrink-0"
          >
            <X size={12} aria-hidden="true" />
            Arată toate
          </button>
        </div>
      )}
    </div>
  );
}
