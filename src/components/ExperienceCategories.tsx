import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Moon,
  Sparkles,
  Star,
  Sun,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import WaveDivider from "./WaveDivider";

interface ExperienceItem {
  id: string;
  num: string;
  hour: string;
  tag: string;
  badgeRight: string;
  title: string;
  subtitle: string;
  highlights: [string, string, string];
  detailLabel: string;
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
    hour: "08:00",
    tag: "Plajă privată",
    badgeRight: "4.9/5",
    title: "Dimineți liniștite la malul Mării Negre",
    subtitle:
      "La doar 150 de metri de hotel te așteaptă nisipul fin, șezlongurile rezervate și briza curată a dimineții.",
    highlights: ["Șezlonguri rezervate", "Prosoape incluse", "Beach bar"],
    detailLabel: "Acces rapid",
    detail: "Direct · 2 min pe jos",
    meta: "150 m plajă",
    to: "/facilitati",
    cta: "Vezi plaja",
    icon: Waves,
    img: "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "gastronomie",
    num: "02",
    hour: "12:30",
    tag: "Gastronomie",
    badgeRight: "Meniu live",
    title: "Arome mediteraneene și servire în cameră",
    subtitle:
      "Preparate din pește proaspăt, mic dejun bogat și meniu digital din care comanzi direct în cameră.",
    highlights: ["Mic dejun bogat", "Pește proaspăt", "Comandă live"],
    detailLabel: "Servire",
    detail: "Meniu digital în cameră",
    meta: "07:30–22:30",
    to: "/places",
    cta: "Vezi meniul",
    icon: UtensilsCrossed,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "spa",
    num: "03",
    hour: "16:00",
    tag: "Wellness",
    badgeRight: "Inclus",
    title: "Echilibru, piscină și relaxare totală",
    subtitle:
      "Piscină exterioară cu zonă lounge, saună finlandeză și sală de fitness modernă — refugiu calm după plajă.",
    highlights: ["Piscină infinity", "Saună finlandeză", "Sală fitness"],
    detailLabel: "Facilități",
    detail: "Acces inclus oaspeților",
    meta: "Spa & Piscină",
    to: "/facilitati",
    cta: "Zona Spa",
    icon: Sparkles,
    img: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "apusuri",
    num: "04",
    hour: "19:30",
    tag: "Terase",
    badgeRight: "Panoramă",
    title: "Seri calde și apusuri de neuitat",
    subtitle:
      "Cocktailuri artizanale pe terasă, lumină caldă peste mare și momente de tihnă departe de aglomerație.",
    highlights: ["Cocktailuri signature", "Vedere la mare", "Zonă lounge"],
    detailLabel: "Atmosferă",
    detail: "Bar & terasă panoramică",
    meta: "Terasă mare",
    to: "/places",
    cta: "Vezi locațiile",
    icon: Sun,
    img: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "nautice",
    num: "05",
    hour: "21:00",
    tag: "Litoral",
    badgeRight: "Ghid 24/7",
    title: "Sporturi nautice și atracții locale",
    subtitle:
      "Paddleboard la răsărit, plimbări pe promenada Mamaia și recomandări alese de echipa noastră.",
    highlights: ["Paddleboard & caiac", "Promenada Mamaia", "Ghid local 24/7"],
    detailLabel: "Experiențe",
    detail: "Activități & recomandări",
    meta: "Litoral",
    to: "/places",
    cta: "Descoperă",
    icon: Compass,
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=85",
  },
];

function ExperienceCard({
  item,
  mobile = false,
  isHighlighted = false,
  onHover,
}: {
  item: ExperienceItem;
  mobile?: boolean;
  isHighlighted?: boolean;
  onHover?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      onMouseEnter={onHover}
      className={`group flex flex-col overflow-hidden rounded-[28px] bg-white p-2 transition-all duration-400 no-underline ${
        mobile
          ? "snap-center shrink-0 w-[82vw] max-w-[336px] sm:w-[356px] sm:max-w-none shadow-[0_24px_60px_-22px_rgba(2,8,20,0.88)]"
          : `w-full shadow-[0_28px_72px_-24px_rgba(2,8,20,0.92)] hover:-translate-y-2 hover:shadow-[0_38px_90px_-22px_rgba(125,211,252,0.38)] ${
              isHighlighted
                ? "ring-2 ring-white shadow-[0_34px_84px_-20px_rgba(186,230,253,0.45)]"
                : "ring-1 ring-white/75 hover:ring-white"
            }`
      }`}
    >
      {/* Bright sunlit coastal photo inside crisp white gallery mat with sculpted white shoreline wave */}
      <div
        className={`relative w-full overflow-hidden rounded-t-[22px] bg-sky-50 ${
          mobile ? "h-[200px] sm:h-[220px]" : "h-[252px] xl:h-[272px]"
        }`}
      >
        <img
          src={item.img}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.07]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#081c3b]/32 to-transparent"
        />

        {/* Crisp pure-white top floating badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/96 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#0f2950] shadow-sm">
            <span className="text-[#0284c7] tabular-nums">{item.num}</span>
            <span className="opacity-30">·</span>
            <span className="font-mono">{item.hour}</span>
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#0f2950] shadow-sm">
            <Star size={10.5} className="fill-[#0284c7] text-[#0284c7] shrink-0" />
            <span>{item.badgeRight}</span>
          </span>
        </div>

        {/* Sculptural white ocean-wave edge smoothly merging photo into pure white card body */}
        <svg
          viewBox="0 0 400 36"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[1px] inset-x-0 w-full h-[26px] sm:h-[30px]"
        >
          <path
            d="M0 24 C 95 4, 195 36, 300 14 C 345 5, 378 12, 400 18 L 400 36 L 0 36 Z"
            fill="#ffffff"
          />
        </svg>
      </div>

      {/* Pure-white airy editorial body */}
      <div className="relative flex flex-1 flex-col justify-between px-5 pt-2 pb-5">
        {/* Crisp white & coastal-blue floating medallion straddling the shoreline wave */}
        <span className="absolute -top-9 right-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-sky-200/90 text-[#0284c7] ring-4 ring-white shadow-[0_12px_26px_-8px_rgba(2,132,199,0.35)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-[#0284c7] group-hover:border-[#0284c7] group-hover:text-white">
          <Icon size={20} strokeWidth={2} />
        </span>

        <div>
          <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0284c7] mb-2">
            {item.tag} · {item.meta}
          </span>

          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] sm:text-[21.5px] font-bold text-[#0f2950] group-hover:text-[#0284c7] leading-[1.22] tracking-[-0.02em] transition-colors pr-10 m-0">
            {item.title}
          </h3>

          <p className="mt-2.5 text-[13.5px] text-slate-500 leading-[1.65] line-clamp-2 m-0">
            {item.subtitle}
          </p>
        </div>

        {/* Clean hairline footer with subtle dot perks + coastal sky circular button */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              {item.detailLabel}
            </span>
            <span className="mt-0.5 block text-[12.5px] font-semibold text-[#132f57] truncate">
              {item.highlights[0]} · {item.highlights[1]}
            </span>
          </div>

          <span
            aria-label={item.cta}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 border border-sky-200/80 text-[#0284c7] transition-all duration-300 group-hover:border-[#0284c7] group-hover:bg-[#0284c7] group-hover:text-white group-hover:scale-105"
          >
            <ArrowUpRight
              size={16}
              strokeWidth={2.2}
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

const ARC_STATIONS = [
  { xPct: 12.2, yPct: 72.9, orb: "sunrise" as const },
  { xPct: 31.1, yPct: 53.6, orb: "day" as const },
  { xPct: 50.0, yPct: 47.3, orb: "day" as const },
  { xPct: 68.9, yPct: 53.6, orb: "sunset" as const },
  { xPct: 87.8, yPct: 72.9, orb: "night" as const },
];

const MARQUEE_ITEMS = [
  "PLAJĂ PRIVATĂ · 150 M",
  "ACCES SMART LOCK PIN",
  "MENIU DIGITAL LIVE",
  "AI CONCIERGE 24/7",
  "PISCINĂ & SAUNĂ",
  "APUSURI PE TERASĂ",
];

export default function ExperienceCategories() {
  const reduced = useReducedMotion();
  const [startIndex, setStartIndex] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [hoveredBg, setHoveredBg] = useState<string>(EXPERIENCES[0].img);

  const railRef = useRef<HTMLDivElement>(null);
  const [activeCard, setActiveCard] = useState(0);

  // Pe telefon: cardul cel mai apropiat de centru este cel activ.
  const onRailScroll = () => {
    const rail = railRef.current;
    if (!rail) return;
    const center = rail.scrollLeft + rail.clientWidth / 2;
    const cards = Array.from(rail.children) as HTMLElement[];
    const distance = (el: HTMLElement) =>
      Math.abs(el.offsetLeft + el.offsetWidth / 2 - center);
    let best = 0;
    cards.forEach((el, i) => {
      if (distance(el) < distance(cards[best])) best = i;
    });
    setActiveCard(best);
  };

  const goToCard = (i: number) => {
    const rail = railRef.current;
    const card = rail?.children[i] as HTMLElement | undefined;
    if (!rail || !card) return;
    rail.scrollTo({
      left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2,
      behavior: "smooth",
    });
  };

  const maxStart = EXPERIENCES.length - 3; // 2 (shows 3 full cards cleanly on desktop)
  const prev = () => setStartIndex((i) => (i <= 0 ? maxStart : i - 1));
  const next = () => setStartIndex((i) => (i >= maxStart ? 0 : i + 1));

  const selectChapter = (idx: number) => {
    setActiveChapter(idx);
    setHoveredBg(EXPERIENCES[idx].img);
    setStartIndex(Math.min(maxStart, Math.max(0, idx - 1)));
    goToCard(idx);
  };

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

      {/* Subtle luminous white/sky dotted vertical rails in ultra-wide outer margins */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[1680px]:flex flex-col items-center gap-4 absolute left-6 top-1/2 -translate-y-1/2 z-10 select-none"
      >
        <span className="h-14 border-l border-dashed border-sky-200/45" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/75" />
        <span
          className="text-[10px] font-bold tracking-[0.28em] uppercase text-sky-200/55 whitespace-nowrap"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          08:00 — 21:00 · Ritmul Zilei
        </span>
        <span className="h-14 border-l border-dashed border-sky-200/45" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none hidden min-[1680px]:flex flex-col items-center gap-4 absolute right-6 top-1/2 -translate-y-1/2 z-10 select-none"
      >
        <span className="h-14 border-l border-dashed border-sky-200/45" />
        <span
          className="text-[10px] font-bold tracking-[0.28em] uppercase text-sky-200/55 whitespace-nowrap"
          style={{ writingMode: "vertical-rl" }}
        >
          Hotel Radu · Marea Neagră
        </span>
        <span className="h-1.5 w-1.5 rounded-full bg-white/75" />
        <span className="h-14 border-l border-dashed border-sky-200/45" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto">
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

        {/* ── LIVING CELESTIAL SUN-ARC HORIZON (CLEAN SKY + TWINKLING STARS + LUMINOUS SEA WAVE) ── */}
        {(() => {
          const activeStation = ARC_STATIONS[activeChapter] ?? ARC_STATIONS[0];
          const isNight = activeStation.orb === "night";
          const activeX = (activeStation.xPct / 100) * 1200;
          const activeY = (activeStation.yPct / 100) * 146;
          return (
            <div className="relative mb-9 hidden md:block h-[150px] w-full select-none">
              {/* Celestial sky arc + vertical light reflection + delicate twin coastal sea waves */}
              <svg
                viewBox="0 0 1200 150"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="sunArcStroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
                    <stop offset="22%" stopColor="#ffffff" stopOpacity="0.65" />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="78%" stopColor="#ffffff" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.12" />
                  </linearGradient>
                  <linearGradient id="seaHorizonWave" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                    <stop offset="20%" stopColor="#bae6fd" stopOpacity="0.32" />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity="0.58" />
                    <stop offset="80%" stopColor="#bae6fd" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="sunLightBeam" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Crisp white dotted celestial arc */}
                <path
                  d="M 40 124 Q 600 14 1160 124"
                  stroke="url(#sunArcStroke)"
                  strokeWidth="1.9"
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Soft vertical beam of light connecting the active orb down to the sea line */}
                <line
                  x1={activeX}
                  y1={activeY + 14}
                  x2={activeX}
                  y2="132"
                  stroke="url(#sunLightBeam)"
                  strokeWidth="1.4"
                  strokeDasharray="3 5"
                  vectorEffect="non-scaling-stroke"
                />

                {/* Graceful twin sea-horizon wave ripples */}
                <path
                  d="M 24 132 Q 160 124 300 132 T 600 132 T 900 132 T 1176 132"
                  stroke="url(#seaHorizonWave)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M 110 141 Q 260 135 410 141 T 720 141 T 1090 141"
                  stroke="url(#seaHorizonWave)"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="5 7"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* Subtle twinkling coastal constellation stars in the upper dark navy sky */}
              {[
                { left: "21%", top: "24%", delay: 0 },
                { left: "41%", top: "10%", delay: 0.9 },
                { left: "60%", top: "12%", delay: 1.7 },
                { left: "79%", top: "26%", delay: 0.4 },
              ].map((star) => (
                <motion.svg
                  key={star.left}
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                  style={{ left: star.left, top: star.top }}
                  animate={reduced ? undefined : { opacity: [0.25, 0.85, 0.25], scale: [0.9, 1.15, 0.9] }}
                  transition={{ duration: 3.6, delay: star.delay, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <path
                    d="M8 1 C8.4 5.2, 10.8 7.6, 15 8 C10.8 8.4, 8.4 10.8, 8 15 C7.6 10.8, 5.2 8.4, 1 8 C5.2 7.6, 7.6 5.2, 8 1 Z"
                    fill="#bae6fd"
                  />
                </motion.svg>
              ))}

              {/* Pure-white water reflection shimmer drifting under the orbiting orb */}
              <motion.div
                aria-hidden="true"
                animate={{ left: `${activeStation.xPct}%` }}
                transition={
                  reduced
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 140, damping: 20 }
                }
                className="pointer-events-none absolute bottom-[12px] -translate-x-1/2 flex flex-col items-center gap-[4px]"
              >
                <span className="block h-[2px] w-24 rounded-full bg-white/90 blur-[0.5px]" />
                <span className="block h-[1.5px] w-12 rounded-full bg-sky-200/70" />
              </motion.div>

              {/* Orbiting Pure-White & Coastal-Blue Sun / Moon Orb */}
              <motion.div
                aria-hidden="true"
                animate={{
                  left: `${activeStation.xPct}%`,
                  top: `${activeStation.yPct}%`,
                }}
                transition={
                  reduced
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 150, damping: 20 }
                }
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              >
                <span className="absolute h-14 w-14 rounded-full bg-white/30 blur-md" />
                <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#0284c7] shadow-[0_0_28px_rgba(255,255,255,0.85)] ring-4 ring-white/25">
                  {isNight ? <Moon size={15} strokeWidth={2.2} /> : <Sun size={16} strokeWidth={2.2} />}
                </span>
              </motion.div>

              {/* 5 Crisp White Celestial Stations sitting directly on the arc */}
              {EXPERIENCES.map((exp, idx) => {
                const st = ARC_STATIONS[idx];
                const isSelected = activeChapter === idx;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => selectChapter(idx)}
                    onMouseEnter={() => {
                      setActiveChapter(idx);
                      setHoveredBg(exp.img);
                    }}
                    style={{ left: `${st.xPct}%`, top: `${st.yPct}%` }}
                    className="group absolute z-30 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center bg-transparent border-none p-2 cursor-pointer focus:outline-none"
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                        isSelected
                          ? "scale-0 opacity-0"
                          : "bg-white/80 ring-4 ring-white/15 group-hover:scale-125 group-hover:bg-white"
                      }`}
                    />

                    {/* Crisp white pill label floating neatly above each arc node */}
                    <span
                      className={`absolute bottom-full mb-4 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 transition-all duration-300 ${
                        isSelected
                          ? "bg-white text-[#0f2950] shadow-[0_10px_28px_-6px_rgba(2,8,20,0.65)] -translate-y-0.5"
                          : "bg-white/10 text-white/90 border border-white/20 backdrop-blur-sm group-hover:bg-white/20 group-hover:text-white"
                      }`}
                    >
                      <span
                        className={`font-mono text-[10.5px] font-bold tracking-[0.1em] ${
                          isSelected ? "text-[#0284c7]" : "text-sky-200"
                        }`}
                      >
                        {exp.hour}
                      </span>
                      <span className="opacity-35 text-[10px]">·</span>
                      <span className="text-[12px] font-bold tracking-[-0.01em]">
                        {exp.tag}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })()}

        {/* ── DESKTOP: 3 CLEAN BOUTIQUE CARDS (SAME STYLE AS FEATURED ROOMS) ── */}
        <div className="hidden lg:block">
          <AnimatePresence mode="wait">
            <motion.div
              key={startIndex}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-3 gap-7 lg:gap-8 items-stretch"
            >
            {visibleDesktop.map((item) => {
                const idx = EXPERIENCES.findIndex((e) => e.id === item.id);
                return (
                  <ExperienceCard
                    key={item.id}
                    item={item}
                    isHighlighted={idx === activeChapter}
                    onHover={() => {
                      setHoveredBg(item.img);
                      if (idx >= 0) setActiveChapter(idx);
                    }}
                  />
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
        <div
          ref={railRef}
          onScroll={onRailScroll}
          className="lg:hidden relative flex gap-3.5 overflow-x-auto pb-4 snap-x snap-mandatory overscroll-x-contain -mx-4 px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {EXPERIENCES.map((item) => (
            <ExperienceCard key={item.id} item={item} mobile />
          ))}
        </div>

        {/* Controale de glisare pe telefon / tabletă */}
        <div className="lg:hidden mt-1 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => goToCard(Math.max(activeCard - 1, 0))}
            disabled={activeCard === 0}
            aria-label="Experiența anterioară"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft size={17} />
          </button>
          <div className="flex items-center gap-1.5">
            {EXPERIENCES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goToCard(i)}
                aria-label={`Experiența ${i + 1}`}
                className={`h-2 rounded-full border-none p-0 transition-all duration-300 cursor-pointer ${
                  activeCard === i ? "w-6 bg-white" : "w-2 bg-white/30"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goToCard(Math.min(activeCard + 1, EXPERIENCES.length - 1))}
            disabled={activeCard === EXPERIENCES.length - 1}
            aria-label="Experiența următoare"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white bg-white text-[#0f2950] disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight size={17} />
          </button>
        </div>
        {/* Subtle editorial coastal rhythm marquee above the bottom wave */}
        <div
          aria-hidden="true"
          className="mt-12 sm:mt-14 overflow-hidden border-y border-white/10 py-3.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          <motion.div
            animate={reduced ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
            className="flex w-max items-center gap-8 text-[11px] font-bold tracking-[0.26em] uppercase text-sky-200/45 whitespace-nowrap"
          >
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((label, i) => (
              <span key={`${label}-${i}`} className="inline-flex items-center gap-8">
                <span>{label}</span>
                <span className="text-sky-400/50">✦</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="c" />
    </section>
  );
}
