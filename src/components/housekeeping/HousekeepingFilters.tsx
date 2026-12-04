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
    { id: "all", label: "Toate", count: counts.all, dot: "bg-[#0d2c5c]", activeCls: "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs" },
    { id: "checkout_today", label: "Check-out azi", count: counts.checkoutToday, dot: "bg-rose-500", activeCls: "bg-rose-600 text-white border-rose-600 shadow-xs" },
    { id: "dirty", label: "De curățat", count: counts.dirty, dot: "bg-orange-500", activeCls: "bg-orange-500 text-white border-orange-500 shadow-xs" },
    { id: "inspecting", label: "Inspecție", count: counts.inspecting, dot: "bg-indigo-500", activeCls: "bg-indigo-600 text-white border-indigo-600 shadow-xs" },
    { id: "clean", label: "Curate", count: counts.clean, dot: "bg-emerald-500", activeCls: "bg-emerald-600 text-white border-emerald-600 shadow-xs" },
    { id: "maintenance", label: "Mentenanță", count: counts.maintenance, dot: "bg-pink-500", activeCls: "bg-pink-600 text-white border-pink-600 shadow-xs" },
  ];

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
            Camere și unități de cazare
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-extrabold text-indigo-700 tabular-nums">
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
                active ? f.activeCls : "bg-white text-slate-600 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white" : f.dot}`} />
              <span>{f.label}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-extrabold tabular-nums ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                {f.count}
              </span>
            </button>
          );
        })}

        {floors.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto pt-1 sm:pt-0">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400 mr-1">
              <Building2 size={12} /> Etaj:
            </span>
            <button
              type="button"
              onClick={() => setFloorFilter("all")}
              className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-bold transition cursor-pointer ${
                floorFilter === "all"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
              }`}
            >
              Toate
            </button>
            {floors.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setFloorFilter(fl)}
                className={`px-2.5 py-1 rounded-lg border text-[11.5px] font-bold transition cursor-pointer ${
                  floorFilter === fl
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                    : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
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
