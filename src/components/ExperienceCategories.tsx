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
      {/* Subtle coastal twilight ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 left-[-8%] w-[560px] h-[440px] rounded-full bg-[#184480]/30 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-20 right-[-6%] w-[520px] h-[420px] rounded-full bg-[#c69a3f]/12 blur-[140px]"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto">
        {/* ── CLEAN MODERN HEADER (NO ITALICS) ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-[580px]">
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-[#e2be70]" />
              <span className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#e2be70]">
                Descoperă · Mamaia
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,4vw,3.15rem)] font-extrabold text-white leading-[1.08] tracking-[-0.03em] m-0">
              Experiențe care dau{" "}
              <span className="text-[#e2be70]">ritm vacanței</span>
            </h2>
          </div>

          <p className="max-w-[430px] text-[15px] text-white/70 leading-relaxed font-light m-0">
            Selectează oricare dintre capitolele de mai jos pentru a descoperi
            atmosfera Hotel Radu — de la plajă și gastronomie până la spa și
            serile la malul mării.
          </p>
        </div>

        {/* ── INTERACTIVE ARTISTIC STAGE (SPLIT 5 / 7) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* LEFT: SCULPTED FLOATING GLASS CHAPTER CARDS */}
          <div className="lg:col-span-5 flex flex-col gap-3">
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
                  className={`group relative overflow-hidden rounded-tl-[26px] rounded-br-[26px] rounded-tr-[14px] rounded-bl-[14px] border p-4 sm:px-5 transition-all duration-300 cursor-pointer select-none ${
                    isActive
                      ? "bg-gradient-to-br from-white/[0.11] via-white/[0.06] to-[#c69a3f]/[0.08] border-[#e2be70]/50 shadow-[0_20px_48px_-16px_rgba(2,8,20,0.65)]"
                      : "bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06] hover:border-white/20"
                  }`}
                >
                  {/* Subtle top-right golden ambient sheen when active */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[#e2be70]/15 blur-2xl"
                    />
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                          isActive
                            ? "bg-gradient-to-br from-[#e2be70] to-[#b5872f] text-[#081c3b] shadow-[0_8px_22px_-4px_rgba(198,154,63,0.55)]"
                            : "bg-white/[0.06] border border-white/10 text-white/60 group-hover:text-[#e2be70] group-hover:border-[#e2be70]/30"
                        }`}
                      >
                        <Icon size={18} strokeWidth={2} />
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10.5px] font-extrabold tracking-[0.18em] tabular-nums transition-colors ${
                              isActive ? "text-[#e2be70]" : "text-white/40"
                            }`}
                          >
                            {item.num}
                          </span>
                          {!isActive && (
                            <span className="text-[11px] font-medium text-white/40 truncate">
                              · {item.meta}
                            </span>
                          )}
                        </div>
                        <h3
                          className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] sm:text-[17px] font-bold tracking-[-0.015em] transition-colors m-0 truncate ${
                            isActive ? "text-white" : "text-white/75 group-hover:text-white"
                          }`}
                        >
                          {item.tag}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isActive
                          ? "border-[#e2be70]/45 bg-[#e2be70]/15 text-[#e2be70]"
                          : "border-white/10 bg-white/[0.03] text-white/35 group-hover:text-white/80 group-hover:border-white/25"
                      }`}
                    >
                      <ArrowRight
                        size={14}
                        className={`transition-transform duration-300 ${
                          isActive ? "translate-x-0.5" : ""
                        }`}
                      />
                    </span>
                  </div>

                  {/* Smooth expanded details for active card */}
                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="relative z-10 overflow-hidden"
                      >
                        <div className="mt-3.5 pt-3.5 border-t border-white/10">
                          <p className="text-[13.5px] leading-relaxed text-white/75 font-light m-0">
                            {item.subtitle}
                          </p>
                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e2be70]/12 border border-[#e2be70]/25 px-3 py-1 text-[11px] font-semibold text-[#e2be70]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#e2be70]" />
                              {item.detail}
                            </span>
                            <Link
                              to={item.to}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 text-[12px] font-bold text-white hover:text-[#e2be70] transition-colors no-underline"
                            >
                              <span>{item.cta}</span>
                              <ArrowUpRight size={13.5} />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Active bottom gold hairline indicator */}
                  {isActive && (
                    <motion.span
                      layoutId="expActiveGlow"
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 inset-x-6 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#e2be70] to-transparent"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* RIGHT: SCULPTED ARTISTIC VISUAL STAGE */}
          <div className="lg:col-span-7">
            <div className="relative">
              {/* Single sculpted architectural frame */}
              <div className="relative h-[400px] sm:h-[470px] lg:h-[510px] w-full overflow-hidden rounded-tl-[110px] rounded-tr-[24px] rounded-br-[110px] rounded-bl-[24px] bg-[#0c2752] shadow-[0_32px_80px_-24px_rgba(2,8,20,0.8)] border border-white/12">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={current.img}
                      alt={current.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#06142c]/90 via-[#06142c]/20 to-[#06142c]/15" />
                  </motion.div>
                </AnimatePresence>

                {/* Top corner pill */}
                <div className="absolute top-6 right-6 z-10 inline-flex items-center gap-2 rounded-full bg-[#081c3b]/75 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-white">
                  <ActiveIcon size={13} className="text-[#e2be70]" />
                  <span>{current.meta}</span>
                </div>

                {/* Bottom frosted editorial glass card */}
                <div className="absolute inset-x-5 sm:inset-x-7 bottom-5 sm:bottom-7 z-10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35 }}
                      className="rounded-2xl rounded-br-[72px] bg-[#081c3b]/78 backdrop-blur-xl border border-white/15 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
                    >
                      <div className="max-w-[440px]">
                        <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#e2be70] mb-1.5">
                          {current.num} · {current.tag}
                        </span>
                        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] sm:text-[24px] font-extrabold text-white leading-snug tracking-[-0.02em] m-0">
                          {current.title}
                        </h3>
                      </div>

                      <Link
                        to={current.to}
                        className="group inline-flex items-center gap-2 self-start sm:self-end rounded-full bg-[#c69a3f] px-5 py-2.5 text-[12px] font-bold text-[#081c3b] transition-all duration-200 hover:bg-[#d8ad52] shrink-0 no-underline mr-3"
                      >
                        <span>{current.cta}</span>
                        <ArrowUpRight
                          size={14}
                          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Clean interactive thumbnail selector strip */}
              <div className="mt-5 grid grid-cols-5 gap-2.5 sm:gap-3">
                {EXPERIENCES.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={item.tag}
                      className={`group relative h-14 sm:h-16 overflow-hidden rounded-xl border transition-all duration-300 cursor-pointer p-0 ${
                        isActive
                          ? "border-[#e2be70] ring-2 ring-[#e2be70]/35 scale-[1.02]"
                          : "border-white/15 opacity-55 hover:opacity-90 hover:border-white/35"
                      }`}
                    >
                      <img
                        src={item.img}
                        alt={item.tag}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-[#081c3b]/35" />
                      <span
                        className={`absolute bottom-1 left-2 text-[10px] font-bold tabular-nums ${
                          isActive ? "text-[#e2be70]" : "text-white/80"
                        }`}
                      >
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
