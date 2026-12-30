import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import WaveDivider from "./WaveDivider";
import CoastalLightBackdrop from "./CoastalLightBackdrop";

interface FacilityArtwork {
  num: string;
  title: string;
  tag: string;
  desc: string;
  img: string;
  colClass: string;
  heightClass: string;
  shapeClass?: string;
  clipPath?: string;
  haloClass?: string;
  /** Optional subtle handwritten callout placed in natural negative space above the artwork */
  note?: string;
  /** Optional subtle frosted live pill anchored to a corner of the frame */
  livePill?: { label: string; pulse?: boolean; pos: "top-left" | "top-right" };
  /** Scroll parallax amplitude in px (positive = moves slightly slower, negative = slightly faster) */
  parallaxRange: [number, number];
}

const ROW_ONE: FacilityArtwork[] = [
  {
    num: "01",
    title: "Plajă privată și piscină",
    tag: "Inclus · 150 m",
    desc: "Piscină exterioară cu zonă lounge și acces rapid la plaja cu nisip fin și șezlonguri dedicate.",
    img: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1100&q=85",
    colClass: "lg:col-span-5",
    heightClass: "h-[285px] sm:h-[348px]",
    shapeClass: "rounded-t-[170px] rounded-b-[24px]",
    haloClass: "rounded-t-[174px] rounded-b-[28px]",
    parallaxRange: [16, -16],
  },
  {
    num: "02",
    title: "Restaurant gourmet",
    tag: "07:30 – 22:30",
    desc: "Mic dejun proaspăt dimineața și bucătărie mediteraneană cu pește local și room service live.",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
    colClass: "lg:col-span-4 lg:pb-12",
    heightClass: "h-[245px] sm:h-[268px]",
    shapeClass: "rounded-[52%_48%_58%_42%/44%_56%_44%_56%]",
    haloClass: "rounded-[52%_48%_58%_42%/44%_56%_44%_56%]",
    note: "Pește proaspăt și vinuri dobrogene",
    parallaxRange: [-22, 22],
  },
  {
    num: "03",
    title: "Fitness și spa wellness",
    tag: "Acces zilnic",
    desc: "Sală modern echipată, saună finlandeză și zonă de relaxare pentru echilibru și tihnă.",
    img: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?auto=format&fit=crop&w=900&q=85",
    colClass: "lg:col-span-3 lg:pt-8",
    heightClass: "h-[260px] sm:h-[296px]",
    shapeClass: "rounded-tl-[115px] rounded-br-[115px] rounded-tr-[18px] rounded-bl-[18px]",
    haloClass: "rounded-tl-[118px] rounded-br-[118px] rounded-tr-[20px] rounded-bl-[20px]",
    livePill: { label: "Saună și masaj", pos: "top-right" },
    parallaxRange: [24, -20],
  },
];

const ROW_TWO: FacilityArtwork[] = [
  {
    num: "04",
    title: "Evenimente și terasă",
    tag: "La cerere",
    desc: "Spațiu rafinat în aer liber pentru cine private, aniversări și întâlniri memorabile la malul mării.",
    img: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?auto=format&fit=crop&w=900&q=85",
    colClass: "lg:col-span-3 lg:pt-10",
    heightClass: "h-[260px] sm:h-[290px]",
    clipPath: "polygon(14% 0%, 100% 0%, 100% 86%, 86% 100%, 0% 100%, 0% 14%)",
    parallaxRange: [20, -18],
  },
  {
    num: "05",
    title: "Parcare privată 24/7",
    tag: "Supravegheată · EV",
    desc: "Parcare proprie securizată video cu acces controlat și stații de încărcare electrică pentru liniște totală.",
    img: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=85",
    colClass: "lg:col-span-4 lg:pt-4",
    heightClass: "h-[238px] sm:h-[260px]",
    shapeClass: "rounded-full",
    haloClass: "rounded-full",
    note: "Parcare gratuită și stații EV",
    parallaxRange: [-18, 18],
  },
  {
    num: "06",
    title: "Concierge & Wi-Fi Rapid",
    tag: "Non-stop · Fibră",
    desc: "Recepție 24/7, asistent digital AI Mira și internet de mare viteză în toate camerele și terasele.",
    img: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1100&q=85",
    colClass: "lg:col-span-5 lg:-mt-8",
    heightClass: "h-[285px] sm:h-[348px]",
    shapeClass: "rounded-b-[170px] rounded-t-[24px]",
    haloClass: "rounded-b-[174px] rounded-t-[28px]",
    livePill: { label: "AI Concierge 24/7", pulse: true, pos: "top-left" },
    parallaxRange: [14, -18],
  },
];

function RotatingCoastalStamp() {
  const reduced = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      className="relative hidden md:flex h-[98px] w-[98px] shrink-0 items-center justify-center select-none"
    >
      <motion.svg
        viewBox="0 0 112 112"
        className="h-full w-full"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path
            id="coastalStampCircle"
            d="M 56, 56 m -40, 0 a 40,40 0 1,1 80,0 a 40,40 0 1,1 -80,0"
          />
        </defs>
        <circle
          cx="56"
          cy="56"
          r="51"
          fill="none"
          stroke="#0284c7"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <text
          fill="#0f2950"
          fillOpacity="0.72"
          fontSize="8.4"
          fontWeight="800"
          letterSpacing="2.1"
          textLength="242"
        >
          <textPath href="#coastalStampCircle">
            HOTEL RADU · MAREA NEAGRĂ · BOUTIQUE 3★ ·{" "}
          </textPath>
        </text>
      </motion.svg>
      <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 border border-sky-200/80 text-[#0284c7] shadow-2xs">
        <Sparkles size={14} />
      </span>
    </div>
  );
}

function EditorialRowBridge() {
  const reduced = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex relative my-6 h-[74px] w-full items-center justify-center select-none"
    >
      <svg
        viewBox="0 0 1200 74"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="bridgeDashGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0" />
            <stop offset="22%" stopColor="#0284c7" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#0f2950" stopOpacity="0.55" />
            <stop offset="78%" stopColor="#0284c7" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </linearGradient>
          <mask id="bridgeRevealMask">
            <motion.path
              d="M 40 36 C 240 6, 410 66, 600 36 C 790 6, 960 66, 1160 36"
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            />
          </mask>
        </defs>
        <path
          d="M 40 36 C 240 6, 410 66, 600 36 C 790 6, 960 66, 1160 36"
          mask="url(#bridgeRevealMask)"
          stroke="url(#bridgeDashGrad)"
          strokeWidth="2.1"
          strokeDasharray="8 9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="relative z-10 inline-flex items-center gap-3 rounded-full border border-sky-200/80 bg-white/95 px-5 py-1.5 shadow-[0_12px_28px_-14px_rgba(19,52,102,0.22)] backdrop-blur-md"
      >
        <svg width="20" height="12" viewBox="0 0 24 14" fill="none">
          <path
            d="M2 7 Q 7 2 12 7 T 22 7"
            stroke="#0284c7"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
        <span
          className="text-[22px] leading-none text-[#0f2950] -rotate-1"
          style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
        >
          Toate incluse, la doar 2 minute de plajă
        </span>
        <svg width="18" height="18" viewBox="0 0 22 22" fill="none">
          <circle cx="11" cy="11" r="4" stroke="#0284c7" strokeWidth="1.7" />
          <path
            d="M11 2.5 V4.5 M11 17.5 V19.5 M2.5 11 H4.5 M17.5 11 H19.5 M5 5 L6.5 6.5 M15.5 15.5 L17 17 M17 5 L15.5 6.5 M6.5 15.5 L5 17"
            stroke="#0284c7"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}

function ArtworkCard({
  item,
  delay,
  scrollYProgress,
  activeId,
  onHoverId,
}: {
  item: FacilityArtwork;
  delay: number;
  scrollYProgress: MotionValue<number>;
  activeId: string | null;
  onHoverId: (id: string | null) => void;
}) {
  const reduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const parallaxY = useTransform(scrollYProgress, [0, 1], item.parallaxRange);
  const smoothParallaxY = useSpring(parallaxY, { stiffness: 120, damping: 24 });

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.4 });

  const isDimmed = activeId !== null && activeId !== item.num;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    cursorX.set(e.clientX - rect.left);
    cursorY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      style={reduced ? undefined : { y: smoothParallaxY }}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay }}
      className={`${item.colClass} relative transition-all duration-400 ${
        isDimmed ? "lg:opacity-72 lg:scale-[0.985]" : "opacity-100 scale-100"
      }`}
    >
      {/* Optional delicate handwritten margin note floating in negative space above center shapes */}
      {item.note && (
        <motion.div
          aria-hidden="true"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="hidden lg:flex flex-col items-center mb-3 select-none"
        >
          <span
            className="text-[22px] leading-none text-[#0f2950] -rotate-2"
            style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
          >
            {item.note}
          </span>
          <svg width="32" height="24" viewBox="0 0 32 24" fill="none" className="mt-1">
            <path
              d="M18 2 C 12 7, 11 14, 15 21"
              stroke="#0284c7"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M10 16 L15 22 L20 16"
              stroke="#0284c7"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      )}

      <Link
        to="/facilitati"
        onMouseEnter={() => onHoverId(item.num)}
        onMouseLeave={() => onHoverId(null)}
        className="group flex flex-col no-underline"
      >
        {/* Sculpted Artistic Photo Frame with spring cursor-following pill */}
        <div
          ref={frameRef}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") {
              handlePointerMove(e);
              setHovered(true);
            }
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHovered(false)}
          className="relative mb-6"
        >
          {item.haloClass && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -inset-2.5 border border-sky-300/45 transition-all duration-500 group-hover:border-[#0284c7]/75 group-hover:scale-[1.02] ${item.haloClass}`}
            />
          )}

          {/* Optional floating frosted micro-pill */}
          {item.livePill && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute z-30 inline-flex items-center gap-2 rounded-full border border-sky-200/85 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#0f2950] shadow-[0_12px_28px_-10px_rgba(8,28,59,0.28)] backdrop-blur-md transition-transform duration-300 group-hover:-translate-y-0.5 ${
                item.livePill.pos === "top-right"
                  ? "-top-3 right-3"
                  : "-top-3 left-5"
              }`}
            >
              {item.livePill.pulse ? (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              ) : (
                <span className="h-2 w-2 rounded-full bg-[#0284c7]" />
              )}
              <span>{item.livePill.label}</span>
            </div>
          )}

          <div
            style={item.clipPath ? { clipPath: item.clipPath } : undefined}
            className={`relative w-full overflow-hidden bg-[#081c3b] shadow-[0_24px_54px_-20px_rgba(8,28,59,0.32)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_34px_68px_-20px_rgba(2,132,199,0.36)] ${item.heightClass} ${item.shapeClass || ""}`}
          >
            <img
              src={item.img}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.08]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/45 via-transparent to-[#081c3b]/10" />

            {/* Awwwards cursor-following "Descoperă" pill on fine desktop pointers */}
            {!reduced && (
              <motion.div
                aria-hidden="true"
                style={{ left: smoothX, top: smoothY }}
                animate={{
                  opacity: hovered ? 1 : 0,
                  scale: hovered ? 1 : 0.65,
                }}
                transition={{ duration: 0.2 }}
                className="pointer-events-none hidden lg:flex -translate-x-1/2 -translate-y-1/2 absolute z-20 items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-[11.5px] font-extrabold tracking-wide text-[#0f2950] shadow-[0_14px_32px_-8px_rgba(8,28,59,0.45)] backdrop-blur-md"
              >
                <span>Descoperă</span>
                <ArrowUpRight size={13} className="text-[#0284c7]" />
              </motion.div>
            )}

            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-white/94 backdrop-blur-md px-3.5 py-1 text-[10.5px] font-bold tracking-[0.16em] uppercase text-[#081c3b] shadow-sm whitespace-nowrap">
              <span className="text-[#0284c7]">{item.num}</span>
              <span className="opacity-30">·</span>
              <span>{item.tag}</span>
            </span>
          </div>
        </div>

        {/* Clean Modern Typography Underneath */}
        <div className="px-1.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19px] sm:text-[20px] font-extrabold text-[#081c3b] tracking-[-0.02em] leading-snug transition-colors group-hover:text-[#0284c7] m-0">
              {item.title}
            </h3>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-all duration-300 group-hover:border-[#133466] group-hover:bg-[#133466] group-hover:text-white group-hover:rotate-12">
              <ArrowUpRight size={14} />
            </span>
          </div>

          <p className="mt-2 text-[14px] leading-[1.65] text-slate-500 font-normal m-0">
            {item.desc}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Features() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  return (
    <section
      ref={sectionRef}
      id="descopera-facilitati"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Sunlit coastal decorative accents on crisp white canvas */}
      <CoastalLightBackdrop idPrefix="homeFeatures" flip />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* ── ARTISTIC EDITORIAL HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-11 sm:mb-14 lg:mb-16">
          <div className="max-w-[600px]">
            <div className="inline-flex items-center gap-3 mb-3.5 sm:mb-4">
              <span className="h-px w-8 bg-[#0284c7]" />
              <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.22em] sm:tracking-[0.24em] uppercase text-[#0369a1]">
                Tot ce ai nevoie · Hotel Radu
              </span>
            </div>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(1.75rem,7vw,3.15rem)] font-extrabold text-[#132f57] leading-[1.08] tracking-[-0.03em] m-0">
              Facilități gândite în{" "}
              <span className="text-[#0284c7]">fiecare detaliu</span>
            </h2>
            <p className="mt-3 text-[14px] sm:text-[15px] text-slate-500 leading-relaxed max-w-[500px] m-0">
              De la primele ore pe plajă și piscina în aer liber până la cina
              gourmet și spațiile de wellness, fiecare experiență este creată
              pentru confortul tău.
            </p>
          </div>

          <div className="flex items-center justify-center lg:justify-end gap-5">
            <RotatingCoastalStamp />
            <Link
              to="/facilitati"
              className="group inline-flex items-center gap-2.5 self-center lg:self-auto rounded-full border border-sky-200/90 bg-sky-50/85 px-5 py-2.5 sm:py-3 text-[12.5px] font-bold text-[#132f57] transition-all duration-200 hover:bg-[#133466] hover:text-white hover:border-[#133466] no-underline"
            >
              <Sparkles size={14} className="text-[#0284c7] group-hover:text-sky-200" />
              <span>Explorează toate facilitățile</span>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-200/70 text-[#0369a1] transition-colors group-hover:bg-white group-hover:text-[#133466]">
                <ArrowUpRight size={12.5} />
              </span>
            </Link>
          </div>
        </div>

        {/* ── ROW 1: ASYMMETRIC STAGGERED COMPOSITION WITH SCROLL PARALLAX (5 / 4 / 3) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 items-end gap-10 lg:gap-12">
          {ROW_ONE.map((item, idx) => (
            <ArtworkCard
              key={item.num}
              item={item}
              delay={idx * 0.08}
              scrollYProgress={scrollYProgress}
              activeId={activeId}
              onHoverId={setActiveId}
            />
          ))}
        </div>

        {/* ── FLOWING COASTAL BRIDGE BETWEEN ROW 1 & ROW 2 ── */}
        <EditorialRowBridge />

        {/* ── ROW 2: MIRRORED ASYMMETRIC COMPOSITION WITH SCROLL PARALLAX (3 / 4 / 5) ── */}
        <div className="mt-12 lg:mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 items-start gap-10 lg:gap-12">
          {ROW_TWO.map((item, idx) => (
            <ArtworkCard
              key={item.num}
              item={item}
              delay={idx * 0.08}
              scrollYProgress={scrollYProgress}
              activeId={activeId}
              onHoverId={setActiveId}
            />
          ))}
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK COASTAL NAVY ── */}
      <WaveDivider to="dark" variant="a" />
    </section>
  );
}
