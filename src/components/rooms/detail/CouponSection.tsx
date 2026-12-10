import { Sparkles, TicketPercent, X } from "lucide-react";
import { MARKETING_PROMO_KEY } from "../../../components/CookieConsentBanner";

interface CouponSectionProps {
  couponCodeInput: string;
  setCouponCodeInput: (c: string) => void;
  validatingCoupon: boolean;
  onApplyCoupon: (override?: string) => Promise<void>;
  vipCoupons: Array<{ code: string; discount_value: number; status: string }>;
  cookieConsentMarketing?: boolean;
  appliedCoupon: {
    code: string;
    description: string;
    discount_type: string;
    discount_value: number;
    discount_amount: number;
    final_total: number;
  } | null;
  onRemoveCoupon: () => void;
}

export default function CouponSection({
  couponCodeInput,
  setCouponCodeInput,
  validatingCoupon,
  onApplyCoupon,
  vipCoupons,
  cookieConsentMarketing,
  appliedCoupon,
  onRemoveCoupon,
}: CouponSectionProps) {
  return (
    <div className="mt-5">
      <span className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
        Cod Promoțional / Cupon
      </span>
      <div className="flex gap-2">
        <input
          value={couponCodeInput}
          onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
          placeholder="Ex: VARA2026"
          className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 placeholder:normal-case placeholder:font-sans outline-none focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-sky-500/15 transition-all font-mono uppercase"
        />
        <button
          type="button"
          disabled={validatingCoupon || !couponCodeInput.trim()}
          onClick={() => void onApplyCoupon()}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0f2950] px-4 py-2.5 text-[12px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none disabled:opacity-45"
        >
          <TicketPercent size={14} className="text-sky-200" />
          {validatingCoupon ? "…" : "Aplică"}
        </button>
      </div>

      {vipCoupons.length > 0 && !appliedCoupon && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">
            Voucherele tale VIP:
          </span>
          {vipCoupons.map((vc) => (
            <button
              key={vc.code}
              type="button"
              onClick={() => void onApplyCoupon(vc.code)}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-50 border border-sky-200 px-2.5 py-1 text-[11px] font-mono font-bold text-[#0f2950] hover:bg-sky-100 hover:border-[#0284c7] transition-colors cursor-pointer"
            >
              <TicketPercent size={12} className="text-[#0284c7]" />
              <span>
                {vc.code} (−{vc.discount_value}%)
              </span>
            </button>
          ))}
        </div>
      )}

      {cookieConsentMarketing && !appliedCoupon && (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-sky-200/80 bg-sky-50/75 px-3 py-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0f2950]">
            <Sparkles size={12.5} className="text-[#0284c7] shrink-0" />
            <span>
              Ofertă sezonieră:{" "}
              <strong className="font-mono text-[#0369a1]">VARA2026</strong>
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.setItem(MARKETING_PROMO_KEY, "VARA2026");
              } catch {}
              void onApplyCoupon("VARA2026");
            }}
            className="shrink-0 rounded-lg bg-[#0f2950] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0284c7] transition-colors cursor-pointer border-none"
          >
            Aplică
          </button>
        </div>
      )}

      {appliedCoupon && (
        <div className="mt-2.5 flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[12px] text-emerald-900">
          <span>
            Cupon <strong>{appliedCoupon.code}</strong> aplicat!
          </span>
          <button
            type="button"
            onClick={onRemoveCoupon}
            className="inline-flex items-center gap-0.5 text-rose-700 font-bold hover:underline cursor-pointer bg-transparent border-none p-0"
          >
            <X size={12} /> Elimină
          </button>
        </div>
      )}
    </div>
  );
}
