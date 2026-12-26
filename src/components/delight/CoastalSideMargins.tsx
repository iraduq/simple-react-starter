import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { KeyRound, UtensilsCrossed, Waves } from "lucide-react";

export type SideMarginTheme = "rooms" | "places" | "facilities" | "contact";

/**
 * Accente editoriale rare, nesticky și complet diferite de la o pagină la alta,
 * plasate exclusiv în marginile exterioare pe ecrane late (>=1620px),
 * fără repetitivitate și fără să urmărească utilizatorul la scroll.
 */
export default function CoastalSideMargins({ theme }: { theme: SideMarginTheme }) {
  const reduced = useReducedMotion();
  const anchorRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: anchorRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });
  const gentleDrift = useTransform(smoothProgress, [0, 1], [18, -18]);
  const compassTurn = useTransform(smoothProgress, [0, 1], [-14, 34]);

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className="pointer-events-none select-none hidden min-[1620px]:block absolute inset-0 z-[5] overflow-hidden"
    >
      {/* ── /camere: Note discrete de acces PIN + un singur reper de hartă la mijloc ── */}
      {theme === "rooms" && (
        <>
          <motion.div
            style={reduced ? undefined : { y: gentleDrift }}
            className="absolute left-7 top-44 flex flex-col items-center text-center w-[156px]"
          >
            <span className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl border border-sky-200/85 bg-white/95 text-[#0284c7] shadow-xs">
              <KeyRound size={15} />
            </span>
            <span
              className="text-[22px] leading-tight text-[#0f2950] -rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Acces direct cu PIN
            </span>
            <svg width="42" height="22" viewBox="0 0 42 22" fill="none" className="mt-1">
              <path
                d="M10 2 C 15 10, 24 14, 35 16"
                stroke="#0284c7"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray="4 4"
              />
              <path
                d="M30 11 L36 16 L30 20"
                stroke="#0284c7"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>

          <motion.div
            style={reduced ? undefined : { y: gentleDrift }}
            className="absolute right-7 top-[44%] flex flex-col items-center text-center w-[156px]"
          >
            <svg width="56" height="86" viewBox="0 0 56 86" fill="none">
              <path
                d="M28 4 C 46 20, 12 38, 30 56 C 40 66, 24 72, 28 76"
                stroke="#0f2950"
                strokeOpacity="0.42"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="6 6"
              />
              <path
                d="M23 72 L33 82 M33 72 L23 82"
                stroke="#0284c7"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="mt-1.5 text-[22px] leading-tight text-[#0f2950] rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Tarif direct, fără comisioane
            </span>
          </motion.div>

          <div className="absolute left-10 bottom-44 flex flex-col items-center gap-3">
            <span
              className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#0f2950]/35 whitespace-nowrap"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              44°14&apos;N · Colecția 2026
            </span>
            <span className="h-10 w-px bg-gradient-to-t from-transparent to-[#0284c7]/40" />
          </div>
        </>
      )}

      {/* ── /places: Schiță culinară minimală + o singură notă KDS rară ── */}
      {theme === "places" && (
        <>
          <motion.div
            style={reduced ? undefined : { y: gentleDrift }}
            className="absolute right-7 top-40 flex flex-col items-center text-center w-[164px]"
          >
            {/* Minimalist hand-drawn seaside glass & wave sketch */}
            <svg width="44" height="48" viewBox="0 0 44 48" fill="none" className="mb-2 opacity-85">
              <path
                d="M14 6 H30 L28 21 C27.4 25.6, 24.8 28, 22 28 C19.2 28, 16.6 25.6, 16 21 Z"
                stroke="#0f2950"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path d="M15.5 16 Q 22 13.5 28.5 16" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M22 28 V41 M15 41 H29" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <span
              className="text-[22px] leading-tight text-[#0f2950] rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Pește local &amp; vinuri dobrogene
            </span>
          </motion.div>

          <motion.div
            style={reduced ? undefined : { y: gentleDrift }}
            className="absolute left-7 top-[52%] flex items-center gap-2.5 rounded-2xl border border-sky-200/80 bg-white/95 px-3.5 py-2.5 shadow-[0_16px_36px_-18px_rgba(15,41,80,0.18)] -rotate-2"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284c7]">
              <UtensilsCrossed size={14} />
            </span>
            <div className="leading-tight">
              <span className="block text-[11.5px] font-extrabold text-[#0f2950] whitespace-nowrap">
                Meniu live KDS
              </span>
              <span className="block text-[10px] font-medium text-slate-500 whitespace-nowrap">
                07:30 – 22:30
              </span>
            </div>
          </motion.div>
        </>
      )}

      {/* ── /facilitati: Ștampila circulară rotativă (unică aici) + val simplu jos-dreapta ── */}
      {theme === "facilities" && (
        <>
          <div className="absolute left-7 top-36 flex h-[106px] w-[106px] items-center justify-center">
            <motion.svg
              viewBox="0 0 116 116"
              className="h-full w-full"
              animate={reduced ? undefined : { rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            >
              <defs>
                <path
                  id="facilitiesSealRing"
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
                strokeOpacity="0.24"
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
                <textPath href="#facilitiesSealRing">
                  WELLNESS &amp; PLAJĂ · HOTEL RADU · 3★ ·{" "}
                </textPath>
              </text>
            </motion.svg>
            <span className="absolute flex h-9 w-9 items-center justify-center rounded-full bg-sky-50 border border-sky-200/85 text-[#0284c7]">
              <Waves size={15} />
            </span>
          </div>

          <motion.div
            style={reduced ? undefined : { y: gentleDrift }}
            className="absolute right-8 top-[54%] flex flex-col items-center text-center w-[156px]"
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="mb-1.5">
              <circle cx="14" cy="14" r="5" stroke="#0284c7" strokeWidth="1.7" />
              <path
                d="M14 3 V6 M14 22 V25 M3 14 H6 M22 14 H25 M6.5 6.5 L8.5 8.5 M19.5 19.5 L21.5 21.5 M21.5 6.5 L19.5 8.5 M8.5 19.5 L6.5 21.5"
                stroke="#0284c7"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <span
              className="text-[22px] leading-tight text-[#0f2950] -rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              La 2 minute de nisip
            </span>
          </motion.div>
        </>
      )}

      {/* ── /contact: Roză a vânturilor sus-dreapta + ștampilă poștală discretă jos-stânga ── */}
      {theme === "contact" && (
        <>
          <div className="absolute right-9 top-28 flex flex-col items-center">
            <span className="text-[9.5px] font-extrabold tracking-[0.2em] text-[#0f2950]/50 mb-1">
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
                  rotate: reduced ? 0 : compassTurn,
                }}
              >
                <path d="M44 10 L49 39 L44 44 L39 39 Z" fill="#0284c7" fillOpacity="0.82" />
                <path d="M44 78 L49 49 L44 44 L39 49 Z" fill="#0f2950" fillOpacity="0.26" />
                <path d="M10 44 L39 39 L44 44 L39 49 Z" fill="#0f2950" fillOpacity="0.2" />
                <path d="M78 44 L49 39 L44 44 L49 49 Z" fill="#0f2950" fillOpacity="0.2" />
                <circle cx="44" cy="44" r="4" fill="#ffffff" stroke="#0284c7" strokeWidth="1.6" />
              </motion.g>
            </svg>
          </div>

          {/* Subtle vintage round coastal postmark ink stamp aligned with the Postcard section */}
          <div className="absolute left-8 bottom-48 opacity-45 -rotate-12">
            <svg width="96" height="96" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="44" stroke="#0f2950" strokeWidth="1.4" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="35" stroke="#0284c7" strokeWidth="1" />
              <text
                x="50"
                y="42"
                textAnchor="middle"
                fill="#0f2950"
                fontSize="8.5"
                fontWeight="800"
                letterSpacing="1.6"
              >
                EFORIE NORD
              </text>
              <line x1="22" y1="50" x2="78" y2="50" stroke="#0284c7" strokeWidth="1" />
              <text
                x="50"
                y="62"
                textAnchor="middle"
                fill="#0284c7"
                fontSize="7.5"
                fontWeight="700"
                letterSpacing="1"
              >
                44.24°N · 28.62°E
              </text>
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
