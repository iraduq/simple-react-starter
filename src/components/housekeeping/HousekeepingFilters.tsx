import { Building2 } from "lucide-react";
import { SearchInput } from "../admin/ui";

export function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  emphasis?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] transition cursor-pointer ${
        active
          ? "border-[#0d2c5c] bg-[#0d2c5c] text-white shadow-xs"
          : "border-[#e1e8f0] bg-white text-[#4f6280] hover:border-[#0d2c5c] hover:text-[#0d2c5c]"
      }`}
    >
      {label}
    </button>
  );
}

interface HousekeepingFiltersProps {
  counts: {
    all: number;
    clean: number;
    dirty: number;
    inspecting: number;
    maintenance: number;
    checkoutToday: number;
  };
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
  filter,
  setFilter,
  search,
  setSearch,
  floors,
  floorFilter,
  setFloorFilter,
}: HousekeepingFiltersProps) {
  return (
    <div className="mt-6 rounded-2xl border border-[#e1e8f0] bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip
            label={`Toate · ${counts.all}`}
            active={filter === "all"}
            onClick={() => setFilter("all")}
          />
          <FilterChip
            label={`Check-out azi · ${counts.checkoutToday}`}
            active={filter === "checkout_today"}
            onClick={() => setFilter("checkout_today")}
          />
          <FilterChip
            label={`De curățat · ${counts.dirty}`}
            active={filter === "dirty"}
            onClick={() => setFilter("dirty")}
          />
          <FilterChip
            label={`Inspecție · ${counts.inspecting}`}
            active={filter === "inspecting"}
            onClick={() => setFilter("inspecting")}
          />
          <FilterChip
            label={`Curate · ${counts.clean}`}
            active={filter === "clean"}
            onClick={() => setFilter("clean")}
          />
          <FilterChip
            label={`Mentenanță · ${counts.maintenance}`}
            active={filter === "maintenance"}
            onClick={() => setFilter("maintenance")}
          />
        </div>

        <div className="w-full lg:w-72">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Caută cameră (ex: 301), tip sau oaspete…"
          />
        </div>
      </div>

      {floors.length > 1 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#eef2f7] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mr-1">
            <Building2 size={12} className="text-[#0d2c5c]" /> Etaje:
          </span>
          <button
            type="button"
            onClick={() => setFloorFilter("all")}
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] border transition cursor-pointer ${
              floorFilter === "all"
                ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                : "bg-white border-[#e1e8f0] text-[#4f6280] hover:border-[#0d2c5c] hover:text-[#0d2c5c]"
            }`}
          >
            Toate etajele
          </button>
          {floors.map((fl) => (
            <button
              key={fl}
              type="button"
              onClick={() => setFloorFilter(fl)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] border transition cursor-pointer ${
                floorFilter === fl
                  ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                  : "bg-white border-[#e1e8f0] text-[#4f6280] hover:border-[#0d2c5c] hover:text-[#0d2c5c]"
              }`}
            >
              Etajul {fl}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
