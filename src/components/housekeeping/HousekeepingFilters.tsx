import { Building2 } from "lucide-react";
import { SearchInput } from "../admin/ui";

type ChipTone = "slate" | "rose" | "amber" | "blue" | "green";

const CHIP_TONES: Record<ChipTone, { active: string; idle: string; dot: string }> = {
  slate: { active: "bg-[#0d2c5c] text-white border-[#0d2c5c]", idle: "hover:border-[#0d2c5c] hover:text-[#0d2c5c]", dot: "bg-[#94a3b8]" },
  rose: { active: "bg-rose-600 text-white border-rose-600", idle: "hover:border-rose-200 hover:text-rose-700", dot: "bg-rose-500" },
  amber: { active: "bg-[#c69a3f] text-white border-[#c69a3f]", idle: "hover:border-amber-200 hover:text-amber-800", dot: "bg-[#c69a3f]" },
  blue: { active: "bg-[#003580] text-white border-[#003580]", idle: "hover:border-blue-200 hover:text-[#003580]", dot: "bg-[#003580]" },
  green: { active: "bg-[#1f6b45] text-white border-[#1f6b45]", idle: "hover:border-[#1f6b45]/30 hover:text-[#1f6b45]", dot: "bg-[#1f6b45]" },
};

export function FilterChip({
  label,
  active,
  onClick,
  tone = "slate",
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  tone?: ChipTone;
  emphasis?: boolean;
}) {
  const t = CHIP_TONES[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] transition cursor-pointer ${
        active ? t.active : `border-[#e1e8f0] bg-white text-[#6b7c99] ${t.idle}`
      }`}
    >
      {!active && <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />}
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
  const floorBtn = (active: boolean) =>
    `rounded-full px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] border transition cursor-pointer ${
      active
        ? "bg-[#0d2c5c] text-white border-[#0d2c5c]"
        : "bg-white border-[#e1e8f0] text-[#6b7c99] hover:border-[#0d2c5c] hover:text-[#0d2c5c]"
    }`;

  return (
    <div className="mt-6 rounded-2xl border border-[#e1e8f0] bg-white p-4 shadow-[0_1px_2px_rgba(13,44,92,0.04),0_12px_32px_rgba(13,44,92,0.05)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip tone="slate" label={`Toate · ${counts.all}`} active={filter === "all"} onClick={() => setFilter("all")} />
          <FilterChip tone="rose" label={`Check-out azi · ${counts.checkoutToday}`} active={filter === "checkout_today"} onClick={() => setFilter("checkout_today")} />
          <FilterChip tone="amber" label={`De curățat · ${counts.dirty}`} active={filter === "dirty"} onClick={() => setFilter("dirty")} />
          <FilterChip tone="blue" label={`Inspecție · ${counts.inspecting}`} active={filter === "inspecting"} onClick={() => setFilter("inspecting")} />
          <FilterChip tone="green" label={`Curate · ${counts.clean}`} active={filter === "clean"} onClick={() => setFilter("clean")} />
          <FilterChip tone="rose" label={`Mentenanță · ${counts.maintenance}`} active={filter === "maintenance"} onClick={() => setFilter("maintenance")} />
        </div>

        <div className="w-full lg:w-72">
          <SearchInput value={search} onChange={setSearch} placeholder="Caută cameră (ex: 301), tip sau oaspete…" />
        </div>
      </div>

      {floors.length > 1 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#eef2f7] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99] mr-1">
            <Building2 size={12} className="text-[#6b7c99]" /> Etaje:
          </span>
          <button type="button" onClick={() => setFloorFilter("all")} className={floorBtn(floorFilter === "all")}>
            Toate etajele
          </button>
          {floors.map((fl) => (
            <button key={fl} type="button" onClick={() => setFloorFilter(fl)} className={floorBtn(floorFilter === fl)}>
              Etajul {fl}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
