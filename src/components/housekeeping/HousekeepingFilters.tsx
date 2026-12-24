import { Building2, LayoutGrid, List } from "lucide-react";
import { SearchInput } from "../admin/ui";

export type HousekeepingViewMode = "cards" | "list";

interface HousekeepingFiltersProps {
  counts: {
    all: number;
    clean: number;
    dirty: number;
    inspecting: number;
    maintenance: number;
    checkoutToday: number;
  };
  filteredCount: number;
  filter: string;
  setFilter: (f: string) => void;
  search: string;
  setSearch: (s: string) => void;
  floors: number[];
  floorFilter: number | "all";
  setFloorFilter: (fl: number | "all") => void;
  viewMode: HousekeepingViewMode;
  setViewMode: (mode: HousekeepingViewMode) => void;
}

export default function HousekeepingFilters({
  counts,
  filteredCount,
  filter,
  setFilter,
  search,
  setSearch,
  floors,
  floorFilter,
  setFloorFilter,
  viewMode,
  setViewMode,
}: HousekeepingFiltersProps) {
  const filters = [
    { id: "all", label: "Toate", count: counts.all, dot: "bg-[#133466]" },
    { id: "checkout_today", label: "Check-out azi", count: counts.checkoutToday, dot: "bg-rose-500" },
    { id: "dirty", label: "De curățat", count: counts.dirty, dot: "bg-amber-500" },
    { id: "inspecting", label: "Inspecție", count: counts.inspecting, dot: "bg-[#0284c7]" },
    { id: "clean", label: "Curate", count: counts.clean, dot: "bg-emerald-500" },
    { id: "maintenance", label: "Mentenanță", count: counts.maintenance, dot: "bg-rose-400" },
  ];

  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* Top Header & Search + View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[18px] font-bold text-[#133466] tracking-tight">
            Camere și unități de cazare
          </h3>
          <span className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-full bg-[#eef5fc] border border-[#dce6f2] text-[11px] font-bold text-[#133466] tabular-nums">
            {filteredCount}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-full sm:w-72">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Caută cameră (ex: 301), tip sau oaspete..."
            />
          </div>

          <div
            className="inline-flex items-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] p-1 shrink-0"
            role="group"
            aria-label="Mod vizualizare camere"
          >
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-pressed={viewMode === "cards"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition-all border-none cursor-pointer ${
                viewMode === "cards"
                  ? "bg-white text-[#133466] shadow-[0_2px_6px_rgba(15,41,80,0.08)] ring-1 ring-[#dce6f2]"
                  : "bg-transparent text-slate-500 hover:text-[#133466]"
              }`}
            >
              <LayoutGrid size={13} />
              <span>Carduri</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition-all border-none cursor-pointer ${
                viewMode === "list"
                  ? "bg-white text-[#133466] shadow-[0_2px_6px_rgba(15,41,80,0.08)] ring-1 ring-[#dce6f2]"
                  : "bg-transparent text-slate-500 hover:text-[#133466]"
              }`}
            >
              <List size={13} />
              <span>Listă</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unified Coastal Filter Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 rounded-2xl border border-[#dce6f2] bg-[#f4f8fd]/85 p-1.5">
        <div className="flex flex-wrap items-center gap-1">
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-all border-none cursor-pointer ${
                  active
                    ? "bg-[#0f2950] text-white shadow-[0_6px_14px_-8px_rgba(15,41,80,0.55)]"
                    : "bg-transparent text-slate-600 hover:bg-white/90 hover:text-[#133466]"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${active ? "bg-sky-300" : f.dot}`} />
                <span>{f.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-bold tabular-nums leading-none ${
                    active ? "bg-white/15 text-sky-100" : "bg-white/80 text-slate-500 ring-1 ring-[#dce6f2]/80"
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        {floors.length > 1 && (
          <div className="flex flex-wrap items-center gap-1 xl:border-l xl:border-[#dce6f2] xl:pl-2.5 pt-1.5 xl:pt-0 border-t xl:border-t-0 border-[#dce6f2]/80">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 px-1.5">
              <Building2 size={12} /> Etaj
            </span>
            <button
              type="button"
              onClick={() => setFloorFilter("all")}
              className={`px-2.5 py-1 rounded-lg border-none text-[11.5px] font-semibold transition cursor-pointer ${
                floorFilter === "all"
                  ? "bg-white text-[#133466] shadow-[0_1px_4px_rgba(15,41,80,0.08)] ring-1 ring-[#dce6f2]"
                  : "bg-transparent text-slate-500 hover:text-[#133466] hover:bg-white/60"
              }`}
            >
              Toate
            </button>
            {floors.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setFloorFilter(fl)}
                className={`px-2.5 py-1 rounded-lg border-none text-[11.5px] font-semibold transition cursor-pointer ${
                  floorFilter === fl
                    ? "bg-white text-[#133466] shadow-[0_1px_4px_rgba(15,41,80,0.08)] ring-1 ring-[#dce6f2]"
                    : "bg-transparent text-slate-500 hover:text-[#133466] hover:bg-white/60"
                }`}
              >
                Et. {fl}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
