import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  Camera,
  Compass,
  Crown,
  MapPin,
  Sparkles,
} from "lucide-react";
import WaveDivider from "../WaveDivider";
import { getInitials, type TabKey } from "../../types/profile";

interface ProfileHeroBannerProps {
  firstName?: string;
  fullName: string;
  email: string;
  phone?: string | null;
  memberId?: string;
  avatarUrl?: string | null;
  vipTier?: string;
  points?: number;
  multiplier?: number;
  tierProgressPercent?: number;
  nextTier?: string | null;
  staysCount?: number;
  activeStaysCount?: number;
  balanceDue?: number | null;
  onAvatarClick?: () => void;
  onSelectTab?: (tab: TabKey) => void;
}

function fmtBalance(amount: number): string {
  return `${amount.toLocaleString("ro-RO", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} RON`;
}

function getCoastalGreeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Bună dimineața";
  if (h >= 12 && h < 18) return "Bună ziua";
  return "Bună seara";
}

export default function ProfileHeroBanner({
  fullName,
  email,
  phone,
  memberId,
  avatarUrl,
  vipTier = "Bronze",
  points = 0,
  multiplier = 1,
  tierProgressPercent = 35,
  nextTier = null,
  staysCount = 0,
  activeStaysCount = 0,
  balanceDue = null,
  onAvatarClick,
  onSelectTab,
}: ProfileHeroBannerProps) {
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const resolvedBalance = typeof balanceDue === "number" ? balanceDue : 0;
  const hasDebt = resolvedBalance > 0;

  const clampedProgress = Math.max(8, Math.min(100, tierProgressPercent || 12));
  const ringRadius = 51;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - clampedProgress / 100);

  const miniRingR = 15;
  const miniRingC = 2 * Math.PI * miniRingR;
  const miniRingOffset = miniRingC * (1 - clampedProgress / 100);

  const shortTrace = memberId
    ? `HR-${String(memberId).replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase()}`
    : "HR-EFORIE";

  const handleHeroMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    heroRef.current.style.setProperty("--hx", `${Math.round(e.clientX - rect.left)}px`);
    heroRef.current.style.setProperty("--hy", `${Math.round(e.clientY - rect.top)}px`);
  };

  return (
    <section
      ref={heroRef}
      onPointerMove={handleHeroMove}
      className="group/hero relative overflow-hidden bg-[#051329] pt-32 pb-28 sm:pt-36 sm:pb-32"
    >
      {/* Layer 1: Twilight Black Sea horizon + multi-stop naval depth */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85"
          alt=""
          aria-hidden="true"
          animate={reduced ? undefined : { scale: [1.02, 1.06, 1.02] }}
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
          className="h-full w-full object-cover opacity-22 saturate-[0.75]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#041022]/96 via-[#081c3b]/90 to-[#0c2d5e]/88" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061733] via-transparent to-[#040f21]/80" />
      </div>

      {/* Layer 2: Architectural Bathymetric & Nautical Isolines SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 460"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.34]"
      >
        <defs>
          <linearGradient id="heroBathymetryA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.55" />
            <stop offset="70%" stopColor="#0284c7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="heroBathymetryB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Fine nautical meridian hairlines */}
        <line x1="240" y1="0" x2="240" y2="460" stroke="#7dd3fc" strokeOpacity="0.08" strokeDasharray="3 7" />
        <line x1="720" y1="0" x2="720" y2="460" stroke="#7dd3fc" strokeOpacity="0.08" strokeDasharray="3 7" />
        <line x1="1200" y1="0" x2="1200" y2="460" stroke="#7dd3fc" strokeOpacity="0.08" strokeDasharray="3 7" />
        <line x1="0" y1="138" x2="1440" y2="138" stroke="#7dd3fc" strokeOpacity="0.07" />

        {/* Bathymetric coastal depth curves */}
        <path
          d="M-80 310 C 210 210, 460 370, 760 250 C 1030 142, 1240 270, 1520 190"
          stroke="url(#heroBathymetryA)"
          strokeWidth="1.4"
        />
        <path
          d="M-60 356 C 250 262, 510 405, 820 292 C 1085 194, 1275 312, 1510 238"
          stroke="url(#heroBathymetryB)"
          strokeWidth="1.15"
          strokeDasharray="7 7"
        />
        <path
          d="M-40 185 C 290 105, 580 245, 900 135 C 1140 55, 1310 155, 1500 110"
          stroke="url(#heroBathymetryB)"
          strokeWidth="1"
        />

        {/* Orbital radar arc on right */}
        <circle
          cx="1190"
          cy="210"
          r="195"
          stroke="#38bdf8"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="1190"
          cy="210"
          r="132"
          stroke="#7dd3fc"
          strokeOpacity="0.1"
          strokeWidth="1"
        />
      </svg>

      {/* Layer 3: Cursor-reactive coastal caustic spotlight */}
      {!reduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover/hero:opacity-100"
          style={{
            background:
              "radial-gradient(620px circle at var(--hx, 65%) var(--hy, 40%), rgba(56, 189, 248, 0.14), rgba(2, 132, 199, 0.05) 45%, transparent 72%)",
          }}
        />
      )}

      {/* Ambient coastal azure glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] h-[380px] w-[520px] rounded-full bg-[#0284c7]/25 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-[5%] h-[280px] w-[420px] rounded-full bg-[#38bdf8]/12 blur-[115px]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        {/* Top Architectural Telemetry Strip */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-4 text-[12px] text-sky-200/80"
        >
          <div className="inline-flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 ${
                  reduced ? "" : "animate-ping"
                }`}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-300" />
            </span>
            <span className="font-semibold text-white/90">
              Cont personal de oaspete
            </span>
            <span className="hidden text-white/25 sm:inline">·</span>
            <span className="hidden items-center gap-1 text-sky-200/75 sm:inline-flex">
              <MapPin className="h-3.5 w-3.5 text-sky-300" />
              Hotel Radu · Eforie Nord
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-[11px] text-sky-200/70 md:inline-flex">
              <Compass className="h-3.5 w-3.5 text-sky-300/85" />
              44°03′N · 28°38′E
            </span>
            <span className="rounded-full border border-sky-300/25 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-200 backdrop-blur-md">
              {shortTrace}
            </span>
          </div>
        </motion.div>

        {/* Main 12-Col Architectural Bento Hero Grid */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left 7 Cols: Orbital Avatar Medallion + Editorial Guest Dossier */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6 lg:col-span-7"
          >
            {/* Sculptural Orbital Avatar Medallion with Live VIP Tier Arc */}
            <div className="relative h-[104px] w-[104px] shrink-0 sm:h-[114px] sm:w-[114px]">
              <svg
                aria-hidden="true"
                viewBox="0 0 114 114"
                className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              >
                <defs>
                  <linearGradient id="avatarOrbitalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7dd3fc" />
                    <stop offset="55%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                </defs>
                {/* Outer compass ticks ring */}
                <circle
                  cx="57"
                  cy="57"
                  r="55"
                  fill="none"
                  stroke="rgba(125,211,252,0.16)"
                  strokeWidth="1"
                  strokeDasharray="2 6"
                />
                {/* Base orbital track */}
                <circle
                  cx="57"
                  cy="57"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="2.8"
                />
                {/* Active VIP tier progress arc */}
                <motion.circle
                  cx="57"
                  cy="57"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#avatarOrbitalGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={reduced ? false : { strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>

              {/* Inner Avatar Core */}
              <div className="absolute inset-[10px] overflow-hidden rounded-full border border-sky-300/35 bg-gradient-to-br from-[#0f2d5c] via-[#0a2146] to-[#081c3b] shadow-[0_16px_36px_-10px_rgba(2,132,199,0.5)]">
                <div className="flex h-full w-full items-center justify-center text-[27px] font-bold tracking-tight text-white">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(fullName)
                  )}
                </div>
              </div>

              {onAvatarClick && (
                <button
                  type="button"
                  onClick={onAvatarClick}
                  title="Schimbă fotografia de profil"
                  className="absolute right-0.5 bottom-0.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-[#06162f] bg-gradient-to-br from-[#38bdf8] to-[#0284c7] text-white shadow-[0_8px_18px_rgba(2,132,199,0.55)] transition-transform hover:scale-105"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Guest Editorial Stack */}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-gradient-to-r from-sky-400/18 to-sky-500/8 px-3 py-1 text-[12px] font-semibold text-sky-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md">
                  <Crown className="h-3.5 w-3.5 text-sky-300" />
                  <span>
                    Privilège {vipTier} · {multiplier}× puncte
                  </span>
                </span>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-200 backdrop-blur-md">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Cont verificat</span>
                </span>
              </div>

              <p className="m-0 mt-3 text-[13px] font-medium text-sky-200/80">
                {getCoastalGreeting()},
              </p>

              <h1 className="m-0 mt-0.5 truncate text-[clamp(1.95rem,3.6vw,2.95rem)] font-bold leading-[1.08] tracking-[-0.035em] text-white">
                {fullName}
              </h1>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-sky-100/75">
                <span className="truncate">{email}</span>
                {phone && (
                  <>
                    <span className="text-white/25">·</span>
                    <span className="font-mono text-[12.5px] text-sky-200/85">
                      {phone}
                    </span>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right 5 Cols: 3-Tile Sculpted Frosted-Glass Telemetry Matrix */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5"
          >
            {/* Tile 1: Sejururi */}
            <button
              type="button"
              onClick={() => onSelectTab?.("reservations")}
              className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-white/[0.14] bg-gradient-to-b from-white/[0.1] to-white/[0.035] p-4 text-left backdrop-blur-xl shadow-[0_20px_42px_-18px_rgba(3,10,24,0.7),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:-translate-y-0.5 hover:border-sky-300/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-sky-200/85">
                  Sejururi
                </span>
                {/* Mini coastal bar sparkline */}
                <svg width="26" height="14" viewBox="0 0 26 14" fill="none" aria-hidden="true">
                  <rect x="1" y="7" width="3.5" height="6" rx="1.5" fill="#7dd3fc" fillOpacity="0.45" />
                  <rect x="6.5" y="4" width="3.5" height="9" rx="1.5" fill="#7dd3fc" fillOpacity="0.65" />
                  <rect x="12" y="6" width="3.5" height="7" rx="1.5" fill="#38bdf8" fillOpacity="0.8" />
                  <rect x="17.5" y="1.5" width="3.5" height="11.5" rx="1.5" fill="#38bdf8" />
                </svg>
              </div>

              <div className="mt-3">
                <span className="block text-[28px] font-bold leading-none tracking-[-0.03em] text-white tabular-nums">
                  {staysCount}
                </span>
                <span className="mt-1.5 block text-[11px] font-medium text-sky-200/75">
                  {activeStaysCount > 0
                    ? `${activeStaysCount} ${activeStaysCount === 1 ? "sejur activ" : "sejururi active"}`
                    : "Istoric verificat"}
                </span>
              </div>
            </button>

            {/* Tile 2: Puncte VIP with Radial Mini Gauge */}
            <button
              type="button"
              onClick={() => onSelectTab?.("overview")}
              className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border border-white/[0.14] bg-gradient-to-b from-white/[0.1] to-white/[0.035] p-4 text-left backdrop-blur-xl shadow-[0_20px_42px_-18px_rgba(3,10,24,0.7),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:-translate-y-0.5 hover:border-sky-300/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-sky-200/85">
                  Puncte VIP
                </span>
                <div className="relative flex h-8 w-8 items-center justify-center">
                  <svg viewBox="0 0 36 36" className="h-8 w-8 -rotate-90" aria-hidden="true">
                    <circle
                      cx="18"
                      cy="18"
                      r={miniRingR}
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="2.8"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r={miniRingR}
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeDasharray={miniRingC}
                      strokeDashoffset={miniRingOffset}
                    />
                  </svg>
                  <Sparkles className="absolute h-3 w-3 text-sky-300" />
                </div>
              </div>

              <div className="mt-2">
                <span className="block text-[28px] font-bold leading-none tracking-[-0.03em] text-sky-300 tabular-nums">
                  {points.toLocaleString("ro-RO")}
                </span>
                <span className="mt-1.5 block truncate text-[11px] font-medium text-sky-200/75">
                  {nextTier ? `${clampedProgress}% spre ${nextTier}` : "Nivel maxim atins"}
                </span>
              </div>
            </button>

            {/* Tile 3: Sold cont live */}
            <button
              type="button"
              onClick={() => onSelectTab?.("overview")}
              className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border p-4 text-left backdrop-blur-xl shadow-[0_20px_42px_-18px_rgba(3,10,24,0.7),inset_0_1px_0_rgba(255,255,255,0.2)] transition-all hover:-translate-y-0.5 ${
                hasDebt
                  ? "border-rose-300/30 bg-gradient-to-b from-rose-400/[0.14] to-white/[0.04] hover:border-rose-300/55"
                  : "border-emerald-300/25 bg-gradient-to-b from-emerald-400/[0.11] to-white/[0.035] hover:border-emerald-300/45"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-sky-200/85">
                  Sold cont
                </span>
                <span className="relative flex h-2.5 w-2.5">
                  {!reduced && (
                    <span
                      className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                        hasDebt ? "bg-rose-400" : "bg-emerald-400"
                      }`}
                    />
                  )}
                  <span
                    className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                      hasDebt ? "bg-rose-300" : "bg-emerald-300"
                    }`}
                  />
                </span>
              </div>

              <div className="mt-3">
                <span
                  className={`block whitespace-nowrap text-[24px] font-bold leading-none tracking-[-0.03em] tabular-nums xl:text-[26px] ${
                    hasDebt ? "text-rose-200" : "text-emerald-300"
                  }`}
                >
                  {fmtBalance(resolvedBalance)}
                </span>
                <span className="mt-1.5 block text-[11px] font-medium text-sky-200/80">
                  {hasDebt ? "Sume rămase de achitat" : "Achitat integral · la zi"}
                </span>
              </div>
            </button>
          </motion.div>
        </div>
      </div>

      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
