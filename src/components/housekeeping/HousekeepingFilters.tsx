import { Building2 } from "lucide-react";
import { SearchInput } from "../admin/ui";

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
}: HousekeepingFiltersProps) {
  const filters = [
    { id: "all", label: "Toate", count: counts.all, dot: "bg-[#0f2950]" },
    { id: "checkout_today", label: "Check-out azi", count: counts.checkoutToday, dot: "bg-rose-500" },
    { id: "dirty", label: "De curățat", count: counts.dirty, dot: "bg-amber-500" },
    { id: "inspecting", label: "Inspecție", count: counts.inspecting, dot: "bg-[#0284c7]" },
    { id: "clean", label: "Curate", count: counts.clean, dot: "bg-emerald-500" },
    { id: "maintenance", label: "Mentenanță", count: counts.maintenance, dot: "bg-rose-400" },
  ];

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] m-0 text-[18px] font-extrabold text-[#0f2950]">
            Camere și unități de cazare
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200/80 text-[11px] font-extrabold text-[#0369a1] tabular-nums">
            {filteredCount}
          </span>
        </div>

        <div className="w-full sm:w-72">
          <SearchInput value={search} onChange={setSearch} placeholder="Caută cameră (ex: 301), tip sau oaspete..." />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                active
                  ? "bg-[#0f2950] text-white border-[#0f2950] shadow-[0_8px_18px_-10px_rgba(15,41,80,0.55)]"
                  : "bg-white text-slate-600 border-slate-200/90 hover:border-sky-300/80 hover:text-[#0f2950] hover:bg-[#f8fbff]"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-sky-300" : f.dot}`} />
              <span>{f.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-extrabold tabular-nums ${
                  active ? "bg-white/15 text-sky-100" : "bg-slate-100 text-slate-500"
                }`}
              >
                {f.count}
              </span>
            </button>
          );
        })}

        {floors.length > 1 && (
          <div className="flex flex-wrap items-center gap-1 sm:ml-auto rounded-xl bg-[#f4f7fb] p-1 border border-slate-200/75">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 px-2">
              <Building2 size={12} /> Etaj
            </span>
            <button
              type="button"
              onClick={() => setFloorFilter("all")}
              className={`px-2.5 py-1 rounded-lg border-none text-[11.5px] font-bold transition cursor-pointer ${
                floorFilter === "all"
                  ? "bg-white text-[#0f2950] shadow-xs ring-1 ring-slate-200/80"
                  : "bg-transparent text-slate-500 hover:text-[#0f2950]"
              }`}
            >
              Toate
            </button>
            {floors.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setFloorFilter(fl)}
                className={`px-2.5 py-1 rounded-lg border-none text-[11.5px] font-bold transition cursor-pointer ${
                  floorFilter === fl
                    ? "bg-white text-[#0f2950] shadow-xs ring-1 ring-slate-200/80"
                    : "bg-transparent text-slate-500 hover:text-[#0f2950]"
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
