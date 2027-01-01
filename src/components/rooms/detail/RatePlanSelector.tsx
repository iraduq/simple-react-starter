import { Check } from "lucide-react";
import { ron } from "../../../lib/format";
import { useFiscalSettings } from "../../../lib/fiscalSettings";
import type { RatePlanCode } from "../../../types/rooms";

interface RatePlanSelectorProps {
  plan: RatePlanCode;
  setPlan: (plan: RatePlanCode) => void;
  baseRatePerNight: number;
  breakfastAddonPerNight: number;
  totalGuestsCount: number;
  flexibleEligible?: boolean;
  daysUntilCheckIn?: number | null;
}

export default function RatePlanSelector({
  plan,
  setPlan,
  baseRatePerNight,
  breakfastAddonPerNight,
  totalGuestsCount,
  flexibleEligible = true,
  daysUntilCheckIn = null,
}: RatePlanSelectorProps) {
  const { settings } = useFiscalSettings();
  const flexLeadDays = settings.flexible_min_lead_days;
  const refundDays = settings.refund_window_days;
  const minCancelHours = settings.min_cancel_hours_before_checkin;
  const nrDiscountPct = settings.non_refundable_discount_percent;
  const nrMult = Math.max(0.5, 1 - nrDiscountPct / 100);
  const breakfastPerPers = settings.breakfast_price_per_person;

  const plans = [
    {
      code: "flexible" as const,
      label: "Flexibil (Rambursabil)",
      badge: flexibleEligible
        ? `Min. ${flexLeadDays} zile avans`
        : `Indisponibil (< ${flexLeadDays} zile)`,
      badgeColor: flexibleEligible
        ? "bg-[#eef6ff] text-[#0369a1] border-[#cce3f9]"
        : "bg-slate-100 text-slate-500 border-slate-200",
      hint: flexibleEligible
        ? `Rambursare 100% automată Stripe în max. ${refundDays} zile de la rezervare (cu min. ${minCancelHours}h înainte de check-in)`
        : `Necesită rezervare cu minim ${flexLeadDays} zile în avans${
            daysUntilCheckIn !== null ? ` · mai sunt ${Math.max(0, daysUntilCheckIn)} zile` : ""
          }`,
      priceVal: ron(Math.round(baseRatePerNight)),
      disabled: !flexibleEligible,
    },
    {
      code: "non_refundable" as const,
      label: "Nerambursabil",
      badge: `−${nrDiscountPct}%`,
      badgeColor: "bg-[#eef6ff] text-[#0284c7] border-[#cce3f9]",
      hint: `Tarif redus cu ${nrDiscountPct}% · fără anulare sau rambursare`,
      priceVal: ron(Math.round(baseRatePerNight * nrMult)),
      disabled: false,
    },
    {
      code: "breakfast" as const,
      label: "Mic dejun inclus",
      badge: `+${breakfastPerPers} RON/pers`,
      badgeColor: "bg-sky-50 text-[#0369a1] border-sky-200",
      hint: `Bufet suedez (${totalGuestsCount} ${totalGuestsCount === 1 ? "persoană" : "persoane"} × ${breakfastPerPers} RON)`,
      priceVal: ron(Math.round(baseRatePerNight + breakfastAddonPerNight)),
      disabled: false,
    },
  ];

  return (
    <div className="mt-5">
      <span className="mb-2 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
        Plan tarifar
      </span>
      <div className="flex flex-col gap-2">
        {plans.map((p) => {
          const isSelected = !p.disabled && plan === p.code;
          return (
            <button
              key={p.code}
              type="button"
              disabled={p.disabled}
              aria-pressed={isSelected}
              onClick={() => {
                if (!p.disabled) setPlan(p.code);
              }}
              className={`group w-full rounded-2xl border px-3.5 py-3 text-left transition-all ${
                p.disabled
                  ? "border-slate-200/80 bg-slate-50/75 opacity-60 cursor-not-allowed"
                  : isSelected
                    ? "border-[#0284c7] bg-sky-50/75 ring-2 ring-sky-500/15 cursor-pointer"
                    : "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/60 cursor-pointer"
              }`}
            >
              {/* Row 1: Radio + Full Label + Price (never truncates title!) */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`grid h-4 w-4 place-items-center rounded-full border shrink-0 transition-colors ${
                      p.disabled
                        ? "border-slate-300 bg-slate-100"
                        : isSelected
                          ? "border-[#0284c7] bg-[#0284c7] text-white"
                          : "border-slate-300 bg-white group-hover:border-sky-400"
                    }`}
                  >
                    {isSelected && <Check size={10} strokeWidth={3} />}
                  </div>

                  <span
                    className={`text-[13.5px] font-bold leading-snug ${
                      p.disabled
                        ? "text-slate-500"
                        : isSelected
                          ? "text-[#0f2950]"
                          : "text-slate-800"
                    }`}
                  >
                    {p.label}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 shrink-0 tabular-nums">
                  <span
                    className={`text-[13.5px] font-extrabold whitespace-nowrap ${
                      p.disabled
                        ? "text-slate-500"
                        : isSelected
                          ? "text-[#0f2950]"
                          : "text-slate-700"
                    }`}
                  >
                    {p.priceVal}
                  </span>
                  <span className="text-[10.5px] text-slate-400 whitespace-nowrap">
                    /noapte
                  </span>
                </div>
              </div>

              {/* Row 2: Optional badge + readable full description */}
              <div className="mt-1.5 pl-6 flex flex-wrap items-center gap-1.5">
                {p.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border whitespace-nowrap leading-none ${p.badgeColor}`}
                  >
                    {p.badge}
                  </span>
                )}
                <span className="text-[11.5px] leading-snug text-slate-500">
                  {p.hint}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
