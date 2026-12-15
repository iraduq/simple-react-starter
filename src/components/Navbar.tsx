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
          "bg-white border-orange-200/90 text-slate-700 hover:border-orange-300 hover:bg-orange-50/50 shadow-[0_2px_10px_-4px_rgba(249,115,22,0.28)]",
        heroCls:
          "bg-white/12 border-orange-300/35 text-white backdrop-blur-md hover:bg-white/18 hover:border-orange-300/55",
        iconSolidCls: "text-orange-600",
        iconHeroCls: "text-orange-300",
        chipCls: "bg-orange-500 text-white",
        mobileCls: "bg-orange-50/80 border-orange-200/90 text-orange-950",
        mobileIconCls: "bg-orange-500 text-white",
        mobileStatusCls: "text-orange-700",
      };
    case "delivering":
      return {
        label: "Pe drum",
        icon: Bike,
        pulse: true,
        solidCls:
          "bg-white border-indigo-200/90 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 shadow-[0_2px_10px_-4px_rgba(79,70,229,0.26)]",
        heroCls:
          "bg-white/12 border-indigo-300/40 text-white backdrop-blur-md hover:bg-white/18 hover:border-indigo-300/60",
        iconSolidCls: "text-indigo-600",
        iconHeroCls: "text-indigo-300",
        chipCls: "bg-indigo-500 text-white",
        mobileCls: "bg-indigo-50/80 border-indigo-200/90 text-indigo-950",
        mobileIconCls: "bg-indigo-600 text-white",
        mobileStatusCls: "text-indigo-700",
      };
    case "delivered":
      return {
        label: "Livrată",
        icon: CheckCircle2,
        pulse: false,
        solidCls:
          "bg-white border-emerald-200/90 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50 shadow-[0_2px_10px_-4px_rgba(16,185,129,0.25)]",
        heroCls:
          "bg-white/12 border-emerald-300/40 text-white backdrop-blur-md hover:bg-white/18 hover:border-emerald-300/60",
        iconSolidCls: "text-emerald-600",
        iconHeroCls: "text-emerald-300",
        chipCls: "bg-emerald-500 text-white",
        mobileCls: "bg-emerald-50/80 border-emerald-200/90 text-emerald-950",
        mobileIconCls: "bg-emerald-600 text-white",
        mobileStatusCls: "text-emerald-700",
      };
    case "new":
    default:
      return {
        label: "Recepționată",
        icon: Clock,
        pulse: true,
        solidCls:
          "bg-white border-sky-200/90 text-slate-700 hover:border-sky-300 hover:bg-sky-50/50 shadow-[0_2px_10px_-4px_rgba(14,165,233,0.25)]",
        heroCls:
          "bg-white/12 border-sky-300/40 text-white backdrop-blur-md hover:bg-white/18 hover:border-sky-300/60",
        iconSolidCls: "text-sky-600",
        iconHeroCls: "text-sky-300",
        chipCls: "bg-sky-500 text-white",
        mobileCls: "bg-sky-50/80 border-sky-200/90 text-sky-950",
        mobileIconCls: "bg-sky-600 text-white",
        mobileStatusCls: "text-sky-700",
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
  const [brokenAvatarUrl, setBrokenAvatarUrl] = useState<string | null>(null);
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
      if (savedLang && (savedLang === "RO" || savedLang === "EN" || savedLang === "DE")) {
        setLang(savedLang);
      }
    }
  }, []);

  const changeLanguage = (code: string) => {
    setLangOpen(false);
    const targetLang = code.toLowerCase();
    const canPersist = hasCookieConsent("preferences");
    const host = window.location.hostname;
    const parts = host.split(".");
    const domainVariants = new Set<string>([host, `.${host}`]);
    if (parts.length >= 2) {
      domainVariants.add(`.${parts.slice(-2).join(".")}`);
    }

    if (canPersist) {
      try {
        localStorage.setItem(PREF_LANG_KEY, code.toUpperCase());
      } catch {
        // ignore storage errors
      }
    }

    if (targetLang === "ro") {
      document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      for (const domain of domainVariants) {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain}`;
      }
    } else {
      const maxAge = canPersist ? "; max-age=2592000" : "";
      document.cookie = `googtrans=/ro/${targetLang}; path=/${maxAge}`;
      document.cookie = `googtrans=/ro/${targetLang}; path=/; domain=${host}${maxAge}`;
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

  const userAvatar =
    currentUser?.avatar_url && currentUser.avatar_url !== brokenAvatarUrl
      ? currentUser.avatar_url
      : null;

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
              translate="no"
              className={`notranslate !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-semibold leading-none tracking-[0.2em] uppercase transition-colors duration-300 group-hover:opacity-80 ${
                solid
                  ? "text-[#132f57]"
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

          {/* NAV LINKS — butoane simple, aerisite */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 rounded-lg text-[14px] transition-colors duration-200 no-underline ${
                    isActive
                      ? solid
                        ? "text-[#0d2c5c] font-bold"
                        : "text-white font-semibold"
                      : solid
                        ? "text-slate-600 font-medium hover:text-[#0d2c5c] hover:bg-slate-100/70"
                        : "text-white/80 font-medium hover:text-white hover:bg-white/10"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-3.5 right-3.5 bottom-0.5 h-[2px] rounded-full ${
                          solid ? "bg-[#0d2c5c]" : "bg-white"
                        }`}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* TOOLS + CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* ACTIVE ROOM SERVICE ORDER INDICATOR — COLORAT DINAMIC DUPĂ STARE */}
            {activeOrder && orderTheme && (
              <Link
                to={`/comanda/${activeOrder.order_code}`}
                className={`group hidden sm:inline-flex items-center gap-2 h-10 pl-3 pr-2.5 rounded-xl border text-[12.5px] transition-all duration-200 hover:-translate-y-0.5 no-underline ${
                  solid ? orderTheme.solidCls : orderTheme.heroCls
                }`}
                title={`Urmărește comanda Room Service #${activeOrder.order_code} (${orderTheme.label})`}
              >
                <OrderIcon
                  size={15}
                  className={`shrink-0 ${solid ? orderTheme.iconSolidCls : orderTheme.iconHeroCls}`}
                />
                <span
                  className={`whitespace-nowrap !font-['Plus_Jakarta_Sans',sans-serif] font-semibold ${
                    solid ? "text-slate-700" : "text-white/95"
                  }`}
                >
                  Comandă
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-bold tracking-tight whitespace-nowrap ${orderTheme.chipCls}`}
                >
                  {orderTheme.pulse && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white/95 animate-pulse" />
                  )}
                  {orderTheme.label}
                </span>
                <ChevronRight
                  size={13.5}
                  className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    solid ? "text-slate-400" : "text-white/65"
                  }`}
                />
              </Link>
            )}

            {/* LANG SELECTOR */}
            <div className="relative notranslate" translate="no" ref={langRef}>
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
                className={`inline-flex h-10 items-center justify-center rounded-xl border transition-all duration-200 cursor-pointer ${
                  isAuthenticated
                    ? "gap-1.5 pl-1.5 pr-2.5"
                    : "w-10"
                } ${
                  solid
                    ? acctOpen
                      ? "bg-white border-sky-300 text-[#0f2950] shadow-xs ring-2 ring-sky-500/15"
                      : "bg-slate-50/80 border-slate-200/80 text-slate-700 hover:bg-white hover:border-sky-300 hover:text-[#0f2950] shadow-[0_1px_2px_rgba(15,41,80,0.04)]"
                    : acctOpen
                      ? "bg-white/22 border-white/50 text-white"
                      : "bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-md"
                }`}
              >
                {isAuthenticated ? (
                  <>
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt=""
                        onError={() => setBrokenAvatarUrl(userAvatar)}
                        className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10 shrink-0"
                      />
                    ) : (
                      <span
                        translate="no"
                        className={`notranslate flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-tight leading-none ${
                          solid
                            ? "bg-gradient-to-br from-[#0f2950] via-[#133466] to-[#0284c7] text-white shadow-[0_4px_10px_-3px_rgba(2,132,199,0.55)]"
                            : "bg-white/22 text-white ring-1 ring-white/35"
                        }`}
                      >
                        {userInitials || <User size={13.5} strokeWidth={2.2} />}
                      </span>
                    )}
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-200 opacity-70 ${
                        acctOpen ? "rotate-180" : ""
                      }`}
                    />
                  </>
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
                          Salut,{" "}
                          <span translate="no" className="notranslate">
                            {currentUser?.first_name || "Oaspete"}
                          </span>
                        </p>
                        {currentUser?.email && (
                          <p
                            translate="no"
                            className="notranslate text-[11.5px] text-slate-400 truncate mt-0.5 m-0"
                          >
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

        {/* MOBILE PANEL + BACKDROP */}
        {mobileOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-x-0 top-[72px] bottom-0 bg-[#041024]/45 backdrop-blur-[2px] z-40"
            />
            <div className="lg:hidden relative z-50 border-t border-slate-100 bg-white px-4 pb-5 pt-3.5 shadow-[0_24px_48px_-16px_rgba(8,28,59,0.35)]">
              {activeOrder && orderTheme && (
                <Link
                  to={`/comanda/${activeOrder.order_code}`}
                  onClick={() => setMobileOpen(false)}
                  className={`mb-3 flex items-center justify-between p-3 rounded-2xl border text-xs font-bold no-underline ${orderTheme.mobileCls}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${orderTheme.mobileIconCls}`}>
                      <OrderIcon size={14} />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-[11px] opacity-75">Comandă #{activeOrder.order_code}</span>
                      <span className={`text-[12.5px] font-extrabold ${orderTheme.mobileStatusCls}`}>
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
                {[
                  ...NAV_ITEMS,
                  { to: "/facilitati", label: "Facilități", end: false },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-4 py-3 text-[14.5px] font-semibold no-underline transition-colors ${
                        isActive
                          ? "bg-sky-50 text-[#081c3b] font-bold border border-sky-200/80"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#081c3b] border border-transparent"
                      }`
                    }
                  >
                    <span>{item.label}</span>
                    <ChevronRight size={15} className="text-slate-400" />
                  </NavLink>
                ))}
              </nav>
              <Link
                to="/camere"
                onClick={() => setMobileOpen(false)}
                className="mt-4 flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[13px] font-bold tracking-[0.03em] transition-all shadow-[0_12px_26px_-10px_rgba(2,132,199,0.5)] text-white no-underline active:scale-[0.98]"
                style={{
                  background:
                    "linear-gradient(135deg, #0b2247 0%, #15407d 56%, #0284c7 100%)",
                }}
              >
                <CalendarCheck size={15} className="text-sky-200" />
                Rezervă Acum
              </Link>
            </div>
          </>
        )}
      </header>
    </>
  );
}
