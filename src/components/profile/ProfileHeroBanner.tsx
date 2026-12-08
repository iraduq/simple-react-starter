import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  Crown,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import WaveDivider from "../WaveDivider";

interface ProfileHeroBannerProps {
  firstName?: string;
  vipTier?: string;
  points?: number;
  multiplier?: number;
  activeBookingsCount?: number;
}

const TIER_PILL_STYLES: Record<
  string,
  { badge: string; icon: string; dot: string }
> = {
  Bronze: {
    badge: "from-amber-500/25 to-orange-500/15 border-amber-300/35",
    icon: "text-amber-300",
    dot: "bg-amber-300",
  },
  Silver: {
    badge: "from-slate-300/25 to-sky-200/15 border-slate-200/40",
    icon: "text-slate-200",
    dot: "bg-slate-200",
  },
  Gold: {
    badge: "from-yellow-400/25 to-amber-300/15 border-yellow-300/45",
    icon: "text-yellow-300",
    dot: "bg-yellow-300",
  },
  Platinum: {
    badge: "from-sky-400/30 to-indigo-400/20 border-sky-300/45",
    icon: "text-sky-200",
    dot: "bg-sky-300",
  },
};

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
}: ProfileHeroBannerProps) {
  const tierStyle = TIER_PILL_STYLES[vipTier] || TIER_PILL_STYLES.Bronze;

  return (
    <section className="relative w-full overflow-hidden bg-[#081c3b] pt-28 sm:pt-36 pb-32 sm:pb-40">
      {/* Ambient twilight coastal video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover saturate-[0.8] opacity-30 scale-105"
      >
        <source src="/hero-bg.mp4" type="video/mp4" />
      </video>

      {/* Deep twilight coastal navy veil */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06142c]/90 via-[#081c3b]/78 to-[#081c3b]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#081c3b]/80 via-transparent to-[#0c3566]/55" />

      {/* Breathing ocean-azure & sapphire ambient light orbs */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, 28, -16, 0],
          y: [0, -18, 12, 0],
          scale: [1, 1.07, 0.96, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 right-[4%] w-[520px] h-[420px] rounded-full bg-[#0ea5e9]/24 blur-[130px]"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, -24, 18, 0],
          y: [0, 16, -12, 0],
          scale: [1, 1.08, 0.95, 1],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-10 -left-20 w-[440px] h-[360px] rounded-full bg-[#38bdf8]/16 blur-[120px]"
      />

      {/* Flowing ocean silk wave contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]"
      >
        <defs>
          <linearGradient id="profHeroWave" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="48%" stopColor="#7dd3fc" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,145 C260,65 540,225 860,135 C1120,60 1280,175 1480,110"
          stroke="url(#profHeroWave)"
          strokeWidth="1.4"
        />
        <path
          d="M-40,195 C280,115 560,275 880,185 C1140,110 1300,225 1480,160"
          stroke="url(#profHeroWave)"
          strokeWidth="0.95"
          opacity="0.7"
        />
      </svg>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[640px]"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.07] backdrop-blur-md px-3.5 py-1.5 mb-4">
              <span className="h-2 w-2 rounded-full bg-sky-300 animate-pulse" />
              <span className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-sky-200">
                Portal Oaspete · Hotel Radu Mamaia
              </span>
            </div>

            <h1 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2.1rem,4.2vw,3.35rem)] font-extrabold text-white leading-[1.06] tracking-[-0.03em] m-0">
              {getGreeting()},{" "}
              <span className="bg-gradient-to-r from-sky-200 via-white to-sky-300 bg-clip-text text-transparent">
                {firstName}
              </span>
            </h1>

            <p className="mt-3.5 text-[15px] text-white/75 font-light max-w-[540px] leading-relaxed m-0">
              Toate privilegiile tale pe malul Mării Negre într-un singur loc —
              rezervări, cheie digitală Smart Lock, nota camerei și punctele{" "}
              <span className="text-sky-200 font-medium">Privilège Club</span>.
            </p>
          </motion.div>

          {/* Right glass status cluster + crisp CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.55,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-wrap items-center gap-3"
          >
            {/* Chromatic VIP Status Glass Card */}
            <div
              className={`inline-flex items-center gap-3 rounded-2xl border bg-gradient-to-r backdrop-blur-md px-4 py-2.5 text-white shadow-[0_14px_34px_-12px_rgba(2,8,20,0.6)] ${tierStyle.badge}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 border border-white/15 shrink-0">
                <Crown size={17} className={tierStyle.icon} />
              </span>
              <div className="leading-tight">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                  <span className={`h-1.5 w-1.5 rounded-full ${tierStyle.dot}`} />
                  Privilège · {multiplier}x
                </span>
                <span className="block mt-0.5 text-[13.5px] font-bold text-white tabular-nums">
                  {vipTier} ·{" "}
                  <span className="text-sky-200">
                    {points.toLocaleString("ro-RO")} pct
                  </span>
                </span>
              </div>
            </div>

            {activeBookingsCount > 0 && (
              <Link
                to="/places"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 hover:bg-white/18 backdrop-blur-md px-4 py-3 text-[12.5px] font-semibold text-white transition-all no-underline"
              >
                <UtensilsCrossed size={14.5} className="text-sky-200" />
                <span>Room Service</span>
              </Link>
            )}

            <Link
              to="/camere"
              className="group inline-flex items-center gap-2.5 rounded-2xl bg-white hover:bg-sky-50 px-5 py-3 text-[13px] font-bold tracking-wide text-[#0f2950] transition-all shadow-[0_16px_36px_-12px_rgba(2,8,20,0.65)] no-underline"
            >
              <CalendarCheck size={15} className="text-[#0284c7]" />
              <span>Rezervă sejur</span>
              <ArrowRight
                size={14}
                className="text-[#0284c7] transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </motion.div>
        </div>
      </div>

      <span className="sr-only">
        <Sparkles size={12} />
      </span>

      {/* Seamless curved wave transition into white coastal portal */}
      <WaveDivider to="white" variant="a" />
    </section>
  );
}
