import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  KeyRound,
  UtensilsCrossed,
  Sparkles,
  Award,
  Star,
  Users,
  Calendar,
  Heart,
  Waves,
} from "lucide-react";
import WaveDivider from "./WaveDivider";
import HandDrawnNote from "./delight/HandDrawnNote";

const DIGITAL_PILLARS = [
  {
    num: "01",
    icon: KeyRound,
    title: "Acces Smart Lock prin PIN",
    desc: "Primești codul camerei înainte de sosire — intri direct, fără așteptare la recepție.",
  },
  {
    num: "02",
    icon: UtensilsCrossed,
    title: "Room Service Live",
    desc: "Comanzi din meniul digital și urmărești pregătirea și livrarea în timp real.",
  },
  {
    num: "03",
    icon: Sparkles,
    title: "Asistent AI Concierge 24/7",
    desc: "Recomandări instant pentru plaje, restaurante, prognoză și serviciile hotelului.",
  },
  {
    num: "04",
    icon: Award,
    title: "Program VIP & Puncte",
    desc: "Acumulezi puncte la fiecare sejur rezervat direct, cu beneficii și upgrade-uri.",
  },
];

const FLOATING_STATS = [
  {
    value: "2.400+",
    label: "Oaspeți găzduiți",
    icon: Users,
    position:
      "top-12 xl:top-16 left-4 xl:left-[2.5%] 2xl:left-[4%] -rotate-[2deg]",
    delay: 0,
    duration: 5.4,
    driftX: [0, -4, 0],
    driftY: [0, -7, 0],
  },
  {
    value: "12 ani",
    label: "Tradiție la mare",
    icon: Calendar,
    position:
      "top-24 xl:top-28 right-4 xl:right-[2.5%] 2xl:right-[4.5%] rotate-[1.5deg]",
    delay: 0.7,
    duration: 6.1,
    driftX: [0, 4, 0],
    driftY: [0, -6, 0],
  },
  {
    value: "98%",
    label: "Satisfacție",
    icon: Heart,
    position:
      "bottom-24 xl:bottom-28 left-6 xl:left-[4%] 2xl:left-[7.5%] rotate-[1.5deg]",
    delay: 1.2,
    duration: 5.7,
    driftX: [0, 4, 0],
    driftY: [0, -6, 0],
  },
  {
    value: "150 m",
    label: "Până la plajă",
    icon: Waves,
    position:
      "bottom-28 xl:bottom-32 right-5 xl:right-[3.5%] 2xl:right-[6%] -rotate-[1.5deg]",
    delay: 0.35,
    duration: 6.3,
    driftX: [0, -3, 0],
    driftY: [0, -7, 0],
  },
];

export default function AboutSection() {
  return (
    <section className="relative bg-[#081c3b] pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white">
      {/* ── LIVING COASTAL TWILIGHT BACKDROP ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-[0.18] saturate-110 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/70 to-[#081c3b]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081c3b]/75 via-transparent to-[#081c3b]/65" />
      </div>

      {/* Breathing ocean-azure & ice-white light orbs */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, 35, -20, 0],
          y: [0, -25, 18, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 right-[-4%] w-[620px] h-[520px] rounded-full bg-[#2a76cf]/26 blur-[130px] z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, -28, 24, 0],
          y: [0, 22, -16, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-12 -left-24 w-[520px] h-[480px] rounded-full bg-[#38bdf8]/16 blur-[130px] z-0"
      />

      {/* Top solid #081c3b seam guard so WaveDivider above blends 100% seamlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/85 to-transparent z-0"
      />

      {/* Flowing white & ice-blue ocean wave SVG contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.16]"
      >
        <defs>
          <linearGradient id="aboutWaveWhite" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="aboutWaveIce" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
            <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,180 C240,95 480,265 780,175 C1060,90 1240,210 1480,140"
          stroke="url(#aboutWaveWhite)"
          strokeWidth="1.4"
        />
        <path
          d="M-40,225 C260,140 500,310 800,220 C1080,135 1260,255 1480,185"
          stroke="url(#aboutWaveIce)"
          strokeWidth="1"
        />
        <path
          d="M-40,540 C280,455 560,625 860,520 C1120,430 1290,565 1480,490"
          stroke="url(#aboutWaveWhite)"
          strokeWidth="1.2"
        />
      </svg>

      {/* 4 Organic Floating Stat Pills in the outer dark-navy section margins (wide desktop) */}
      {FLOATING_STATS.map(
        ({
          value,
          label,
          icon: Icon,
          position,
          delay,
          duration,
          driftX,
          driftY,
        }) => (
          <motion.div
            key={label}
            animate={{ y: driftY, x: driftX }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`hidden min-[1360px]:flex absolute ${position} z-20 items-center gap-3 rounded-2xl bg-white/96 backdrop-blur-md px-4 py-3 shadow-[0_22px_50px_-14px_rgba(2,8,20,0.72)] ring-1 ring-white/80`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#133466] text-white shadow-xs">
              <Icon size={16} strokeWidth={2} />
            </span>
            <div className="leading-tight">
              <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-bold text-[#0f2950] tracking-[-0.02em] tabular-nums">
                {value}
              </span>
              <span className="block mt-0.5 text-[11px] font-medium text-slate-500 whitespace-nowrap">
                {label}
              </span>
            </div>
          </motion.div>
        ),
      )}

      <div className="relative z-10 max-w-[1120px] 2xl:max-w-[1180px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-7 lg:gap-x-14 lg:gap-y-8 items-start">
          {/* ── TITLU + DESCRIERE (primele pe telefon) ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="lg:col-start-6 lg:col-span-7 lg:row-start-1"
          >
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-white/55" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-sky-200/90">
                Povestea noastră
              </span>
            </div>

            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
              Ospitalitate cu suflet,{" "}
              <span className="text-sky-200">reimaginată</span> modern
            </h2>

            <p className="mt-4 text-[15.5px] leading-[1.8] text-white/80 font-light max-w-[600px]">
              Am creat Hotel Radu cu o idee simplă: să te simți ca acasă, dar la
              câțiva pași de Marea Neagră. Astăzi îmbinăm căldura unei afaceri
              de familie cu experiențe digitale fluide — de la check-in online și
              acces prin cod PIN până la room service urmărit live.
            </p>
          </motion.div>

          {/* ── LEFT: GRAND UNOBSTRUCTED PHOTO FRAME ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7 }}
            className="relative lg:col-start-1 lg:col-span-5 lg:row-start-1 lg:row-span-2 lg:self-center"
          >
            {/* Main Photo in pure-white gallery mat */}
            <div className="rounded-[30px] bg-white p-2.5 shadow-[0_36px_90px_-24px_rgba(2,8,20,0.85)]">
              <div className="relative aspect-[4/3] sm:aspect-[4/5] w-full rounded-[22px] overflow-hidden bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=85"
                  alt="Suită luminoasă Hotel Radu Mamaia"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/40 via-transparent to-transparent" />

                {/* Subtle top-right rating badge inside photo */}
                <div className="absolute top-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1.5 shadow-md">
                  <Star size={13} className="fill-[#133466] text-[#133466]" />
                  <span className="text-[12.5px] font-bold text-[#0f2950] tabular-nums">
                    4.9
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    · Hotel Radu 3★
                  </span>
                </div>
              </div>
            </div>

            {/* Clean inline text stats for mobile / tablet / compact laptop screens */}
            <div className="mt-5 sm:mt-7 grid grid-cols-4 lg:grid-cols-2 gap-2 sm:gap-4 min-[1360px]:hidden text-center">
              {FLOATING_STATS.map(({ value, label }) => (
                <div key={label} className="py-1">
                  <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[18px] sm:text-[22px] font-bold text-white tabular-nums">
                    {value}
                  </span>
                  <span className="block text-[10.5px] sm:text-[11.5px] leading-tight text-white/65">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* ── CARDURI + BUTOANE ── */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-start-6 lg:col-span-7 lg:row-start-2"
          >
            {/* 4 Standalone Modern Pure-White Cards (NO nested box-inside-box!) */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {DIGITAL_PILLARS.map(({ num, icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="group relative rounded-[18px] sm:rounded-[22px] bg-white p-3.5 sm:p-6 shadow-[0_24px_54px_-20px_rgba(2,8,20,0.72)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_32px_68px_-20px_rgba(2,8,20,0.85)]"
                >
                  <div className="flex items-center justify-between gap-3 mb-2.5 sm:mb-4">
                    <span className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#133466] text-white shadow-[0_10px_24px_-8px_rgba(19,52,102,0.55)] transition-transform duration-300 group-hover:scale-105">
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <span className="text-[11.5px] font-bold tracking-[0.16em] text-slate-300 tabular-nums">
                      {num}
                    </span>
                  </div>

                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[13px] sm:text-[15.5px] font-bold text-[#0f2950] tracking-[-0.015em] leading-snug m-0">
                    {title}
                  </h3>
                  <p className="mt-1.5 sm:mt-2 text-[11.5px] sm:text-[13px] leading-[1.55] sm:leading-[1.65] text-slate-500 m-0">
                    {desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Clean White & Frosted Glass Actions */}
            <div className="relative mt-6 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5">
              <HandDrawnNote
                text="Acces direct cu PIN Smart Lock"
                tone="light"
                arrow="down-left"
                className="absolute -top-[66px] left-2 hidden sm:block"
              />
              <Link
                to="/camere"
                className="group inline-flex items-center justify-center text-center gap-1.5 sm:gap-2.5 rounded-xl bg-white hover:bg-sky-50 px-3 sm:px-6 py-3.5 text-[12px] sm:text-[13px] font-bold tracking-wide text-[#0f2950] transition-all duration-200 shadow-[0_14px_32px_-10px_rgba(2,8,20,0.45)] no-underline"
              >
                <span>
                  <span className="hidden sm:inline">Descoperă camerele</span>
                  <span className="sm:hidden">Vezi camerele</span>
                </span>
                <ArrowRight
                  size={15}
                  className="text-[#133466] transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                to="/facilitati"
                className="inline-flex items-center justify-center text-center gap-2 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 px-3 sm:px-6 py-3.5 text-[12px] sm:text-[13px] font-semibold text-white transition-all no-underline"
              >
                <span>
                  Vezi facilitățile<span className="hidden sm:inline"> resortului</span>
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="b" />
    </section>
  );
}
