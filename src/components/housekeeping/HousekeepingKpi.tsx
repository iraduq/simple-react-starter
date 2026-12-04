import type { LucideIcon } from "lucide-react";
import { Card } from "../admin/ui";

const TONES = {
  navy: {
    icon: "bg-slate-100 border-slate-200/70 text-[#0d2c5c]",
    value: "text-[#0d2c5c]",
    bar: "bg-[#0d2c5c]",
    ring: "border-[#0d2c5c]/50 ring-4 ring-[#0d2c5c]/8",
  },
  emerald: {
    icon: "bg-emerald-50 border-emerald-200/80 text-emerald-700",
    value: "text-emerald-700",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    ring: "border-emerald-400/80 ring-4 ring-emerald-500/10",
  },
  orange: {
    icon: "bg-orange-50 border-orange-200/80 text-orange-600",
    value: "text-orange-600",
    bar: "bg-gradient-to-r from-amber-500 to-orange-500",
    ring: "border-orange-400/80 ring-4 ring-orange-500/10",
  },
  indigo: {
    icon: "bg-indigo-50 border-indigo-200/80 text-indigo-700",
    value: "text-indigo-700",
    bar: "bg-gradient-to-r from-blue-500 to-indigo-500",
    ring: "border-indigo-400/80 ring-4 ring-indigo-500/10",
  },
  rose: {
    icon: "bg-rose-50 border-rose-200/80 text-rose-700",
    value: "text-rose-700",
    bar: "bg-gradient-to-r from-rose-500 to-pink-500",
    ring: "border-rose-400/80 ring-4 ring-rose-500/10",
  },
} as const;

export default function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  tone = "navy",
  active = false,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: keyof typeof TONES;
  active?: boolean;
  onClick?: () => void;
}) {
  const t = TONES[tone];
  const inner = (
    <Card className={`relative overflow-hidden transition-all h-full ${active ? t.ring : "hover:border-slate-300"}`}>
      <div className={`h-1 w-full ${t.bar}`} />
      <div className="p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 truncate">
            {label}
          </span>
          <p className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold leading-none mt-2 tabular-nums ${t.value}`}>
            {value}
          </p>
          {hint && <span className="mt-2 block text-xs text-slate-500 truncate">{hint}</span>}
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${t.icon}`}>
          <Icon size={18} />
        </span>
      </div>
    </Card>
  );

  if (!onClick) return inner;
  return (
    <button type="button" onClick={onClick} className="text-left cursor-pointer group w-full">
      {inner}
    </button>
  );
}
