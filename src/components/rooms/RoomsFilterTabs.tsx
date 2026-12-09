import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  CalendarDays,
  Check,
  ChevronDown,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import { dayLabel } from "../../lib/format";

export type RoomSortKey =
  | "recommended"
  | "price_asc"
  | "price_desc"
  | "guests_desc";

export type RoomViewMode = "editorial" | "grid";

const SORT_OPTIONS: { value: RoomSortKey; label: string }[] = [
  { value: "recommended", label: "Recomandate" },
  { value: "price_asc", label: "Preț: mic → mare" },
  { value: "price_desc", label: "Preț: mare → mic" },
  { value: "guests_desc", label: "Capacitate: mare → mic" },
];

interface RoomsFilterTabsProps {
  searched: { in: string; out: string; guests: number } | null;
  nights: number;
  clearSearch: () => void;
  categories: string[];
  categoryCounts: Record<string, number>;
  activeTab: string;
  setActiveTab: (t: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: RoomSortKey;
  setSortBy: (s: RoomSortKey) => void;
  viewMode: RoomViewMode;
  setViewMode: (m: RoomViewMode) => void;
  totalCount: number;
  loading: boolean;
  error: string | null;
}

export default function RoomsFilterTabs({
  searched,
  nights,
  clearSearch,
  categories,
  categoryCounts,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  totalCount,
  loading,
  error,
}: RoomsFilterTabsProps) {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!sortRef.current?.contains(e.target as Node)) setSortOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [sortOpen]);

  const activeSortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label || "Recomandate";

  return (
    <div className="mb-10 sm:mb-12 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="h-px w-8 bg-[#0284c7]" />
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#0369a1]">
              {searched ? "Disponibilitate live" : "Colecția de cazare"}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.85rem,3.5vw,2.85rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132f57] m-0">
              {searched ? (
                <>
                  Camere libere pentru{" "}
                  <span className="text-[#0284c7]">sejurul tău</span>
                </>
              ) : (
                <>
                  Alege <span className="text-[#0284c7]">camera ideală</span>
                </>
              )}
            </h2>
            {!loading && !error && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-[12px] font-bold text-[#0369a1] tabular-nums">
                {totalCount} {totalCount === 1 ? "cameră" : "camere"}
              </span>
            )}
          </div>

          {searched && (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-sky-50 border border-sky-200/80 px-4 py-2 text-[12.5px] font-bold text-[#132f57]">
                <CalendarDays size={14} className="text-[#0284c7]" />
                {dayLabel(searched.in)} — {dayLabel(searched.out)} · {nights}{" "}
                {nights === 1 ? "noapte" : "nopți"} · {searched.guests} oaspeți
              </span>
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-[12px] font-semibold text-slate-600 bg-white hover:border-[#0284c7] hover:text-[#0f2950] transition-colors cursor-pointer"
              >
                <X size={13} /> Resetează perioada
              </button>
            </div>
          )}
        </div>

        {/* Search + Custom Sort Dropdown + View Mode Toggle */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Compact search input */}
            <div className="relative flex-1 sm:flex-none sm:w-[230px]">
              <Search
                size={14.5}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Caută cameră, facilitate…"
                aria-label="Caută camere"
                className="w-full rounded-xl border border-slate-200/90 bg-[#f8fafc] py-2.5 pl-9 pr-8 text-[12.5px] font-medium text-[#081c3b] placeholder:text-slate-400 focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-sky-500/15 focus:outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Șterge căutarea"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#081c3b] bg-transparent border-none cursor-pointer p-0.5"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Custom Coastal Sort Dropdown */}
            <div ref={sortRef} className="relative">
              <button
                type="button"
                aria-label="Sortează camerele"
                aria-expanded={sortOpen}
                onClick={() => setSortOpen((o) => !o)}
                className={`inline-flex items-center gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#081c3b] transition-all cursor-pointer ${
                  sortOpen
                    ? "border-[#0284c7] ring-2 ring-sky-500/15"
                    : "border-slate-200/90 hover:border-sky-300"
                }`}
              >
                <ArrowUpDown size={13.5} className="text-[#0284c7]" />
                <span>{activeSortLabel}</span>
                <ChevronDown
                  size={14}
                  className={`text-slate-400 transition-transform duration-200 ${
                    sortOpen ? "rotate-180 text-[#0284c7]" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {sortOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 top-[calc(100%+8px)] z-40 w-[215px] overflow-hidden rounded-2xl border border-sky-100 bg-white p-1.5 shadow-[0_18px_44px_-12px_rgba(8,28,59,0.22)]"
                  >
                    {SORT_OPTIONS.map((opt) => {
                      const active = opt.value === sortBy;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setSortBy(opt.value);
                            setSortOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[12.5px] font-semibold transition-colors cursor-pointer border-none ${
                            active
                              ? "bg-sky-50 text-[#0f2950] font-bold"
                              : "bg-transparent text-slate-600 hover:bg-slate-50 hover:text-[#081c3b]"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check size={14} className="text-[#0284c7]" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* View mode toggle: Editorial Rows vs Boutique Grid */}
            <div
              className="hidden sm:inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-50/80 p-1"
              role="group"
              aria-label="Mod de afișare"
            >
              <button
                type="button"
                onClick={() => setViewMode("editorial")}
                title="Afișare detaliată"
                aria-label="Afișare detaliată"
                aria-pressed={viewMode === "editorial"}
                className={`grid h-8 w-8 place-items-center rounded-lg transition-all cursor-pointer border-none ${
                  viewMode === "editorial"
                    ? "bg-[#0f2950] text-white shadow-xs"
                    : "bg-transparent text-slate-500 hover:text-[#0f2950]"
                }`}
              >
                <List size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Afișare grilă"
                aria-label="Afișare grilă"
                aria-pressed={viewMode === "grid"}
                className={`grid h-8 w-8 place-items-center rounded-lg transition-all cursor-pointer border-none ${
                  viewMode === "grid"
                    ? "bg-[#0f2950] text-white shadow-xs"
                    : "bg-transparent text-slate-500 hover:text-[#0f2950]"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Category Filter Pills with live counts */}
      {!loading && !error && categories.length > 2 && (
        <div className="flex items-center gap-2 flex-wrap pt-4 border-t border-slate-200/80">
          {categories.map((tab) => {
            const active = activeTab === tab;
            const count = categoryCounts[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-[12.5px] font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#0f2950] text-white border-[#0f2950] shadow-[0_8px_20px_-10px_rgba(15,41,80,0.48)]"
                    : "bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0f2950]"
                }`}
              >
                <span>{tab}</span>
                {typeof count === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums leading-none ${
                      active
                        ? "bg-white/18 text-sky-100"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
