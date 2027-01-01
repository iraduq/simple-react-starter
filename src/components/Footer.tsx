import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ChevronUp,
  Star,
  Cookie,
  Send,
  CheckCircle2,
} from "lucide-react";
import { openCookieSettingsModal } from "./CookieConsentBanner";
import PeekingSeagull from "./delight/PeekingSeagull";
import { apiFetch } from "../lib/api";
import { useFiscalSettings } from "../lib/fiscalSettings";

const WAVE_SKY_FOOTER_ROUTES = new Set([
  "/",
  "/camere",
  "/places",
  "/facilitati",
  "/contact",
]);

export default function Footer() {
  const { pathname } = useLocation();
  const showMascot = WAVE_SKY_FOOTER_ROUTES.has(pathname);
  const currentYear = new Date().getFullYear();
  const { settings: fiscal } = useFiscalSettings();

  const [nlEmail, setNlEmail] = useState("");
  const [nlBusy, setNlBusy] = useState(false);
  const [nlMsg, setNlMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = nlEmail.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      setNlMsg({ ok: false, text: "Introdu o adresă de email validă." });
      return;
    }
    setNlBusy(true);
    setNlMsg(null);
    try {
      await apiFetch("/email-templates/newsletter/subscribe", {
        method: "POST",
        body: JSON.stringify({ email: clean }),
      });
      setNlEmail("");
      setNlMsg({
        ok: true,
        text: "Te-ai abonat cu succes la ofertele Hotel Radu.",
      });
    } catch (err: unknown) {
      setNlMsg({
        ok: false,
        text:
          err instanceof Error
            ? err.message
            : "Nu am putut înregistra abonarea. Încearcă din nou.",
      });
    } finally {
      setNlBusy(false);
    }
  };

  const facilityLinks = [
    { label: "Plajă privată", slug: "plaja-privata" },
    { label: "Piscină infinity", slug: "piscina-infinity" },
    { label: "Spa și wellness", slug: "spa-wellness" },
    { label: "Restaurant și bar", slug: "restaurant-bar" },
    { label: "Sală de fitness", slug: "sala-fitness" },
    { label: "Parcare privată", slug: "parcare-gratuita" },
  ];

  return (
    <footer className="relative bg-[#081c3b] text-white font-sans overflow-x-clip">
      {showMascot && (
        <div className="pointer-events-none relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <PeekingSeagull className="left-4 sm:left-6 lg:left-10" />
        </div>
      )}
      {/* Subtle twilight coastal glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[140px] left-1/4 w-[480px] h-[260px] rounded-full bg-[#184480]/22 blur-[130px] z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 w-[420px] h-[240px] rounded-full bg-[#0284c7]/14 blur-[120px] z-0"
      />
      {/* Top solid #081c3b seam guard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/90 to-transparent z-0"
      />

      {/* Main footer container */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-16 pb-8 sm:pb-12">
        {/* ── NEWSLETTER BAR ── */}
        <div className="mb-12 rounded-2xl border border-white/12 bg-white/[0.04] p-5 sm:p-6 backdrop-blur-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-lg">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.14em] uppercase text-sky-300">
                <Mail size={13} />
                Newsletter Hotel Radu
              </span>
              <h3 className="m-0 mt-1 text-[19px] sm:text-[21px] font-bold tracking-[-0.02em] text-white">
                Oferte sezoniere și tarife directe, fără comisioane
              </h3>
              <p className="m-0 mt-1 text-[13.5px] text-white/70">
                Primești prioritar pachetele de vară și codurile promoționale pentru sejururi la mare. Te poți dezabona oricând.
              </p>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto lg:min-w-[420px]"
            >
              <input
                type="email"
                value={nlEmail}
                onChange={(e) => setNlEmail(e.target.value)}
                placeholder="Adresa ta de email"
                aria-label="Adresa de email pentru newsletter"
                required
                className="h-11 flex-1 rounded-xl border border-white/18 bg-[#0b2349] px-4 text-[13.5px] text-white placeholder:text-white/45 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/25"
              />
              <button
                type="submit"
                disabled={nlBusy}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-[#0284c7] px-5 text-[13px] font-semibold text-white transition hover:bg-[#0ea5e9] disabled:opacity-55"
              >
                <Send size={14} />
                <span>{nlBusy ? "Se trimite…" : "Abonează-te"}</span>
              </button>
            </form>
          </div>

          {nlMsg && (
            <p
              className={`m-0 mt-3 flex items-center gap-1.5 text-[12.5px] font-medium ${
                nlMsg.ok ? "text-emerald-300" : "text-rose-300"
              }`}
            >
              {nlMsg.ok && <CheckCircle2 size={14} />}
              <span>{nlMsg.text}</span>
            </p>
          )}
        </div>

        {/* ── MAIN COLUMNS ── */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr] gap-y-9 sm:gap-y-12 gap-x-6 sm:gap-x-10 lg:gap-x-12">
          {/* BRAND + CONTACT */}
          <div className="col-span-2 lg:col-span-1 flex flex-col items-center sm:items-start text-center sm:text-left">
            <Link
              to="/"
              className="inline-flex flex-col items-center gap-1.5 mb-5 no-underline group"
            >
              <span className="flex items-center justify-center gap-1.5 text-sky-300">
                <Star size={9} fill="currentColor" strokeWidth={0} />
                <Star size={9} fill="currentColor" strokeWidth={0} />
                <Star size={9} fill="currentColor" strokeWidth={0} />
              </span>
              <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[21px] leading-none font-semibold tracking-[0.2em] pl-[0.2em] uppercase text-white group-hover:opacity-90 transition-opacity">
                HOTEL RADU
              </span>
              <span className="text-[9.5px] font-bold tracking-[0.26em] pl-[0.26em] uppercase text-sky-200/70">
                HOTEL · EFORIE NORD
              </span>
            </Link>

            <p className="text-[14px] leading-[1.7] text-white/70 max-w-[300px] mb-6 mt-0">
              Hotel boutique pe malul Mării Negre, la 150 de metri de plajă —
              ospitalitate modernă, acces Smart Lock și servicii 24/7.
            </p>

            <div className="flex flex-col items-center sm:items-start gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=44.0605,28.6347"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 text-white/80 text-[13.5px] no-underline hover:text-sky-300 transition-colors"
              >
                <MapPin size={15} className="shrink-0 mt-0.5 text-sky-300" />
                <span>{fiscal.company_address || "Str. Falezei nr. 14, Eforie Nord, Jud. Constanța"}</span>
              </a>
              <a
                href="tel:+40721234567"
                className="flex items-center gap-2.5 text-white/80 text-[13.5px] no-underline hover:text-sky-300 transition-colors"
              >
                <Phone size={15} className="shrink-0 text-sky-300" />
                <span>+40 721 234 567</span>
              </a>
              <a
                href="mailto:contact@hotelradu.ro"
                className="flex items-center gap-2.5 text-white/80 text-[13.5px] no-underline hover:text-sky-300 transition-colors"
              >
                <Mail size={15} className="shrink-0 text-sky-300" />
                <span>contact@hotelradu.ro</span>
              </a>
              <div className="flex items-center gap-2.5 text-white/75 text-[13.5px]">
                <Clock size={15} className="shrink-0 text-sky-300" />
                <span>Recepție 24/7</span>
              </div>
            </div>
          </div>

          {/* NAVIGARE */}
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-extrabold tracking-[0.2em] uppercase text-sky-300 mb-5 m-0">
              Navigare
            </h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-3">
              {[
                { to: "/", label: "Acasă" },
                { to: "/camere", label: "Camere" },
                { to: "/facilitati", label: "Facilități și spa" },
                { to: "/places", label: "Locații și meniu" },
                { to: "/contact", label: "Contact" },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[14px] font-medium text-white/75 no-underline hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* FACILITĂȚI */}
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-extrabold tracking-[0.2em] uppercase text-sky-300 mb-5 m-0">
              Facilități
            </h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-3">
              {facilityLinks.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={`/facilitati?item=${item.slug}`}
                    className="text-[14px] font-medium text-white/75 no-underline hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* LEGAL și ANPC */}
          <div className="col-span-2 sm:col-span-1 border-t border-white/10 pt-7 sm:border-0 sm:pt-0 text-center sm:text-left">
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-extrabold tracking-[0.2em] uppercase text-sky-300 mb-5 m-0">
              Legal
            </h4>
            <ul className="list-none p-0 m-0 grid grid-cols-2 gap-3 sm:flex sm:flex-col">
              {[
                { to: "/termeni-si-conditii", label: "Termeni și condiții" },
                { to: "/confidentialitate", label: "Confidențialitate" },
                { to: "/cookies", label: "Politica de cookie" },
                { to: "/gdpr", label: "GDPR" },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[14px] font-medium text-white/75 no-underline hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="col-span-2 pt-1">
                <button
                  type="button"
                  onClick={openCookieSettingsModal}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:border-sky-300/60 hover:text-sky-200 transition-colors cursor-pointer"
                >
                  <Cookie size={13.5} className="text-sky-300" />
                  <span>Preferințe cookie</span>
                </button>
              </li>
              <li className="col-span-2 pt-2">
                <div className="grid grid-cols-2 gap-2 max-w-[360px] mx-auto sm:flex sm:flex-col sm:max-w-[205px] sm:mx-0">
                  <a
                    href="https://anpc.ro/ce-este-sal/"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="ANPC — Soluționarea Alternativă a Litigiilor (SAL)"
                    className="block rounded-lg overflow-hidden border border-white/15 hover:border-white/40 transition-all"
                  >
                    <img
                      src="/anpc-sal.svg"
                      alt="ANPC — Soluționarea Alternativă a Litigiilor (SAL)"
                      className="w-full h-auto block"
                      loading="lazy"
                    />
                  </a>
                  <a
                    href="https://ec.europa.eu/consumers/odr"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Platforma SOL — Soluționarea Online a Litigiilor"
                    className="block rounded-lg overflow-hidden border border-white/15 hover:border-white/40 transition-all"
                  >
                    <img
                      src="/anpc-sol.svg"
                      alt="SOL — Soluționarea Online a Litigiilor"
                      className="w-full h-auto block"
                      loading="lazy"
                    />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── BOTTOM COPYRIGHT & PAYMENT BAR ── */}
      <div className="relative z-10 border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <p className="text-[12.5px] text-white/55 m-0 order-2 md:order-1">
            © {currentYear}{" "}
            <span className="text-white font-semibold">
              {fiscal.company_name || "SC Hotel Radu Hospitality SRL"}
            </span>{" "}
            (CUI {fiscal.company_cui || "RO45812930"} · {fiscal.company_reg_com || "J13/1428/2021"}) · Eforie Nord. Conform GDPR (UE) 2016/679.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 order-1 md:order-2">
            <span className="text-[10.5px] font-bold tracking-[0.16em] uppercase text-white/45 hidden sm:inline">
              Plăți sigure PCI-DSS
            </span>
            <div className="flex items-center gap-2">
              {[
                {
                  name: "Visa",
                  src: "https://raw.githubusercontent.com/aaronfagan/svg-credit-card-payment-icons/main/logo/visa.svg",
                },
                {
                  name: "Mastercard",
                  src: "https://raw.githubusercontent.com/aaronfagan/svg-credit-card-payment-icons/main/logo/mastercard.svg",
                },
                {
                  name: "PayPal",
                  src: "https://raw.githubusercontent.com/aaronfagan/svg-credit-card-payment-icons/main/logo/paypal.svg",
                },
              ].map((card) => (
                <div
                  key={card.name}
                  className="h-8 w-13 rounded-lg bg-white flex items-center justify-center px-2 shadow-xs"
                >
                  <img
                    src={card.src}
                    alt={card.name}
                    className="max-h-4.5 max-w-full object-contain"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Înapoi sus"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 hover:border-sky-300 hover:text-sky-200 transition-colors cursor-pointer"
            >
              <span>Sus</span>
              <ChevronUp size={13.5} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
