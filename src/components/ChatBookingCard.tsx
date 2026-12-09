import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Calendar,
  Check,
  Loader2,
  Moon,
  Ticket,
  Users,
} from "lucide-react";
import { ensureFreshSession } from "../lib/api";
import { API_URL } from "../lib/config";
import { ron } from "../lib/format";
import { hasStoredAuth } from "../lib/session";

export interface BookingProposal {
  token: string;
  room_title: string;
  check_in: string;
  check_out: string;
  nights: number;
  adults: number;
  children: number;
  total_price: number;
}

const TEXT = {
  ro: {
    locale: "ro-RO",
    badge: "Bilet de rezervare · Plată directă",
    checkIn: "Check-in",
    checkOut: "Check-out",
    stay: "Durată",
    guests: "Oaspeți",
    night: "noapte",
    nights: "nopți",
    perNight: "/ noapte",
    vat: "TVA inclus",
    totalLabel: "Total de plată",
    adults: "adulți",
    adult: "adult",
    children: "copii",
    vip: "Reducerea VIP, dacă o aveți, se aplică automat la plată.",
    login: "Autentifică-te",
    retry: "și apoi apasă din nou pe buton.",
    confirm: "Confirm și plătesc",
    busy: "Se pregătește plata Stripe...",
    confirmedTitle: "Ofertă confirmată!",
    confirmedSub: "Te redirecționăm către plata securizată Stripe…",
    failed: "Nu am putut porni plata. Încearcă din nou.",
  },
  en: {
    locale: "en-GB",
    badge: "Booking pass · Direct payment",
    checkIn: "Check-in",
    checkOut: "Check-out",
    stay: "Duration",
    guests: "Guests",
    night: "night",
    nights: "nights",
    perNight: "/ night",
    vat: "VAT included",
    totalLabel: "Total due",
    adults: "adults",
    adult: "adult",
    children: "children",
    vip: "Your VIP discount, if any, is applied automatically at payment.",
    login: "Sign in",
    retry: "and then press again.",
    confirm: "Confirm and pay",
    busy: "Opening Stripe checkout...",
    confirmedTitle: "Booking confirmed!",
    confirmedSub: "Redirecting to secure Stripe payment…",
    failed: "We could not start the payment. Please try again.",
  },
  de: {
    locale: "de-DE",
    badge: "Buchungspass · Direktzahlung",
    checkIn: "Check-in",
    checkOut: "Check-out",
    stay: "Dauer",
    guests: "Gäste",
    night: "Nacht",
    nights: "Nächte",
    perNight: "/ Nacht",
    vat: "inkl. MwSt.",
    totalLabel: "Gesamtbetrag",
    adults: "Erwachsene",
    adult: "Erwachsener",
    children: "Kinder",
    vip: "Ein VIP-Rabatt wird bei der Zahlung automatisch abgezogen.",
    login: "Anmelden",
    retry: "und dann erneut drücken.",
    confirm: "Bestätigen und bezahlen",
    busy: "Zahlung wird geöffnet...",
    confirmedTitle: "Angebot bestätigt!",
    confirmedSub: "Weiterleitung zur sicheren Stripe-Zahlung…",
    failed: "Die Zahlung konnte nicht gestartet werden.",
  },
};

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

/** Oferta tip bilet pregătită de concierge: nimic nu se întâmplă până când clientul apasă butonul. */
export default function ChatBookingCard({
  proposal,
  language,
}: {
  proposal: BookingProposal;
  language?: string;
}) {
  const t =
    TEXT[language as keyof typeof TEXT] ??
    (language && language !== "ro" ? TEXT.en : TEXT.ro);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  const nightsCount = Math.max(1, Number(proposal.nights || 1));
  const perNight =
    Math.round((Number(proposal.total_price || 0) / nightsCount) * 100) / 100;

  const confirm = async () => {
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
          body: JSON.stringify({ token: proposal.token }),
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
        setError(data.detail || data.message || t.failed);
        setBusy(false);
        return;
      }
      setConfirmed(true);
      const targetUrl = data.checkout_url;
      window.setTimeout(() => {
        window.location.href = targetUrl;
      }, 650);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.failed);
      setBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="relative mt-2.5 w-full overflow-hidden rounded-[22px] border border-sky-200/90 bg-white/95 backdrop-blur-md text-[12.5px] text-slate-700 shadow-[0_18px_38px_-16px_rgba(8,28,59,0.28)]"
    >
      {/* Ticket Header Band */}
      <div
        className="relative overflow-hidden px-4 pt-3.5 pb-3.5 text-white"
        style={{
          background:
            "linear-gradient(135deg, #081c3b 0%, #103264 58%, #0284c7 100%)",
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-sky-300/20 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-100 backdrop-blur-sm">
            <Ticket size={11} />
            <span>{t.badge}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10.5px] font-bold text-white tabular-nums">
            <Moon size={10} className="text-sky-200" />
            {nightsCount} {nightsCount === 1 ? t.night : t.nights}
          </span>
        </div>
        <p className="relative mt-2 text-[15.5px] font-extrabold tracking-tight text-white">
          {proposal.room_title}
        </p>
      </div>

      {/* Stay Details Grid */}
      <div className="grid grid-cols-2 gap-2.5 px-4 pt-3.5 pb-3 bg-gradient-to-b from-sky-50/45 to-white">
        <div className="rounded-xl border border-slate-100 bg-white/90 px-3 py-2">
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            <Calendar size={10.5} className="text-[#0284c7]" />
            {t.checkIn}
          </span>
          <p className="mt-0.5 text-[12.5px] font-bold text-[#0f2950]">
            {formatDayShort(proposal.check_in, t.locale)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-100 bg-white/90 px-3 py-2">
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
            <Calendar size={10.5} className="text-[#0284c7]" />
            {t.checkOut}
          </span>
          <p className="mt-0.5 text-[12.5px] font-bold text-[#0f2950]">
            {formatDayShort(proposal.check_out, t.locale)}
          </p>
        </div>

        <div className="col-span-2 flex items-center justify-between rounded-xl border border-slate-100 bg-white/90 px-3 py-2">
          <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500">
            <Users size={12.5} className="text-[#0284c7]" />
            {t.guests}
          </span>
          <span className="text-[12.5px] font-bold text-[#0f2950]">
            {proposal.adults} {proposal.adults === 1 ? t.adult : t.adults}
            {proposal.children > 0 && ` · ${proposal.children} ${t.children}`}
          </span>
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

      {/* Total & Action / Animated Confirmation Overlay */}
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
              {/* Coastal Confetti Burst */}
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
                {t.confirmedTitle}
              </p>
              <p className="mt-0.5 text-[11.5px] text-slate-500">
                {t.confirmedSub}
              </p>
            </motion.div>
          ) : (
            <motion.div key="form" exit={{ opacity: 0, scale: 0.96 }}>
              <div className="flex items-end justify-between gap-2 rounded-xl bg-sky-50/70 border border-sky-100/90 px-3.5 py-2.5">
                <div className="flex flex-col">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0369a1]">
                    {t.totalLabel}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {ron(perNight)} {t.perNight} · {t.vat}
                  </span>
                </div>
                <span className="text-[18px] font-extrabold tracking-tight text-[#0f2950] tabular-nums">
                  {ron(proposal.total_price)}
                </span>
              </div>

              <p className="mt-2 text-[11px] text-slate-500">{t.vip}</p>

              {needsLogin && (
                <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-[12px] text-amber-900">
                  <Link
                    to="/login"
                    className="font-bold text-[#0f2950] underline"
                  >
                    {t.login}
                  </Link>{" "}
                  {t.retry}
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="mt-2 text-[12px] font-medium text-rose-600"
                >
                  {error}
                </p>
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
                    <span>{t.busy}</span>
                  </>
                ) : (
                  <>
                    <span>{t.confirm}</span>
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
