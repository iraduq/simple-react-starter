import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, CreditCard, Loader2, Users } from "lucide-react";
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
    badge: "Ofertă pregătită · Plată directă",
    night: "noapte",
    nights: "nopți",
    perNight: "/ noapte",
    vat: "TVA inclus",
    adults: "adulți",
    children: "copii",
    vip: "Reducerea VIP, dacă o aveți, se aplică automat la plată.",
    login: "Autentifică-te",
    retry: "și apoi apasă din nou pe buton.",
    confirm: "Confirm și plătesc",
    busy: "Se deschide plata Stripe...",
    failed: "Nu am putut porni plata. Încearcă din nou.",
  },
  en: {
    locale: "en-GB",
    badge: "Ready to book · Direct payment",
    night: "night",
    nights: "nights",
    perNight: "/ night",
    vat: "VAT included",
    adults: "adults",
    children: "children",
    vip: "Your VIP discount, if any, is applied automatically at payment.",
    login: "Sign in",
    retry: "and then press again.",
    confirm: "Confirm and pay",
    busy: "Opening Stripe checkout...",
    failed: "We could not start the payment. Please try again.",
  },
  de: {
    locale: "de-DE",
    badge: "Angebot bereit · Direktzahlung",
    night: "Nacht",
    nights: "Nächte",
    perNight: "/ Nacht",
    vat: "inkl. MwSt.",
    adults: "Erwachsene",
    children: "Kinder",
    vip: "Ein VIP-Rabatt wird bei der Zahlung automatisch abgezogen.",
    login: "Anmelden",
    retry: "und dann erneut drücken.",
    confirm: "Bestätigen und bezahlen",
    busy: "Zahlung wird geöffnet...",
    failed: "Die Zahlung konnte nicht gestartet werden.",
  },
};

const formatDay = (iso: string, locale: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Oferta pregătită de concierge: nimic nu se întâmplă până când clientul apasă butonul. */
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
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  const nightsCount = Math.max(1, Number(proposal.nights || 1));
  const perNight = Math.round((Number(proposal.total_price || 0) / nightsCount) * 100) / 100;

  const confirm = async () => {
    setBusy(true);
    setError("");
    setNeedsLogin(false);
    try {
      if (hasStoredAuth()) {
        await ensureFreshSession();
      }
      const res = await fetch(`${API_URL.replace(/\/$/, "")}/api/chat/booking/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token: proposal.token }),
      });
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
      window.location.href = data.checkout_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : t.failed);
      setBusy(false);
    }
  };

  return (
    <div className="mt-2.5 w-full rounded-2xl border border-sky-200/90 bg-white p-4 text-[12.5px] text-slate-700 shadow-[0_12px_28px_-14px_rgba(15,41,80,0.22)]">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0369a1]">
        <CreditCard size={11} />
        <span>{t.badge}</span>
      </div>

      <p className="mt-2 text-[15px] font-extrabold text-[#0f2950]">
        {proposal.room_title}
      </p>

      <div className="mt-2 space-y-1 text-[12.5px] text-slate-600">
        <p className="flex items-center gap-1.5">
          <Calendar size={13} className="text-[#0284c7] shrink-0" />
          <span>
            {formatDay(proposal.check_in, t.locale)} –{" "}
            {formatDay(proposal.check_out, t.locale)}
          </span>
        </p>
        <p className="flex items-center gap-1.5">
          <Users size={13} className="text-[#0284c7] shrink-0" />
          <span>
            {nightsCount} {nightsCount === 1 ? t.night : t.nights} ·{" "}
            {proposal.adults} {t.adults}
            {proposal.children > 0 && ` · ${proposal.children} ${t.children}`}
          </span>
        </p>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5">
        <div className="flex flex-col">
          <span className="text-[11px] font-semibold text-slate-500">
            {ron(perNight)} {t.perNight}
          </span>
          <span className="text-[10.5px] text-slate-400">{t.vat}</span>
        </div>
        <span className="text-[16px] font-extrabold text-[#0f2950] tabular-nums">
          {ron(proposal.total_price)}
        </span>
      </div>

      <p className="mt-2 text-[11px] text-slate-500">{t.vip}</p>

      {needsLogin && (
        <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[12px] text-amber-900">
          <Link to="/login" className="font-bold text-[#0f2950] underline">
            {t.login}
          </Link>{" "}
          {t.retry}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-[12px] font-medium text-rose-600">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={() => void confirm()}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0f2950] via-[#133466] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(2,132,199,0.55)] transition-all cursor-pointer disabled:opacity-55 border-none"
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
      </button>
    </div>
  );
}
