import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, CircleUser, X, LogOut, Menu, ChefHat } from "lucide-react";

import {
  clearSession,
  fetchSession,
  getCachedUser,
  hasSession,
  onSessionChange,
  type SessionUser,
} from "../lib/auth";
import { useToast } from "../components/Toast";
import { hasCookieConsent, PREF_LANG_KEY } from "./CookieConsentBanner";
import { useActiveRoomServiceOrder } from "../hooks/useActiveRoomServiceOrder";

const LANGS = [
  { code: "RO", label: "Română", flagUrl: "https://flagcdn.com/w20/ro.png" },
  { code: "EN", label: "English", flagUrl: "https://flagcdn.com/w20/gb.png" },
  { code: "DE", label: "Deutsch", flagUrl: "https://flagcdn.com/w20/de.png" },
] as const;

const NAV_ITEMS: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Acasă", end: true },
  { to: "/camere", label: "Camere" },
  { to: "/places", label: "Locații" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  const [lang, setLang] = useState("RO");
  const [langOpen, setLangOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(hasSession);
  const [currentUser, setCurrentUser] = useState<SessionUser>(getCachedUser());
  const { activeOrder } = useActiveRoomServiceOrder();

  const headerRef = useRef<HTMLElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const acctRef = useRef<HTMLDivElement>(null);

  // Închide meniurile dacă dai click în afara lor
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      // Închide selectorul de limbă
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      // Închide selectorul de cont
      if (acctRef.current && !acctRef.current.contains(e.target as Node)) {
        setAcctOpen(false);
      }
      // Închide meniul de mobil dacă se dă click oriunde în afara header-ului
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const updateAuthStatus = async () => {
      try {
        const session = await fetchSession(true);
        if (isMounted) {
          setIsAuthenticated(
            Boolean(session && (session as any).is_active !== false),
          );
          setCurrentUser(getCachedUser());
        }
      } catch {
        if (isMounted) {
          setIsAuthenticated(false);
          setCurrentUser(null as any);
        }
      }
    };

    updateAuthStatus();

    const unsubscribe = onSessionChange(() => {
      if (isMounted) {
        setIsAuthenticated(hasSession());
        setCurrentUser(getCachedUser());
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { toast } = useToast();

  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/ro\/(\w+)/);
    if (match && match[1]) {
      setLang(match[1].toUpperCase());
      return;
    }
    if (hasCookieConsent("preferences")) {
      const savedLang = localStorage.getItem(PREF_LANG_KEY);
      if (savedLang && (savedLang === "RO" || savedLang === "EN")) {
        setLang(savedLang);
      }
    }
  }, []);

  const changeLanguage = (code: string) => {
    setLangOpen(false);
    const targetLang = code.toLowerCase();
    const canPersist = hasCookieConsent("preferences");

    if (canPersist) {
      try {
        localStorage.setItem(PREF_LANG_KEY, code.toUpperCase());
      } catch {
        // ignore storage errors
      }
    }

    if (targetLang === "ro") {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}`;
    } else {
      const maxAge = canPersist ? "; max-age=2592000" : "";
      document.cookie = `googtrans=/ro/${targetLang}; path=/${maxAge}`;
      document.cookie = `googtrans=/ro/${targetLang}; path=/; domain=${window.location.hostname}${maxAge}`;
    }

    window.location.reload();
  };

  const handleLogout = async () => {
    await clearSession();
    setAcctOpen(false);
    toast("Te-ai delogheat cu succes.", "success");
    navigate("/");
  };

  const activeLang = LANGS.find((l) => l.code === lang) || LANGS[0];

  const solid = !isHome || scrolled || mobileOpen;

  const staffRole = (currentUser?.role || "").toLowerCase().trim();
  const staffPortalLink =
    staffRole === "admin"
      ? { to: "/admin", label: "Administrează" }
      : staffRole === "menajera" || staffRole === "manajera"
        ? { to: "/admin?tab=housekeeping", label: "Panou Housekeeping" }
        : staffRole === "intretinere"
          ? { to: "/admin?tab=maintenance", label: "Portal Întreținere" }
          : staffRole === "receptionist"
            ? { to: "/admin?tab=bookings", label: "Panou Recepție" }
            : staffRole === "bucatar"
              ? { to: "/admin?tab=orders_kds", label: "Panou Bucătărie" }
              : null;

  return (
    <>
      {/* ── HEADER — fixat sus ── */}
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-500 before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-0.5 before:bg-gradient-to-r before:from-transparent before:via-[#c69a3f] before:to-transparent ${
          solid
            ? "bg-white/[0.94] backdrop-blur-[18px] border-[#c69a3f]/20 shadow-[0_1px_0_rgba(198,154,63,0.18),0_8px_32px_rgba(13,44,92,0.1),0_2px_8px_rgba(13,44,92,0.06)]"
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="max-w-[1320px] mx-auto h-[68px] sm:h-20 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
          {/* LOGO */}
          <Link
            to="/"
            className="flex flex-col items-center gap-0.5 group"
            aria-label="Hotel Radu"
          >
            <span
              className="text-xs tracking-[0.3em] leading-none text-[#c69a3f]"
              aria-label="3 stele"
            >
              ★ ★ ★
            </span>
            <span
              className={`font-['Cormorant_Garamond',serif] text-[22px] font-semibold leading-none tracking-wide transition-colors duration-500 group-hover:opacity-80 ${
                solid
                  ? "text-[#1a1a1a]"
                  : "text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.4)]"
              }`}
            >
              HOTEL RADU
            </span>
            <span
              className={`text-[9px] font-medium tracking-[0.25em] uppercase mt-px transition-colors duration-500 ${
                solid ? "text-gray-500" : "text-white/70"
              }`}
            >
              HOTEL · MAMAIA
            </span>
          </Link>

          {/* NAV LINKS */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative font-sans text-[15px] py-1 transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-[#c69a3f] after:transition-all after:duration-300 ${
                    isActive
                      ? "text-[#c69a3f] font-semibold after:w-full"
                      : solid
                        ? "text-[#3c4043] hover:text-[#1a1a1a] hover:after:w-full after:w-0"
                        : "text-white/90 hover:text-white hover:after:w-full after:w-0"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* TOOLS + CTA */}
          <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-4 -mt-0.5">
            {/* ACTIVE ROOM SERVICE ORDER LIVE INDICATOR */}
            {activeOrder && (
              <Link
                to={`/comanda/${activeOrder.order_code}`}
                className={`group hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.06em] transition-all duration-300 no-underline ${
                  solid
                    ? "bg-[#0d2c5c] text-white border border-[#c69a3f]/45 shadow-[0_6px_18px_-8px_rgba(13,44,92,0.55)] hover:bg-[#133a75] hover:border-[#c69a3f]"
                    : "bg-white/12 text-white border border-white/25 backdrop-blur-md hover:bg-white/20 hover:border-[#e6b85c]/70"
                }`}
                title={`Urmărește comanda Room Service #${activeOrder.order_code}`}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e6b85c] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c69a3f]" />
                </span>
                <ChefHat size={13} className="text-[#e6b85c] shrink-0" />
                <span className="font-['Outfit',sans-serif] whitespace-nowrap">
                  Comandă{" "}
                  <span className="text-[#e6b85c] font-bold">
                    ·{" "}
                    {activeOrder.status === "delivered"
                      ? "Livrată"
                      : activeOrder.status === "delivering"
                        ? "Pe drum"
                        : activeOrder.status === "preparing"
                          ? "În preparare"
                          : "Activă"}
                  </span>
                </span>
              </Link>
            )}

            {/* LANG SELECTOR */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => {
                  setLangOpen((v) => !v);
                  setAcctOpen(false); // Închidem contul dacă deschidem limba
                  setMobileOpen(false);
                }}
                aria-haspopup="true"
                aria-expanded={langOpen}
                aria-label="Schimbă limba"
                className={`inline-flex items-center gap-2 px-3 py-2 rounded border transition-all duration-200 ${
                  solid
                    ? `hover:bg-black/[0.04] ${langOpen ? "border-[#1a1a1a]" : "border-transparent"}`
                    : `hover:bg-white/10 ${langOpen ? "border-white/60" : "border-transparent"}`
                }`}
              >
                <img
                  src={activeLang.flagUrl}
                  alt="flag"
                  className="w-6 h-4 object-cover rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] translate-y-px"
                />
                <span
                  className={`text-[15px] font-medium transition-colors duration-500 ${
                    solid ? "text-[#1a1a1a]" : "text-white"
                  }`}
                >
                  {lang}
                </span>
                <ChevronDown
                  size={14}
                  className={`mt-0.5 transition-all duration-200 ${
                    solid ? "text-[#1a1a1a]" : "text-white"
                  } ${langOpen ? "rotate-180" : ""}`}
                />
              </button>

              {langOpen && (
                <ul
                  role="menu"
                  className="absolute top-[calc(100%+10px)] right-0 bg-white border border-[#e1e8f0] rounded-[10px] shadow-[0_4px_6px_rgba(13,44,92,0.04),0_12px_40px_rgba(13,44,92,0.12)] p-1.5 min-w-[160px] z-[200] before:content-[''] before:absolute before:-top-[5px] before:right-[14px] before:w-2.5 before:h-2.5 before:bg-white before:border-t before:border-l before:border-[#e1e8f0] before:rotate-45"
                >
                  {LANGS.map((l) => (
                    <li
                      key={l.code}
                      role="menuitem"
                      onClick={() => changeLanguage(l.code)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md cursor-pointer transition-colors duration-150 ${
                        l.code === lang ? "bg-[#e6efff]" : "hover:bg-[#e6efff]"
                      }`}
                    >
                      <img
                        src={l.flagUrl}
                        alt={`${l.code} flag`}
                        className="w-[22px] h-4 object-cover rounded-[2px]"
                      />
                      <span className="text-[11px] font-bold tracking-wide text-[#0d2c5c] min-w-[28px]">
                        {l.code}
                      </span>
                      <span
                        className={`text-[13px] ${
                          l.code === lang ? "text-[#0d2c5c]" : "text-[#3c4043]"
                        }`}
                      >
                        {l.label}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* ACCOUNT SELECTOR */}
            <div className="relative" ref={acctRef}>
              <button
                onClick={() => {
                  setAcctOpen((v) => !v);
                  setLangOpen(false); // Închidem limba dacă deschidem contul
                  setMobileOpen(false);
                }}
                aria-haspopup="true"
                aria-expanded={acctOpen}
                aria-label="Cont utilizator"
                className={`p-1.5 transition-opacity hover:opacity-80 ${
                  solid ? "text-[#1a1a1a]" : "text-white"
                }`}
              >
                <CircleUser size={22} strokeWidth={1.5} />
              </button>

              {acctOpen && (
                <div
                  role="menu"
                  className="absolute top-[calc(100%+10px)] right-0 bg-white border border-[#e1e8f0] rounded-[10px] shadow-[0_4px_6px_rgba(13,44,92,0.04),0_12px_40px_rgba(13,44,92,0.12)] p-5 min-w-[256px] flex flex-col gap-2.5 z-[200] before:content-[''] before:absolute before:-top-[5px] before:right-[14px] before:w-2.5 before:h-2.5 before:bg-white before:border-t before:border-l before:border-[#e1e8f0] before:rotate-45"
                >
                  {isAuthenticated ? (
                    <>
                      <p className="font-['Cormorant_Garamond',serif] text-lg font-medium text-[#0d2c5c] m-0">
                        {`Salut, ${currentUser?.first_name || "Esy"}`}
                      </p>
                      <Link
                        to="/profile"
                        onClick={() => setAcctOpen(false)}
                        className="flex items-center justify-center px-4 py-[11px] rounded text-xs font-bold tracking-wide uppercase bg-[#0d2c5c] text-white hover:bg-[#1e4d8c] transition-colors duration-200"
                      >
                        Vezi profilul
                      </Link>
                      {staffPortalLink && (
                        <Link
                          to={staffPortalLink.to}
                          onClick={() => setAcctOpen(false)}
                          className="flex items-center justify-center px-4 py-[11px] rounded text-xs font-bold tracking-wide uppercase bg-[#c69a3f] text-white hover:bg-[#b58933] transition-colors duration-200 shadow-sm"
                        >
                          {staffPortalLink.label}
                        </Link>
                      )}
                      {(staffRole === "menajera" || staffRole === "manajera") && (
                        <Link
                          to="/admin?tab=housekeeping"
                          onClick={() => setAcctOpen(false)}
                          className="flex items-center justify-center px-4 py-[11px] rounded text-xs font-bold tracking-wide uppercase border border-[#0d2c5c] text-[#0d2c5c] hover:bg-[#0d2c5c] hover:text-white transition-colors duration-200"
                        >
                          Panou Operațional
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 px-4 py-[11px] rounded text-xs font-bold tracking-wide uppercase text-[#3c4043] border border-[#e1e8f0] hover:border-red-400 hover:text-red-600 transition-colors duration-200"
                      >
                        <LogOut size={14} /> Deloghează-te
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="font-['Cormorant_Garamond',serif] text-lg font-medium text-[#0d2c5c] m-0">
                        Bun venit la Hotel Radu
                      </p>
                      <p className="text-[12.5px] text-[#3c4043] leading-relaxed m-0">
                        Intră în cont pentru a-ți gestiona rezervările.
                      </p>
                      <Link
                        to="/login"
                        onClick={() => setAcctOpen(false)}
                        className="flex items-center justify-center px-4 py-[11px] rounded text-xs font-bold tracking-wide uppercase bg-[#0d2c5c] text-white hover:bg-[#1e4d8c] transition-colors duration-200"
                      >
                        Intră în cont
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAcctOpen(false)}
                        className="flex items-center justify-center px-4 py-[11px] rounded text-xs font-bold tracking-wide uppercase text-[#3c4043] border border-[#e1e8f0] hover:border-[#1e4d8c] hover:text-[#0d2c5c] transition-colors duration-200"
                      >
                        Creează cont nou
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* CTA BUTTON - Stilizat uniform pentru desktop */}
            <Link
              to="/camere"
              className="group relative hidden sm:inline-flex items-center justify-center overflow-hidden ml-1 lg:ml-2 px-4 lg:px-6 py-2.5 lg:py-[11px] text-[13px] lg:text-[14px] font-bold tracking-[0.1em] uppercase rounded transition-all duration-300 hover:-translate-y-0.5 shadow-[0_4px_15px_rgba(13,44,92,0.15)] hover:shadow-[0_8px_25px_rgba(198,154,63,0.3)] bg-[#0d2c5c] text-white hover:bg-[#c69a3f] hover:text-[#0d2c5c]"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-[600ms] ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]" />
              <span className="relative whitespace-nowrap">Rezervă Acum</span>
            </Link>

            {/* HAMBURGER */}
            <button
              type="button"
              onClick={() => {
                setMobileOpen((v) => !v);
                setAcctOpen(false);
                setLangOpen(false);
              }}
              aria-label={mobileOpen ? "Închide meniul" : "Deschide meniul"}
              aria-expanded={mobileOpen}
              className={`lg:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded transition-colors ${
                solid
                  ? "text-[#0d2c5c] hover:bg-black/[0.04]"
                  : "text-white hover:bg-white/10"
              }`}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* MOBILE PANEL */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#e1e8f0] bg-white px-4 pb-5 pt-2 shadow-[0_18px_40px_-24px_rgba(13,44,92,0.35)]">
            {activeOrder && (
              <Link
                to={`/comanda/${activeOrder.order_code}`}
                onClick={() => setMobileOpen(false)}
                className="mb-3 flex items-center justify-between p-3 rounded-xl bg-[#fdf8ec] border border-[#c69a3f]/40 text-[#8a6420] text-xs font-bold no-underline"
              >
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <ChefHat size={16} className="text-[#c69a3f]" />
                  <span>Comandă #{activeOrder.order_code}:</span>
                </div>
                <span className="text-[#0d2c5c]">
                  {activeOrder.status === "delivered"
                    ? "Livrată"
                    : activeOrder.status === "delivering"
                      ? "În livrare"
                      : activeOrder.status === "preparing"
                        ? "În preparare"
                        : "Recepționată"}{" "}
                  →
                </span>
              </Link>
            )}
            <nav className="flex flex-col">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `border-b border-[#eef2f7] py-3.5 text-[15px] last:border-0 ${
                      isActive
                        ? "font-semibold text-[#c69a3f]"
                        : "text-[#3c4043]"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            {/* CTA BUTTON - Stilizat uniform pentru mobil */}
            <Link
              to="/camere"
              onClick={() => setMobileOpen(false)}
              className="mt-4 flex items-center justify-center rounded px-5 py-3.5 text-[12px] font-bold uppercase tracking-[0.16em] transition-all duration-300 shadow-[0_4px_15px_rgba(13,44,92,0.15)] bg-[#0d2c5c] text-white hover:bg-[#c69a3f] hover:text-[#0d2c5c]"
            >
              Rezervă Acum
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
