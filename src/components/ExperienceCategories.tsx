import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  Sparkles,
  Star,
  Sun,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import WaveDivider from "./WaveDivider";

interface CardTheme {
  medallionBg: string;
  medallionShadow: string;
  glowWash: string;
  kickerBg: string;
  kickerDot: string;
  kickerText: string;
  chipBg: string;
  chipIconBg: string;
  chipIconText: string;
  footerBg: string;
  footerIconBg: string;
  footerIconText: string;
  ctaBg: string;
  ctaShadow: string;
  bottomBar: string;
  numGhost: string;
}

interface ExperienceItem {
  id: string;
  num: string;
  tag: string;
  badgeRight: string;
  title: string;
  subtitle: string;
  highlights: string[];
  detailLabel: string;
  detail: string;
  detailIcon: typeof MapPin;
  meta: string;
  to: string;
  cta: string;
  icon: typeof Waves;
  img: string;
  theme: CardTheme;
}

const EXPERIENCES: ExperienceItem[] = [
  {
    id: "plaja",
    num: "01",
    tag: "Plajă privată",
    badgeRight: "4.9/5",
    title: "Dimineți liniștite la malul Mării Negre",
    subtitle:
      "La doar 150 de metri de hotel te așteaptă nisipul fin, șezlongurile rezervate și briza curată a dimineții.",
    highlights: ["Șezlonguri rezervate", "Prosoape incluse", "Beach bar"],
    detailLabel: "Acces rapid",
    detail: "Direct · 2 min pe jos",
    detailIcon: MapPin,
    meta: "150 m plajă",
    to: "/facilitati",
    cta: "Vezi plaja",
    icon: Waves,
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85",
    theme: {
      medallionBg: "bg-gradient-to-br from-[#0284c7] to-[#0ea5e9]",
      medallionShadow: "shadow-[0_12px_26px_-6px_rgba(2,132,199,0.65)]",
      glowWash: "bg-sky-300/25",
      kickerBg: "bg-sky-50 border-sky-200/80",
      kickerDot: "bg-sky-500",
      kickerText: "text-sky-800",
      chipBg: "bg-sky-50/75 border-sky-200/75 text-sky-950",
      chipIconBg: "bg-sky-100",
      chipIconText: "text-sky-700",
      footerBg: "bg-gradient-to-r from-sky-50/90 via-slate-50/80 to-sky-50/50 border-sky-100",
      footerIconBg: "bg-sky-100/90",
      footerIconText: "text-sky-700",
      ctaBg: "bg-gradient-to-r from-[#0c4a6e] to-[#0284c7] group-hover:from-[#075985] group-hover:to-[#0ea5e9]",
      ctaShadow: "shadow-[0_10px_22px_-8px_rgba(2,132,199,0.6)]",
      bottomBar: "from-[#0284c7] via-[#38bdf8] to-[#0c4a6e]",
      numGhost: "text-sky-900",
    },
  },
  {
    id: "gastronomie",
    num: "02",
    tag: "Gastronomie & Room Service",
    badgeRight: "Meniu live",
    title: "Arome mediteraneene și servire în cameră",
    subtitle:
      "Preparate din pește proaspăt, mic dejun bogat și meniu digital din care comanzi direct în cameră.",
    highlights: ["Mic dejun bogat", "Pește proaspăt", "Comandă live"],
    detailLabel: "Servire",
    detail: "Meniu digital în cameră",
    detailIcon: Clock,
    meta: "07:30–22:30",
    to: "/places",
    cta: "Vezi meniul",
    icon: UtensilsCrossed,
    img: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85",
    theme: {
      medallionBg: "bg-gradient-to-br from-[#b45309] to-[#d97706]",
      medallionShadow: "shadow-[0_12px_26px_-6px_rgba(180,83,9,0.6)]",
      glowWash: "bg-amber-300/25",
      kickerBg: "bg-amber-50 border-amber-200/80",
      kickerDot: "bg-amber-500",
      kickerText: "text-amber-800",
      chipBg: "bg-amber-50/75 border-amber-200/75 text-amber-950",
      chipIconBg: "bg-amber-100",
      chipIconText: "text-amber-700",
      footerBg: "bg-gradient-to-r from-amber-50/85 via-orange-50/40 to-amber-50/50 border-amber-100",
      footerIconBg: "bg-amber-100/90",
      footerIconText: "text-amber-700",
      ctaBg: "bg-gradient-to-r from-[#92400e] to-[#c2610c] group-hover:from-[#78350f] group-hover:to-[#d97706]",
      ctaShadow: "shadow-[0_10px_22px_-8px_rgba(180,83,9,0.55)]",
      bottomBar: "from-[#b45309] via-[#f59e0b] to-[#78350f]",
      numGhost: "text-amber-900",
    },
  },
  {
    id: "spa",
    num: "03",
    tag: "Piscină & Wellness",
    badgeRight: "Inclus",
    title: "Echilibru, piscină și relaxare totală",
    subtitle:
      "Piscină exterioară cu zonă lounge, saună finlandeză și sală de fitness modernă — refugiu calm după plajă.",
    highlights: ["Piscină exterioară", "Saună finlandeză", "Sală fitness"],
    detailLabel: "Facilități",
    detail: "Acces inclus oaspeților",
    detailIcon: Sparkles,
    meta: "Spa & Piscină",
    to: "/facilitati",
    cta: "Zona Spa",
    icon: Sparkles,
    img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1200&q=85",
    theme: {
      medallionBg: "bg-gradient-to-br from-[#0f766e] to-[#14b8a6]",
      medallionShadow: "shadow-[0_12px_26px_-6px_rgba(15,118,110,0.6)]",
      glowWash: "bg-teal-300/25",
      kickerBg: "bg-teal-50 border-teal-200/80",
      kickerDot: "bg-teal-500",
      kickerText: "text-teal-800",
      chipBg: "bg-teal-50/75 border-teal-200/75 text-teal-950",
      chipIconBg: "bg-teal-100",
      chipIconText: "text-teal-700",
      footerBg: "bg-gradient-to-r from-teal-50/90 via-emerald-50/45 to-teal-50/50 border-teal-100",
      footerIconBg: "bg-teal-100/90",
      footerIconText: "text-teal-700",
      ctaBg: "bg-gradient-to-r from-[#115e59] to-[#0d9488] group-hover:from-[#134e4a] group-hover:to-[#14b8a6]",
      ctaShadow: "shadow-[0_10px_22px_-8px_rgba(15,118,110,0.55)]",
      bottomBar: "from-[#0f766e] via-[#2dd4bf] to-[#115e59]",
      numGhost: "text-teal-900",
    },
  },
  {
    id: "apusuri",
    num: "04",
    tag: "Terase & Apusuri",
    badgeRight: "Panoramă",
    title: "Seri calde și apusuri de neuitat",
    subtitle:
      "Cocktailuri artizanale pe terasă, lumină caldă peste mare și momente de tihnă departe de aglomerație.",
    highlights: ["Cocktailuri artizanale", "Vedere la mare", "Zonă lounge"],
    detailLabel: "Atmosferă",
    detail: "Bar & terasă panoramică",
    detailIcon: Sun,
    meta: "Terasă mare",
    to: "/places",
    cta: "Vezi locațiile",
    icon: Sun,
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1200&q=85",
    theme: {
      medallionBg: "bg-gradient-to-br from-[#be123c] to-[#f97316]",
      medallionShadow: "shadow-[0_12px_26px_-6px_rgba(225,29,72,0.55)]",
      glowWash: "bg-rose-300/25",
      kickerBg: "bg-rose-50 border-rose-200/80",
      kickerDot: "bg-rose-500",
      kickerText: "text-rose-800",
      chipBg: "bg-rose-50/75 border-rose-200/75 text-rose-950",
      chipIconBg: "bg-rose-100",
      chipIconText: "text-rose-700",
      footerBg: "bg-gradient-to-r from-rose-50/90 via-orange-50/45 to-rose-50/50 border-rose-100",
      footerIconBg: "bg-rose-100/90",
      footerIconText: "text-rose-700",
      ctaBg: "bg-gradient-to-r from-[#9f1239] to-[#ea580c] group-hover:from-[#881337] group-hover:to-[#f97316]",
      ctaShadow: "shadow-[0_10px_22px_-8px_rgba(225,29,72,0.55)]",
      bottomBar: "from-[#be123c] via-[#fb7185] to-[#ea580c]",
      numGhost: "text-rose-900",
    },
  },
  {
    id: "nautice",
    num: "05",
    tag: "Aventură & Litoral",
    badgeRight: "Ghid 24/7",
    title: "Sporturi nautice și atracții locale",
    subtitle:
      "Paddleboard la răsărit, plimbări pe promenada Mamaia și recomandări alese de echipa noastră.",
    highlights: ["Paddleboard & caiac", "Promenada Mamaia", "Ghid local 24/7"],
    detailLabel: "Experiențe",
    detail: "Activități & recomandări",
    detailIcon: Compass,
    meta: "Litoral",
    to: "/places",
    cta: "Descoperă",
    icon: Compass,
    img: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1200&q=85",
    theme: {
      medallionBg: "bg-gradient-to-br from-[#1d4ed8] to-[#0284c7]",
      medallionShadow: "shadow-[0_12px_26px_-6px_rgba(29,78,216,0.58)]",
      glowWash: "bg-indigo-300/25",
      kickerBg: "bg-indigo-50 border-indigo-200/80",
      kickerDot: "bg-indigo-500",
      kickerText: "text-indigo-800",
      chipBg: "bg-indigo-50/75 border-indigo-200/75 text-indigo-950",
      chipIconBg: "bg-indigo-100",
      chipIconText: "text-indigo-700",
      footerBg: "bg-gradient-to-r from-indigo-50/90 via-sky-50/50 to-indigo-50/50 border-indigo-100",
      footerIconBg: "bg-indigo-100/90",
      footerIconText: "text-indigo-700",
      ctaBg: "bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] group-hover:from-[#172554] group-hover:to-[#3b82f6]",
      ctaShadow: "shadow-[0_10px_22px_-8px_rgba(37,99,235,0.55)]",
      bottomBar: "from-[#1d4ed8] via-[#60a5fa] to-[#0284c7]",
      numGhost: "text-indigo-900",
    },
  },
];

export default function ExperienceCategories() {
  const [startIndex, setStartIndex] = useState(0);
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

        {/* ── DESKTOP: 3 DETAILED CHROMATIC BOUTIQUE EDITORIAL CARDS ── */}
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
                const DetailIcon = item.detailIcon;
                const t = item.theme;
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    onMouseEnter={() => setHoveredBg(item.img)}
                    className="group relative flex flex-col overflow-hidden rounded-[28px] bg-white ring-1 ring-white/85 shadow-[0_28px_70px_-24px_rgba(2,8,20,0.85)] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_40px_88px_-22px_rgba(2,8,20,0.94)] no-underline"
                  >
                    {/* White-matted gallery photo with chromatic medallion & frosted glass badges */}
                    <div className="relative p-2.5 pb-0">
                      <div className="relative h-[232px] w-full overflow-hidden rounded-[21px] bg-slate-100">
                        <img
                          src={item.img}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#081c3b]/42 via-transparent to-[#081c3b]/50" />

                        {/* Top-left frosted chapter badge + Top-right highlight chip */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-[10.5px] font-bold tracking-[0.1em] uppercase text-[#0f2950] shadow-sm whitespace-nowrap min-w-0">
                            <span
                              className={`h-1.5 w-1.5 rounded-full shrink-0 ${t.kickerDot}`}
                            />
                            <span className="tabular-nums shrink-0">{item.num}</span>
                            <span className="opacity-30 shrink-0">·</span>
                            <span className="truncate">{item.meta}</span>
                          </span>

                          <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/60 backdrop-blur-md border border-white/25 px-2.5 py-1 text-[10.5px] font-semibold text-white shadow-sm whitespace-nowrap shrink-0">
                            <Star
                              size={10}
                              className="fill-amber-300 text-amber-300 shrink-0"
                            />
                            <span>{item.badgeRight}</span>
                          </span>
                        </div>
                      </div>

                      {/* Signature chromatic gradient icon medallion straddling photo & body */}
                      <span
                        className={`absolute -bottom-5 right-7 z-10 flex h-12 w-12 items-center justify-center rounded-2xl ${t.medallionBg} text-white ring-[4px] ring-white ${t.medallionShadow} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3`}
                      >
                        <Icon size={20} strokeWidth={2} />
                      </span>
                    </div>

                    {/* Structured white editorial body with soft chromatic aura & ghost numeral */}
                    <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-6 pt-6 pb-5">
                      {/* Ambient corner color glow */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full ${t.glowWash} blur-2xl`}
                      />
                      {/* Oversized subtle editorial watermark numeral */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none select-none absolute right-5 top-5 !font-['Plus_Jakarta_Sans',sans-serif] text-[64px] font-black leading-none tracking-[-0.05em] opacity-[0.045] ${t.numGhost}`}
                      >
                        {item.num}
                      </span>

                      <div className="relative z-10">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] uppercase mb-3 ${t.kickerBg} ${t.kickerText}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${t.kickerDot}`}
                          />
                          {item.tag}
                        </span>

                        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19.5px] font-bold text-[#0f2950] leading-[1.26] tracking-[-0.02em] mb-2.5 m-0">
                          {item.title}
                        </h3>

                        <p className="text-[13.5px] leading-[1.65] text-slate-500 m-0">
                          {item.subtitle}
                        </p>

                        {/* Tinted coastal highlight chips with colored check badges */}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.highlights.map((chip) => (
                            <span
                              key={chip}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${t.chipBg}`}
                            >
                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded-full ${t.chipIconBg} ${t.chipIconText}`}
                              >
                                <Check size={9.5} strokeWidth={3} />
                              </span>
                              <span>{chip}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Tinted footer tray with colored micro-icon & chromatic gradient CTA */}
                    <div
                      className={`mt-auto border-t px-6 py-4 flex items-center justify-between gap-3 ${t.footerBg}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${t.footerIconBg} ${t.footerIconText}`}
                        >
                          <DetailIcon size={14} strokeWidth={2.2} />
                        </span>
                        <div className="min-w-0 leading-tight">
                          <span className="block text-[9.5px] font-bold tracking-[0.15em] uppercase text-slate-400">
                            {item.detailLabel}
                          </span>
                          <span className="block mt-0.5 text-[12.5px] font-bold text-[#0f2950] truncate">
                            {item.detail}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[12px] font-semibold text-white transition-all duration-200 shrink-0 ${t.ctaBg} ${t.ctaShadow}`}
                      >
                        <span>{item.cta}</span>
                        <ArrowUpRight
                          size={14}
                          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>

                    {/* Signature jewel-tone bottom accent bar */}
                    <div
                      aria-hidden="true"
                      className={`h-[3.5px] w-full bg-gradient-to-r ${t.bottomBar}`}
                    />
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
        <div
          ref={railRef}
          onScroll={onRailScroll}
          className="lg:hidden relative flex gap-3.5 overflow-x-auto pb-4 snap-x snap-mandatory overscroll-x-contain -mx-4 px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {EXPERIENCES.map((item) => {
            const Icon = item.icon;
            const DetailIcon = item.detailIcon;
            const t = item.theme;
            return (
              <Link
                key={item.id}
                to={item.to}
                className="group snap-center shrink-0 w-[82vw] max-w-[316px] sm:w-[324px] sm:max-w-none flex flex-col overflow-hidden rounded-[26px] bg-white ring-1 ring-white/85 shadow-[0_24px_60px_-20px_rgba(2,8,20,0.82)] no-underline"
              >
                <div className="relative p-2.5 pb-0">
                  <div className="relative h-[142px] sm:h-[180px] w-full overflow-hidden rounded-[19px] bg-slate-100">
                    <img
                      src={item.img}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#081c3b]/38 via-transparent to-[#081c3b]/42" />
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.06em] text-[#0f2950] shadow-sm whitespace-nowrap min-w-0">
                        <span
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${t.kickerDot}`}
                        />
                        <span className="truncate">
                          {item.num} · {item.meta}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#081c3b]/65 backdrop-blur-md border border-white/20 px-2 py-1 text-[9.5px] sm:text-[10px] font-semibold text-white whitespace-nowrap shrink-0">
                        <Star
                          size={9}
                          className="fill-amber-300 text-amber-300 shrink-0"
                        />
                        <span>{item.badgeRight}</span>
                      </span>
                    </div>
                  </div>
                  <span
                    className={`absolute -bottom-5 right-6 z-10 flex h-11 w-11 items-center justify-center rounded-2xl ${t.medallionBg} text-white ring-[4px] ring-white ${t.medallionShadow}`}
                  >
                    <Icon size={18} strokeWidth={2} />
                  </span>
                </div>

                <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-4 pt-5 pb-3.5">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full ${t.glowWash} blur-2xl`}
                  />
                  <div className="relative z-10">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase mb-2.5 ${t.kickerBg} ${t.kickerText}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${t.kickerDot}`}
                      />
                      {item.tag}
                    </span>
                    <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15.5px] font-bold text-[#0f2950] leading-snug mb-1.5 m-0">
                      {item.title}
                    </h3>
                    <p className="text-[12.5px] leading-relaxed text-slate-500 m-0 line-clamp-2">
                      {item.subtitle}
                    </p>

                    <div className="mt-3 hidden sm:flex flex-wrap gap-1.5">
                      {item.highlights.map((chip) => (
                        <span
                          key={chip}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${t.chipBg}`}
                        >
                          <span
                            className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${t.chipIconBg} ${t.chipIconText}`}
                          >
                            <Check size={9} strokeWidth={3} />
                          </span>
                          <span>{chip}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-auto border-t px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2.5 ${t.footerBg}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${t.footerIconBg} ${t.footerIconText}`}
                    >
                      <DetailIcon size={13} strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 leading-tight">
                      <span className="block text-[9px] font-bold tracking-[0.12em] uppercase text-slate-400">
                        {item.detailLabel}
                      </span>
                      <span className="block mt-0.5 text-[11.5px] sm:text-[12px] font-bold text-[#0f2950] truncate">
                        {item.detail}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl px-3 sm:px-3.5 py-2 text-[11.5px] sm:text-[12px] font-semibold text-white whitespace-nowrap shrink-0 ${t.ctaBg} ${t.ctaShadow}`}
                  >
                    {item.cta}
                    <ArrowUpRight size={13} />
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className={`h-[3.5px] w-full bg-gradient-to-r ${t.bottomBar}`}
                />
              </Link>
            );
          })}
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
      </div>

      {/* ── FLUID WAVE TRANSITION INTO WHITE ── */}
      <WaveDivider to="white" variant="c" />
    </section>
  );
}
