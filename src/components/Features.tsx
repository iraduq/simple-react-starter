import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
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
}

const ROW_ONE: FacilityArtwork[] = [
  {
    num: "01",
    title: "Plajă privată & Piscină",
    tag: "Inclus · 150 m",
    desc: "Piscină exterioară cu zonă lounge și acces rapid la plaja cu nisip fin și șezlonguri dedicate.",
    img: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1100&q=85",
    colClass: "lg:col-span-5",
    heightClass: "h-[280px] sm:h-[340px]",
    shapeClass: "rounded-t-[170px] rounded-b-[24px]",
    haloClass: "rounded-t-[174px] rounded-b-[28px]",
  },
  {
    num: "02",
    title: "Restaurant Gourmet",
    tag: "07:30 – 22:30",
    desc: "Mic dejun proaspăt dimineața și bucătărie mediteraneană cu pește local și room service live.",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
    colClass: "lg:col-span-4 lg:pb-12",
    heightClass: "h-[245px] sm:h-[265px]",
    shapeClass: "rounded-[52%_48%_58%_42%/44%_56%_44%_56%]",
    haloClass: "rounded-[52%_48%_58%_42%/44%_56%_44%_56%]",
  },
  {
    num: "03",
    title: "Fitness & Spa Wellness",
    tag: "Acces zilnic",
    desc: "Sală modern echipată, saună finlandeză și zonă de relaxare pentru echilibru și tihnă.",
    img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=85",
    colClass: "lg:col-span-3 lg:pt-8",
    heightClass: "h-[260px] sm:h-[290px]",
    shapeClass: "rounded-tl-[115px] rounded-br-[115px] rounded-tr-[18px] rounded-bl-[18px]",
    haloClass: "rounded-tl-[118px] rounded-br-[118px] rounded-tr-[20px] rounded-bl-[20px]",
  },
];

const ROW_TWO: FacilityArtwork[] = [
  {
    num: "04",
    title: "Evenimente & Terasă",
    tag: "La cerere",
    desc: "Spațiu rafinat pentru cine private, aniversări și întâlniri corporate într-un decor memorabil.",
    img: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=85",
    colClass: "lg:col-span-3 lg:pt-10",
    heightClass: "h-[260px] sm:h-[285px]",
    clipPath: "polygon(14% 0%, 100% 0%, 100% 86%, 86% 100%, 0% 100%, 0% 14%)",
  },
  {
    num: "05",
    title: "Parcare privată 24/7",
    tag: "Supravegheată",
    desc: "Parcare proprie securizată video cu acces controlat pentru liniște totală pe durata vacanței.",
    img: "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1000&q=85",
    colClass: "lg:col-span-4 lg:pt-4",
    heightClass: "h-[235px] sm:h-[255px]",
    shapeClass: "rounded-full",
    haloClass: "rounded-full",
  },
  {
    num: "06",
    title: "Concierge & Wi-Fi Rapid",
    tag: "Non-stop · Fibră",
    desc: "Recepție 24/7, asistent digital AI Esy și internet de mare viteză în toate camerele și terasele.",
    img: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1100&q=85",
    colClass: "lg:col-span-5 lg:-mt-8",
    heightClass: "h-[280px] sm:h-[340px]",
    shapeClass: "rounded-b-[170px] rounded-t-[24px]",
    haloClass: "rounded-b-[174px] rounded-t-[28px]",
  },
];

function RotatingCoastalStamp() {
  const reduced = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      className="relative hidden md:flex h-[94px] w-[94px] shrink-0 items-center justify-center select-none"
    >
      <motion.svg
        viewBox="0 0 110 110"
        className="h-full w-full"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
      >
        <defs>
          <path
            id="coastalStampCircle"
            d="M 55, 55 m -39, 0 a 39,39 0 1,1 78,0 a 39,39 0 1,1 -78,0"
          />
        </defs>
        <circle
          cx="55"
          cy="55"
          r="50"
          fill="none"
          stroke="#0284c7"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <text
          fill="#0f2950"
          fillOpacity="0.72"
          fontSize="8.8"
          fontWeight="800"
          letterSpacing="2.35"
        >
          <textPath href="#coastalStampCircle">
            HOTEL RADU · MAREA NEAGRĂ · 3★ ·
          </textPath>
        </text>
      </motion.svg>
      <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 border border-sky-200/80 text-[#0284c7] shadow-2xs">
        <Sparkles size={14} />
      </span>
    </div>
  );
}

function ArtworkCard({ item, delay }: { item: FacilityArtwork; delay: number }) {
  const reduced = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(cursorY, { stiffness: 320, damping: 28, mass: 0.4 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse" || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    cursorX.set(e.clientX - rect.left);
    cursorY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay }}
      className={item.colClass}
    >
      <Link to="/facilitati" className="group flex flex-col no-underline">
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
              className={`pointer-events-none absolute -inset-2 border border-sky-300/45 transition-all duration-500 group-hover:border-sky-400/85 group-hover:scale-[1.018] ${item.haloClass}`}
            />
          )}

          <div
            style={item.clipPath ? { clipPath: item.clipPath } : undefined}
            className={`relative w-full overflow-hidden bg-[#081c3b] shadow-[0_24px_54px_-20px_rgba(8,28,59,0.32)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_32px_64px_-20px_rgba(8,28,59,0.42)] ${item.heightClass} ${item.shapeClass || ""}`}
          >
            <img
              src={item.img}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.08]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081c3b]/45 via-transparent to-[#081c3b]/10" />

            {/* Awwwards cursor-following "Explorează" pill on fine desktop pointers */}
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
  return (
    <section
      id="descopera-facilitati"
      className="relative bg-white pt-16 sm:pt-24 pb-32 lg:pb-44 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* Sunlit coastal decorative accents on crisp white canvas */}
      <CoastalLightBackdrop idPrefix="homeFeatures" flip />

      <div className="relative z-10 max-w-[1440px] mx-auto">
        {/* ── ARTISTIC EDITORIAL HEADER ── */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-8 mb-11 sm:mb-14 lg:mb-20">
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

        {/* ── ROW 1: ASYMMETRIC STAGGERED COMPOSITION (5 / 4 / 3) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 items-end gap-10 lg:gap-12">
          {ROW_ONE.map((item, idx) => (
            <ArtworkCard key={item.num} item={item} delay={idx * 0.08} />
          ))}
        </div>

        {/* ── ROW 2: MIRRORED ASYMMETRIC COMPOSITION (3 / 4 / 5) ── */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 items-start gap-10 lg:gap-12">
          {ROW_TWO.map((item, idx) => (
            <ArtworkCard key={item.num} item={item} delay={idx * 0.08} />
          ))}
        </div>
      </div>

      {/* ── FLUID WAVE TRANSITION INTO DARK COASTAL NAVY ── */}
      <WaveDivider to="dark" variant="a" />
    </section>
  );
}
