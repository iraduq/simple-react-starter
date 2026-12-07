import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, ApiError } from "../lib/api";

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
  ro: { locale: "ro-RO", night: "noapte", nights: "nopți", adults: "adulți", children: "copii",
    vip: "Reducerea VIP, dacă o aveți, se aplică la plată.", login: "Autentificați-vă", retry: "și apoi apăsați din nou.",
    confirm: "Confirm și plătesc", busy: "Se deschide plata...", failed: "Nu am putut porni plata." },
  en: { locale: "en-GB", night: "night", nights: "nights", adults: "adults", children: "children",
    vip: "Your VIP discount, if any, is applied at payment.", login: "Sign in", retry: "and then press again.",
    confirm: "Confirm and pay", busy: "Opening payment...", failed: "We could not start the payment." },
  de: { locale: "de-DE", night: "Nacht", nights: "Nächte", adults: "Erwachsene", children: "Kinder",
    vip: "Ein VIP-Rabatt wird bei der Zahlung abgezogen.", login: "Anmelden", retry: "und dann erneut drücken.",
    confirm: "Bestätigen und bezahlen", busy: "Zahlung wird geöffnet...", failed: "Die Zahlung konnte nicht gestartet werden." },
};

const formatDay = (iso: string, locale: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });

/** Oferta pregătită de concierge: nimic nu se întâmplă până când clientul apasă butonul. */
export default function ChatBookingCard({ proposal, language }: { proposal: BookingProposal; language?: string }) {
  const t = TEXT[language as keyof typeof TEXT] ?? (language && language !== "ro" ? TEXT.en : TEXT.ro);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await apiFetch<{ checkout_url: string }>("/api/chat/booking/confirm", {
        method: "POST",
        body: JSON.stringify({ token: proposal.token }),
      });
      window.location.href = result.checkout_url;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setNeedsLogin(true);
      else setError(err instanceof Error ? err.message : t.failed);
      setBusy(false);
    }
  };

  return (
    <div className="mt-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-[12.5px] text-slate-700">
      <p className="font-extrabold text-[#0d2c5c]">{proposal.room_title}</p>
      <p className="mt-1">
        {formatDay(proposal.check_in, t.locale)} – {formatDay(proposal.check_out, t.locale)}
      </p>
      <p>
        {proposal.nights} {proposal.nights === 1 ? t.night : t.nights} · {proposal.adults} {t.adults}
        {proposal.children > 0 && ` · ${proposal.children} ${t.children}`}
      </p>
      <p className="mt-1.5 text-[14px] font-extrabold tabular-nums">{proposal.total_price} RON</p>
      <p className="text-[11px] text-slate-500">{t.vip}</p>

      {needsLogin ? (
        <p className="mt-2.5">
          <Link to="/login" className="font-bold text-[#0d2c5c] underline">
            {t.login}
          </Link>{" "}
          {t.retry}
        </p>
      ) : null}
      {error && <p className="mt-2 text-rose-600">{error}</p>}

      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setNeedsLogin(false);
          void confirm();
        }}
        className="mt-2.5 rounded-full bg-[#0d2c5c] px-4 py-2 text-[12px] font-bold text-white cursor-pointer disabled:opacity-50"
      >
        {busy ? t.busy : t.confirm}
      </button>
    </div>
  );
}
