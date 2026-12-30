import { Sparkles } from "lucide-react";
import { ron } from "../../../lib/format";
import type {
  BookingPriceCalculation,
  RatePlanCode,
  RoomDetail as RoomDetailType,
} from "../../../types/rooms";
import BookingDateGuestsPicker from "./BookingDateGuestsPicker";
import RatePlanSelector from "./RatePlanSelector";
import CouponSection from "./CouponSection";
import PriceBreakdown from "./PriceBreakdown";
import ScarcityBadge from "../ScarcityBadge";

interface BookingSidebarProps {
  room: RoomDetailType;
  today: string;
  checkIn: string;
  setCheckIn: (d: string) => void;
  checkOut: string;
  setCheckOut: (d: string) => void;
  blocked: Set<string>;
  adults: number;
  setAdults: (n: number) => void;
  children: number;
  setChildren: (n: number) => void;
  plan: RatePlanCode;
  setPlan: (p: RatePlanCode) => void;
  flexibleEligible?: boolean;
  daysUntilCheckIn?: number | null;
  requests: string;
  setRequests: (r: string) => void;
  couponCodeInput: string;
  setCouponCodeInput: (c: string) => void;
  validatingCoupon: boolean;
  onApplyCoupon: (override?: string) => Promise<void>;
  vipCoupons: Array<{ code: string; discount_value: number; status: string }>;
  cookieConsentMarketing?: boolean;
  appliedCoupon: any;
  onRemoveCoupon: () => void;
  quote: BookingPriceCalculation | null;
  quoteError: string | null;
  quoting: boolean;
  submitting: boolean;
  subtotal: number | null;
  taxes: number | null;
  total: number | null;
  finalTotal: number | null;
  avgNight: number | null;
  currentBasePrice: number;
  baseRatePerNight: number;
  breakfastAddonPerNight: number;
  totalGuestsCount: number;
  vipStayBenefit: any;
  vipStayDiscount: number;
  couponDiscount: number;
  baseTotal: number | null;
  isDeal: boolean;
  hasConflict: boolean;
  isHeldConflict: boolean;
  nights: number;
  onFinalize: () => void;
  onConflictToast: () => void;
}

export default function BookingSidebar({
  room,
  today,
  checkIn,
  setCheckIn,
  checkOut,
  setCheckOut,
  blocked,
  adults,
  setAdults,
  children,
  setChildren,
  plan,
  setPlan,
  flexibleEligible,
  daysUntilCheckIn,
  requests,
  setRequests,
  couponCodeInput,
  setCouponCodeInput,
  validatingCoupon,
  onApplyCoupon,
  vipCoupons,
  cookieConsentMarketing,
  appliedCoupon,
  onRemoveCoupon,
  quote,
  quoteError,
  quoting,
  submitting,
  subtotal,
  taxes,
  total,
  finalTotal,
  avgNight,
  currentBasePrice,
  baseRatePerNight,
  breakfastAddonPerNight,
  totalGuestsCount,
  vipStayBenefit,
  vipStayDiscount,
  couponDiscount,
  baseTotal,
  isDeal,
  hasConflict,
  isHeldConflict,
  nights,
  onFinalize,
  onConflictToast,
}: BookingSidebarProps) {
  return (
    <aside
      id="booking-panel"
      className="scroll-mt-24 h-fit overflow-hidden rounded-[24px] sm:rounded-[26px] border border-slate-200/90 bg-white lg:sticky lg:top-28 shadow-[0_22px_54px_-22px_rgba(8,28,59,0.2)]"
    >
      {/* Coastal Navy Price Header Band */}
      <div
        className="relative px-6 py-5 text-white"
        style={{
          background:
            "radial-gradient(200px 110px at 92% 0%, rgba(125,211,252,0.24), transparent 70%), linear-gradient(135deg, #081c3b 0%, #12386e 60%, #026cac 100%)",
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="block text-[10.5px] font-bold uppercase tracking-[0.18em] text-sky-200">
              {total != null
                ? `Total ${nights} ${nights === 1 ? "noapte" : "nopți"} · TVA inclus`
                : "Tarif direct · TVA inclus"}
            </span>
            <div className="mt-1 flex items-baseline gap-2">
              <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[28px] font-extrabold tracking-tight text-white tabular-nums leading-none m-0">
                {quoting
                  ? "…"
                  : ron(finalTotal ?? total ?? avgNight ?? currentBasePrice)}
              </p>
              {total == null && (
                <span className="text-[12.5px] font-medium text-sky-100/80">
                  / noapte
                </span>
              )}
            </div>
          </div>

          {isDeal && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-sky-100">
              <Sparkles size={11} className="text-sky-200" />
              Ofertă
            </span>
          )}
        </div>
        <ScarcityBadge
          roomId={room.id}
          dates={checkIn && checkOut ? { checkIn, checkOut } : undefined}
          tone="dark"
          className="mt-3"
        />
      </div>

      {/* Form Body */}
      <div className="p-5 sm:p-6">
        <BookingDateGuestsPicker
          room={room}
          today={today}
          checkIn={checkIn}
          setCheckIn={setCheckIn}
          checkOut={checkOut}
          setCheckOut={setCheckOut}
          blocked={blocked}
          adults={adults}
          setAdults={setAdults}
          children={children}
          setChildren={setChildren}
          onConflictToast={onConflictToast}
        />

        <RatePlanSelector
          plan={plan}
          setPlan={setPlan}
          baseRatePerNight={baseRatePerNight}
          breakfastAddonPerNight={breakfastAddonPerNight}
          totalGuestsCount={totalGuestsCount}
          flexibleEligible={flexibleEligible}
          daysUntilCheckIn={daysUntilCheckIn}
        />

        <label className="mt-5 block">
          <span className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Cerințe speciale (opțional)
          </span>
          <textarea
            value={requests}
            maxLength={500}
            rows={2}
            onChange={(e) => setRequests(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-[13.5px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:bg-white focus:ring-2 focus:ring-sky-500/15 transition-all resize-none"
            placeholder="Ex: cameră la etaj superior, sosire târzie…"
          />
        </label>

        <CouponSection
          couponCodeInput={couponCodeInput}
          setCouponCodeInput={setCouponCodeInput}
          validatingCoupon={validatingCoupon}
          onApplyCoupon={onApplyCoupon}
          vipCoupons={vipCoupons}
          cookieConsentMarketing={cookieConsentMarketing}
          appliedCoupon={appliedCoupon}
          onRemoveCoupon={onRemoveCoupon}
        />

        <PriceBreakdown
          roomId={room.id}
          hintDates={checkIn && checkOut ? { checkIn, checkOut } : undefined}
          quoteError={quoteError}
          hasConflict={hasConflict}
          isHeldConflict={isHeldConflict}
          nights={nights}
          quote={quote}
          subtotal={subtotal}
          taxes={taxes}
          total={total}
          finalTotal={finalTotal}
          baseRatePerNight={baseRatePerNight}
          plan={plan}
          breakfastAddonPerNight={breakfastAddonPerNight}
          totalGuestsCount={totalGuestsCount}
          vipStayBenefit={vipStayBenefit}
          vipStayDiscount={vipStayDiscount}
          couponDiscount={couponDiscount}
          quoting={quoting}
          submitting={submitting}
          baseTotal={baseTotal}
          isDeal={isDeal}
          onFinalize={onFinalize}
        />
      </div>
    </aside>
  );
}
