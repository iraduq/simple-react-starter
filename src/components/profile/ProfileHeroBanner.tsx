import { motion, useReducedMotion } from "framer-motion";
import { Crown, MapPin } from "lucide-react";
import WaveDivider from "../WaveDivider";

interface ProfileHeroBannerProps {
  firstName?: string;
  vipTier?: string;
  points?: number;
  multiplier?: number;
  activeBookingsCount?: number;
  balanceDue?: number | null;
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Bună dimineața";
  if (h >= 12 && h < 18) return "Bună ziua";
  return "Bună seara";
}

function fmtBalance(amount: number): string {
  return `${amount.toLocaleString("ro-RO", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} RON`;
}

export default function ProfileHeroBanner({
  firstName = "Oaspete",
  vipTier = "Bronze",
  points = 0,
  multiplier = 1,
  balanceDue = null,
}: ProfileHeroBannerProps) {
  const reduced = useReducedMotion();
  const hasDebt = typeof balanceDue === "number" && balanceDue > 0;
  const resolvedBalance = typeof balanceDue === "number" ? balanceDue : 0;

  return (
    <section className="relative w-full overflow-hidden bg-[#081c3b] pt-28 pb-28 sm:pt-32 sm:pb-32">
      {/* Calm atmospheric coastal azure glow + architectural contour curves */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-36 right-[-4%] h-[420px] w-[420px] rounded-full bg-[#0284c7]/24 blur-[130px]" />
        <div className="absolute -bottom-24 left-[-6%] h-[340px] w-[340px] rounded-full bg-[#38bdf8]/15 blur-[120px]" />
        <svg
          viewBox="0 0 1440 360"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.14]"
        >
          <path
            d="M-60 240 C220 145, 510 305, 840 185 C1090 95, 1290 180, 1500 110"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <path
            d="M-40 295 C260 205, 560 330, 900 230 C1140 155, 1320 215, 1500 155"
            stroke="#7dd3fc"
            strokeWidth="0.9"
            strokeDasharray="4 8"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          {/* Left editorial greeting */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[580px]"
          >
            <p className="m-0 mb-3 inline-flex items-center gap-2 text-xs font-medium text-sky-300/90">
              <MapPin className="h-3.5 w-3.5" />
              <span>Contul meu · Hotel Radu Eforie Nord</span>
            </p>

            <h1 className="m-0 text-[clamp(2rem,3.6vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              {getGreeting()},{" "}
              <span className="text-sky-200">{firstName}</span>
            </h1>

            <p className="m-0 mt-3 max-w-[490px] text-sm leading-relaxed text-sky-100/72 sm:text-[15px]">
              Rezervările tale, cheia digitală Smart Lock, situația financiară și
              beneficiile Privilège Club într-un singur spațiu.
            </p>
          </motion.div>

          {/* Right: single unified architectural glass telemetry bar (zero button clutter) */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="w-full lg:w-auto"
          >
            <div className="grid grid-cols-3 divide-x divide-white/12 rounded-2xl border border-white/14 bg-white/[0.06] backdrop-blur-xl shadow-[0_20px_48px_-20px_rgba(0,0,0,0.45)]">
              <div className="px-4 py-3.5 sm:px-6">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-sky-200/75">
                  <Crown className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                  <span className="truncate">Privilège</span>
                </span>
                <p className="m-0 mt-1 text-[15px] font-bold text-white sm:text-[16px] whitespace-nowrap">
                  {vipTier}{" "}
                  <span className="text-xs font-medium text-sky-300">
                    · {multiplier}×
                  </span>
                </p>
              </div>

              <div className="px-4 py-3.5 sm:px-6">
                <span className="block text-[11px] font-medium text-sky-200/75 truncate">
                  Puncte VIP
                </span>
                <p className="m-0 mt-1 text-[15px] font-bold text-white tabular-nums sm:text-[16px] whitespace-nowrap">
                  {points.toLocaleString("ro-RO")}{" "}
                  <span className="text-xs font-medium text-sky-300">pct</span>
                </p>
              </div>

              <div className="px-4 py-3.5 sm:px-6">
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-sky-200/75">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      hasDebt ? "bg-rose-400" : "bg-emerald-400"
                    }`}
                  />
                  <span className="truncate">Sold cont</span>
                </span>
                <p
                  className={`m-0 mt-1 text-[15px] font-bold tabular-nums sm:text-[16px] whitespace-nowrap ${
                    hasDebt ? "text-rose-200" : "text-emerald-200"
                  }`}
                >
                  {fmtBalance(resolvedBalance)}
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
