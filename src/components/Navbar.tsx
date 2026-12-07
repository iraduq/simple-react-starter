import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  CircleUser,
  X,
  LogOut,
  Menu,
  ChefHat,
  Clock,
  Bike,
  CheckCircle2,
  CalendarCheck,
  Shield,
  User,
} from "lucide-react";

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
import { useActiveRoomServiceOrder, type ActiveOrderData } from "../hooks/useActiveRoomServiceOrder";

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

function getOrderPillTheme(status: ActiveOrderData["status"] | string) {
  switch (status) {
    case "preparing":
      return {
        label: "În preparare",
        icon: ChefHat,
        pulse: true,
        solidCls:
          "bg-orange-50/95 text-orange-900 border-orange-200/90 hover:bg-orange-100/90 hover:border-orange-300 shadow-[0_6px_18px_-8px_rgba(249,115,22,0.42)]",
        heroCls:
          "bg-orange-500/25 text-white border-orange-300/50 backdrop-blur-md hover:bg-orange-500/35",
        iconBadgeCls: "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xs",
        dotCls: "bg-orange-500",
        pingCls: "bg-orange-400",
        statusTextSolid: "text-orange-700",
        statusTextHero: "text-orange-200",
        mobileCls: "bg-orange-50 border-orange-200/90 text-orange-900",
      };
    case "delivering":
      return {
        label: "Pe drum",
        icon: Bike,
        pulse: true,
        solidCls:
          "bg-indigo-50/95 text-indigo-950 border-indigo-200/90 hover:bg-indigo-100/90 hover:border-indigo-300 shadow-[0_6px_18px_-8px_rgba(79,70,229,0.42)]",
        heroCls:
          "bg-indigo-500/30 text-white border-indigo-300/50 backdrop-blur-md hover:bg-indigo-500/40",
        iconBadgeCls: "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xs",
        dotCls: "bg-indigo-500",
        pingCls: "bg-indigo-400",
        statusTextSolid: "text-indigo-700",
        statusTextHero: "text-indigo-200",
        mobileCls: "bg-indigo-50 border-indigo-200/90 text-indigo-950",
      };
    case "delivered":
      return {
        label: "Livrată",
        icon: CheckCircle2,
        pulse: false,
        solidCls:
          "bg-emerald-50/95 text-emerald-950 border-emerald-200/90 hover:bg-emerald-100/90 hover:border-emerald-300 shadow-[0_6px_18px_-8px_rgba(16,185,129,0.38)]",
        heroCls:
          "bg-emerald-500/25 text-white border-emerald-300/50 backdrop-blur-md hover:bg-emerald-500/35",
        iconBadgeCls: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs",
        dotCls: "bg-emerald-500",
        pingCls: "bg-emerald-400",
        statusTextSolid: "text-emerald-700",
        statusTextHero: "text-emerald-200",
        mobileCls: "bg-emerald-50 border-emerald-200/90 text-emerald-950",
      };
    case "new":
    default:
      return {
        label: "Recepționată",
        icon: Clock,
        pulse: true,
        solidCls:
          "bg-sky-50/95 text-sky-950 border-sky-200/90 hover:bg-sky-100/90 hover:border-sky-300 shadow-[0_6px_18px_-8px_rgba(14,165,233,0.4)]",
        heroCls:
          "bg-sky-500/25 text-white border-sky-300/50 backdrop-blur-md hover:bg-sky-500/35",
        iconBadgeCls: "bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-xs",
        dotCls: "bg-sky-500",
        pingCls: "bg-sky-400",
        statusTextSolid: "text-sky-700",
        statusTextHero: "text-sky-200",
        mobileCls: "bg-sky-50 border-sky-200/90 text-sky-950",
      };
  }
}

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

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      if (acctRef.current && !acctRef.current.contains(e.target as Node)) {
        setAcctOpen(false);
      }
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

  const userInitials = (() => {
    const fn = (currentUser?.first_name || "").trim();
    const ln = (currentUser?.last_name || "").trim();
    if (fn && ln) return `${fn[0]}${ln[0]}`.toUpperCase();
    if (fn) return fn.slice(0, 2).toUpperCase();
    return "";
  })();

  const orderTheme = activeOrder ? getOrderPillTheme(activeOrder.status) : null;
  const OrderIcon = orderTheme?.icon || Clock;

  return (
    <>
      {/* ── HEADER — fixat sus ── */}
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ${
          solid
            ? "bg-white/95 backdrop-blur-xl border-slate-200/80 shadow-[0_6px_28px_rgba(13,44,92,0.06)]"
            : "bg-gradient-to-b from-slate-950/35 to-transparent border-transparent"
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] transition-opacity duration-300 ${
            solid
              ? "opacity-100 bg-gradient-to-r from-[#0d2c5c] via-indigo-500 to-sky-400"
              : "opacity-0"
          }`}
        />

        <div className="max-w-[1360px] mx-auto h-[68px] sm:h-20 px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
          {/* LOGO */}
          <Link
            to="/"
            className="flex flex-col items-center gap-0.5 group shrink-0 no-underline"
            aria-label="Hotel Radu"
          >
            <span
              className={`text-[10px] tracking-[0.32em] leading-none transition-colors ${
                solid ? "text-amber-500" : "text-amber-300"
              }`}
              aria-label="3 stele"
            >
              ★ ★ ★
            </span>
            <span
              className={`font-['Cormorant_Garamond',serif] text-[22px] font-bold leading-none tracking-wide transition-colors duration-300 group-hover:opacity-80 ${
                solid
                  ? "text-[#0d2c5c]"
                  : "text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.45)]"
              }`}
            >
              HOTEL RADU
            </span>
            <span
              className={`text-[9px] font-bold tracking-[0.26em] uppercase mt-px transition-colors duration-300 ${
                solid ? "text-slate-400" : "text-white/75"
              }`}
            >
              HOTEL · MAMAIA
            </span>
          </Link>

          {/* NAV LINKS */}
          <nav
            className={`hidden lg:flex items-center gap-1 rounded-2xl p-1 transition-all duration-300 ${
              solid
                ? "bg-slate-100/80 border border-slate-200/70"
                : "bg-white/10 border border-white/15 backdrop-blur-md"
            }`}
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-xl text-[13.5px] font-semibold transition-all duration-200 no-underline ${
                    isActive
                      ? solid
                        ? "bg-white text-[#0d2c5c] font-bold shadow-xs"
                        : "bg-white text-[#0d2c5c] font-bold shadow-sm"
                      : solid
                        ? "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                        : "text-white/90 hover:text-white hover:bg-white/15"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* TOOLS + CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* ACTIVE ROOM SERVICE ORDER INDICATOR — COLORAT DINAMIC DUPĂ STARE */}
            {activeOrder && orderTheme && (
              <Link
                to={`/comanda/${activeOrder.order_code}`}
                className={`group hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-[12px] font-semibold transition-all duration-300 hover:-translate-y-0.5 no-underline ${
                  solid ? orderTheme.solidCls : orderTheme.heroCls
                }`}
                title={`Urmărește comanda Room Service #${activeOrder.order_code} (${orderTheme.label})`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${orderTheme.iconBadgeCls}`}
                >
                  <OrderIcon size={13.5} />
                </span>
                <span className="flex items-center gap-1.5 whitespace-nowrap !font-['Plus_Jakarta_Sans',sans-serif]">
                  <span className="relative flex h-2 w-2 shrink-0">
                    {orderTheme.pulse && (
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${orderTheme.pingCls}`}
                      />
                    )}
                    <span
                      className={`relative inline-flex rounded-full h-2 w-2 ${orderTheme.dotCls}`}
                    />
                  </span>
                  <span className={solid ? "text-slate-600 font-semibold" : "text-white/85 font-semibold"}>
                    Comandă
                  </span>
                  <span className={solid ? "text-slate-300" : "text-white/40"}>·</span>
                  <span
                    className={`font-extrabold ${
                      solid ? orderTheme.statusTextSolid : orderTheme.statusTextHero
                    }`}
                  >
                    {orderTheme.label}
                  </span>
                </span>
                <ChevronRight
                  size={13}
                  className={`transition-transform duration-200 group-hover:translate-x-0.5 ${
                    solid ? "text-slate-400" : "text-white/70"
                  }`}
                />
              </Link>
            )}

            {/* LANG SELECTOR */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() => {
                  setLangOpen((v) => !v);
                  setAcctOpen(false);
                  setMobileOpen(false);
                }}
                aria-haspopup="true"
                aria-expanded={langOpen}
                aria-label="Schimbă limba"
                className={`inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                  solid
                    ? langOpen
                      ? "bg-white border-indigo-300 text-slate-900 shadow-xs"
                      : "bg-slate-50/80 border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:border-slate-300"
                    : langOpen
                      ? "bg-white/20 border-white/50 text-white"
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md"
                }`}
              >
                <img
                  src={activeLang.flagUrl}
                  alt="flag"
                  className="w-5 h-3.5 object-cover rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)]"
                />
                <span className="text-[12.5px] font-bold tracking-wide">
                  {lang}
                </span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 opacity-75 ${
                    langOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {langOpen && (
                <ul
                  role="menu"
                  className="absolute top-[calc(100%+10px)] right-0 bg-white border border-slate-200/90 rounded-2xl shadow-[0_16px_44px_rgba(13,44,92,0.14)] p-1.5 min-w-[164px] z-[200]"
                >
                  {LANGS.map((l) => (
                    <li
                      key={l.code}
                      role="menuitem"
                      onClick={() => changeLanguage(l.code)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-colors duration-150 ${
                        l.code === lang
                          ? "bg-indigo-50 text-indigo-700 font-bold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <img
                        src={l.flagUrl}
                        alt={`${l.code} flag`}
                        className="w-5 h-3.5 object-cover rounded-[2px]"
                      />
                      <span className="text-[11px] font-extrabold tracking-wide min-w-[26px]">
                        {l.code}
                      </span>
                      <span className="text-[13px]">{l.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* ACCOUNT SELECTOR */}
            <div className="relative" ref={acctRef}>
              <button
                type="button"
                onClick={() => {
                  setAcctOpen((v) => !v);
                  setLangOpen(false);
                  setMobileOpen(false);
                }}
                aria-haspopup="true"
                aria-expanded={acctOpen}
                aria-label="Cont utilizator"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer ${
                  solid
                    ? acctOpen
                      ? "bg-indigo-50 border-indigo-300 text-indigo-700 shadow-xs"
                      : "bg-slate-50/80 border-slate-200/80 text-slate-700 hover:bg-indigo-50/60 hover:border-indigo-200 hover:text-indigo-700"
                    : acctOpen
                      ? "bg-white/25 border-white/50 text-white"
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md"
                }`}
              >
                {isAuthenticated && userInitials ? (
                  <span className="text-[12px] font-extrabold tracking-tight">
                    {userInitials}
                  </span>
                ) : (
                  <CircleUser size={20} strokeWidth={1.75} />
                )}
              </button>

              {acctOpen && (
                <div
                  role="menu"
                  className="absolute top-[calc(100%+10px)] right-0 bg-white border border-slate-200/90 rounded-2xl shadow-[0_18px_48px_rgba(13,44,92,0.16)] p-4 min-w-[256px] flex flex-col gap-2 z-[200]"
                >
                  {isAuthenticated ? (
                    <>
                      <div className="pb-2.5 mb-1 border-b border-slate-100">
                        <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 m-0">
                          {`Salut, ${currentUser?.first_name || "Oaspete"}`}
                        </p>
                        {currentUser?.email && (
                          <p className="text-[11.5px] text-slate-400 truncate mt-0.5 m-0">
                            {currentUser.email}
                          </p>
                        )}
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setAcctOpen(false)}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[12.5px] font-bold bg-[#0d2c5c] text-white hover:bg-[#133b78] transition-colors no-underline"
                      >
                        <User size={14} className="text-sky-300" />
                        Vezi profilul
                      </Link>
                      {staffPortalLink && (
                        <Link
                          to={staffPortalLink.to}
                          onClick={() => setAcctOpen(false)}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[12.5px] font-bold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs no-underline"
                        >
                          <Shield size={14} />
                          {staffPortalLink.label}
                        </Link>
                      )}
                      {(staffRole === "menajera" || staffRole === "manajera") && (
                        <Link
                          to="/admin?tab=housekeeping"
                          onClick={() => setAcctOpen(false)}
                          className="flex items-center justify-center px-4 py-2.5 rounded-xl text-[12.5px] font-bold border border-indigo-200 bg-indigo-50/70 text-[#0d2c5c] hover:bg-indigo-100/80 transition-colors no-underline"
                        >
                          Panou Operațional
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[12.5px] font-bold text-slate-600 border border-slate-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer mt-0.5"
                      >
                        <LogOut size={14} /> Deloghează-te
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 m-0">
                        Bun venit la Hotel Radu
                      </p>
                      <p className="text-[12.5px] text-slate-500 leading-relaxed m-0 mb-1">
                        Intră în cont pentru a-ți gestiona rezervările.
                      </p>
                      <Link
                        to="/login"
                        onClick={() => setAcctOpen(false)}
                        className="flex items-center justify-center px-4 py-2.5 rounded-xl text-[12.5px] font-bold bg-[#0d2c5c] text-white hover:bg-[#133b78] transition-colors no-underline"
                      >
                        Intră în cont
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAcctOpen(false)}
                        className="flex items-center justify-center px-4 py-2.5 rounded-xl text-[12.5px] font-bold text-slate-700 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-[#0d2c5c] transition-colors no-underline"
                      >
                        Creează cont nou
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* CTA BUTTON */}
            <Link
              to="/camere"
              className={`group relative hidden sm:inline-flex items-center justify-center gap-2 overflow-hidden h-10 px-4 lg:px-5 text-[12.5px] font-bold tracking-wide rounded-xl transition-all duration-200 hover:-translate-y-0.5 no-underline ${
                solid
                  ? "bg-[#0d2c5c] text-white hover:bg-[#133b78] shadow-[0_6px_18px_-4px_rgba(13,44,92,0.38)]"
                  : "bg-white text-[#0d2c5c] hover:bg-slate-50 shadow-[0_8px_24px_rgba(0,0,0,0.2)]"
              }`}
            >
              <CalendarCheck size={14} className={solid ? "text-sky-300" : "text-indigo-600"} />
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
              className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                solid
                  ? "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* MOBILE PANEL */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-[0_18px_40px_-24px_rgba(13,44,92,0.35)]">
            {activeOrder && orderTheme && (
              <Link
                to={`/comanda/${activeOrder.order_code}`}
                onClick={() => setMobileOpen(false)}
                className={`mb-3 flex items-center justify-between p-3 rounded-2xl border text-xs font-bold no-underline ${orderTheme.mobileCls}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`flex h-7 w-7 items-center justify-center rounded-full ${orderTheme.iconBadgeCls}`}>
                    <OrderIcon size={14} />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[11px] opacity-75">Comandă #{activeOrder.order_code}</span>
                    <span className={`text-[12.5px] font-extrabold ${orderTheme.statusTextSolid}`}>
                      {orderTheme.label}
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                  Urmărește <ChevronRight size={14} />
                </span>
              </Link>
            )}
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-3 text-[14.5px] font-semibold no-underline transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-[#0d2c5c] font-bold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <Link
              to="/camere"
              onClick={() => setMobileOpen(false)}
              className="mt-4 flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-[13px] font-bold transition-all shadow-sm bg-[#0d2c5c] text-white hover:bg-[#133b78] no-underline"
            >
              <CalendarCheck size={15} className="text-sky-300" />
              Rezervă Acum
            </Link>
          </div>
        )}
      </header>
    </>
  );
}
