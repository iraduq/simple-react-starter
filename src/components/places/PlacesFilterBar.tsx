import { Search, X } from "lucide-react";
import { CATEGORIES } from "../../types/placesCategory";

interface PlacesFilterBarProps {
  category: string;
  setCategory: (c: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  totalCount?: number;
}

export default function PlacesFilterBar({
  category,
  setCategory,
  searchQuery,
  setSearchQuery,
  totalCount,
}: PlacesFilterBarProps) {
  return (
    <div className="mb-8 sm:mb-12 flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-2.5">
            <span className="h-px w-7 sm:w-8 bg-[#0284c7]" />
            <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.22em] uppercase text-[#0369a1]">
              Experiențe și meniu
            </span>
          </div>
          <div className="flex items-center justify-between sm:justify-start gap-2.5 flex-wrap">
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.65rem,6.5vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132f57] m-0">
              Arome și <span className="text-[#0284c7]">destinații</span>
            </h2>
            {typeof totalCount === "number" && (
              <span className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-[11.5px] sm:text-[12px] font-bold text-[#0369a1] tabular-nums whitespace-nowrap shrink-0">
                {totalCount} {totalCount === 1 ? "locație" : "locații"}
              </span>
            )}
          </div>
        </div>

        {/* Search input */}
        <div className="relative w-full lg:w-[290px]">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Caută restaurant, bar, spa…"
            className="w-full min-h-[46px] rounded-[14px] border border-slate-200/90 bg-[#f7faff] py-2.5 pl-10 pr-9 text-[14.5px] sm:text-[13.5px] font-medium text-[#081c3b] placeholder:text-slate-400 focus:border-[#0284c7] focus:bg-white focus:ring-4 focus:ring-sky-500/12 focus:outline-none transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Șterge căutarea"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#081c3b] cursor-pointer"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Category tabs — symmetrical 2x2 grid on mobile, inline pill row on desktop */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 pt-4 border-t border-slate-200/80">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          const isActive = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`min-h-[42px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-[13px] sm:rounded-full border text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                isActive
                  ? "bg-gradient-to-r from-[#0b2247] via-[#13386e] to-[#0284c7] text-white border-transparent shadow-[0_8px_20px_-10px_rgba(2,132,199,0.55)]"
                  : "bg-white border-slate-200/90 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
              }`}
            >
              <Icon
                size={14}
                className={`shrink-0 ${isActive ? "text-[#7dd3fc]" : "text-[#0284c7]"}`}
              />
              <span className="truncate">{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
