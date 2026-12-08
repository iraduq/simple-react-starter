import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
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
    detail: "Acces direct · 2 minute de mers pe jos",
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
    detail: "Restaurant propriu & Room Service digital",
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

  return (
    <section
      id="descopera"
      className="relative bg-[#081c3b] pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden text-white"
    >
      {/* ── LIVING COASTAL ATMOSPHERE BACKGROUND (MATCHING ABOUTSECTION) ── */}
      {/* 1. Dynamic ambient photo veil that crossfades softly with active experience */}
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
            animate={{ opacity: 0.22 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="absolute inset-0 h-full w-full object-cover scale-110 blur-[6px] saturate-125"
          />
        </AnimatePresence>
        {/* Seamless blend into #081c3b at top/bottom so WaveDividers have zero seam */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#081c3b] via-[#081c3b]/65 to-[#081c3b]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081c3b]/75 via-transparent to-[#081c3b]/55" />
      </div>

      {/* 2. Gently drifting coastal light orbs (warm sunset gold + vibrant azure sea) */}
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, 32, -22, 0],
          y: [0, -24, 18, 0],
          scale: [1, 1.09, 0.96, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-6 left-[-6%] w-[580px] h-[480px] rounded-full bg-[#2a76cf]/26 blur-[130px] z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          x: [0, -30, 22, 0],
          y: [0, 20, -18, 0],
          scale: [1, 1.08, 0.95, 1],
        }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-16 right-[-6%] w-[540px] h-[460px] rounded-full bg-[#e2be70]/18 blur-[130px] z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.3, 0.65, 0.3], scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[340px] rounded-full bg-[#38bdf8]/12 blur-[140px] z-0"
      />

      {/* 3. Flowing ocean & sunset gold contour lines */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full z-0 opacity-[0.17]"
      >
        <defs>
          <linearGradient id="expWaveGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e2be70" stopOpacity="0" />
            <stop offset="45%" stopColor="#e2be70" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="expWaveSea" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
            <stop offset="55%" stopColor="#93c5fd" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#e2be70" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-40,160 C240,75 480,245 780,155 C1060,70 1240,190 1480,120"
          stroke="url(#expWaveGold)"
          strokeWidth="1.4"
        />
        <path
          d="M-40,205 C260,120 500,290 800,200 C1080,115 1260,235 1480,165"
          stroke="url(#expWaveSea)"
          strokeWidth="1"
        />
        <path
          d="M-40,560 C280,475 560,645 860,540 C1120,450 1290,585 1480,510"
          stroke="url(#expWaveGold)"
          strokeWidth="1.2"
        />
        <path
          d="M-40,605 C300,520 580,685 880,585 C1140,495 1310,625 1480,555"
          stroke="url(#expWaveSea)"
          strokeWidth="0.9"
        />
      </svg>

      {/* 4. Subtle masked dot grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.85) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 50%, black 20%, transparent 80%)",
        }}
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── CLEAN MODERN HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="max-w-[580px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#e2be70]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#e2be70]">
                Descoperă · Mamaia
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.1rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
              Experiențe care dau{" "}
              <span className="text-[#e2be70]">ritm vacanței</span>
            </h2>
          </div>

          <p className="max-w-[430px] text-[15px] text-white/80 leading-relaxed font-light m-0">
            Selectează oricare dintre capitolele de mai jos pentru a descoperi
            atmosfera Hotel Radu — de la plajă și gastronomie până la spa și
            serile la malul mării.
          </p>
        </div>

        {/* ── ELEGANT WHITE EDITORIAL STAGE ON LIVING COASTAL BACKDROP ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT: ONE CRISP LUMINOUS WHITE ARCHITECTURAL PANEL (ZERO BLUE-ON-BLUE!) */}
          <div className="lg:col-span-5">
            <div className="rounded-[28px] bg-white p-2.5 sm:p-3.5 shadow-[0_32px_80px_-24px_rgba(2,8,20,0.7)] ring-1 ring-white/80">
              <div className="flex flex-col gap-1.5">
                {EXPERIENCES.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveIndex(idx);
                        }
                      }}
                      className={`group relative rounded-[20px] transition-all duration-300 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c69a3f] ${
                        isActive
                          ? "bg-[#f8f6f1] border border-[#e7dfd0] p-4 sm:p-5 shadow-[0_8px_24px_-14px_rgba(19,52,102,0.16)]"
                          : "bg-white border border-transparent px-4 py-3.5 hover:bg-slate-50/90"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                              isActive
                                ? "bg-[#133466] text-[#e2be70] shadow-[0_8px_20px_-6px_rgba(19,52,102,0.45)]"
                                : "bg-[#f8f6f1] border border-[#e7dfd0] text-[#9c7624] group-hover:border-[#c69a3f]/60"
                            }`}
                          >
                            <Icon size={18} strokeWidth={2} />
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10.5px] font-bold tracking-[0.16em] text-[#9c7624] tabular-nums">
                                {item.num}
                              </span>
                              {!isActive && (
                                <span className="text-[11.5px] font-medium text-slate-400 truncate">
                                  · {item.meta}
                                </span>
                              )}
                            </div>
                            <h3
                              className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[15.5px] sm:text-[16.5px] font-bold tracking-[-0.015em] transition-colors m-0 truncate ${
                                isActive
                                  ? "text-[#132f57]"
                                  : "text-[#132f57]/85 group-hover:text-[#132f57]"
                              }`}
                            >
                              {item.tag}
                            </h3>
                          </div>
                        </div>

                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                            isActive
                              ? "bg-[#133466] text-[#e2be70]"
                              : "bg-slate-100 text-slate-400 group-hover:bg-[#f8f6f1] group-hover:text-[#9c7624]"
                          }`}
                        >
                          <ArrowRight
                            size={14}
                            className={`transition-transform duration-200 ${
                              isActive ? "translate-x-0.5" : ""
                            }`}
                          />
                        </span>
                      </div>

                      {/* Expanded content inside active warm-ivory item */}
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3.5 pt-3.5 border-t border-[#e7dfd0]">
                              <p className="text-[13.5px] leading-relaxed text-slate-600 m-0">
                                {item.subtitle}
                              </p>
                              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#e7dfd0] px-3 py-1 text-[11px] font-semibold text-[#9c7624]">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#c69a3f]" />
                                  {item.detail}
                                </span>
                                <Link
                                  to={item.to}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#133466] hover:text-[#9c7624] transition-colors no-underline"
                                >
                                  <span>{item.cta}</span>
                                  <ArrowUpRight size={14} />
                                </Link>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: CRISP WHITE-MATTED GALLERY PHOTO STAGE */}
          <div className="lg:col-span-7">
            <div className="relative">
              {/* Crisp white outer gallery mat */}
              <div className="rounded-[30px] bg-white/95 p-2.5 shadow-[0_32px_80px_-24px_rgba(2,8,20,0.75)]">
                <div className="relative h-[390px] sm:h-[460px] lg:h-[495px] w-full overflow-hidden rounded-[22px] bg-slate-100">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <img
                        src={current.img}
                        alt={current.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10" />
                    </motion.div>
                  </AnimatePresence>

                  {/* Top corner crisp white pill */}
                  <div className="absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] uppercase text-[#132f57] shadow-md">
                    <ActiveIcon size={13} className="text-[#9c7624]" />
                    <span>{current.meta}</span>
                  </div>

                  {/* Bottom crisp white editorial caption card */}
                  <div className="absolute inset-x-4 sm:inset-x-5 bottom-4 sm:bottom-5 z-10">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={current.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.3 }}
                        className="rounded-2xl bg-white/96 backdrop-blur-md p-4 sm:p-5 shadow-[0_18px_45px_-14px_rgba(2,8,20,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="max-w-[420px]">
                          <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#9c7624] mb-1">
                            {current.num} · {current.tag}
                          </span>
                          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] sm:text-[20.5px] font-bold text-[#132f57] leading-snug tracking-[-0.02em] m-0">
                            {current.title}
                          </h3>
                        </div>

                        <Link
                          to={current.to}
                          className="group inline-flex items-center gap-2 self-start sm:self-center rounded-xl bg-[#133466] hover:bg-[#1b4685] px-4.5 py-2.5 text-[12px] font-semibold text-white transition-all duration-200 shrink-0 no-underline shadow-sm"
                        >
                          <span>{current.cta}</span>
                          <ArrowUpRight
                            size={14}
                            className="text-[#e2be70] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </Link>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Clean interactive thumbnail selector strip */}
              <div className="mt-4 grid grid-cols-5 gap-2.5 sm:gap-3">
                {EXPERIENCES.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={item.tag}
                      className={`group relative h-14 sm:h-16 overflow-hidden rounded-xl border-2 transition-all duration-300 cursor-pointer p-0 ${
                        isActive
                          ? "border-white ring-2 ring-[#e2be70]/70 scale-[1.03] shadow-lg"
                          : "border-white/25 opacity-65 hover:opacity-100 hover:border-white/70"
                      }`}
                    >
                      <img
                        src={item.img}
                        alt={item.tag}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div
                        className={`absolute inset-0 transition-opacity ${
                          isActive ? "bg-black/5" : "bg-[#081c3b]/30"
                        }`}
                      />
                      <span className="absolute bottom-1 left-2 text-[10px] font-bold tabular-nums text-white drop-shadow">
                        {item.num}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="c" />
    </section>
  );
}
