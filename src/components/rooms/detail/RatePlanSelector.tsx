import { Check } from "lucide-react";
import { ron } from "../../../lib/format";
import type { RatePlanCode } from "../../../types/rooms";

interface RatePlanSelectorProps {
  plan: RatePlanCode;
  setPlan: (plan: RatePlanCode) => void;
  baseRatePerNight: number;
  breakfastAddonPerNight: number;
  totalGuestsCount: number;
}

export default function RatePlanSelector({
  plan,
  setPlan,
  baseRatePerNight,
  breakfastAddonPerNight,
  totalGuestsCount,
}: RatePlanSelectorProps) {
  const plans = [
    {
      code: "flexible" as const,
      label: "Flexibil",
      badge: null,
      badgeColor: "",
      hint: "Anulare și rambursare automată în 30 zile",
      priceVal: ron(Math.round(baseRatePerNight)),
    },
    {
      code: "non_refundable" as const,
      label: "Nerambursabil",
      badge: "−10%",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
      hint: "Tarif redus · fără anulare sau rambursare",
      priceVal: ron(Math.round(baseRatePerNight * 0.9)),
    },
    {
      code: "breakfast" as const,
      label: "Mic dejun inclus",
      badge: "+35 RON / pers",
      badgeColor: "bg-sky-50 text-[#0369a1] border-sky-200",
      hint: `Bufet suedez (${totalGuestsCount} ${totalGuestsCount === 1 ? "persoană" : "persoane"} × 35 RON)`,
      priceVal: ron(Math.round(baseRatePerNight + breakfastAddonPerNight)),
    },
  ];

  return (
    <div className="mt-5">
      <span className="mb-2 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
        Plan tarifar
      </span>
      <div className="flex flex-col gap-2">
        {plans.map((p) => {
          const isSelected = plan === p.code;
          return (
            <button
              key={p.code}
              type="button"
              onClick={() => setPlan(p.code)}
              className={`group w-full rounded-2xl border px-3.5 py-3 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                isSelected
                  ? "border-[#0284c7] bg-sky-50/75 ring-2 ring-sky-500/15"
                  : "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/60"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                  className={`grid h-4 w-4 place-items-center rounded-full border shrink-0 transition-colors ${
                    isSelected
                      ? "border-[#0284c7] bg-[#0284c7] text-white"
                      : "border-slate-300 bg-white group-hover:border-sky-400"
                  }`}
                >
                  {isSelected && <Check size={10} strokeWidth={3} />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[13px] font-bold whitespace-nowrap truncate ${
                        isSelected ? "text-[#0f2950]" : "text-slate-700"
                      }`}
                    >
                      {p.label}
                    </span>
                    {p.badge && (
                      <span
                        className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap shrink-0 leading-none ${p.badgeColor}`}
                      >
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 whitespace-nowrap truncate mt-0.5 m-0">
                    {p.hint}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div
                  className={`text-[13.5px] font-extrabold whitespace-nowrap tabular-nums ${
                    isSelected ? "text-[#0f2950]" : "text-slate-700"
                  }`}
                >
                  {p.priceVal}
                </div>
                <div className="text-[10px] text-slate-400 whitespace-nowrap">
                  / noapte
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
