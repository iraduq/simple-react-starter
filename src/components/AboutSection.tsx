import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  KeyRound,
  UtensilsCrossed,
  Sparkles,
  Award,
  Star,
  Calendar,
  Waves,
} from "lucide-react";
import WaveDivider from "./WaveDivider";

interface StoryPillar {
  num: string;
  icon: typeof KeyRound;
  badge: string;
  title: string;
  desc: string;
  driftDelay: number;
}

const LEFT_PILLARS: StoryPillar[] = [
  {
    num: "01",
    icon: KeyRound,
    badge: "Check-in 30s",
    title: "Acces Smart Lock prin PIN",
    desc: "Primești codul camerei în dimineața sosirii și intri direct, fără așteptare la recepție.",
    driftDelay: 0,
  },
  {
    num: "03",
    icon: Sparkles,
    badge: "Răspuns instant",
    title: "Asistent AI Concierge 24/7",
    desc: "Recomandări pe loc pentru plaje, restaurante, prognoză și serviciile hotelului.",
    driftDelay: 0.9,
  },
];

const RIGHT_PILLARS: StoryPillar[] = [
  {
    num: "02",
    icon: UtensilsCrossed,
    badge: "Live KDS",
    title: "Room Service urmărit live",
    desc: "Comanzi din meniul digital și vezi în timp real pregătirea și livrarea spre cameră.",
    driftDelay: 0.45,
  },
  {
    num: "04",
    icon: Award,
    badge: "Beneficii directe",
    title: "Program VIP & Puncte",
    desc: "Acumulezi puncte la fiecare sejur rezervat direct, cu upgrade-uri și tarife dedicate.",
    driftDelay: 1.35,
  },
];

function CountUp({
  target,
  suffix = "",
  decimals = 0,
  formatRo = false,
}: {
  target: number;
  suffix?: string;
  decimals?: number;
  formatRo?: boolean;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (!inView || reduced) return;
    let raf = 0;
    const start = performance.now();
    const duration = 1150;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced, target]);

  const text =
    decimals > 0
      ? val.toFixed(decimals)
      : formatRo
        ? Math.round(val).toLocaleString("ro-RO")
        : String(Math.round(val));

  return (
    <span ref={ref}>
      {text}
      {suffix}
    </span>
  );
}

function FloatingPillarCard({ item }: { item: StoryPillar }) {
  const reduced = useReducedMotion();
  const Icon = item.icon;
  const [spot, setSpot] = useState({ x: 0, y: 0, active: false });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <motion.div
      animate={reduced ? undefined : { y: [0, -6, 0] }}
      transition={{
        duration: 5.8,
        delay: item.driftDelay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      onPointerMove={onMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className="group relative overflow-hidden rounded-[24px] bg-white p-5 sm:p-6 shadow-[0_28px_64px_-22px_rgba(2,8,20,0.82)] ring-1 ring-white/90 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_36px_80px_-20px_rgba(56,189,248,0.28)]"
    >
      {/* Cursor-reactive coastal sky spotlight */}
      {!reduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${spot.x}px ${spot.y}px, rgba(2,132,199,0.14), transparent 72%)`,
          }}
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-2 mb-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f2950] text-sky-200 shadow-[0_12px_24px_-8px_rgba(15,41,80,0.55)] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#0284c7] group-hover:text-white">
          <Icon size={19} strokeWidth={2} />
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200/80 px-2.5 py-1 text-[10.5px] font-bold text-[#0369a1]">
          <span className="text-[#0284c7] tabular-nums">{item.num}</span>
          <span className="opacity-35">·</span>
          <span>{item.badge}</span>
        </span>
      </div>

      <h3 className="relative z-10 !font-['Plus_Jakarta_Sans',sans-serif] text-[16px] sm:text-[17px] font-extrabold text-[#0f2950] tracking-[-0.02em] leading-snug m-0">
        {item.title}
      </h3>
      <p className="relative z-10 mt-2 text-[13px] leading-[1.65] text-slate-500 m-0">
        {item.desc}
      </p>
    </motion.div>
  );
}

export default function AboutSection() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const mainPhotoY = useSpring(
    useTransform(scrollYProgress, [0, 1], [22, -22]),
    { stiffness: 120, damping: 24 },
  );
  const polaroidY = useSpring(
    useTransform(scrollYProgress, [0, 1], [-30, 30]),
    { stiffness: 120, damping: 24 },
  );
  const rightColY = useSpring(
    useTransform(scrollYProgress, [0, 1], [18, -18]),
    { stiffness: 120, damping: 24 },
  );

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#081c3b] pt-20 sm:pt-28 pb-36 lg:pb-48 px-4 sm:px-6 lg:px-10 overflow-hidden text-white"
    >
      {/* ── LIVING COASTAL TWILIGHT BACKDROP ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-[0.14] saturate-110 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/72 to-[#081c3b]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081c3b]/80 via-transparent to-[#081c3b]/70" />
      </div>

      {/* Breathing ocean-azure & ice-blue light orbs */}
      <motion.div
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : { x: [0, 32, -20, 0], y: [0, -24, 18, 0], scale: [1, 1.08, 0.96, 1] }
        }
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 right-[-4%] w-[620px] h-[520px] rounded-full bg-[#2a76cf]/26 blur-[135px] z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={
          reduced
            ? undefined
            : { x: [0, -28, 22, 0], y: [0, 22, -16, 0], scale: [1, 1.1, 0.95, 1] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-12 -left-24 w-[540px] h-[480px] rounded-full bg-[#38bdf8]/16 blur-[135px] z-0"
      />

      {/* Top solid seam guard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/85 to-transparent z-0"
      />

      {/* Delicate celestial/ocean contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.14]"
      >
        <defs>
          <linearGradient id="aboutStoryWaveA" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="48%" stopColor="#bae6fd" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,170 C280,85 540,260 840,165 C1100,80 1280,210 1480,140"
          stroke="url(#aboutStoryWaveA)"
          strokeWidth="1.3"
        />
        <path
          d="M-40,585 C260,500 560,660 880,555 C1140,465 1310,595 1480,520"
          stroke="url(#aboutStoryWaveA)"
          strokeWidth="1.15"
        />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-16 items-center">
          {/* ── LEFT (6 COLS): FLOATING 3D MULTI-LAYER RESORT COLLAGE ── */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-start pt-14 pb-8 sm:pt-16 sm:pb-10">
            <div className="relative w-full max-w-[540px] mx-auto">
              {/* Handwritten editorial annotation + dashed curved arrow above the arch (Awwwards touch) */}
              <motion.div
                aria-hidden="true"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: 0.25 }}
                className="pointer-events-none hidden sm:flex flex-col items-start absolute -top-14 left-[28%] z-30 select-none"
              >
                <div className="inline-flex items-center gap-1.5 -rotate-2">
                  <svg width="17" height="15" viewBox="0 0 20 18" fill="none">
                    <path
                      d="M10 15.5 C7 12.6, 2.5 9.8, 2.5 6 C2.5 3.6, 4.4 2, 6.5 2 C8 2, 9.2 2.9, 10 4.2 C10.8 2.9, 12 2, 13.5 2 C15.6 2, 17.5 3.6, 17.5 6 C17.5 9.8, 13 12.6, 10 15.5 Z"
                      stroke="#7dd3fc"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    className="text-[23px] leading-none text-sky-100 whitespace-nowrap"
                    style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                  >
                    Ospitalitate de familie, din 2014
                  </span>
                </div>
                <svg width="48" height="30" viewBox="0 0 48 30" fill="none" className="ml-16 mt-0.5">
                  <path
                    d="M10 2 C 18 10, 22 18, 20 26"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M14 21 L20 27 L26 21"
                    stroke="#38bdf8"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>

              {/* Rotating luminous circular seal floating at top-right shoulder of the arch */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:flex absolute -top-6 right-1 sm:right-4 z-30 h-[106px] w-[106px] items-center justify-center select-none"
              >
                <motion.svg
                  viewBox="0 0 116 116"
                  className="h-full w-full"
                  animate={reduced ? undefined : { rotate: 360 }}
                  transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
                >
                  <defs>
                    <path
                      id="aboutCoastalSeal"
                      d="M 58, 58 m -41, 0 a 41,41 0 1,1 82,0 a 41,41 0 1,1 -82,0"
                    />
                  </defs>
                  <circle
                    cx="58"
                    cy="58"
                    r="53"
                    fill="#081c3b"
                    fillOpacity="0.65"
                    stroke="#7dd3fc"
                    strokeOpacity="0.35"
                    strokeWidth="1.1"
                    strokeDasharray="3 4"
                  />
                  <text
                    fill="#e0f2fe"
                    fontSize="8.4"
                    fontWeight="800"
                    letterSpacing="2.15"
                    textLength="248"
                  >
                    <textPath href="#aboutCoastalSeal">
                      DIN 2014 · HOTEL RADU · MAREA NEAGRĂ ·{" "}
                    </textPath>
                  </text>
                </motion.svg>
                <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-white/12 border border-sky-300/40 text-sky-200 backdrop-blur-sm">
                  <Sparkles size={14} />
                </span>
              </div>

              {/* Subtle dashed orbital arc & coastal sparkles looping behind the floating collage */}
              <svg
                aria-hidden="true"
                viewBox="0 0 560 560"
                fill="none"
                className="pointer-events-none hidden sm:block absolute -inset-8 h-[calc(100%+64px)] w-[calc(100%+64px)] z-0 opacity-50"
              >
                <circle
                  cx="280"
                  cy="280"
                  r="248"
                  stroke="#7dd3fc"
                  strokeOpacity="0.38"
                  strokeWidth="1.5"
                  strokeDasharray="7 10"
                />
                <circle
                  cx="280"
                  cy="280"
                  r="210"
                  stroke="#ffffff"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                />
                {/* Tiny hand-drawn 4-point coastal star doodles */}
                <path
                  d="M66 362 C67 368, 70 371, 76 372 C70 373, 67 376, 66 382 C65 376, 62 373, 56 372 C62 371, 65 368, 66 362 Z"
                  fill="#7dd3fc"
                  fillOpacity="0.7"
                />
                <path
                  d="M498 206 C499 211, 502 214, 507 215 C502 216, 499 219, 498 224 C497 219, 494 216, 489 215 C494 214, 497 211, 498 206 Z"
                  fill="#bae6fd"
                  fillOpacity="0.65"
                />
              </svg>

              {/* Main Grand Arch Photo Frame with sculptural outer sky halo */}
              <motion.div
                style={reduced ? undefined : { y: mainPhotoY }}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-[92%] sm:w-[84%]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-t-[208px] rounded-b-[38px] border border-sky-300/30"
                />
                <div className="rounded-t-[200px] rounded-b-[32px] bg-white p-2.5 shadow-[0_40px_100px_-24px_rgba(2,8,20,0.9)]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[192px] rounded-b-[24px] bg-sky-50">
                    <img
                      src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1100&q=85"
                      alt="Suită luminoasă Hotel Radu la Marea Neagră"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/30 via-transparent to-transparent" />
                  </div>
                </div>
              </motion.div>

              {/* Floating Top-Left Heritage Card */}
              <motion.div
                animate={reduced ? undefined : { y: [0, -8, 0], rotate: [-2.5, -1.5, -2.5] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-2 sm:top-8 -left-1 sm:-left-6 z-30 flex items-center gap-3 rounded-2xl bg-white/96 px-4 py-3 text-[#0f2950] shadow-[0_24px_54px_-14px_rgba(2,8,20,0.82)] ring-1 ring-white backdrop-blur-md"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-200">
                  <Calendar size={17} />
                </span>
                <div className="leading-tight">
                  <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[19px] font-extrabold tracking-[-0.02em] tabular-nums">
                    <CountUp target={12} suffix=" ani" />
                  </span>
                  <span className="block text-[11px] font-medium text-slate-500 whitespace-nowrap">
                    Tradiție la Marea Neagră
                  </span>
                </div>
              </motion.div>

              {/* Floating Bottom-Right Overlapping Polaroid Card (straightens smoothly on hover) */}
              <motion.div
                style={reduced ? undefined : { y: polaroidY }}
                animate={reduced ? undefined : { rotate: [2.5, 1.4, 2.5] }}
                whileHover={reduced ? undefined : { rotate: 0, scale: 1.04 }}
                transition={{ duration: 6.4, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:block absolute -bottom-6 right-0 z-30 w-[238px] rounded-[24px] bg-white p-2 pb-3.5 text-[#0f2950] shadow-[0_32px_72px_-18px_rgba(2,8,20,0.92)] ring-1 ring-white cursor-default"
              >
                <div className="h-[152px] w-full overflow-hidden rounded-[18px] bg-sky-50">
                  <img
                    src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1000&q=85"
                    alt="Piscină și terasă însorită la malul mării"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-2.5 px-2.5 flex items-center justify-between gap-2">
                  <span
                    className="text-[21px] leading-none text-[#0f2950] whitespace-nowrap"
                    style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                  >
                    Răsărit pe terasă
                  </span>
                  <svg width="26" height="12" viewBox="0 0 28 12" fill="none" aria-hidden="true" className="shrink-0">
                    <path
                      d="M2 6 Q 8 2 14 6 T 26 6"
                      stroke="#0284c7"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </motion.div>

              {/* Floating Bottom-Left Glass Distance Badge */}
              <motion.div
                animate={reduced ? undefined : { y: [0, 7, 0] }}
                transition={{ duration: 6.2, delay: 0.7, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-5 sm:bottom-10 left-2 sm:-left-4 z-30 inline-flex items-center gap-2.5 rounded-full border border-sky-300/35 bg-[#0f2950]/90 px-4 py-2.5 text-white shadow-[0_20px_44px_-12px_rgba(2,8,20,0.85)] backdrop-blur-md"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0284c7] text-white">
                  <Waves size={14} />
                </span>
                <div className="leading-tight">
                  <span className="block text-[13px] font-extrabold tabular-nums">
                    <CountUp target={150} suffix=" m" />
                  </span>
                  <span className="block text-[10px] text-sky-200/85">Plaja privată</span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* ── RIGHT (6 COLS): EDITORIAL STORY + STAGGERED FLOATING SPOTLIGHT CARDS ── */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65 }}
            >
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="h-px w-8 bg-sky-300/70" />
                <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-sky-200/90">
                  Povestea noastră · Din 2014
                </span>
              </div>

              <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.25rem)] font-extrabold text-white leading-[1.06] tracking-[-0.03em] m-0">
                Ospitalitate cu suflet,{" "}
                <span className="text-sky-200">reimaginată</span> modern
              </h2>

              <p className="mt-4 text-[15.5px] leading-[1.78] text-white/78 font-light max-w-[580px] m-0">
                Am creat Hotel Radu cu o idee simplă: să te simți ca acasă, la
                câțiva pași de Marea Neagră. Astăzi îmbinăm căldura unei afaceri
                de familie cu o experiență digitală fără fricțiune — de la
                check-in prin PIN până la room service live și concierge AI.
              </p>
            </motion.div>

            {/* Staggered 2-Column Floating Spotlight Cards (offset vertical rhythm) */}
            <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 items-start">
              <div className="space-y-4 sm:space-y-5">
                {LEFT_PILLARS.map((item) => (
                  <FloatingPillarCard key={item.num} item={item} />
                ))}
              </div>
              <motion.div
                style={reduced ? undefined : { y: rightColY }}
                className="space-y-4 sm:space-y-5 sm:mt-8"
              >
                {RIGHT_PILLARS.map((item) => (
                  <FloatingPillarCard key={item.num} item={item} />
                ))}
              </motion.div>
            </div>

            {/* Clean Glass Metrics Bar + Refined Dual Actions */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-white/12 pt-7">
              <div className="flex items-center justify-between sm:justify-start gap-6 sm:gap-8">
                <div>
                  <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-white tabular-nums leading-none">
                    <CountUp target={2400} suffix="+" formatRo />
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-sky-200/75">
                    Oaspeți găzduiți
                  </span>
                </div>
                <span className="h-8 w-px bg-white/15" aria-hidden="true" />
                <div>
                  <span className="block !font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-white tabular-nums leading-none">
                    <CountUp target={98} suffix="%" />
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-sky-200/75">
                    Satisfacție
                  </span>
                </div>
                <span className="h-8 w-px bg-white/15" aria-hidden="true" />
                <div>
                  <span className="inline-flex items-center gap-1 !font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold text-white tabular-nums leading-none">
                    <CountUp target={4.9} decimals={1} />
                    <Star size={15} className="fill-sky-300 text-sky-300" />
                  </span>
                  <span className="mt-1 block text-[11px] font-medium text-sky-200/75">
                    Rating mediu
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/camere"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-white hover:bg-sky-50 px-6 py-3.5 text-[13px] font-bold text-[#0f2950] shadow-[0_16px_36px_-10px_rgba(2,8,20,0.55)] transition-all duration-200 no-underline"
                >
                  <span>Descoperă camerele</span>
                  <ArrowRight
                    size={15}
                    className="text-[#0284c7] transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
                <Link
                  to="/facilitati"
                  className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/8 hover:bg-white/18 px-5 py-3.5 text-[13px] font-semibold text-white transition-all no-underline"
                >
                  Facilități
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="b" />
    </section>
  );
}
