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
      "La doar 150 de metri de hotel te așteaptă nisipul fin, șezlongurile rezervate și briza curată a dimineții.",
    detail: "Acces direct · 2 min",
    meta: "150 m de hotel",
    to: "/facilitati",
    cta: "Vezi plaja",
    icon: Waves,
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "gastronomie",
    num: "02",
    tag: "Gastronomie & Room Service",
    title: "Arome mediteraneene și servire în cameră",
    subtitle:
      "Preparate din pește proaspăt, mic dejun bogat și meniu digital din care comanzi direct în cameră.",
    detail: "Meniu digital live",
    meta: "07:30 – 22:30",
    to: "/places",
    cta: "Vezi meniul",
    icon: UtensilsCrossed,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "spa",
    num: "03",
    tag: "Piscină & Wellness",
    title: "Echilibru, piscină și relaxare totală",
    subtitle:
      "Piscină exterioară cu zonă lounge, saună finlandeză și sală de fitness modernă — refugiu calm după plajă.",
    detail: "Piscină · Saună · Fitness",
    meta: "Inclus oaspeți",
    to: "/facilitati",
    cta: "Zona Spa",
    icon: Sparkles,
    img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "apusuri",
    num: "04",
    tag: "Terase & Apusuri",
    title: "Seri calde și apusuri de neuitat",
    subtitle:
      "Cocktailuri artizanale pe terasă, lumină caldă peste mare și momente de tihnă departe de aglomerație.",
    detail: "Bar & Terasă",
    meta: "Atmosferă intimă",
    to: "/places",
    cta: "Vezi locațiile",
    icon: Sun,
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "nautice",
    num: "05",
    tag: "Aventură & Litoral",
    title: "Sporturi nautice și atracții locale",
    subtitle:
      "Paddleboard la răsărit, plimbări pe promenada Mamaia și recomandări alese de echipa noastră.",
    detail: "Activități & ghid",
    meta: "În apropiere",
    to: "/places",
    cta: "Descoperă",
    icon: Compass,
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=85",
  },
];

export default function ExperienceCategories() {
  const [startIndex, setStartIndex] = useState(0);
  const [hoveredBg, setHoveredBg] = useState<string>(EXPERIENCES[0].img);

  const maxStart = EXPERIENCES.length - 3; // 2 (shows 3 full cards cleanly on desktop)
  const prev = () => setStartIndex((i) => (i <= 0 ? maxStart : i - 1));
  const next = () => setStartIndex((i) => (i >= maxStart ? 0 : i + 1));

  // Get 3 visible cards starting at startIndex (wraps smoothly if needed)
  const visibleDesktop = [0, 1, 2].map(
    (offset) => EXPERIENCES[(startIndex + offset) % EXPERIENCES.length],
  );

  return (
    <section
      id="descopera"
      className="relative bg-[#081c3b] pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white"
    >
      {/* ── LIVING COASTAL TWILIGHT BACKDROP (PURE COOL OCEAN TONES) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={hoveredBg}
            src={hoveredBg}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.18 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="absolute inset-0 h-full w-full object-cover scale-110 blur-[8px] saturate-110"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/72 to-[#081c3b]" />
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
        className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.15]"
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
        {/* ── MODERN EDITORIAL HEADER + CAROUSEL CONTROLS ── */}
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
            <p className="mt-3.5 max-w-[500px] text-[15px] text-white/75 leading-relaxed font-light m-0">
              Explorează cele cinci capitole Hotel Radu — de la plaja privată și
              gastronomie până la spa, terase și aventură pe malul mării.
            </p>
          </div>

          {/* Crisp pure-white carousel navigation */}
          <div className="hidden lg:flex items-center gap-3">
            <span className="text-[12.5px] font-semibold tracking-[0.12em] text-white/65 tabular-nums mr-1">
              <span className="text-white font-bold">
                0{startIndex + 1}–0{startIndex + 3}
              </span>{" "}
              / 0{EXPERIENCES.length}
            </span>
            <button
              type="button"
              onClick={prev}
              aria-label="Experiențele anterioare"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/12 hover:bg-white text-white hover:text-[#0f2950] border border-white/25 hover:border-white transition-all duration-200 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Experiențele următoare"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0f2950] hover:bg-sky-100 border border-white transition-all duration-200 shadow-lg cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* ── DESKTOP: 3 FULL-PROPORTIONED PURE-WHITE EDITORIAL CARDS (ZERO YELLOW, FULL-BLEED PHOTO TOP) ── */}
        <div className="hidden lg:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={startIndex}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-3 gap-7 items-stretch"
            >
              {visibleDesktop.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onMouseEnter={() => setHoveredBg(item.img)}
                    className="group flex flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_28px_70px_-24px_rgba(2,8,20,0.82)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_36px_80px_-22px_rgba(2,8,20,0.92)] no-underline"
                  >
                    {/* Edge-to-edge bright unobstructed photo */}
                    <div className="relative h-[250px] w-full overflow-hidden bg-slate-100">
                      <img
                        src={item.img}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#081c3b]/35 to-transparent" />

                      {/* Minimal top badges */}
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#0f2950] shadow-sm">
                          <span className="text-[#133466] tabular-nums">
                            {item.num}
                          </span>
                          <span className="opacity-30">·</span>
                          <span>{item.meta}</span>
                        </span>

                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 backdrop-blur-md text-[#133466] shadow-sm transition-transform duration-300 group-hover:scale-110">
                          <Icon size={16} strokeWidth={2} />
                        </span>
                      </div>
                    </div>

                    {/* Clean pure-white body below photo */}
                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-[#133466] mb-3.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#133466]" />
                          {item.tag}
                        </span>

                        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19.5px] font-bold text-[#0f2950] leading-snug tracking-[-0.02em] mb-2.5 m-0">
                          {item.title}
                        </h3>

                        <p className="text-[13.5px] leading-[1.68] text-slate-500 m-0">
                          {item.subtitle}
                        </p>
                      </div>

                      {/* Crisp hairline footer */}
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="text-[12px] font-medium text-slate-400 truncate">
                          {item.detail}
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#133466] group-hover:bg-[#1b4685] px-4 py-2 text-[12px] font-semibold text-white transition-colors shrink-0">
                          <span>{item.cta}</span>
                          <ArrowUpRight
                            size={14}
                            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Clean page indicator pills */}
          <div className="mt-8 flex items-center justify-center gap-2">
            {[0, 1, 2].map((pos) => {
              const active = startIndex === pos;
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setStartIndex(pos)}
                  aria-label={`Pagina ${pos + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer border-none p-0 ${
                    active ? "w-9 bg-white" : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* ── MOBILE / TABLET: HORIZONTAL SNAP CARD RAIL ── */}
        <div className="lg:hidden flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-4 px-4">
          {EXPERIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.to}
                className="group snap-start shrink-0 w-[84vw] sm:w-[360px] flex flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_24px_60px_-20px_rgba(2,8,20,0.8)] no-underline"
              >
                <div className="relative h-[220px] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.img}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[#0f2950] shadow-sm">
                      {item.num} · {item.meta}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#133466] shadow-sm">
                      <Icon size={15} />
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-[#133466] mb-3">
                      {item.tag}
                    </span>
                    <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-bold text-[#0f2950] leading-snug mb-2 m-0">
                      {item.title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-slate-500 m-0">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-[11.5px] font-medium text-slate-400">
                      {item.detail}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#133466] px-3.5 py-2 text-[12px] font-semibold text-white">
                      {item.cta}
                      <ArrowUpRight size={13.5} />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="c" />
    </section>
  );
}
