import { useEffect, useState } from "react";
import {
  Car,
  Check,
  Clock,
  Coffee,
  Plus,
  Sparkles,
  Sun,
  Wine,
} from "lucide-react";
import { API_URL } from "../../lib/config";
import {
  type ChatExtraItem,
  type CurrencyCode,
  FALLBACK_EXTRAS,
  computeExtraLineTotal,
  formatChatMoney,
} from "./chatTypes";

const ICONS: Record<string, typeof Coffee> = {
  Coffee,
  Sun,
  Sparkles,
  Car,
  Wine,
  Clock,
};

export default function ChatUpsellPicker({
  selectedIds,
  nights,
  adults,
  currency,
  onToggle,
}: {
  selectedIds: string[];
  nights: number;
  adults: number;
  currency: CurrencyCode;
  onToggle: (id: string) => void;
}) {
  const [extras, setExtras] = useState<ChatExtraItem[]>(FALLBACK_EXTRAS);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL.replace(/\/$/, "")}/api/chat/extras`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.extras) && data.extras.length > 0) {
          setExtras(data.extras as ChatExtraItem[]);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-1 gap-2">
      {extras.map((item) => {
        const active = selectedIds.includes(item.id);
        const Icon = ICONS[item.icon] ?? Sparkles;
        const lineTotal = computeExtraLineTotal(item, nights, adults);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onToggle(item.id)}
            aria-pressed={active}
            className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 text-left transition-all cursor-pointer ${
              active
                ? "border-[#0284c7] bg-sky-50/90 shadow-[0_8px_20px_-14px_rgba(2,132,199,0.55)]"
                : "border-slate-200/85 bg-white hover:border-sky-300"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${
                  active
                    ? "bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white"
                    : "bg-sky-50 text-[#0284c7]"
                }`}
              >
                <Icon size={16} />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-[12px] font-bold text-[#0f2950]">
                    {item.title}
                  </p>
                  {item.badge && (
                    <span className="shrink-0 rounded-full bg-sky-100/80 px-1.5 py-0.5 text-[9px] font-bold text-[#0369a1]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="truncate text-[10.5px] text-slate-500">
                  {item.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="text-right text-[11.5px] font-extrabold text-[#0f2950] tabular-nums">
                +{formatChatMoney(lineTotal, currency)}
              </span>
              <span
                className={`grid h-6 w-6 place-items-center rounded-full border transition-colors ${
                  active
                    ? "border-[#0284c7] bg-[#0284c7] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                {active ? <Check size={12} strokeWidth={3} /> : <Plus size={12} />}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
