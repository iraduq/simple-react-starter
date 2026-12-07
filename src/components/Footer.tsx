import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ChevronUp,
  Star,
  Cookie,
  Send,
  UserMinus,
  CheckCircle2,
} from "lucide-react";
import { openCookieSettingsModal } from "./CookieConsentBanner";
import { apiFetch } from "../lib/api";
import { useToast } from "./Toast";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { toast } = useToast();

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMode, setNewsletterMode] = useState<"subscribe" | "unsubscribe">("subscribe");
  const [newsletterLoading, setNewsletterLoading] = useState(false);
  const [newsletterFeedback, setNewsletterFeedback] = useState<string | null>(null);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const facilityLinks = [
    { label: "Plajă privată", slug: "plaja-privata" },
    { label: "Piscină infinity", slug: "piscina-infinity" },
    { label: "Spa & Wellness", slug: "spa-wellness" },
    { label: "Restaurant și bar", slug: "restaurant-bar" },
    { label: "Sală de fitness", slug: "sala-fitness" },
    { label: "Parcare privată", slug: "parcare-gratuita" },
  ];

  const handleNewsletterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = newsletterEmail.trim().toLowerCase();
    if (!clean || !clean.includes("@")) {
      toast("Te rugăm să introduci o adresă de e-mail validă.", "error");
      return;
    }
    setNewsletterLoading(true);
    setNewsletterFeedback(null);
    const endpoint =
      newsletterMode === "subscribe"
        ? "/email-templates/newsletter/subscribe"
        : "/email-templates/newsletter/unsubscribe";
    try {
      const res = await apiFetch<{ message?: string }>(endpoint, {
        method: "POST",
        body: JSON.stringify({ email: clean }),
      });
      const msg =
        res?.message ||
        (newsletterMode === "subscribe"
          ? "Te-ai abonat cu succes la newsletter-ul Hotel Radu!"
          : "Adresa ta de e-mail a fost dezabonată cu succes.");
      setNewsletterFeedback(msg);
      toast(msg, "success");
      setNewsletterEmail("");
    } catch (err: any) {
      const errText =
        err?.message ||
        "Nu am putut procesa solicitarea în acest moment. Încearcă din nou.";
      toast(errText, "error");
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <footer className="relative bg-[#081c3b] text-white font-sans overflow-hidden">
      {/* Subtle twilight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[520px] h-[300px] rounded-full bg-[#184480]/25 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-10 w-[420px] h-[260px] rounded-full bg-[#c69a3f]/10 blur-[120px]"
      />

      {/* Main footer container */}
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-10">
        {/* ── NEWSLETTER SCULPTED GLASS CARD ── */}
        <div className="rounded-tl-[36px] rounded-br-[36px] rounded-tr-[14px] rounded-bl-[14px] border border-white/15 bg-white/[0.05] backdrop-blur-md p-6 sm:p-8 lg:p-9 mb-14 shadow-[0_24px_60px_-24px_rgba(2,8,20,0.65)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2.5 text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#e2be70] mb-2.5">
                <span className="h-px w-7 bg-[#e2be70]" />
                <span>Newsletter</span>
              </div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] sm:text-[26px] font-extrabold text-white leading-tight tracking-[-0.02em] m-0">
                Primește ofertele sezoniere și codurile{" "}
                <span className="text-[#e2be70]">Hotel Radu</span>
              </h3>
              <p className="mt-2 text-[13.5px] text-white/70 leading-relaxed m-0">
                {newsletterMode === "subscribe"
                  ? "Abonează-te pentru a primi în avans pachetele de vară și cupoanele de reducere. Te poți dezabona oricând dintr-un singur click."
                  : "Introdu adresa ta de e-mail mai jos pentru a te dezabona imediat de la comunicările comerciale și newsletter."}
              </p>
            </div>

            <div className="w-full lg:max-w-md">
              <form
                onSubmit={handleNewsletterSubmit}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <div className="relative flex-1">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45"
                  />
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder={
                      newsletterMode === "subscribe"
                        ? "Adresa ta de e-mail..."
                        : "E-mailul pentru dezabonare..."
                    }
                    className="w-full rounded-xl border border-white/20 bg-white/[0.08] py-3 pl-10 pr-4 text-[13px] text-white placeholder:text-white/45 focus:border-[#e2be70] focus:bg-white/[0.12] focus:outline-none transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={newsletterLoading}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[12px] font-bold tracking-wide transition cursor-pointer shrink-0 disabled:opacity-50 ${
                    newsletterMode === "subscribe"
                      ? "bg-[#c69a3f] text-[#081c3b] hover:bg-[#d8ad52]"
                      : "bg-rose-600 text-white hover:bg-rose-700"
                  }`}
                >
                  {newsletterMode === "subscribe" ? (
                    <>
                      <Send size={13.5} />
                      <span>{newsletterLoading ? "Se trimite..." : "Abonează-te"}</span>
                    </>
                  ) : (
                    <>
                      <UserMinus size={13.5} />
                      <span>{newsletterLoading ? "Se procesează..." : "Dezabonează-mă"}</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-white/55">
                <span>Conform GDPR (Art. 7) · Fără spam.</span>
                <button
                  type="button"
                  onClick={() => {
                    setNewsletterMode((m) =>
                      m === "subscribe" ? "unsubscribe" : "subscribe",
                    );
                    setNewsletterFeedback(null);
                  }}
                  className="font-semibold text-[#e2be70] hover:text-white underline underline-offset-2 transition-colors cursor-pointer bg-transparent border-none p-0"
                >
                  {newsletterMode === "subscribe"
                    ? "Vrei să te dezabonezi? Click aici"
                    : "Înapoi la abonare"}
                </button>
              </div>

              {newsletterFeedback && (
                <div className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-300 px-1">
                  <CheckCircle2 size={14} className="shrink-0" />
                  <span>{newsletterFeedback}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── MAIN COLUMNS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr] gap-y-12 gap-x-10 lg:gap-x-12">
          {/* BRAND + CONTACT */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-flex flex-col items-start gap-1.5 mb-5 no-underline group"
            >
              <span className="flex items-center gap-1.5 text-[#e2be70]">
                <Star size={9} fill="currentColor" strokeWidth={0} />
                <Star size={9} fill="currentColor" strokeWidth={0} />
                <Star size={9} fill="currentColor" strokeWidth={0} />
              </span>
              <span className="font-['Cormorant_Garamond',serif] text-[30px] leading-none font-bold tracking-wide text-white group-hover:opacity-90 transition-opacity">
                HOTEL RADU
              </span>
              <span className="text-[9.5px] font-bold tracking-[0.26em] uppercase text-white/55">
                HOTEL · MAMAIA
              </span>
            </Link>

            <p className="text-[14px] leading-[1.7] text-white/70 max-w-[300px] mb-6 m-0">
              Hotel boutique pe malul Mării Negre, la 150 de metri de plajă —
              ospitalitate modernă, acces Smart Lock și servicii 24/7.
            </p>

            <div className="flex flex-col gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=44.2442,28.6228"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 text-white/80 text-[13.5px] no-underline hover:text-[#e2be70] transition-colors"
              >
                <MapPin size={15} className="shrink-0 mt-0.5 text-[#e2be70]" />
                <span>Strada Mării Nr. 123, Mamaia, Constanța</span>
              </a>
              <a
                href="tel:+40721234567"
                className="flex items-center gap-2.5 text-white/80 text-[13.5px] no-underline hover:text-[#e2be70] transition-colors"
              >
                <Phone size={15} className="shrink-0 text-[#e2be70]" />
                <span>+40 721 234 567</span>
              </a>
              <a
                href="mailto:contact@hotelradu.ro"
                className="flex items-center gap-2.5 text-white/80 text-[13.5px] no-underline hover:text-[#e2be70] transition-colors"
              >
                <Mail size={15} className="shrink-0 text-[#e2be70]" />
                <span>contact@hotelradu.ro</span>
              </a>
              <div className="flex items-center gap-2.5 text-white/75 text-[13.5px]">
                <Clock size={15} className="shrink-0 text-[#e2be70]" />
                <span>Recepție 24/7</span>
              </div>
            </div>
          </div>

          {/* NAVIGARE */}
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#e2be70] mb-5 m-0">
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
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#e2be70] mb-5 m-0">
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

          {/* LEGAL & ANPC */}
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#e2be70] mb-5 m-0">
              Legal
            </h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-3">
              {[
                { to: "/termeni-si-conditii", label: "Termeni și condiții" },
                { to: "/confidentialitate", label: "Confidențialitate" },
                { to: "/cookies", label: "Politica de Cookie" },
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
              <li className="pt-1">
                <button
                  type="button"
                  onClick={openCookieSettingsModal}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[12.5px] font-semibold text-white hover:border-[#e2be70]/60 hover:text-[#e2be70] transition-colors cursor-pointer"
                >
                  <Cookie size={13.5} className="text-[#e2be70]" />
                  <span>Preferințe Cookie</span>
                </button>
              </li>
              <li className="pt-2">
                <div className="flex flex-col gap-2 max-w-[205px]">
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
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
          <p className="text-[12.5px] text-white/55 m-0 order-2 md:order-1">
            © {currentYear}{" "}
            <span className="text-white font-semibold">SC Hotel Radu SRL</span>{" "}
            (CUI RO 46192045 · J13/2481/2022) · Mamaia. Conform GDPR (UE) 2016/679.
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
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/80 hover:border-[#e2be70] hover:text-[#e2be70] transition-colors cursor-pointer"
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
