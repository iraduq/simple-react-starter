import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { KeyRound, Sparkles, UtensilsCrossed, Waves, PhoneCall, Star } from "lucide-react";

export type SideMarginTheme = "rooms" | "places" | "facilities" | "contact";

interface ThemeCopy {
  sealText: string;
  leftNote: string;
  leftCardTitle: string;
  leftCardSub: string;
  leftIcon: typeof KeyRound;
  rightBadgeTitle: string;
  rightBadgeSub: string;
  rightNote: string;
  rightRail: string;
  rightIcon: typeof Sparkles;
}

const THEME_CONFIG: Record<SideMarginTheme, ThemeCopy> = {
  rooms: {
    sealText: "HOTEL RADU · COLECȚIA CAMERE · 3★ · ",
    leftNote: "Acces direct cu PIN",
    leftCardTitle: "Smart Lock",
    leftCardSub: "Check-in din telefon",
    leftIcon: KeyRound,
    rightBadgeTitle: "Tarif direct",
    rightBadgeSub: "Cel mai bun preț",
    rightNote: "Fără comisioane",
    rightRail: "COLECȚIA 2026 · HOTEL RADU",
    rightIcon: Sparkles,
  },
  places: {
    sealText: "GASTRONOMIE · MAREA NEAGRĂ · LIVE · ",
    leftNote: "Livrare în cameră",
    leftCardTitle: "Bucătărie KDS",
    leftCardSub: "Comandă urmărită live",
    leftIcon: UtensilsCrossed,
    rightBadgeTitle: "07:30–22:30",
    rightBadgeSub: "Meniu proaspăt zilnic",
    rightNote: "Pește local & vinuri",
    rightRail: "TERASĂ & BAR · MAMAIA",
    rightIcon: Sparkles,
  },
  facilities: {
    sealText: "WELLNESS & PLAJĂ · HOTEL RADU · 3★ · ",
    leftNote: "La 2 min de nisip",
    leftCardTitle: "150 m Plajă",
    leftCardSub: "Șezlonguri incluse",
    leftIcon: Waves,
    rightBadgeTitle: "Piscină & Spa",
    rightBadgeSub: "Acces zilnic inclus",
    rightNote: "Relaxare totală",
    rightRail: "RESORT & WELLNESS · 2026",
    rightIcon: Star,
  },
  contact: {
    sealText: "RECEPȚIE 24/7 · HOTEL RADU · MAMAIA · ",
    leftNote: "Răspundem imediat",
    leftCardTitle: "Recepție 24/7",
    leftCardSub: "Suport non-stop",
    leftIcon: PhoneCall,
    rightBadgeTitle: "4.9 ★ Rating",
    rightBadgeSub: "2.400+ oaspeți",
    rightNote: "Te așteptăm la mare",
    rightRail: "STRADA MĂRII 123 · MAMAIA",
    rightIcon: Star,
  },
};

/**
 * Elemente editoriale plutitoare și cartografice în stil Awwwards, plasate exclusiv
 * în marginile exterioare stânga/dreapta pe ecrane late (>=1580px), fără să atingă
 * sau să acopere cardurile din coloana centrală.
 */
export default function CoastalSideMargins({ theme }: { theme: SideMarginTheme }) {
  const reduced = useReducedMotion();
  const anchorRef = useRef<HTMLDivElement>(null);
  const cfg = THEME_CONFIG[theme];
  const LeftIcon = cfg.leftIcon;
  const RightIcon = cfg.rightIcon;

  const { scrollYProgress } = useScroll({
    target: anchorRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });
  const beadTop = useTransform(smoothProgress, [0, 1], ["6%", "92%"]);
  const compassRotate = useTransform(smoothProgress, [0, 1], [-18, 42]);
  const floatParallaxUp = useTransform(smoothProgress, [0, 1], [28, -28]);
  const floatParallaxDown = useTransform(smoothProgress, [0, 1], [-24, 24]);

  const sealId = `sideSealCircle-${theme}`;

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className="pointer-events-none select-none hidden min-[1580px]:block absolute inset-0 z-[5]"
    >
      <div className="sticky top-24 h-[calc(100vh-7.5rem)] w-full overflow-hidden">
      {/* ══════════════════════ LEFT OUTER MARGIN ══════════════════════ */}
      <div className="absolute left-3 min-[1740px]:left-7 top-4 bottom-6 w-[132px] min-[1740px]:w-[188px] flex flex-col items-center justify-between">
        {/* 1. Slowly rotating circular coastal luxury seal */}
        <div className="relative flex h-[96px] w-[96px] min-[1740px]:h-[108px] min-[1740px]:w-[108px] items-center justify-center">
          <motion.svg
            viewBox="0 0 116 116"
            className="h-full w-full"
            animate={reduced ? undefined : { rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          >
            <defs>
              <path
                id={sealId}
                d="M 58, 58 m -41, 0 a 41,41 0 1,1 82,0 a 41,41 0 1,1 -82,0"
              />
            </defs>
            <circle
              cx="58"
              cy="58"
              r="53"
              fill="#ffffff"
              fillOpacity="0.72"
              stroke="#0284c7"
              strokeOpacity="0.25"
              strokeWidth="1.1"
              strokeDasharray="3 4"
            />
            <text
              fill="#0f2950"
              fillOpacity="0.72"
              fontSize="8.3"
              fontWeight="800"
              letterSpacing="2.05"
              textLength="246"
            >
              <textPath href={`#${sealId}`}>{cfg.sealText}</textPath>
            </text>
          </motion.svg>
          <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 border border-sky-200/85 text-[#0284c7] shadow-2xs">
            <LeftIcon size={15} />
          </span>
        </div>

        {/* 2. Scroll-linked vertical nautical thread with gliding glowing drop */}
        <div className="relative my-3 flex-1 min-h-[90px] max-h-[210px] w-px">
          <div className="absolute inset-0 border-l-2 border-dashed border-[#0284c7]/30" />
          <motion.div
            style={{ top: reduced ? "38%" : beadTop }}
            className="absolute -left-[5px] -translate-y-1/2 flex h-3 w-3 items-center justify-center rounded-full bg-white ring-2 ring-[#0284c7] shadow-[0_0_12px_rgba(2,132,199,0.55)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]" />
          </motion.div>
        </div>

        {/* 3. Handwritten Caveat note + delicate hand-drawn coastal doodle */}
        <motion.div
          style={reduced ? undefined : { y: floatParallaxUp }}
          className="flex flex-col items-center text-center my-4"
        >
          <svg width="26" height="14" viewBox="0 0 28 14" fill="none" className="mb-1.5">
            <path
              d="M2 7 Q 8 2 14 7 T 26 7"
              stroke="#0284c7"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="text-[22px] min-[1740px]:text-[24px] leading-tight text-[#0f2950] -rotate-3"
            style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
          >
            {cfg.leftNote}
          </span>
          <svg width="46" height="28" viewBox="0 0 46 28" fill="none" className="mt-1">
            <path
              d="M14 2 C 18 12, 26 17, 38 19"
              stroke="#0284c7"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <path
              d="M33 14 L40 19 L34 24"
              stroke="#0284c7"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        {/* 4. Floating crisp white mini-card */}
        <motion.div
          style={reduced ? undefined : { y: floatParallaxDown }}
          animate={reduced ? undefined : { rotate: [-2, -1, -2] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="hidden min-[1740px]:flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-white/94 px-3.5 py-2.5 shadow-[0_18px_40px_-16px_rgba(15,41,80,0.18)] backdrop-blur-md"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-200">
            <LeftIcon size={14} />
          </span>
          <div className="leading-tight text-left">
            <span className="block text-[12px] font-extrabold text-[#0f2950] whitespace-nowrap">
              {cfg.leftCardTitle}
            </span>
            <span className="block text-[10.5px] font-medium text-slate-500 whitespace-nowrap">
              {cfg.leftCardSub}
            </span>
          </div>
        </motion.div>

        {/* 5. Architectural coordinate rail at bottom-left */}
        <div className="mt-6 flex flex-col items-center gap-4">
          <span
            className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#0f2950]/40 whitespace-nowrap"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            44°14&apos;N · 28°37&apos;E · MAREA NEAGRĂ
          </span>
          <span className="h-10 w-px bg-gradient-to-t from-transparent via-[#0284c7]/45 to-[#0284c7]/45" />
        </div>
      </div>

      {/* ══════════════════════ RIGHT OUTER MARGIN ══════════════════════ */}
      <div className="absolute right-3 min-[1740px]:right-7 top-4 bottom-6 w-[132px] min-[1740px]:w-[188px] flex flex-col items-center justify-between">
        {/* 1. Scroll-reactive minimalist nautical compass rose */}
        <div className="flex flex-col items-center">
          <span className="text-[9.5px] font-extrabold tracking-[0.2em] text-[#0f2950]/55 mb-1">
            N
          </span>
          <svg width="78" height="78" viewBox="0 0 88 88" fill="none">
            <circle
              cx="44"
              cy="44"
              r="38"
              stroke="#0284c7"
              strokeOpacity="0.24"
              strokeWidth="1.2"
              strokeDasharray="4 5"
            />
            <circle cx="44" cy="44" r="27" stroke="#0f2950" strokeOpacity="0.14" strokeWidth="1" />
            <motion.g
              style={{
                originX: "44px",
                originY: "44px",
                rotate: reduced ? 0 : compassRotate,
              }}
            >
              <path
                d="M44 10 L49 39 L44 44 L39 39 Z"
                fill="#0284c7"
                fillOpacity="0.85"
              />
              <path
                d="M44 78 L49 49 L44 44 L39 49 Z"
                fill="#0f2950"
                fillOpacity="0.28"
              />
              <path
                d="M10 44 L39 39 L44 44 L39 49 Z"
                fill="#0f2950"
                fillOpacity="0.22"
              />
              <path
                d="M78 44 L49 39 L44 44 L49 49 Z"
                fill="#0f2950"
                fillOpacity="0.22"
              />
              <circle cx="44" cy="44" r="4" fill="#ffffff" stroke="#0284c7" strokeWidth="1.6" />
            </motion.g>
          </svg>
        </div>

        {/* 2. Floating crisp white highlight pill */}
        <motion.div
          style={reduced ? undefined : { y: floatParallaxDown }}
          animate={reduced ? undefined : { rotate: [2, 1, 2] }}
          transition={{ duration: 6.4, delay: 0.4, repeat: Infinity, ease: "easeInOut" }}
          className="hidden min-[1740px]:flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-white/94 px-3.5 py-2.5 shadow-[0_18px_40px_-16px_rgba(15,41,80,0.18)] backdrop-blur-md my-4"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-[#0284c7]">
            <RightIcon size={14} />
          </span>
          <div className="leading-tight text-left">
            <span className="block text-[12px] font-extrabold text-[#0f2950] whitespace-nowrap">
              {cfg.rightBadgeTitle}
            </span>
            <span className="block text-[10.5px] font-medium text-slate-500 whitespace-nowrap">
              {cfg.rightBadgeSub}
            </span>
          </div>
        </motion.div>

        {/* 3. Treasure-map style vertical winding dashed curl + X + handwritten note */}
        <motion.div
          style={reduced ? undefined : { y: floatParallaxUp }}
          className="flex flex-col items-center text-center my-4"
        >
          <svg width="64" height="120" viewBox="0 0 64 120" fill="none">
            <path
              d="M32 4 C 54 24, 10 46, 36 68 C 52 82, 24 96, 32 108"
              stroke="#0f2950"
              strokeOpacity="0.45"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="7 7"
            />
            {/* Hand-drawn coastal X destination mark */}
            <path
              d="M26 105 L38 117 M38 105 L26 117"
              stroke="#0284c7"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="mt-2 text-[22px] min-[1740px]:text-[24px] leading-tight text-[#0f2950] rotate-2"
            style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
          >
            {cfg.rightNote}
          </span>
          {/* Tiny 4-point star sparkle doodle */}
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="mt-1.5">
            <path
              d="M10 2 C10.4 6.6, 13.4 9.6, 18 10 C13.4 10.4, 10.4 13.4, 10 18 C9.6 13.4, 6.6 10.4, 2 10 C6.6 9.6, 9.6 6.6, 10 2 Z"
              stroke="#0284c7"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        {/* 4. Architectural vertical caption at bottom-right */}
        <div className="mt-4 flex flex-col items-center gap-3">
          <span className="h-8 w-px bg-gradient-to-b from-transparent via-[#0284c7]/45 to-[#0284c7]/45" />
          <span
            className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#0f2950]/40 whitespace-nowrap"
            style={{ writingMode: "vertical-rl" }}
          >
            {cfg.rightRail}
          </span>
        </div>
      </div>
      </div>
    </div>
  );
}
