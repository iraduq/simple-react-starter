import type { LucideIcon } from "lucide-react";
import { Card } from "../admin/ui";

const TONES = {
  navy: {
    icon: "bg-[#f0f5fb] border-slate-200/80 text-[#0f2950]",
    value: "text-[#0f2950]",
    ring: "border-[#0f2950]/45 ring-4 ring-[#0f2950]/8",
  },
  emerald: {
    icon: "bg-sky-50 border-sky-200/80 text-[#0284c7]",
    value: "text-[#0f2950]",
    ring: "border-[#0284c7]/50 ring-4 ring-sky-500/10",
  },
  orange: {
    icon: "bg-amber-50 border-amber-200/80 text-amber-600",
    value: "text-amber-700",
    ring: "border-amber-400/75 ring-4 ring-amber-500/10",
  },
  indigo: {
    icon: "bg-sky-50 border-sky-200/80 text-[#0369a1]",
    value: "text-[#0369a1]",
    ring: "border-sky-400/75 ring-4 ring-sky-500/10",
  },
  rose: {
    icon: "bg-rose-50 border-rose-200/80 text-rose-600",
    value: "text-rose-700",
    ring: "border-rose-400/75 ring-4 ring-rose-500/10",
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
    <Card
      className={`relative overflow-hidden transition-all h-full ${
        active ? t.ring : "hover:border-sky-300/75"
      }`}
    >
      <div className="p-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-slate-400 truncate">
            {label}
          </span>
          <p
            className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold leading-none mt-2.5 mb-0 tabular-nums ${t.value}`}
          >
            {value}
          </p>
          {hint && <span className="mt-2 block text-[12px] text-slate-500 truncate">{hint}</span>}
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${t.icon}`}>
          <Icon size={18} />
        </span>
      </div>
    </Card>
  );

  if (!onClick) return inner;
  return (
    <button type="button" onClick={onClick} className="text-left cursor-pointer group w-full h-full flex flex-col bg-transparent border-none p-0">
      {inner}
    </button>
  );
}
