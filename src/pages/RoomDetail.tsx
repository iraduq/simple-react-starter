import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowDown,
  ChevronLeft,
  KeyRound,
  MapPin,
  Maximize2,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { apiFetch, ApiError } from "../lib/api";
import { humanizeError } from "../lib/errorMessages";
import {
  toUtcIso,
  getRoomCalendar,
  unavailableDates,
} from "../services/roomsService";
import {
  trackAnalyticsEvent,
  useCookieConsent,
} from "../components/CookieConsentBanner";
import { useToast } from "../components/Toast";
import { useAdminLiveSync } from "../context/AdminLiveSyncContext";
import { toISODate, nightsBetween, ron } from "../lib/format";
import { hasSession } from "../lib/auth";
import type { RoomDetail as RoomDetailType } from "../types/rooms";

import WaveDivider from "../components/WaveDivider";
import CoastalLightBackdrop from "../components/CoastalLightBackdrop";
import RoomGallery from "../components/rooms/detail/RoomGallery";
import RoomInfo from "../components/rooms/detail/RoomInfo";
import BookingSidebar from "../components/rooms/detail/BookingSidebar";
import { useRoomPricingAndQuote } from "../hooks/useRoomPricingAndQuote";

export default function RoomDetail() {
  const { roomId = "" } = useParams();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const today = toISODate(new Date());

  const [room, setRoom] = useState<RoomDetailType | null>(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [roomNotFound, setRoomNotFound] = useState(false);
  const [roomReloadKey, setRoomReloadKey] = useState(0);
  const [checkIn, setCheckIn] = useState(searchParams.get("check_in") ?? "");
  const [checkOut, setCheckOut] = useState(searchParams.get("check_out") ?? "");
  const [adults, setAdults] = useState(
    Number(searchParams.get("adults") || searchParams.get("guests")) || 2,
  );
  const [children, setChildren] = useState(
    Number(searchParams.get("children")) || 0,
  );

  const ciParam = searchParams.get("check_in");
  const coParam = searchParams.get("check_out");
  const adParam = searchParams.get("adults") || searchParams.get("guests");
  const chParam = searchParams.get("children");

  useEffect(() => {
    const ad = Number(adParam);
    const ch = Number(chParam);
    if (ciParam) setCheckIn(ciParam);
    if (coParam) setCheckOut(coParam);
    if (ad > 0) setAdults(ad);
    if (chParam !== null && !Number.isNaN(ch)) setChildren(ch);
  }, [roomId, ciParam, coParam, adParam, chParam]);

  const [requests, setRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [liveHeldInfo, setLiveHeldInfo] = useState<{
    expiresAt: string;
    checkIn: string;
    checkOut: string;
  } | null>(null);
  const ownCheckoutRef = useRef(false);
  const ownCheckoutTsRef = useRef(0);

  const cookieConsent = useCookieConsent();
  useEffect(() => {
    if (roomId) trackAnalyticsEvent("room_view", { slug: roomId });
  }, [roomId]);

  const nightList = nightsBetween(checkIn, checkOut);
  const nights = nightList.length;
  const conflictNights = nightList.filter((d) => blocked.has(d));
  const hasConflict = conflictNights.length > 0;
  const isHeldConflict = Boolean(
    liveHeldInfo &&
      checkIn &&
      checkOut &&
      liveHeldInfo.checkIn < checkOut &&
      liveHeldInfo.checkOut > checkIn,
  );

  const pricing = useRoomPricingAndQuote(
    roomId,
    room,
    checkIn,
    checkOut,
    nights,
    hasConflict,
    adults,
    children,
  );

  // Aplică automat cuponul transmis din căutarea inteligentă (?coupon=...) odată ce tariful e calculat
  const autoAppliedCouponRef = useRef<string | null>(null);
  useEffect(() => {
    const urlCoupon = (searchParams.get("coupon") || "").trim().toUpperCase();
    if (
      !urlCoupon ||
      pricing.total == null ||
      pricing.validatingCoupon ||
      pricing.appliedCoupon?.code?.toUpperCase() === urlCoupon ||
      autoAppliedCouponRef.current === `${roomId}:${urlCoupon}`
    ) {
      return;
    }
    autoAppliedCouponRef.current = `${roomId}:${urlCoupon}`;
    void pricing.handleApplyCoupon(urlCoupon);
  }, [
    roomId,
    searchParams,
    pricing.total,
    pricing.validatingCoupon,
    pricing.appliedCoupon,
    pricing.handleApplyCoupon,
  ]);

  useAdminLiveSync({
    topic: "rooms",
    onSync: (payload) => {
      if (!payload || !roomId || String(payload.room_id) !== String(roomId))
        return;
      const isOwn =
        ownCheckoutRef.current || Date.now() - ownCheckoutTsRef.current < 15000;
      if (payload.event === "room_held" && !isOwn) {
        setLiveHeldInfo({
          expiresAt: payload.expires_at,
          checkIn: payload.check_in?.slice(0, 10) || "",
          checkOut: payload.check_out?.slice(0, 10) || "",
        });
      } else if (payload.event === "room_released") {
        setLiveHeldInfo(null);
      } else if (
        payload.event === "rooms_updated" ||
        payload.event === "pricing_updated"
      ) {
        apiFetch<RoomDetailType>(`/rooms/${roomId}`)
          .then(setRoom)
          .catch(() => {});
      } else if (
        (payload.event === "room_booked" ||
          payload.event === "payment_confirmed") &&
        !isOwn
      ) {
        setLiveHeldInfo(null);
        if (payload.check_in && payload.check_out) {
          const bookedDays = nightsBetween(
            payload.check_in.slice(0, 10),
            payload.check_out.slice(0, 10),
          );
          setBlocked((prev) => new Set([...prev, ...bookedDays]));
        }
      }
    },
  });

  useEffect(() => {
    let active = true;
    setLoadingRoom(true);
    setRoomError(null);
    setRoomNotFound(false);
    apiFetch<RoomDetailType>(`/rooms/${roomId}`)
      .then((d) => {
        if (active) setRoom(d);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const status = err instanceof ApiError ? err.status : undefined;
        if (status === 404) {
          setRoomNotFound(true);
          setRoomError("Nu găsim camera solicitată. Este posibil să nu mai fie disponibilă în catalog.");
        } else {
          setRoomError(humanizeError(err, "booking").message);
        }
      })
      .finally(() => {
        if (active) setLoadingRoom(false);
      });
    return () => {
      active = false;
    };
  }, [roomId, roomReloadKey]);

  useEffect(() => {
    if (!roomId) return;
    let active = true;
    const start = toISODate(new Date());
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 8);
    getRoomCalendar(roomId, start, toISODate(endDate))
      .then((e) => {
        if (active) setBlocked(unavailableDates(e));
      })
      .catch(() => {
        if (active) setBlocked(new Set());
      });
    return () => {
      active = false;
    };
  }, [roomId]);

  const handleApplyCouponWithUrl = async (override?: string) => {
    const applied = await pricing.handleApplyCoupon(override);
    if (applied?.code) {
      const code = String(applied.code).trim().toUpperCase();
      autoAppliedCouponRef.current = `${roomId}:${code}`;
      if ((searchParams.get("coupon") || "").trim().toUpperCase() !== code) {
        const next = new URLSearchParams(searchParams);
        next.set("coupon", code);
        setSearchParams(next, { replace: true });
      }
    }
  };

  const handleRemoveCoupon = () => {
    pricing.setAppliedCoupon(null);
    pricing.setCouponCodeInput("");
    autoAppliedCouponRef.current = null;
    if (searchParams.has("coupon")) {
      const next = new URLSearchParams(searchParams);
      next.delete("coupon");
      setSearchParams(next, { replace: true });
    }
  };

  const finalize = async () => {
    if (nights === 0) {
      toast("Alege datele de check-in și check-out.", "warning");
      return;
    }
    if (hasConflict) {
      toast("Perioada conține zile indisponibile.", "error");
      return;
    }
    if (!hasSession()) {
      toast("Autentifică-te pentru a finaliza rezervarea.", "warning");
      const nextParams = new URLSearchParams();
      if (checkIn) nextParams.set("check_in", checkIn);
      if (checkOut) nextParams.set("check_out", checkOut);
      if (adults) nextParams.set("adults", String(adults));
      nextParams.set("children", String(children));
      if (pricing.appliedCoupon?.code) {
        nextParams.set("coupon", String(pricing.appliedCoupon.code).trim().toUpperCase());
      }
      const qs = nextParams.toString();
      const nextUrl = `${location.pathname}${qs ? `?${qs}` : ""}`;
      navigate(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }
    if (!pricing.total) {
      toast("Nu se poate calcula prețul total.", "error");
      return;
    }
    ownCheckoutRef.current = true;
    ownCheckoutTsRef.current = Date.now();
    setSubmitting(true);
    try {
      const stripeRes = await apiFetch<{ checkout_url: string }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({
            room_id: String(roomId),
            check_in: toUtcIso(checkIn),
            check_out: toUtcIso(checkOut),
            guests_adults: adults,
            guests_children: children,
            rate_plan_code: pricing.plan,
            total_price: pricing.finalTotal ?? pricing.total,
            coupon_code: pricing.appliedCoupon?.code ?? null,
            special_requests: requests.trim()
              ? requests.trim().slice(0, 500)
              : null,
          }),
        },
      );
      if (!stripeRes?.checkout_url)
        throw new Error("Nu s-a putut genera link-ul de plată Stripe.");
      window.location.href = stripeRes.checkout_url;
    } catch (err: unknown) {
      ownCheckoutRef.current = false;
      ownCheckoutTsRef.current = 0;
      toast(humanizeError(err, "payment").message, "error");
      setSubmitting(false);
    }
  };

  if (loadingRoom) {
    return (
      <div className="min-h-screen bg-white">
        <div className="relative bg-[#081c3b] pt-28 pb-20 sm:pt-32 sm:pb-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 space-y-4">
            <div className="h-4 w-36 rounded-full bg-white/15 animate-pulse" />
            <div className="h-10 w-2/3 max-w-md rounded-xl bg-white/15 animate-pulse" />
          </div>
          <WaveDivider to="white" variant="a" />
        </div>
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-10 space-y-8">
          <div className="h-[360px] w-full animate-pulse rounded-[26px] bg-slate-100" />
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_410px] gap-8">
            <div className="space-y-4">
              <div className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
            </div>
            <div className="h-[460px] rounded-[26px] bg-slate-100 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (roomError || !room) {
    return (
      <div className="min-h-screen bg-white">
        <div className="relative bg-[#081c3b] pt-28 pb-20">
          <WaveDivider to="white" variant="a" />
        </div>
        <div className="mx-auto max-w-[640px] px-4 py-20 text-center">
          <div role="alert" className="rounded-3xl border border-sky-200/80 bg-sky-50/50 p-8 sm:p-10">
            <h1 className="text-[22px] font-extrabold text-[#081c3b] m-0">
              {roomNotFound ? "Nu găsim această cameră" : "Nu am putut încărca camera"}
            </h1>
            <p className="mt-2.5 text-[14px] text-slate-600 m-0">
              {roomError ?? "Nu găsim camera solicitată în catalogul nostru."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {!roomNotFound && (
                <button
                  type="button"
                  onClick={() => setRoomReloadKey((k) => k + 1)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] px-5 py-3 text-[12.5px] font-bold uppercase tracking-[0.12em] text-white hover:brightness-110 transition cursor-pointer border-none"
                >
                  <RefreshCw size={15} />
                  Încearcă din nou
                </button>
              )}
              <Link
                to="/camere"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0f2950] px-6 py-3 text-[12.5px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#0284c7] transition-colors no-underline"
              >
                <ChevronLeft size={15} />
                Vezi toate camerele
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const images = (room.images ?? []).map((i) => i.image_url).filter(Boolean);
  const categoryName = room.room_type?.name || "Cazare";
  const maxGuestsLabel = `${room.max_guests_adults} ${
    room.max_guests_adults === 1 ? "adult" : "adulți"
  }${
    room.max_guests_children
      ? ` + ${room.max_guests_children} ${
          room.max_guests_children === 1 ? "copil" : "copii"
        }`
      : ""
  }`;

  return (
    <div className="relative min-h-screen bg-white text-[#081c3b] overflow-x-clip">
      {/* ── COMPACT COASTAL NAVY HERO BAND ── */}
      <section className="relative bg-[#081c3b] pt-24 pb-16 sm:pt-32 sm:pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(640px 280px at 80% 10%, rgba(56,189,248,0.18), transparent 72%), radial-gradient(480px 260px at 15% 80%, rgba(2,132,199,0.14), transparent 72%), linear-gradient(180deg, #061630 0%, #081c3b 58%, #0b2650 100%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <Link
            to="/camere"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 text-[11.5px] font-bold text-sky-100 hover:bg-white/15 hover:text-white transition-colors no-underline"
          >
            <ChevronLeft size={14} className="text-[#38bdf8]" />
            <span>Înapoi la camere</span>
          </Link>

          <div className="mt-4 sm:mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="h-px w-6 sm:w-7 bg-[#38bdf8] shrink-0" />
                <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#7dd3fc] whitespace-nowrap">
                  {categoryName} · Eforie Nord
                </span>
              </div>
              <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.75rem,7vw,3.15rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-white break-words m-0">
                {room.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[12px] font-semibold text-sky-100/90">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 sm:px-3.5 py-1.5 whitespace-nowrap">
                <Users size={12.5} className="text-[#38bdf8]" />
                {maxGuestsLabel}
              </span>
              {room.size_sqm && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 sm:px-3.5 py-1.5 whitespace-nowrap">
                  <Maximize2 size={12} className="text-[#38bdf8]" />
                  {room.size_sqm} m²
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 sm:px-3.5 py-1.5 whitespace-nowrap">
                <KeyRound size={12} className="text-[#38bdf8]" />
                Smart Lock PIN
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 whitespace-nowrap">
                <MapPin size={12.5} className="text-[#38bdf8]" />
                150 m de plajă
              </span>
            </div>
          </div>

          {/* Mobile quick-price & jump-to-book bar so price is visible immediately */}
          <div className="mt-4 lg:hidden flex items-center justify-between gap-3 rounded-2xl border border-sky-300/25 bg-white/[0.10] backdrop-blur-md px-4 py-3">
            <div className="min-w-0">
              <span className="block text-[9.5px] font-bold uppercase tracking-[0.16em] text-sky-200">
                Tarif direct · TVA inclus
              </span>
              <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-[20px] font-extrabold text-white leading-none">
                  {ron(pricing.finalTotal ?? pricing.total ?? pricing.avgNight ?? pricing.currentBasePrice)}
                </span>
                {pricing.total == null && (
                  <span className="text-[11.5px] text-sky-100/80">/ noapte</span>
                )}
              </div>
            </div>
            <a
              href="#booking-panel"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-[12px] font-extrabold text-[#081c3b] shadow-md hover:bg-sky-50 active:scale-[0.98] transition no-underline whitespace-nowrap shrink-0"
            >
              <span>Rezervă</span>
              <ArrowDown size={13.5} className="text-[#0284c7]" />
            </a>
          </div>
        </div>

        <WaveDivider to="white" variant="a" goldAccent={false} />
      </section>

      {/* ── MAIN CONTENT SECTION ON SUNLIT COASTAL BACKDROP ── */}
      <section className="relative bg-white pt-4 sm:pt-10 pb-20 sm:pb-28 lg:pb-40 overflow-hidden">
        <CoastalLightBackdrop idPrefix="roomDetailPage" />

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
          <RoomGallery images={images} title={room.title} />

          <div className="mt-6 sm:mt-8 lg:mt-10 grid grid-cols-1 gap-6 sm:gap-8 lg:gap-10 lg:grid-cols-[1fr_410px] items-start">
            <RoomInfo room={room} roomId={String(roomId)} />

            <BookingSidebar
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
              plan={pricing.plan}
              setPlan={pricing.setPlan}
              flexibleEligible={pricing.flexibleEligible}
              daysUntilCheckIn={pricing.daysUntilCheckIn}
              requests={requests}
              setRequests={setRequests}
              couponCodeInput={pricing.couponCodeInput}
              setCouponCodeInput={pricing.setCouponCodeInput}
              validatingCoupon={pricing.validatingCoupon}
              onApplyCoupon={handleApplyCouponWithUrl}
              vipCoupons={pricing.vipCoupons}
              cookieConsentMarketing={cookieConsent?.marketing}
              appliedCoupon={pricing.appliedCoupon}
              onRemoveCoupon={handleRemoveCoupon}
              quote={pricing.quote}
              quoteError={pricing.quoteError}
              quoting={pricing.quoting}
              submitting={submitting}
              subtotal={pricing.subtotal}
              taxes={pricing.taxes}
              total={pricing.total}
              finalTotal={pricing.finalTotal}
              avgNight={pricing.avgNight}
              currentBasePrice={pricing.currentBasePrice}
              baseRatePerNight={pricing.baseRatePerNight}
              breakfastAddonPerNight={pricing.breakfastAddonPerNight}
              totalGuestsCount={pricing.totalGuestsCount}
              vipStayBenefit={pricing.vipStayBenefit}
              vipStayDiscount={pricing.vipStayDiscount}
              couponDiscount={pricing.couponDiscount}
              baseTotal={pricing.baseTotal}
              isDeal={pricing.isDeal}
              hasConflict={hasConflict}
              isHeldConflict={isHeldConflict}
              nights={nights}
              onFinalize={finalize}
              onConflictToast={() =>
                toast(
                  "Perioada selectată conține zile indisponibile.",
                  "error",
                )
              }
            />
          </div>

          {/* Direct Booking Trust Bar */}
          <div className="mt-8 sm:mt-14 rounded-2xl border border-sky-100 bg-sky-50/55 px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 text-[12px] sm:text-[12.5px] font-semibold text-[#0f2950]">
            <span className="inline-flex items-start sm:items-center gap-2 leading-snug">
              <ShieldCheck size={16} className="text-[#0284c7] shrink-0 mt-0.5 sm:mt-0" />
              <span>Cel mai bun tarif garantat prin rezervare directă pe hotelradu.ro</span>
            </span>
            <span className="text-slate-500 font-medium text-[11.5px] sm:text-[12px]">
              Check-in 14:00 · Check-out 11:00 · Factură automată
            </span>
          </div>
        </div>

        <WaveDivider to="dark" variant="c" goldAccent={false} />
      </section>
    </div>
  );
}
