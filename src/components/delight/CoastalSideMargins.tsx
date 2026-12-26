import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Waves } from "lucide-react";

export type SideMarginTheme = "rooms" | "places" | "facilities" | "contact";

type DoodleKind =
  | "wine"
  | "cloche"
  | "clock"
  | "cocktail"
  | "key"
  | "tag"
  | "checkin"
  | "beach";

interface MarginNoteItem {
  side: "left" | "right";
  topClass: string;
  tiltClass: string;
  doodle: DoodleKind;
  text: string;
}

const ROOMS_NOTES: MarginNoteItem[] = [
  {
    side: "left",
    topClass: "top-[12%]",
    tiltClass: "-rotate-2",
    doodle: "key",
    text: "Check-in rapid cu cod PIN",
  },
  {
    side: "right",
    topClass: "top-[33%]",
    tiltClass: "rotate-2",
    doodle: "tag",
    text: "Tarif direct, fără comisioane",
  },
  {
    side: "left",
    topClass: "top-[55%]",
    tiltClass: "-rotate-2",
    doodle: "checkin",
    text: "Check-in 15:00 · Check-out 11:00",
  },
  {
    side: "right",
    topClass: "top-[77%]",
    tiltClass: "rotate-2",
    doodle: "beach",
    text: "Parcare gratuită & 150 m plajă",
  },
];

const PLACES_NOTES: MarginNoteItem[] = [
  {
    side: "right",
    topClass: "top-[10%]",
    tiltClass: "rotate-2",
    doodle: "wine",
    text: "Pește local & vinuri dobrogene",
  },
  {
    side: "left",
    topClass: "top-[31%]",
    tiltClass: "-rotate-2",
    doodle: "cloche",
    text: "Comanzi live direct în cameră",
  },
  {
    side: "right",
    topClass: "top-[54%]",
    tiltClass: "rotate-2",
    doodle: "clock",
    text: "Mic dejun 07:30 – 10:30",
  },
  {
    side: "left",
    topClass: "top-[76%]",
    tiltClass: "-rotate-2",
    doodle: "cocktail",
    text: "Terasa apusului · 16:00 – 22:30",
  },
];

function MarginDoodle({ kind }: { kind: DoodleKind }) {
  switch (kind) {
    case "wine":
      return (
        <svg width="40" height="44" viewBox="0 0 44 48" fill="none" className="mb-1.5">
          <path
            d="M14 6 H30 L28 21 C27.4 25.6, 24.8 28, 22 28 C19.2 28, 16.6 25.6, 16 21 Z"
            stroke="#0f2950"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M15.5 16 Q 22 13.5 28.5 16" stroke="#0284c7" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M22 28 V41 M15 41 H29" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "cloche":
      return (
        <svg width="44" height="36" viewBox="0 0 48 38" fill="none" className="mb-1.5">
          <path d="M8 27 C8 16, 15 11, 24 11 C33 11, 40 16, 40 27" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="24" cy="8.5" r="2.2" stroke="#0284c7" strokeWidth="1.7" />
          <path d="M4 27 H44 M10 31 H38" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M17 18 C18.5 15.5, 21 14.5, 24 14.5" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "clock":
    case "checkin":
      return (
        <svg width="38" height="38" viewBox="0 0 40 40" fill="none" className="mb-1.5">
          <circle cx="20" cy="20" r="14" stroke="#0f2950" strokeWidth="1.7" />
          <path d="M20 12 V20 L25.5 23" stroke="#0284c7" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="20" r="1.6" fill="#0f2950" />
        </svg>
      );
    case "cocktail":
      return (
        <svg width="40" height="44" viewBox="0 0 44 48" fill="none" className="mb-1.5">
          <path d="M11 10 H33 L22 25 Z" stroke="#0f2950" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M16.5 17 H27.5" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M22 25 V40 M15 40 H29" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M26 14 L32 6" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "key":
      return (
        <svg width="42" height="34" viewBox="0 0 46 36" fill="none" className="mb-1.5">
          <circle cx="14" cy="18" r="7.5" stroke="#0f2950" strokeWidth="1.7" />
          <circle cx="14" cy="18" r="2.6" stroke="#0284c7" strokeWidth="1.6" />
          <path d="M21.5 18 H40 M33 18 V24 M38 18 V22.5" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "tag":
      return (
        <svg width="40" height="38" viewBox="0 0 42 40" fill="none" className="mb-1.5">
          <path
            d="M21 6 H33 V18 L18.5 32.5 C17.3 33.7, 15.4 33.7, 14.2 32.5 L7.5 25.8 C6.3 24.6, 6.3 22.7, 7.5 21.5 Z"
            stroke="#0f2950"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="27.5" cy="12" r="2.3" stroke="#0284c7" strokeWidth="1.7" />
        </svg>
      );
    case "beach":
      return (
        <svg width="44" height="38" viewBox="0 0 48 40" fill="none" className="mb-1.5">
          <circle cx="24" cy="13" r="4.8" stroke="#0284c7" strokeWidth="1.7" />
          <path d="M24 4 V6.2 M14 13 H16.5 M31.5 13 H34 M17 6.5 L18.7 8.2 M31 6.5 L29.3 8.2" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M6 25 Q 15 19 24 25 T 42 25" stroke="#0f2950" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M10 31 Q 17 26.5 24 31 T 38 31" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}

function MarginNote({
  item,
  drift,
  reduced,
}: {
  item: MarginNoteItem;
  drift: MotionValue<number>;
  reduced: boolean | null;
}) {
  const isLeft = item.side === "left";
  return (
    <motion.div
      style={reduced ? undefined : { y: drift }}
      className={`absolute ${isLeft ? "left-6 min-[1760px]:left-10" : "right-6 min-[1760px]:right-10"} ${item.topClass} flex flex-col items-center text-center w-[150px] min-[1760px]:w-[172px]`}
    >
      <MarginDoodle kind={item.doodle} />
      <span
        className={`text-[21px] min-[1760px]:text-[23px] leading-[1.15] text-[#0f2950] ${item.tiltClass}`}
        style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
      >
        {item.text}
      </span>

      {/* Delicate curved dashed arrow pointing gently inward toward the cards */}
      <svg
        width="48"
        height="24"
        viewBox="0 0 48 24"
        fill="none"
        className={`mt-1.5 ${isLeft ? "" : "-scale-x-100"}`}
      >
        <path
          d="M8 3 C 16 12, 26 16, 40 16"
          stroke="#0284c7"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="4 4"
        />
        <path
          d="M34 11 L41 16 L35 21"
          stroke="#0284c7"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}

/**
 * Accente editoriale utile, aerisite, cu desen fin și liniuță punctată,
 * alternate echilibrat pe stânga/dreapta pe ecrane late (>=1620px),
 * fără să atingă cardurile și fără sticky.
 */
export default function CoastalSideMargins({ theme }: { theme: SideMarginTheme }) {
  const reduced = useReducedMotion();
  const anchorRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: anchorRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });
  const driftA = useTransform(smoothProgress, [0, 1], [16, -16]);
  const driftB = useTransform(smoothProgress, [0, 1], [-14, 14]);
  const compassTurn = useTransform(smoothProgress, [0, 1], [-14, 34]);

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className="pointer-events-none select-none hidden min-[1620px]:block absolute inset-0 z-[5] overflow-hidden"
    >
      {/* ── /camere: 4 note utile cu desen & liniuță punctată, alternate stânga-dreapta ── */}
      {theme === "rooms" &&
        ROOMS_NOTES.map((item, idx) => (
          <MarginNote
            key={item.text}
            item={item}
            drift={idx % 2 === 0 ? driftA : driftB}
            reduced={reduced}
          />
        ))}

      {/* ── /places: 4 note culinare utile cu desen & liniuță punctată, alternate dreapta-stânga ── */}
      {theme === "places" &&
        PLACES_NOTES.map((item, idx) => (
          <MarginNote
            key={item.text}
            item={item}
            drift={idx % 2 === 0 ? driftA : driftB}
            reduced={reduced}
          />
        ))}

      {/* ── /facilitati: Ștampila circulară rotativă + notă rară cu soare ── */}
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

          <MarginNote
            item={{
              side: "right",
              topClass: "top-[54%]",
              tiltClass: "-rotate-2",
              doodle: "beach",
              text: "La 2 minute de nisip",
            }}
            drift={driftA}
            reduced={reduced}
          />
        </>
      )}

      {/* ── /contact: Roză a vânturilor discretă + ștampilă poștală ── */}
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
