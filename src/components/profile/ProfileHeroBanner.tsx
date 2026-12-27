import { motion, useReducedMotion } from "framer-motion";
import { Camera, Crown, MapPin, ShieldCheck } from "lucide-react";
import WaveDivider from "../WaveDivider";
import { getInitials } from "../../types/profile";

interface ProfileHeroBannerProps {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  vipTier?: string;
  points?: number;
  multiplier?: number;
  staysCount?: number;
  balanceDue?: number | null;
  onAvatarClick?: () => void;
}

function fmtBalance(amount: number): string {
  return `${amount.toLocaleString("ro-RO", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} RON`;
}

export default function ProfileHeroBanner({
  fullName,
  email,
  avatarUrl,
  vipTier = "Bronze",
  points = 0,
  multiplier = 1,
  staysCount = 0,
  balanceDue = null,
  onAvatarClick,
}: ProfileHeroBannerProps) {
  const reduced = useReducedMotion();
  const resolvedBalance = typeof balanceDue === "number" ? balanceDue : 0;
  const hasDebt = resolvedBalance > 0;

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#071834] via-[#0b2348] to-[#0f3366] pt-28 pb-20 sm:pt-32 sm:pb-24">
      {/* Vivid coastal azure aura & subtle nautical contour curves */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-36 right-[-4%] h-[460px] w-[460px] rounded-full bg-[#0284c7]/28 blur-[135px]" />
        <div className="absolute -bottom-24 left-[-6%] h-[340px] w-[340px] rounded-full bg-[#38bdf8]/18 blur-[120px]" />
        <svg
          viewBox="0 0 1440 320"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.16]"
        >
          <path
            d="M-60 215 C240 120, 520 275, 860 160 C1100 85, 1300 155, 1500 95"
            stroke="#38bdf8"
            strokeWidth="1.3"
          />
          <path
            d="M-40 265 C270 175, 570 295, 910 205 C1150 135, 1320 190, 1500 135"
            stroke="#7dd3fc"
            strokeWidth="0.95"
            strokeDasharray="5 8"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          {/* Left: High-contrast guest identity */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-5"
          >
            <div className="relative shrink-0">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#1d4ed8] p-[2.5px] shadow-[0_14px_34px_-8px_rgba(56,189,248,0.5)] sm:h-[88px] sm:w-[88px]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0a2146] text-[24px] font-bold tracking-tight text-white ring-2 ring-[#071834]">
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
                  className="absolute right-0 bottom-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#071834] bg-[#0284c7] text-white shadow-md transition hover:bg-[#38bdf8] hover:text-[#071834]"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-100">
                <span className="inline-flex items-center gap-1.5 font-semibold text-sky-300">
                  <Crown className="h-3.5 w-3.5" />
                  Privilège {vipTier} · {multiplier}×
                </span>
                <span className="text-white/30">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Cont verificat
                </span>
                <span className="hidden text-white/30 sm:inline">·</span>
                <span className="hidden items-center gap-1 font-medium text-sky-100/90 sm:inline-flex">
                  <MapPin className="h-3.5 w-3.5 text-sky-300" />
                  Eforie Nord
                </span>
              </div>

              <h1 className="m-0 truncate text-[clamp(1.85rem,3.1vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
                {fullName}
              </h1>
              <p className="m-0 mt-1 truncate text-[14.5px] font-medium text-sky-100/90">
                {email}
              </p>
            </div>
          </motion.div>

          {/* Right: Crisp high-contrast minimalist metrics */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-end gap-7 border-t border-white/15 pt-5 md:border-t-0 md:pt-0 sm:gap-9"
          >
            <div>
              <span className="block text-xs font-medium text-sky-200">
                Sejururi
              </span>
              <span className="mt-1 block text-2xl font-bold tracking-tight text-white tabular-nums sm:text-[28px]">
                {staysCount}
              </span>
            </div>

            <div className="border-l border-white/18 pl-7 sm:pl-9">
              <span className="block text-xs font-medium text-sky-200">
                Puncte VIP
              </span>
              <span className="mt-1 block text-2xl font-bold tracking-tight text-sky-300 tabular-nums sm:text-[28px]">
                {points.toLocaleString("ro-RO")}
              </span>
            </div>

            <div className="border-l border-white/18 pl-7 sm:pl-9">
              <span className="flex items-center gap-1.5 text-xs font-medium text-sky-200">
                <span
                  className={`h-2 w-2 rounded-full ${
                    hasDebt ? "bg-rose-400" : "bg-emerald-400"
                  }`}
                />
                Sold cont
              </span>
              <span
                className={`mt-1 block text-2xl font-bold tracking-tight tabular-nums sm:text-[28px] whitespace-nowrap ${
                  hasDebt ? "text-rose-200" : "text-emerald-300"
                }`}
              >
                {fmtBalance(resolvedBalance)}
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
