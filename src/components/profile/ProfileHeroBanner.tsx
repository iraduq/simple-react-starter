import { motion, useReducedMotion } from "framer-motion";
import { Camera, Crown, MapPin } from "lucide-react";
import WaveDivider from "../WaveDivider";
import { getInitials } from "../../types/profile";

interface ProfileHeroBannerProps {
  firstName?: string;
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
    <section className="relative overflow-hidden bg-[#081c3b] pt-32 pb-24 sm:pt-36 sm:pb-28">
      {/* Subtle Black Sea coastal horizon backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=85"
          alt=""
          aria-hidden="true"
          animate={reduced ? undefined : { scale: [1.02, 1.05, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
          className="h-full w-full object-cover saturate-[0.72] opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071834]/95 via-[#081c3b]/82 to-[#0b2a55]/80" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06142c]/70 via-transparent to-[#081c3b]/95" />
      </div>

      {/* Calm atmospheric coastal azure halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-[6%] h-[360px] w-[480px] rounded-full bg-[#0284c7]/24 blur-[125px]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          {/* Left: Clean horizontal guest identity */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-5"
          >
            <div className="relative shrink-0">
              <div className="h-[74px] w-[74px] rounded-full bg-gradient-to-br from-[#38bdf8] via-[#0284c7] to-[#133466] p-[2px] shadow-[0_12px_30px_-8px_rgba(56,189,248,0.4)] sm:h-[84px] sm:w-[84px]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0c264f] text-[24px] font-bold tracking-tight text-white ring-2 ring-[#081c3b]">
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
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-medium text-sky-200/90">
                <span className="inline-flex items-center gap-1.5 text-sky-300">
                  <Crown className="h-3.5 w-3.5" />
                  Privilège {vipTier} · {multiplier}×
                </span>
                <span className="text-white/25">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-sky-300/80" />
                  Eforie Nord
                </span>
              </div>

              <h1 className="m-0 mt-1 truncate text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
                {fullName}
              </h1>

              <p className="m-0 mt-1 truncate text-[14px] text-sky-100/75">
                {email}
              </p>
            </div>
          </motion.div>

          {/* Right: Open editorial key numbers (zero heavy wrapper box) */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-end gap-7 border-t border-white/12 pt-5 md:border-t-0 md:pt-0 sm:gap-10"
          >
            <div>
              <span className="block text-[11.5px] font-medium text-sky-200/80">
                Sejururi
              </span>
              <span className="mt-1 block text-[26px] font-bold leading-none tracking-tight text-white tabular-nums sm:text-[30px]">
                {staysCount}
              </span>
            </div>

            <div className="border-l border-white/15 pl-7 sm:pl-10">
              <span className="block text-[11.5px] font-medium text-sky-200/80">
                Puncte VIP
              </span>
              <span className="mt-1 block text-[26px] font-bold leading-none tracking-tight text-sky-300 tabular-nums sm:text-[30px]">
                {points.toLocaleString("ro-RO")}
              </span>
            </div>

            <div className="border-l border-white/15 pl-7 sm:pl-10">
              <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-sky-200/80">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hasDebt ? "bg-rose-400" : "bg-emerald-400"
                  }`}
                />
                Sold cont
              </span>
              <span
                className={`mt-1 block whitespace-nowrap text-[26px] font-bold leading-none tracking-tight tabular-nums sm:text-[30px] ${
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
