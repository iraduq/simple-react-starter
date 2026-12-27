import { AlertCircle, Crown, Loader2, Lock, ShieldCheck } from "lucide-react";
import { ron } from "../../../lib/format";
import { useRoomHints, type RoomHintDates } from "../../../lib/useRoomHints";
import type {
  BookingPriceCalculation,
  RatePlanCode,
} from "../../../types/rooms";
import ScarcityBadge from "../ScarcityBadge";

interface PriceBreakdownProps {
  roomId?: string | number;
  hintDates?: RoomHintDates;
  quoteError: string | null;
  hasConflict: boolean;
  isHeldConflict: boolean;
  nights: number;
  quote: BookingPriceCalculation | null;
  subtotal: number | null;
  taxes: number | null;
  total: number | null;
  finalTotal: number | null;
  baseRatePerNight: number;
  plan: RatePlanCode;
  breakfastAddonPerNight: number;
  totalGuestsCount: number;
  vipStayBenefit: {
    tier: string;
    stay_discount_percent: number;
    stay_discount_reason?: string | null;
  } | null;
  vipStayDiscount: number;
  couponDiscount: number;
  quoting: boolean;
  submitting: boolean;
  baseTotal: number | null;
  isDeal: boolean;
  onFinalize: () => void;
}

export default function PriceBreakdown({
  roomId,
  hintDates,
  quoteError,
  hasConflict,
  isHeldConflict,
  nights,
  quote,
  subtotal,
  taxes,
  total,
  finalTotal,
  baseRatePerNight,
  plan,
  breakfastAddonPerNight,
  totalGuestsCount,
  vipStayBenefit,
  vipStayDiscount,
  couponDiscount,
  quoting,
  submitting,
  baseTotal,
  isDeal,
  onFinalize,
}: PriceBreakdownProps) {
  const hintsByRoom = useRoomHints(hintDates);
  const hint = roomId != null ? hintsByRoom[String(roomId)] : undefined;
  const isSoldOut = hint?.urgency === "sold_out";

  return (
    <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-[13px]">
      {quoteError && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-700 m-0"
        >
          {quoteError}
        </p>
      )}
      {hasConflict && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12.5px] font-medium text-rose-700 m-0"
        >
          Perioada selectată conține zile indisponibile. Te rugăm să alegi alte date.
        </p>
      )}
      {isHeldConflict && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-[12.5px] text-[#0f2950]"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#0284c7] animate-pulse" />
          <span>
            Această cameră este reținută temporar de un alt oaspete. Te rugăm să încerci peste câteva minute.
          </span>
        </div>
      )}
      {nights === 0 && !quoteError && (
        <p className="rounded-xl border border-sky-100 bg-sky-50/65 px-3.5 py-2.5 text-[12px] font-medium text-[#0f2950] leading-snug m-0">
          Selectează datele de check-in și check-out pentru a calcula tariful exact.
        </p>
      )}
      {quote && subtotal != null && taxes != null && total != null && (
        <div className="space-y-2">
          <div className="flex justify-between items-center text-slate-600 tabular-nums">
            <span>
              {quote.nights} {quote.nights === 1 ? "noapte" : "nopți"} · cazare
            </span>
            <span className="font-semibold text-[#0f2950]">
              {ron(Math.round(baseRatePerNight * quote.nights * 100) / 100)}
            </span>
          </div>

          <div className="flex justify-between items-center text-slate-600">
            <span className="flex items-center gap-1.5">
              <span>Plan tarifar</span>
              <span className="text-[10.5px] font-bold text-[#0f2950] bg-slate-100 px-2 py-0.5 rounded-md">
                {plan === "flexible" && "Flexibil"}
                {plan === "non_refundable" && "Nerambursabil"}
                {plan === "breakfast" && "Mic dejun"}
              </span>
            </span>
            <span
              className={`text-[12px] font-bold tabular-nums ${
                plan === "non_refundable"
                  ? "text-emerald-700"
                  : plan === "breakfast"
                    ? "text-[#0369a1]"
                    : "text-slate-500"
              }`}
            >
              {plan === "flexible" && "Inclus"}
              {plan === "non_refundable" &&
                `−${ron(Math.round(baseRatePerNight * quote.nights * 0.1 * 100) / 100)} (−10%)`}
              {plan === "breakfast" &&
                `+${ron(breakfastAddonPerNight * quote.nights)} (${totalGuestsCount} pers)`}
            </span>
          </div>

          {plan !== "flexible" && (
            <div className="flex justify-between items-center text-slate-500 text-[12px] pt-1 border-t border-slate-100 tabular-nums">
              <span>Subtotal ajustat</span>
              <span className="font-semibold text-[#0f2950]">{ron(subtotal)}</span>
            </div>
          )}

          <div className="flex justify-between text-slate-600 tabular-nums">
            <span>Taxe (TVA 19%)</span>
            <span className="font-semibold text-[#0f2950]">{ron(taxes)}</span>
          </div>

          {vipStayBenefit && vipStayDiscount > 0 && (
            <div className="rounded-xl border border-sky-200/90 bg-sky-50/80 px-3 py-2.5 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0">
                <Crown size={13.5} className="text-[#0284c7] shrink-0 mt-0.5" />
                <div className="text-[11.5px] leading-snug">
                  <div className="font-bold text-[#0f2950]">
                    Reducere VIP {vipStayBenefit.tier} (−
                    {vipStayBenefit.stay_discount_percent}%)
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    {vipStayBenefit.stay_discount_reason ||
                      `Aplicată automat pentru statutul VIP ${vipStayBenefit.tier}`}
                  </div>
                </div>
              </div>
              <span className="font-bold text-[12px] text-emerald-700 shrink-0 tabular-nums">
                −{ron(vipStayDiscount)}
              </span>
            </div>
          )}

          <div className="flex items-baseline justify-between pt-2.5 border-t border-slate-200/80 text-[16px] font-extrabold text-[#0f2950] tabular-nums">
            <span>Total de plată</span>
            <span className="text-right">
              <span className="text-[19px]">
                {quoting ? "…" : ron(finalTotal ?? total)}
              </span>
              {couponDiscount > 0 && (
                <span className="block text-[11px] font-bold text-emerald-700">
                  −{ron(couponDiscount)} reducere cupon
                </span>
              )}
            </span>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-400 m-0">
            Preț final pentru {quote.nights}{" "}
            {quote.nights === 1 ? "noapte" : "nopți"}, cu TVA și reduceri incluse.
            {isDeal && baseTotal != null && (
              <>
                {" "}
                Standard:{" "}
                <span className="line-through">{ron(baseTotal)}</span>
              </>
            )}
          </p>
        </div>
      )}

      {roomId != null && (
        <ScarcityBadge roomId={roomId} dates={hintDates} className="pt-1" />
      )}

      {isSoldOut && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200/90 bg-rose-50/80 px-3.5 py-2.5 text-[12px] font-semibold text-rose-700"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>
            Toate unitățile acestei camere sunt ocupate pe datele alese. Alege o altă perioadă sau o altă cameră.
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={onFinalize}
        disabled={
          submitting ||
          quoting ||
          nights === 0 ||
          hasConflict ||
          isHeldConflict ||
          isSoldOut ||
          !!quoteError
        }
        className={`mt-4 inline-flex w-full min-h-[50px] items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[13px] font-bold tracking-[0.04em] transition-all border-none ${
          isSoldOut
            ? "bg-slate-200 text-slate-500 cursor-not-allowed shadow-none"
            : "text-white hover:brightness-110 active:scale-[0.99] shadow-[0_14px_28px_-10px_rgba(2,132,199,0.55)] disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer"
        }`}
        style={
          isSoldOut
            ? undefined
            : {
                background:
                  "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
              }
        }
      >
        {submitting ? (
          <Loader2 size={16} className="animate-spin" />
        ) : isSoldOut ? (
          <AlertCircle size={16} className="text-slate-400" />
        ) : (
          <ShieldCheck size={16} className="text-sky-200" />
        )}
        <span>{isSoldOut ? "Epuizat pentru datele alese" : "Plătește securizat cu Stripe"}</span>
      </button>

      <p className="mt-2 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-400 m-0">
        <Lock size={11} className="text-[#0284c7]" />
        <span>Confirmare instant pe email · Factură fiscală inclusă</span>
      </p>
    </div>
  );
}
