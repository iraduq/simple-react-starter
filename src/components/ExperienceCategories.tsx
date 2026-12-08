import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
  Sun,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import WaveDivider from "./WaveDivider";

interface ExperienceItem {
  id: string;
  num: string;
  tag: string;
  title: string;
  subtitle: string;
  detail: string;
  meta: string;
  to: string;
  cta: string;
  icon: typeof Waves;
  img: string;
}

const EXPERIENCES: ExperienceItem[] = [
  {
    id: "plaja",
    num: "01",
    tag: "Plajă privată",
    title: "Dimineți liniștite la malul Mării Negre",
    subtitle:
      "La doar 150 de metri de hotel te așteaptă nisipul fin, șezlongurile rezervate pentru oaspeți și briza curată a dimineții.",
    detail: "Acces direct · 2 min de mers pe jos",
    meta: "150 m de hotel",
    to: "/facilitati",
    cta: "Vezi zona de plajă",
    icon: Waves,
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "gastronomie",
    num: "02",
    tag: "Gastronomie & Room Service",
    title: "Arome mediteraneene și servire în cameră",
    subtitle:
      "Preparate din pește proaspăt, mic dejun bogat și meniu digital din care comanzi direct în cameră cu urmărire live.",
    detail: "Restaurant propriu & Room Service live",
    meta: "07:30 – 22:30",
    to: "/places",
    cta: "Explorează meniul",
    icon: UtensilsCrossed,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "spa",
    num: "03",
    tag: "Piscină & Wellness",
    title: "Echilibru, piscină și relaxare totală",
    subtitle:
      "Piscină exterioară cu zonă lounge, saună finlandeză și sală de fitness modernă — un refugiu calm după orele la soare.",
    detail: "Piscină exterioară · Saună · Fitness",
    meta: "Inclus pentru oaspeți",
    to: "/facilitati",
    cta: "Descoperă zona Spa",
    icon: Sparkles,
    img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "apusuri",
    num: "04",
    tag: "Terase & Apusuri",
    title: "Seri calde și apusuri de neuitat",
    subtitle:
      "Cocktailuri artizanale pe terasă, lumină caldă peste mare și momente de tihnă departe de aglomerația stațiunii.",
    detail: "Lounge de seară · Bar & Terasă",
    meta: "Atmosferă intimă",
    to: "/places",
    cta: "Vezi locațiile",
    icon: Sun,
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1400&q=85",
  },
  {
    id: "nautice",
    num: "05",
    tag: "Aventură & Litoral",
    title: "Sporturi nautice și atracții locale",
    subtitle:
      "Paddleboard la răsărit, plimbări pe promenada Mamaia și recomandări alese atent de echipa noastră și de concierge-ul AI.",
    detail: "Activități pe valuri · Ghid local",
    meta: "În apropiere",
    to: "/places",
    cta: "Descoperă zona",
    icon: Compass,
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1400&q=85",
  },
];

export default function ExperienceCategories() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = EXPERIENCES[activeIndex];
  const ActiveIcon = current.icon;

  const prev = () =>
    setActiveIndex((i) => (i - 1 + EXPERIENCES.length) % EXPERIENCES.length);
  const next = () => setActiveIndex((i) => (i + 1) % EXPERIENCES.length);

  return (
    <section
      id="descopera"
      className="relative bg-[#081c3b] pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white"
    >
      {/* ── LIVING COASTAL TWILIGHT BACKDROP (PURE COOL OCEAN TONES, ZERO YELLOW) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={current.id}
            src={current.img}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="absolute inset-0 h-full w-full object-cover scale-110 blur-[8px] saturate-110"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/70 to-[#081c3b]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081c3b]/70 via-transparent to-[#081c3b]/65" />
      </div>

      {/* Breathing ocean-azure & crisp ice-white ambient lights */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, 34, -22, 0],
          y: [0, -24, 18, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-10 left-[-6%] w-[580px] h-[480px] rounded-full bg-[#2a76cf]/26 blur-[135px] z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, -28, 20, 0],
          y: [0, 22, -16, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-16 right-[-6%] w-[520px] h-[440px] rounded-full bg-[#38bdf8]/16 blur-[135px] z-0"
      />

      {/* Top solid #081c3b seam guard so WaveDivider above blends 100% seamlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/85 to-transparent z-0"
      />

      {/* Flowing white/ice-blue ocean wave SVG contours */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.16]"
      >
        <defs>
          <linearGradient id="expSilkWhite" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="expSilkIce" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
            <stop offset="50%" stopColor="#93c5fd" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,155 C260,65 520,240 820,145 C1090,60 1260,185 1480,115"
          stroke="url(#expSilkWhite)"
          strokeWidth="1.3"
        />
        <path
          d="M-40,205 C280,115 540,290 840,195 C1110,110 1280,235 1480,165"
          stroke="url(#expSilkIce)"
          strokeWidth="0.95"
        />
        <path
          d="M-40,575 C290,485 570,655 870,550 C1130,460 1300,595 1480,520"
          stroke="url(#expSilkWhite)"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── MODERN EDITORIAL HEADER + STEP CONTROLS ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-white/55" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-sky-200/90">
                Descoperă · Mamaia
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
              Experiențe care dau{" "}
              <span className="text-sky-200">ritm vacanței</span>
            </h2>
            <p className="mt-3.5 max-w-[490px] text-[15px] text-white/75 leading-relaxed font-light m-0">
              Explorează cele cinci capitole Hotel Radu — de la plaja privată și
              gastronomie până la spa, terase și aventură pe malul mării.
            </p>
          </div>

          {/* Crisp pure-white prev/next controls + live counter */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            <span className="text-[13px] font-semibold tracking-[0.14em] text-white/70 tabular-nums mr-1">
              <span className="text-white font-bold">{current.num}</span> / 0
              {EXPERIENCES.length}
            </span>
            <button
              type="button"
              onClick={prev}
              aria-label="Experiența anterioară"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/12 hover:bg-white text-white hover:text-[#0f2950] border border-white/25 hover:border-white transition-all duration-200 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Experiența următoare"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0f2950] hover:bg-sky-100 border border-white transition-all duration-200 shadow-lg cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* ── DESKTOP: EXPANDING HORIZONTAL PURE-WHITE GALLERY BLADES ── */}
        <div className="hidden lg:flex h-[540px] gap-4 items-stretch">
          {EXPERIENCES.map((item, idx) => {
            const isActive = idx === activeIndex;
            const Icon = item.icon;

            return (
              <motion.div
                key={item.id}
                layout
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveIndex(idx);
                  }
                }}
                transition={{
                  layout: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
                }}
                style={{ flex: isActive ? 3.8 : 0.78 }}
                className={`group relative overflow-hidden rounded-[30px] bg-white p-2 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white transition-shadow duration-500 ${
                  isActive
                    ? "shadow-[0_36px_90px_-24px_rgba(2,8,20,0.85)]"
                    : "shadow-[0_22px_50px_-22px_rgba(2,8,20,0.65)] opacity-90 hover:opacity-100"
                }`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-slate-100">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-1000 ease-out ${
                      isActive ? "scale-[1.03]" : "scale-100 group-hover:scale-105"
                    }`}
                  />

                  {/* Clean subtle scrim: bright & airy when active, cool navy veil when collapsed */}
                  <div
                    className={`absolute inset-0 transition-all duration-500 ${
                      isActive
                        ? "bg-gradient-to-t from-[#081c3b]/45 via-transparent to-black/15"
                        : "bg-gradient-to-t from-[#081c3b]/85 via-[#081c3b]/35 to-[#081c3b]/30 group-hover:via-[#081c3b]/20"
                    }`}
                  />

                  {/* COLLAPSED BLADE CONTENT */}
                  {!isActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-between py-5 px-2 z-10">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#133466] shadow-md transition-transform duration-300 group-hover:scale-110">
                        <Icon size={17} strokeWidth={2} />
                      </span>

                      <div className="flex flex-col items-center gap-3">
                        <span
                          className="text-[14px] font-bold tracking-[0.04em] text-white whitespace-nowrap drop-shadow"
                          style={{
                            writingMode: "vertical-rl",
                            transform: "rotate(180deg)",
                          }}
                        >
                          {item.tag}
                        </span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-[10.5px] font-bold text-white tabular-nums">
                          {item.num}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* EXPANDED ACTIVE CARD CONTENT — 100% PURE WHITE & DEEP NAVY */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        key={`content-${item.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35, delay: 0.12 }}
                        className="absolute inset-0 flex flex-col justify-between p-5 z-10"
                      >
                        {/* Top clean pure-white pills */}
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11.5px] font-bold tracking-[0.08em] uppercase text-[#0f2950] shadow-md">
                            <Icon size={14} className="text-[#133466]" />
                            <span>{item.meta}</span>
                          </span>

                          <span className="inline-flex items-center justify-center rounded-full bg-white/90 backdrop-blur-md px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.14em] text-[#0f2950] tabular-nums shadow-sm">
                            {item.num}
                          </span>
                        </div>

                        {/* Bottom pure-white architectural card */}
                        <motion.div
                          initial={{ y: 18, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{
                            duration: 0.4,
                            delay: 0.15,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="rounded-[22px] bg-white p-6 shadow-[0_24px_54px_-16px_rgba(4,14,32,0.5)]"
                        >
                          <div className="flex items-center justify-between gap-3 mb-2">
                            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#133466]" />
                              {item.tag}
                            </span>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-[#133466]">
                              {item.detail}
                            </span>
                          </div>

                          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] xl:text-[24px] font-bold text-[#0f2950] leading-snug tracking-[-0.025em] m-0">
                            {item.title}
                          </h3>

                          <div className="mt-3 flex items-end justify-between gap-5">
                            <p className="text-[13.5px] leading-relaxed text-slate-500 max-w-[430px] m-0">
                              {item.subtitle}
                            </p>

                            <Link
                              to={item.to}
                              onClick={(e) => e.stopPropagation()}
                              className="group/btn inline-flex items-center gap-2 rounded-xl bg-[#133466] hover:bg-[#1b4685] px-5 py-3 text-[12.5px] font-semibold text-white transition-all duration-200 shrink-0 no-underline shadow-[0_12px_26px_-10px_rgba(19,52,102,0.55)]"
                            >
                              <span>{item.cta}</span>
                              <ArrowUpRight
                                size={15}
                                className="transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                              />
                            </Link>
                          </div>
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── MOBILE / TABLET: CLEAN PURE-WHITE PILLS + FULL EXPANDED CARD ── */}
        <div className="lg:hidden space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {EXPERIENCES.map((item, idx) => {
              const isActive = idx === activeIndex;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-semibold transition-all cursor-pointer border ${
                    isActive
                      ? "bg-white text-[#0f2950] border-white shadow-md"
                      : "bg-white/10 text-white/85 border-white/15 hover:bg-white/15"
                  }`}
                >
                  <Icon size={14} />
                  <span>{item.tag}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-[28px] bg-white p-2.5 shadow-[0_28px_70px_-20px_rgba(2,8,20,0.75)]">
            <div className="relative h-[280px] sm:h-[340px] w-full overflow-hidden rounded-[20px] bg-slate-100">
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.id}
                  src={current.img}
                  alt={current.title}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>
              <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#0f2950] shadow-md">
                <ActiveIcon size={13} className="text-[#133466]" />
                <span>{current.meta}</span>
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  {current.num} · {current.tag}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-[#133466]">
                  {current.detail}
                </span>
              </div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-bold text-[#0f2950] leading-snug tracking-[-0.02em] m-0">
                {current.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate-500 m-0">
                {current.subtitle}
              </p>
              <Link
                to={current.to}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#133466] hover:bg-[#1b4685] px-5 py-2.5 text-[12.5px] font-semibold text-white no-underline transition"
              >
                <span>{current.cta}</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        </div>

        {/* Minimal crisp white progress dots */}
        <div className="mt-7 flex items-center justify-center gap-2">
          {EXPERIENCES.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Selectează ${item.tag}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer border-none p-0 ${
                  isActive
                    ? "w-8 bg-white"
                    : "w-2 bg-white/30 hover:bg-white/60"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="c" />
    </section>
  );
}
