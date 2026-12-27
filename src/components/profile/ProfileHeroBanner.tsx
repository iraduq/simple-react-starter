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
    <section className="relative w-full overflow-hidden bg-[#081c3b] pt-28 pb-20 sm:pt-32 sm:pb-24">
      {/* Subtle atmospheric coastal azure glow & fine nautical contour lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 right-[-5%] h-[420px] w-[420px] rounded-full bg-[#0284c7]/24 blur-[135px]" />
        <div className="absolute -bottom-28 left-[-8%] h-[320px] w-[320px] rounded-full bg-[#38bdf8]/14 blur-[120px]" />
        <svg
          viewBox="0 0 1440 320"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.13]"
        >
          <path
            d="M-60 210 C240 120, 520 270, 860 160 C1100 85, 1300 155, 1500 95"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <path
            d="M-40 260 C270 175, 570 295, 910 205 C1150 135, 1320 190, 1500 135"
            stroke="#7dd3fc"
            strokeWidth="0.85"
            strokeDasharray="4 8"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          {/* Left: Tactile guest identity cluster */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-5"
          >
            <div className="relative shrink-0">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#133466] p-[2.5px] shadow-[0_14px_34px_-10px_rgba(2,132,199,0.55)] sm:h-[88px] sm:w-[88px]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0c254d] text-[24px] font-bold tracking-tight text-white ring-2 ring-[#081c3b]">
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
                  className="absolute right-0 bottom-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#081c3b] bg-[#0284c7] text-white shadow-md transition hover:bg-[#38bdf8] hover:text-[#081c3b]"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="min-w-0">
              <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-200/80">
                <span className="inline-flex items-center gap-1 font-medium text-sky-300">
                  <Crown className="h-3.5 w-3.5" />
                  Privilège {vipTier} · {multiplier}×
                </span>
                <span className="text-white/25">·</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Cont verificat
                </span>
                <span className="hidden text-white/25 sm:inline">·</span>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <MapPin className="h-3 w-3 text-sky-300" />
                  Eforie Nord
                </span>
              </div>

              <h1 className="m-0 truncate text-[clamp(1.75rem,3vw,2.45rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
                {fullName}
              </h1>
              <p className="m-0 mt-1 truncate text-sm text-sky-100/65">{email}</p>
            </div>
          </motion.div>

          {/* Right: Editorial minimalist key metrics (hairline dividers, zero boxy clutter) */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-end gap-6 border-t border-white/10 pt-5 md:border-t-0 md:pt-0 sm:gap-8"
          >
            <div>
              <span className="block text-[11px] font-medium text-sky-200/65">
                Sejururi
              </span>
              <span className="mt-1 block text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl">
                {staysCount}
              </span>
            </div>

            <div className="border-l border-white/14 pl-6 sm:pl-8">
              <span className="block text-[11px] font-medium text-sky-200/65">
                Puncte VIP
              </span>
              <span className="mt-1 block text-xl font-bold tracking-tight text-sky-200 tabular-nums sm:text-2xl">
                {points.toLocaleString("ro-RO")}
              </span>
            </div>

            <div className="border-l border-white/14 pl-6 sm:pl-8">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-sky-200/65">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasDebt ? "bg-rose-400" : "bg-emerald-400"
                  }`}
                />
                Sold cont
              </span>
              <span
                className={`mt-1 block text-xl font-bold tracking-tight tabular-nums sm:text-2xl whitespace-nowrap ${
                  hasDebt ? "text-rose-200" : "text-emerald-200"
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
