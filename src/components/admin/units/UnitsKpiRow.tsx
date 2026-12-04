import { BrushCleaning, CheckCircle2, LayoutGrid, UserCheck, Wrench } from "lucide-react";
import { Card } from "../ui";

export type UnitFilterKey = "all" | "free" | "occupied" | "cleaning" | "maintenance";

export default function UnitsKpiRow({
  kpis,
  activeFilter,
  onSelectFilter,
}: {
  kpis: { total: number; free: number; occupied: number; cleaning: number; maintenance: number };
  activeFilter: UnitFilterKey;
  onSelectFilter: (f: UnitFilterKey) => void;
}) {
  const cards: Array<{
    key: UnitFilterKey;
    label: string;
    value: number;
    hint: string;
    icon: typeof LayoutGrid;
    bar: string;
    iconCls: string;
    valCls: string;
    ring: string;
  }> = [
    {
      key: "all",
      label: "Total unități",
      value: kpis.total,
      hint: "În categoria selectată",
      icon: LayoutGrid,
      bar: "bg-[#0d2c5c]",
      iconCls: "bg-slate-100 border-slate-200/70 text-[#0d2c5c]",
      valCls: "text-[#0d2c5c]",
      ring: "border-[#0d2c5c]/50 ring-4 ring-[#0d2c5c]/8",
    },
    {
      key: "free",
      label: "Libere acum",
      value: kpis.free,
      hint: "Disponibile pentru cazare",
      icon: CheckCircle2,
      bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
      iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-700",
      valCls: "text-emerald-700",
      ring: "border-emerald-400/80 ring-4 ring-emerald-500/10",
    },
    {
      key: "occupied",
      label: "Ocupate acum",
      value: kpis.occupied,
      hint: "Cu oaspeți cazați",
      icon: UserCheck,
      bar: "bg-gradient-to-r from-blue-500 to-indigo-500",
      iconCls: "bg-indigo-50 border-indigo-200/80 text-indigo-700",
      valCls: "text-indigo-700",
      ring: "border-indigo-400/80 ring-4 ring-indigo-500/10",
    },
    {
      key: "cleaning",
      label: "În curățenie",
      value: kpis.cleaning,
      hint: "Echipa housekeeping",
      icon: BrushCleaning,
      bar: "bg-gradient-to-r from-amber-500 to-orange-500",
      iconCls: "bg-orange-50 border-orange-200/80 text-orange-600",
      valCls: "text-orange-600",
      ring: "border-orange-400/80 ring-4 ring-orange-500/10",
    },
    {
      key: "maintenance",
      label: "Mentenanță",
      value: kpis.maintenance,
      hint: "Scoase din circuit",
      icon: Wrench,
      bar: "bg-gradient-to-r from-rose-500 to-pink-500",
      iconCls: "bg-rose-50 border-rose-200/80 text-rose-700",
      valCls: "text-rose-700",
      ring: "border-rose-400/80 ring-4 ring-rose-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        const active = activeFilter === c.key;
        return (
          <button
            key={c.key}
            type="button"
            onClick={() => onSelectFilter(active && c.key !== "all" ? "all" : c.key)}
            className="text-left cursor-pointer group w-full"
          >
            <Card className={`relative overflow-hidden transition-all h-full ${active ? c.ring : "hover:border-slate-300"}`}>
              <div className={`h-1 w-full ${c.bar}`} />
              <div className="p-4 sm:p-5 flex items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 truncate">
                    {c.label}
                  </span>
                  <span className={`!font-['Plus_Jakarta_Sans',sans-serif] block text-[28px] font-extrabold leading-none mt-2 tabular-nums ${c.valCls}`}>
                    {c.value}
                  </span>
                  <span className="mt-1.5 block text-[11.5px] text-slate-500 truncate">{c.hint}</span>
                </div>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${c.iconCls}`}>
                  <Icon size={16} />
                </span>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
