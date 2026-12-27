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

export type SideMarginTheme = "rooms" | "places" | "facilities" | "contact" | "profile";

type DoodleKind =
  | "wine"
  | "cloche"
  | "clock"
  | "cocktail"
  | "key"
  | "tag"
  | "checkin"
  | "beach";

type AccentFlourish = "wave" | "sparkle" | "dash" | "dots";

interface MarginNoteItem {
  side: "left" | "right";
  topClass: string;
  tiltClass: string;
  doodle: DoodleKind;
  flourish: AccentFlourish;
  text: string;
}

const ROOMS_NOTES: MarginNoteItem[] = [
  {
    side: "left",
    topClass: "top-[12%]",
    tiltClass: "-rotate-2",
    doodle: "key",
    flourish: "wave",
    text: "Check-in rapid cu cod PIN",
  },
  {
    side: "right",
    topClass: "top-[33%]",
    tiltClass: "rotate-2",
    doodle: "tag",
    flourish: "sparkle",
    text: "Tarif direct, fără comisioane",
  },
  {
    side: "left",
    topClass: "top-[55%]",
    tiltClass: "-rotate-2",
    doodle: "checkin",
    flourish: "dash",
    text: "Check-in 15:00 · Check-out 11:00",
  },
  {
    side: "right",
    topClass: "top-[77%]",
    tiltClass: "rotate-2",
    doodle: "beach",
    flourish: "dots",
    text: "Parcare gratuită & 150 m plajă",
  },
];

const PLACES_NOTES: MarginNoteItem[] = [
  {
    side: "right",
    topClass: "top-[10%]",
    tiltClass: "rotate-2",
    doodle: "wine",
    flourish: "wave",
    text: "Pește local & vinuri dobrogene",
  },
  {
    side: "left",
    topClass: "top-[31%]",
    tiltClass: "-rotate-2",
    doodle: "cloche",
    flourish: "dash",
    text: "Comanzi live direct în cameră",
  },
  {
    side: "right",
    topClass: "top-[54%]",
    tiltClass: "rotate-2",
    doodle: "clock",
    flourish: "dots",
    text: "Mic dejun 07:30 – 10:30",
  },
  {
    side: "left",
    topClass: "top-[76%]",
    tiltClass: "-rotate-2",
    doodle: "cocktail",
    flourish: "sparkle",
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

function NoteFlourish({ kind }: { kind: AccentFlourish }) {
  if (kind === "wave") {
    return (
      <svg width="46" height="12" viewBox="0 0 48 12" fill="none" className="mt-1.5">
        <path
          d="M2 6 Q 10 1 18 6 T 34 6 T 46 6"
          stroke="#0284c7"
          strokeOpacity="0.7"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === "sparkle") {
    return (
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="mt-1.5">
        <path
          d="M10 2 C10.4 6.6, 13.4 9.6, 18 10 C13.4 10.4, 10.4 13.4, 10 18 C9.6 13.4, 6.6 10.4, 2 10 C6.6 9.6, 9.6 6.6, 10 2 Z"
          stroke="#0284c7"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "dots") {
    return (
      <div className="mt-2 flex items-center gap-1.5">
        <span className="h-1 w-1 rounded-full bg-[#0284c7]/45" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]/75" />
        <span className="h-1 w-1 rounded-full bg-[#0284c7]/45" />
      </div>
    );
  }
  return (
    <svg width="52" height="8" viewBox="0 0 54 8" fill="none" className="mt-1.5">
      <path
        d="M3 5 Q 27 1 51 5"
        stroke="#0284c7"
        strokeOpacity="0.65"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeDasharray="5 5"
      />
    </svg>
  );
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
      <NoteFlourish kind={item.flourish} />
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
              flourish: "wave",
              text: "La 2 minute de nisip",
            }}
            drift={driftA}
            reduced={reduced}
          />
        </>
      )}

      {/* ── /contact: Informații utile de sosire în marginile stânga/dreapta, fără carduri dedesubt și fără săgeți repetitive ── */}
      {theme === "contact" && (
        <>
          {/* Left-top: Auto & Parcare EV sketch */}
          <motion.div
            style={reduced ? undefined : { y: driftA }}
            className="absolute left-6 min-[1760px]:left-9 top-[18%] flex flex-col items-center text-center w-[156px] min-[1760px]:w-[178px]"
          >
            <svg width="46" height="32" viewBox="0 0 48 34" fill="none" className="mb-1.5">
              <path
                d="M7 22 L11 12 C12 10, 14 9, 16 9 H32 C34 9, 36 10, 37 12 L41 22"
                stroke="#0f2950"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="5" y="21" width="38" height="7" rx="3" stroke="#0f2950" strokeWidth="1.7" />
              <circle cx="13.5" cy="28" r="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1.7" />
              <circle cx="34.5" cy="28" r="3" fill="#ffffff" stroke="#0284c7" strokeWidth="1.7" />
              <path d="M16 15 H32" stroke="#0284c7" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span
              className="text-[22px] leading-[1.12] text-[#0f2950] -rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Autostrada A2 · Parcare gratuită &amp; EV 22kW
            </span>
            <NoteFlourish kind="wave" />
          </motion.div>

          {/* Right-top: Scroll-reactive nautical compass rose */}
          <div className="absolute right-9 top-[12%] flex flex-col items-center">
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

          {/* Right-mid: Minimalist Train & Airport travel distance tag (no heavy box, no arrow) */}
          <motion.div
            style={reduced ? undefined : { y: driftB }}
            className="absolute right-6 min-[1760px]:right-9 top-[48%] flex flex-col items-center text-center w-[158px] min-[1760px]:w-[180px]"
          >
            {/* Tiny hand-drawn paper airplane silhouette */}
            <svg width="38" height="32" viewBox="0 0 40 34" fill="none" className="mb-1.5">
              <path
                d="M4 16 L36 6 L24 29 L18 19 Z"
                stroke="#0f2950"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M36 6 L18 19" stroke="#0284c7" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="space-y-1">
              <span
                className="block text-[21px] leading-tight text-[#0f2950] rotate-1"
                style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
              >
                15 min · Gara Constanța
              </span>
              <span
                className="block text-[21px] leading-tight text-[#0f2950] -rotate-1"
                style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
              >
                25 min · Aeroport MK
              </span>
              <span className="block pt-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
                Transfer la cerere
              </span>
            </div>
            <NoteFlourish kind="dots" />
          </motion.div>
        </>
      )}

      {/* ── /profile: 2 accente rare de club privat pe margini largi ── */}
      {theme === "profile" && (
        <>
          <motion.div
            style={reduced ? undefined : { y: driftA }}
            className="absolute left-6 min-[1760px]:left-10 top-[18%] flex flex-col items-center text-center w-[152px] min-[1760px]:w-[172px]"
          >
            <MarginDoodle kind="key" />
            <span
              className="text-[22px] leading-[1.12] text-[#0f2950] -rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Acces direct cu PIN în cameră
            </span>
            <NoteFlourish kind="wave" />
          </motion.div>

          <motion.div
            style={reduced ? undefined : { y: driftB }}
            className="absolute right-6 min-[1760px]:right-10 top-[52%] flex flex-col items-center text-center w-[152px] min-[1760px]:w-[172px]"
          >
            <MarginDoodle kind="beach" />
            <span
              className="text-[22px] leading-[1.12] text-[#0f2950] rotate-2"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              Puncte la fiecare sejur la mare
            </span>
            <NoteFlourish kind="sparkle" />
          </motion.div>
        </>
      )}
    </div>
  );
}
