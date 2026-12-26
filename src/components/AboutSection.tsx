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
          {/* ── LEFT (6 COLS): SCULPTURAL COASTAL ARCH DIPTYCH (ZERO OVERLAPPING CARDS) ── */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-start py-4">
            <div className="relative w-full max-w-[560px] mx-auto">
              {/* Subtle dashed orbital contour behind the diptych */}
              <svg
                aria-hidden="true"
                viewBox="0 0 560 560"
                fill="none"
                className="pointer-events-none hidden sm:block absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)] z-0 opacity-45"
              >
                <circle
                  cx="280"
                  cy="280"
                  r="252"
                  stroke="#7dd3fc"
                  strokeOpacity="0.28"
                  strokeWidth="1.4"
                  strokeDasharray="7 10"
                />
                <path
                  d="M46 410 C47 416, 50 419, 56 420 C50 421, 47 424, 46 430 C45 424, 42 421, 36 420 C42 419, 45 416, 46 410 Z"
                  fill="#7dd3fc"
                  fillOpacity="0.7"
                />
              </svg>

              {/* 2-Column Sculptural Gallery Diptych: Left Arch + Right Inverted Arch */}
              <div className="relative z-10 grid grid-cols-12 gap-4 sm:gap-5 items-start">
                {/* WINDOW 1 (7 COLS): Tall Pure Arch Frame — 100% Unobstructed Photo */}
                <motion.div
                  style={reduced ? undefined : { y: mainPhotoY }}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-7 flex flex-col"
                >
                  <div className="relative">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2.5 rounded-t-[190px] rounded-b-[28px] border border-sky-300/25"
                    />
                    <div className="rounded-t-[180px] rounded-b-[24px] bg-white p-2 shadow-[0_36px_90px_-24px_rgba(2,8,20,0.9)]">
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-[172px] rounded-b-[18px] bg-sky-50">
                        <img
                          src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1100&q=85"
                          alt="Suită caldă și luminoasă Hotel Radu"
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Clean editorial caption resting peacefully in the dark sky below Window 1 */}
                  <div className="mt-6 pl-2 flex items-center gap-3 select-none">
                    <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-sky-200/85">
                      12 ani tradiție
                    </span>
                    <span className="h-1 w-1 rounded-full bg-sky-300/60" aria-hidden="true" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/75">
                      150 m de plajă
                    </span>
                  </div>
                </motion.div>

                {/* WINDOW 2 (5 COLS): Rotating Seal + Handwritten Note in open top pocket + Inverted Arch Photo */}
                <motion.div
                  style={reduced ? undefined : { y: polaroidY }}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-5 flex flex-col items-center"
                >
                  {/* Open negative-space pocket above Window 2: Rotating Seal + Handwritten Note (zero clipping!) */}
                  <div className="flex flex-col items-center mb-5 select-none" aria-hidden="true">
                    <div className="relative flex h-[96px] w-[96px] sm:h-[104px] sm:w-[104px] items-center justify-center">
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
                          fillOpacity="0.55"
                          stroke="#7dd3fc"
                          strokeOpacity="0.38"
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
                      <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-white/12 border border-sky-300/40 text-sky-200">
                        <Sparkles size={14} />
                      </span>
                    </div>

                    <span
                      className="mt-3 text-[21px] sm:text-[23px] leading-none text-sky-100 -rotate-2 whitespace-nowrap"
                      style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
                    >
                      Briza Mării Negre
                    </span>
                    <svg width="26" height="24" viewBox="0 0 26 24" fill="none" className="mt-1">
                      <path
                        d="M14 2 C 10 8, 10 14, 13 20"
                        stroke="#38bdf8"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeDasharray="4 4"
                      />
                      <path
                        d="M8 16 L13 21 L18 16"
                        stroke="#38bdf8"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Inverted-Arch Window 2 — 100% Unobstructed Sea & Pool Photo */}
                  <div className="relative w-full">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-2 rounded-b-[150px] rounded-t-[24px] border border-sky-300/25"
                    />
                    <div className="rounded-b-[142px] rounded-t-[20px] bg-white p-2 shadow-[0_32px_80px_-22px_rgba(2,8,20,0.88)]">
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-b-[134px] rounded-t-[14px] bg-sky-50">
                        <img
                          src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1000&q=85"
                          alt="Piscină infinity cu vedere spre mare"
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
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
