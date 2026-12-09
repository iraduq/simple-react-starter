import { Baby, Minus, PawPrint, Plus, Users } from "lucide-react";

export default function ChatGuestSelector({
  adults,
  childrenCount,
  pets,
  maxAdults = 4,
  onChange,
}: {
  adults: number;
  childrenCount: number;
  pets: number;
  maxAdults?: number;
  onChange: (next: { adults: number; children: number; pets: number }) => void;
}) {
  const rows = [
    {
      key: "adults",
      label: "Adulți",
      sub: `Maxim ${maxAdults}`,
      icon: Users,
      value: adults,
      min: 1,
      max: Math.max(1, maxAdults),
      set: (v: number) => onChange({ adults: v, children: childrenCount, pets }),
    },
    {
      key: "children",
      label: "Copii",
      sub: "0–12 ani",
      icon: Baby,
      value: childrenCount,
      min: 0,
      max: 3,
      set: (v: number) => onChange({ adults, children: v, pets }),
    },
    {
      key: "pets",
      label: "Animale",
      sub: "Talie mică/medie",
      icon: PawPrint,
      value: pets,
      min: 0,
      max: 2,
      set: (v: number) => onChange({ adults, children: childrenCount, pets: v }),
    },
  ];

  return (
    <div className="rounded-2xl border border-sky-100 bg-white/95 divide-y divide-slate-100 px-3">
      {rows.map(({ key, label, sub, icon: Icon, value, min, max, set }) => (
        <div key={key} className="flex items-center justify-between gap-2 py-2.5">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-sky-50 text-[#0284c7]">
              <Icon size={14} />
            </span>
            <div>
              <p className="text-[12px] font-bold text-[#0f2950] leading-tight">
                {label}
              </p>
              <p className="text-[10px] text-slate-400">{sub}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={value <= min}
              aria-label={`Scade ${label}`}
              onClick={() => set(Math.max(min, value - 1))}
              className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50 disabled:opacity-35 cursor-pointer"
            >
              <Minus size={13} />
            </button>
            <span className="w-5 text-center text-[13px] font-extrabold text-[#0f2950] tabular-nums">
              {value}
            </span>
            <button
              type="button"
              disabled={value >= max}
              aria-label={`Crește ${label}`}
              onClick={() => set(Math.min(max, value + 1))}
              className="grid h-7 w-7 place-items-center rounded-full border border-sky-200 bg-sky-50 text-[#0284c7] hover:bg-[#0284c7] hover:text-white disabled:opacity-35 cursor-pointer transition-colors"
            >
              <Plus size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
