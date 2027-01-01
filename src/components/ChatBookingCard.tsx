import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFiscalSettings } from "../lib/fiscalSettings";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  Clock,
  Loader2,
  Lock,
  Moon,
  PlusCircle,
  ShieldCheck,
  Tag,
  Ticket,
  Users,
} from "lucide-react";
import { ensureFreshSession } from "../lib/api";
import { API_URL } from "../lib/config";
import { hasStoredAuth } from "../lib/session";
import {
  type CurrencyCode,
  FALLBACK_EXTRAS,
  computeExtraLineTotal,
  formatChatMoney,
} from "./chat/chatTypes";
import ChatUpsellPicker from "./chat/ChatUpsellPicker";

export interface BookingProposal {
  token: string;
  room_id?: string;
  room_title: string;
  check_in: string;
  check_out: string;
  nights: number;
  adults: number;
  children: number;
  total_price: number;
  hold_token?: string | null;
  hold_expires_at?: string | null;
  free_cancellation_until?: string | null;
}

const CONFETTI_PARTICLES = [
  { x: -64, y: -44, rot: -35, color: "#0284c7", size: 7 },
  { x: -42, y: -62, rot: 28, color: "#10b981", size: 6 },
  { x: -18, y: -68, rot: -55, color: "#38bdf8", size: 8 },
  { x: 14, y: -70, rot: 42, color: "#0f2950", size: 6 },
  { x: 40, y: -58, rot: -20, color: "#22d3ee", size: 7 },
  { x: 64, y: -40, rot: 50, color: "#10b981", size: 6 },
  { x: -72, y: -8, rot: 65, color: "#38bdf8", size: 6 },
  { x: 72, y: -12, rot: -48, color: "#0284c7", size: 7 },
  { x: -56, y: 24, rot: -30, color: "#0f2950", size: 6 },
  { x: 56, y: 26, rot: 35, color: "#34d399", size: 6 },
  { x: -28, y: 40, rot: 22, color: "#0ea5e9", size: 5 },
  { x: 26, y: 42, rot: -40, color: "#38bdf8", size: 5 },
];

const formatDayShort = (iso: string, locale: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const fmtCountdown = (secs: number) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function ChatBookingCard({
  proposal,
  language,
  currency = "RON",
  initialExtras = [],
  pets = 0,
  onTotalChange,
}: {
  proposal: BookingProposal;
  language?: string;
  currency?: CurrencyCode;
  initialExtras?: string[];
  pets?: number;
  onTotalChange?: (totalRon: number) => void;
}) {
  const isEn = Boolean(language && language !== "ro");
  const locale = isEn ? "en-GB" : "ro-RO";
  const { vatLabel } = useFiscalSettings();

  const [selectedExtras, setSelectedExtras] = useState<string[]>(initialExtras);
  const [showExtrasPicker, setShowExtrasPicker] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discount_type: string;
    discount_value: number;
  } | null>(null);

  const [depositPercent, setDepositPercent] = useState<100 | 30>(100);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  // 10-minute room hold countdown
  const [holdSecsLeft, setHoldSecsLeft] = useState<number>(() => {
    if (proposal.hold_expires_at) {
      const diff = Math.floor(
        (Date.parse(proposal.hold_expires_at) - Date.now()) / 1000,
      );
      return diff > 0 ? Math.min(600, diff) : 600;
    }
    return 600;
  });

  useEffect(() => {
    if (confirmed) return;
    const t = window.setInterval(() => {
      setHoldSecsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [confirmed]);

  useEffect(() => {
    setSelectedExtras(initialExtras);
  }, [initialExtras.join(",")]);

  const nightsCount = Math.max(1, Number(proposal.nights || 1));
  const roomTotal = Number(proposal.total_price || 0);
  const perNight = Math.round((roomTotal / nightsCount) * 100) / 100;

  const extrasRows = FALLBACK_EXTRAS.filter((e) =>
    selectedExtras.includes(e.id),
  ).map((e) => ({
    ...e,
    lineTotal: computeExtraLineTotal(e, nightsCount, proposal.adults),
  }));
  const extrasTotal = extrasRows.reduce((acc, r) => acc + r.lineTotal, 0);
  const subtotalBeforePromo = Math.round((roomTotal + extrasTotal) * 100) / 100;

  const promoDiscount = appliedPromo
    ? ["percent", "percentage"].includes(String(appliedPromo.discount_type || "").toLowerCase())
      ? Math.round(
          ((subtotalBeforePromo * appliedPromo.discount_value) / 100) * 100,
        ) / 100
      : Math.min(subtotalBeforePromo, appliedPromo.discount_value)
    : 0;

  const fullTotal = Math.max(
    1,
    Math.round((subtotalBeforePromo - promoDiscount) * 100) / 100,
  );
  const payableNow =
    depositPercent === 30
      ? Math.max(1, Math.round(fullTotal * 0.3 * 100) / 100)
      : fullTotal;
  const remainingAtHotel = Math.max(
    0,
    Math.round((fullTotal - payableNow) * 100) / 100,
  );

  useEffect(() => {
    onTotalChange?.(payableNow);
  }, [payableNow, onTotalChange]);

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoBusy(true);
    setPromoError("");
    try {
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: subtotalBeforePromo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAppliedPromo(null);
        setPromoError(data?.detail || data?.message || "Cod promo invalid.");
        return;
      }
      setAppliedPromo({
        code: data.code || code,
        discount_type: data.discount_type || "percent",
        discount_value: Number(data.discount_value || 0),
      });
    } catch {
      setPromoError("Nu am putut verifica codul promo.");
    } finally {
      setPromoBusy(false);
    }
  };

  const confirm = async () => {
    if (!termsAccepted) {
      setError("Te rugăm să confirmi termenii de anulare și politica de confidențialitate.");
      return;
    }
    setBusy(true);
    setError("");
    setNeedsLogin(false);
    try {
      if (hasStoredAuth()) {
        await ensureFreshSession();
      }
      const res = await fetch(
        `${API_URL.replace(/\/$/, "")}/api/chat/booking/confirm`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            token: proposal.token,
            coupon_code: appliedPromo?.code || undefined,
            extras: selectedExtras,
            deposit_percent: depositPercent,
            hold_token: proposal.hold_token || undefined,
            pets,
            website: honeypot || undefined,
          }),
        },
      );
      if (res.status === 401) {
        setNeedsLogin(true);
        setBusy(false);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as {
        checkout_url?: string;
        detail?: string;
        message?: string;
      };
      if (!res.ok || !data.checkout_url) {
        setError(
          data.detail ||
            data.message ||
            "Nu am putut porni plata. Încearcă din nou.",
        );
        setBusy(false);
        return;
      }
      setConfirmed(true);
      const targetUrl = data.checkout_url;
      window.setTimeout(() => {
        window.location.href = targetUrl;
      }, 650);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Nu am putut porni plata. Încearcă din nou.",
      );
      setBusy(false);
    }
  };

  const freeCancelLabel = proposal.free_cancellation_until
    ? formatDayShort(proposal.free_cancellation_until, locale)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="relative mt-2.5 w-full overflow-hidden rounded-[22px] border border-sky-200/90 bg-white text-[12.5px] text-slate-700 shadow-[0_12px_28px_-16px_rgba(8,28,59,0.24)]"
    >
      {/* Ticket Header Band + 10-Min Room Hold Timer */}
      <div
        className="relative overflow-hidden px-4 pt-3.5 pb-3 text-white"
        style={{
          background:
            "radial-gradient(120px 120px at 95% 0%, rgba(125,211,252,0.22), transparent 70%), linear-gradient(135deg, #081c3b 0%, #103264 58%, #0284c7 100%)",
        }}
      >
        <div className="relative flex flex-wrap items-center justify-between gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-sky-100">
            <Ticket size={11} />
            <span>{isEn ? "Booking ticket" : "Rezumat rezervare"}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-bold text-white tabular-nums">
            <Moon size={10} className="text-sky-200" />
            {nightsCount} {nightsCount === 1 ? (isEn ? "night" : "noapte") : isEn ? "nights" : "nopți"}
          </span>
        </div>

        <p className="relative mt-2 text-[15.5px] font-extrabold tracking-tight text-white">
          {proposal.room_title}
        </p>

        {/* Live 10-minute room hold countdown */}
        {holdSecsLeft > 0 && !confirmed && (
          <div className="relative mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/35 bg-emerald-400/18 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-100 tabular-nums">
            <Clock size={11} className="text-emerald-300" />
            <span>
              {isEn ? "Room held for you:" : "Camera ta e blocată:"}{" "}
              {fmtCountdown(holdSecsLeft)}
            </span>
          </div>
        )}
      </div>

      {/* Stay Details Grid */}
      <div className="space-y-2.5 px-4 pt-3.5 pb-3 bg-gradient-to-b from-sky-50/45 to-white">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-slate-100 bg-white/90 px-3 py-2">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              <Calendar size={10.5} className="text-[#0284c7]" />
              Check-in
            </span>
            <p className="mt-0.5 text-[12px] font-bold text-[#0f2950]">
              {formatDayShort(proposal.check_in, locale)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white/90 px-3 py-2">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
              <Calendar size={10.5} className="text-[#0284c7]" />
              Check-out
            </span>
            <p className="mt-0.5 text-[12px] font-bold text-[#0f2950]">
              {formatDayShort(proposal.check_out, locale)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-white/90 px-3 py-2">
          <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
            <Users size={12.5} className="text-[#0284c7]" />
            {isEn ? "Guests" : "Oaspeți"}
          </span>
          <span className="text-[12px] font-bold text-[#0f2950]">
            {proposal.adults} {proposal.adults === 1 ? "adult" : "adulți"}
            {proposal.children > 0 && ` · ${proposal.children} copii`}
            {pets > 0 && ` · ${pets} ${pets === 1 ? "animal" : "animale"}`}
          </span>
        </div>

        {/* Selected Extras + Toggle Picker */}
        <div className="space-y-1.5">
          {extrasRows.length > 0 && (
            <div className="rounded-xl border border-sky-100 bg-sky-50/45 px-3 py-2 space-y-1">
              {extrasRows.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between text-[11.5px]"
                >
                  <span className="font-medium text-slate-600">{ex.title}</span>
                  <span className="font-bold text-[#0f2950] tabular-nums">
                    +{formatChatMoney(ex.lineTotal, currency)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowExtrasPicker((v) => !v)}
            className="inline-flex items-center gap-1.5 bg-transparent border-none p-0 text-[11.5px] font-bold text-[#0284c7] hover:text-[#0f2950] cursor-pointer"
          >
            <PlusCircle size={13} />
            <span>
              {showExtrasPicker
                ? "Ascunde extra-opțiunile"
                : extrasRows.length > 0
                  ? "Modifică extra-opțiuni (mic dejun, plajă, SPA)"
                  : "Adaugă mic dejun, șezlonguri, SPA sau transfer"}
            </span>
          </button>

          {showExtrasPicker && (
            <div className="pt-1">
              <ChatUpsellPicker
                selectedIds={selectedExtras}
                nights={nightsCount}
                adults={proposal.adults}
                currency={currency}
                onToggle={toggleExtra}
              />
            </div>
          )}
        </div>

        {/* Inline Promo Code */}
        <div>
          <div className="flex gap-1.5">
            <div className="relative flex-1">
              <Tag
                size={12.5}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Cod promo (ex: WEEKEND10)"
                maxLength={32}
                className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-2.5 py-1.5 text-[11.5px] font-bold uppercase text-[#0f2950] placeholder:normal-case placeholder:font-normal placeholder:text-slate-400 outline-none focus:border-[#0284c7]"
              />
            </div>
            <button
              type="button"
              disabled={promoBusy || !promoInput.trim()}
              onClick={() => void applyPromo()}
              className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-[#0369a1] hover:bg-sky-100 disabled:opacity-45 cursor-pointer"
            >
              {promoBusy ? "..." : "Aplică"}
            </button>
          </div>
          {appliedPromo && (
            <p className="mt-1 text-[11px] font-bold text-emerald-700">
              ✓ Cupon {appliedPromo.code} aplicat (−{formatChatMoney(promoDiscount, currency)})
            </p>
          )}
          {promoError && (
            <p className="mt-1 text-[11px] font-medium text-rose-600">{promoError}</p>
          )}
        </div>

        {/* Payment Mode: 100% Full vs 30% Deposit */}
        <div className="grid grid-cols-2 gap-1.5">
          {([100, 30] as const).map((pct) => {
            const active = depositPercent === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => setDepositPercent(pct)}
                className={`rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#0284c7] bg-sky-50/90 text-[#0f2950]"
                    : "border-slate-200 bg-white text-slate-500 hover:border-sky-200"
                }`}
              >
                <p className="text-[11px] font-extrabold">
                  {pct === 100 ? "Plată integrală" : "Avans 30% acum"}
                </p>
                <p className="text-[10px] text-slate-500">
                  {pct === 100
                    ? "Tot sejurul achitat"
                    : `Rest ${formatChatMoney(remainingAtHotel, currency)} la recepție`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Perforated Ticket Tear-Line with Side Notches */}
      <div className="relative flex items-center px-3 py-0.5">
        <span
          aria-hidden
          className="absolute -left-2.5 h-5 w-5 rounded-full border border-sky-200/80 bg-[#f4f9ff]"
        />
        <div className="w-full border-t-2 border-dashed border-sky-200/90" />
        <span
          aria-hidden
          className="absolute -right-2.5 h-5 w-5 rounded-full border border-sky-200/80 bg-[#f4f9ff]"
        />
      </div>

      {/* Total, Trust Badges & Action / Animated Confirmation */}
      <div className="relative px-4 pt-3 pb-4">
        <AnimatePresence mode="wait">
          {confirmed ? (
            <motion.div
              key="confirmed"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="relative flex flex-col items-center justify-center py-4 text-center"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-8 -translate-x-1/2"
              >
                {CONFETTI_PARTICLES.map((p, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      scale: [0.4, 1.15, 0.8],
                      opacity: [1, 1, 0],
                      rotate: p.rot * 2,
                    }}
                    transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute block rounded-[2px]"
                    style={{
                      width: p.size,
                      height: p.size * 0.65,
                      backgroundColor: p.color,
                    }}
                  />
                ))}
              </div>

              <motion.div
                initial={{ scale: 0, rotate: -25 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 20,
                  delay: 0.04,
                }}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-[0_12px_24px_-8px_rgba(16,185,129,0.65)]"
              >
                <Check size={24} strokeWidth={3} />
              </motion.div>

              <p className="mt-2.5 text-[14px] font-extrabold text-[#0f2950]">
                Ofertă confirmată!
              </p>
              <p className="mt-0.5 text-[11.5px] text-slate-500">
                Te redirecționăm către plata securizată Stripe…
              </p>
            </motion.div>
          ) : (
            <motion.div key="form" exit={{ opacity: 0, scale: 0.96 }}>
              <div className="flex items-end justify-between gap-2 rounded-xl bg-sky-50/75 border border-sky-100/90 px-3.5 py-2.5">
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0369a1]">
                    {depositPercent === 30 ? "De plată acum (30%)" : "Total de plată"}
                  </span>
                  <span className="mt-0.5 text-[10.5px] font-medium text-slate-500">
                    {formatChatMoney(perNight, currency)} / noapte · TVA inclus
                  </span>
                </div>
                <span className="text-[18px] font-extrabold tracking-tight text-[#0f2950] tabular-nums">
                  {formatChatMoney(payableNow, currency)}
                </span>
              </div>

              {/* Trust Badges */}
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 border border-slate-200/80 px-2 py-0.5">
                  <Lock size={10} className="text-emerald-600" />
                  Plată securizată · Apple/Google Pay
                </span>
                {freeCancelLabel && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 border border-slate-200/80 px-2 py-0.5">
                    <ShieldCheck size={10} className="text-[#0284c7]" />
                    Anulare gratuită până la {freeCancelLabel}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 border border-slate-200/80 px-2 py-0.5">
                  <Award size={10} className="text-[#0284c7]" />
                  Cel mai bun preț garantat
                </span>
              </div>

              {/* Invisible honeypot anti-bot */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="sr-only"
              />

              {/* Termeni de anulare & GDPR obligatorii înainte de plată */}
              <label className="mt-2.5 flex items-start gap-2 text-[11px] leading-snug text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked);
                    if (e.target.checked) setError("");
                  }}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-[#0284c7] focus:ring-[#0284c7]"
                />
                <span>
                  Accept{" "}
                  <Link to="/termeni-si-conditii" className="font-semibold text-[#0f2950] underline">
                    termenii de anulare
                  </Link>{" "}
                  ({vatLabel} inclus) și{" "}
                  <Link to="/confidentialitate" className="font-semibold text-[#0f2950] underline">
                    Politica de confidențialitate
                  </Link>
                  .
                </span>
              </label>

              {needsLogin && (
                <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[12px] text-amber-900">
                  <Link
                    to="/login"
                    className="font-bold text-[#0f2950] underline"
                  >
                    Autentifică-te
                  </Link>{" "}
                  și apoi apasă din nou pe buton.
                </div>
              )}

              {error && (
                <div role="alert" className="mt-2 space-y-1.5">
                  <p className="text-[12px] font-medium text-rose-600">{error}</p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                    <Link to="/camere" className="text-[#0284c7] underline">
                      Rezervă pe formular
                    </Link>
                    <a href="tel:+40721234567" className="text-[#0f2950] underline">
                      Sună recepția
                    </a>
                  </div>
                </div>
              )}

              <motion.button
                type="button"
                disabled={busy}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => void confirm()}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_12px_24px_-10px_rgba(2,132,199,0.55)] transition-all cursor-pointer disabled:opacity-55 border-none"
              >
                {busy ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Se deschide plata Stripe...</span>
                  </>
                ) : (
                  <>
                    <span>
                      Confirm și plătesc · {formatChatMoney(payableNow, currency)}
                    </span>
                    <ArrowRight size={14} className="text-sky-200" />
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
