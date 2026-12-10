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
    <div className="mb-10 sm:mb-12 flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="h-px w-8 bg-[#0284c7]" />
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#0369a1]">
              Experiențe și meniu
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.85rem,3.4vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132f57] m-0">
              Arome și <span className="text-[#0284c7]">destinații</span>
            </h2>
            {typeof totalCount === "number" && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-[12px] font-bold text-[#0369a1] tabular-nums">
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
            className="w-full rounded-xl border border-slate-200/90 bg-[#f8fafc] py-3 pl-10 pr-9 text-[13.5px] font-medium text-[#081c3b] placeholder:text-slate-400 focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-sky-500/15 focus:outline-none transition-all"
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

      {/* Category tabs */}
      <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-200/80">
        {CATEGORIES.map((c) => {
          const Icon = c.icon;
          const isActive = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-[12.5px] font-bold tracking-[0.02em] transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-[#0f2950] text-white border-[#0f2950] shadow-[0_8px_20px_-10px_rgba(15,41,80,0.48)]"
                  : "bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
              }`}
            >
              <Icon
                size={14}
                className={isActive ? "text-[#7dd3fc]" : "text-[#0284c7]"}
              />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
