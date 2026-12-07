import { ArrowUpDown, CalendarDays, X } from "lucide-react";
import { dayLabel } from "../../lib/format";

export type RoomSortKey = "recommended" | "price_asc" | "price_desc" | "guests_desc";

interface RoomsFilterTabsProps {
  searched: { in: string; out: string; guests: number } | null;
  nights: number;
  clearSearch: () => void;
  categories: string[];
  activeTab: string;
  setActiveTab: (t: string) => void;
  sortBy: RoomSortKey;
  setSortBy: (s: RoomSortKey) => void;
  totalCount: number;
  loading: boolean;
  error: string | null;
}

export default function RoomsFilterTabs({
  searched,
  nights,
  clearSearch,
  categories,
  activeTab,
  setActiveTab,
  sortBy,
  setSortBy,
  totalCount,
  loading,
  error,
}: RoomsFilterTabsProps) {
  return (
    <div className="mb-12 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="h-px w-8 bg-[#c69a3f]" />
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#9c7624]">
              {searched ? "Disponibilitate live" : "Colecția de camere"}
            </span>
          </div>
          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.85rem,3.6vw,2.85rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#081c3b] m-0">
            {searched ? (
              <>
                Camere libere pentru{" "}
                <span className="text-[#c69a3f]">sejurul tău</span>
              </>
            ) : (
              <>
                Alege <span className="text-[#c69a3f]">camera ideală</span>
              </>
            )}
          </h2>

          {searched && (
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#f8f6f1] border border-[#e7dfd0] px-4 py-2 text-[12.5px] font-bold text-[#081c3b]">
                <CalendarDays size={14} className="text-[#c69a3f]" />
                {dayLabel(searched.in)} — {dayLabel(searched.out)} · {nights}{" "}
                {nights === 1 ? "noapte" : "nopți"} · {searched.guests} oaspeți
              </span>
              <button
                type="button"
                onClick={clearSearch}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-[12px] font-semibold text-slate-600 bg-white hover:border-[#081c3b] hover:text-[#081c3b] transition-colors cursor-pointer"
              >
                <X size={13} /> Resetează perioada
              </button>
            </div>
          )}
        </div>

        {/* Controls: count + sort dropdown */}
        {!loading && !error && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] font-semibold text-slate-500">
              <strong className="text-[#081c3b] tabular-nums">{totalCount}</strong>{" "}
              {totalCount === 1 ? "cameră" : "camere"}
            </span>

            <div className="relative inline-flex items-center">
              <ArrowUpDown
                size={13.5}
                className="pointer-events-none absolute left-3.5 text-[#c69a3f]"
              />
              <select
                aria-label="Sortează camerele"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as RoomSortKey)}
                className="rounded-xl border border-slate-200/90 bg-white pl-9 pr-4 py-2.5 text-[12.5px] font-bold text-[#081c3b] outline-none transition focus:border-[#081c3b] cursor-pointer"
              >
                <option value="recommended">Recomandate</option>
                <option value="price_asc">Preț: mic → mare</option>
                <option value="price_desc">Preț: mare → mic</option>
                <option value="guests_desc">Capacitate: mare → mic</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Category Filter Pills */}
      {!loading && !error && categories.length > 2 && (
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100">
          {categories.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-full border text-[12.5px] font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#081c3b] text-white border-[#081c3b] shadow-xs"
                    : "bg-white border-slate-200 text-slate-600 hover:border-[#081c3b]/40 hover:text-[#081c3b]"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
