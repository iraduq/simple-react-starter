import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Crown,
  MapPin,
  UtensilsCrossed,
} from "lucide-react";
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

export default function ProfileHeroBanner({
  firstName = "Oaspete",
  vipTier = "Bronze",
  points = 0,
  multiplier = 1,
  activeBookingsCount = 0,
  balanceDue = null,
}: ProfileHeroBannerProps) {
  const reduced = useReducedMotion();
  const hasDebt = typeof balanceDue === "number" && balanceDue > 0;

  return (
    <section className="relative w-full overflow-hidden bg-[#081c3b] pt-28 pb-28 sm:pt-32 sm:pb-32">
      {/* Calm atmospheric coastal azure glow + fine nautical contour lines */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 right-[-6%] h-[420px] w-[420px] rounded-full bg-[#0284c7]/24 blur-[125px]" />
        <div className="absolute -bottom-24 left-[-6%] h-[340px] w-[340px] rounded-full bg-[#38bdf8]/16 blur-[115px]" />
        <svg
          viewBox="0 0 1440 380"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.15]"
        >
          <path
            d="M-60 250 C220 155, 510 315, 840 195 C1090 105, 1290 190, 1500 120"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <path
            d="M-40 305 C260 215, 560 340, 900 240 C1140 165, 1320 225, 1500 165"
            stroke="#7dd3fc"
            strokeWidth="0.9"
            strokeDasharray="4 8"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[640px]"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-sky-300" />
              <span>Contul meu · Hotel Radu Eforie Nord</span>
            </div>

            <h1 className="m-0 text-[clamp(2rem,3.8vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
              {getGreeting()},{" "}
              <span className="text-sky-200">{firstName}</span>
            </h1>

            <p className="m-0 mt-3 max-w-[520px] text-sm leading-relaxed text-sky-100/75 sm:text-[15px]">
              Gestionează rezervările, cheia digitală Smart Lock, nota camerei și
              beneficiile tale Privilège Club dintr-un singur loc.
            </p>
          </motion.div>

          {/* Right calm coastal glass status strip + clean CTA */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-2.5"
          >
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] px-4 py-2.5 text-white backdrop-blur-md">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-300/25 bg-[#0284c7]/25 text-sky-200">
                <Crown className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <span className="block text-[11px] font-medium text-sky-200/80">
                  Privilège · {multiplier}x
                </span>
                <span className="mt-0.5 block text-[13.5px] font-bold text-white tabular-nums">
                  {vipTier} ·{" "}
                  <span className="text-sky-300">
                    {points.toLocaleString("ro-RO")} pct
                  </span>
                </span>
              </div>
            </div>

            {typeof balanceDue === "number" && (
              <div
                className={`inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold backdrop-blur-md tabular-nums ${
                  hasDebt
                    ? "border-amber-300/35 bg-amber-400/15 text-amber-100"
                    : "border-emerald-300/30 bg-emerald-400/15 text-emerald-100"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {hasDebt
                    ? `De plată: ${balanceDue.toLocaleString("ro-RO")} RON`
                    : "Sold: 0 RON"}
                </span>
              </div>
            )}

            {activeBookingsCount > 0 && (
              <Link
                to="/places"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/18 bg-white/[0.08] px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-white/[0.15] no-underline"
              >
                <UtensilsCrossed className="h-4 w-4 text-sky-300" />
                <span>Room Service</span>
              </Link>
            )}

            <Link
              to="/camere"
              className="group inline-flex items-center gap-2 rounded-2xl bg-white px-4.5 py-2.5 text-[13px] font-bold text-[#081c3b] shadow-lg shadow-black/20 transition hover:bg-[#eef6ff] no-underline"
            >
              <CalendarCheck className="h-4 w-4 text-[#0284c7]" />
              <span>Rezervă sejur</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#0284c7] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>
      </div>

      <WaveDivider to="white" variant="a" goldAccent={false} />
    </section>
  );
}
