import { motion, useReducedMotion } from "framer-motion";
import type { DisplayRoom } from "../../types/roomsPage";

export interface RoomStoryMeta {
  tag: string;
  accent: "waves" | "heart" | "sun" | "sparkle";
}

const FALLBACK_TAGS: RoomStoryMeta[] = [
  { tag: "Ideală pentru 2 prieteni", accent: "waves" },
  { tag: "Escapadă romantică", accent: "heart" },
  { tag: "Preferata familiilor", accent: "sun" },
];

export function getRoomStoryMeta(room: DisplayRoom, index: number, usedTags: Set<string>): RoomStoryMeta {
  const haystack = `${room.title} ${room.category} ${room.badge ?? ""}`.toLowerCase();

  let candidate: RoomStoryMeta;
  if (/famil|copii/.test(haystack) || room.guests >= 4) {
    candidate = { tag: "Preferata familiilor", accent: "sun" };
  } else if (/suit|panoram|vip|penthouse|apart/.test(haystack)) {
    candidate = { tag: "Răsfăț panoramic la mare", accent: "sparkle" };
  } else if (/deluxe|king|double|dubl/.test(haystack)) {
    candidate = { tag: "Escapadă romantică", accent: "heart" };
  } else if (/twin|standard|confort|single/.test(haystack)) {
    candidate = { tag: "Ideală pentru 2 prieteni", accent: "waves" };
  } else {
    candidate = FALLBACK_TAGS[index % FALLBACK_TAGS.length];
  }

  if (usedTags.has(candidate.tag)) {
    const alt = FALLBACK_TAGS.find((f) => !usedTags.has(f.tag)) ?? {
      tag: "Alegere populară vara asta",
      accent: "sparkle" as const,
    };
    usedTags.add(alt.tag);
    return alt;
  }

  usedTags.add(candidate.tag);
  return candidate;
}

function MiniDoodle({ accent }: { accent: RoomStoryMeta["accent"] }) {
  if (accent === "heart") {
    return (
      <svg width="18" height="16" viewBox="0 0 20 18" fill="none" aria-hidden="true" className="shrink-0">
        <path
          d="M10 15.5 C7 12.6, 2.5 9.8, 2.5 6 C2.5 3.6, 4.4 2, 6.5 2 C8 2, 9.2 2.9, 10 4.2 C10.8 2.9, 12 2, 13.5 2 C15.6 2, 17.5 3.6, 17.5 6 C17.5 9.8, 13 12.6, 10 15.5 Z"
          stroke="#0284c7"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (accent === "sun") {
    return (
      <svg width="19" height="19" viewBox="0 0 22 22" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="11" cy="11" r="4.2" stroke="#0284c7" strokeWidth="1.8" />
        <path
          d="M11 2.2 V4.4 M11 17.6 V19.8 M2.2 11 H4.4 M17.6 11 H19.8 M4.8 4.8 L6.4 6.4 M15.6 15.6 L17.2 17.2 M17.2 4.8 L15.6 6.4 M6.4 15.6 L4.8 17.2"
          stroke="#0284c7"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (accent === "sparkle") {
    return (
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
        <path
          d="M10 2 C10.4 6.6, 13.4 9.6, 18 10 C13.4 10.4, 10.4 13.4, 10 18 C9.6 13.4, 6.6 10.4, 2 10 C6.6 9.6, 9.6 6.6, 10 2 Z"
          stroke="#0284c7"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M2 6 C5 2.5, 8 2.5, 11 6 C14 9.5, 17 9.5, 22 5.5"
        stroke="#0284c7"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M4 11 C7 8.2, 10 8.2, 13 11 C15.5 13.2, 18.5 13.2, 21 10.5"
        stroke="#38bdf8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Traseu șerpuit punctat tip hartă nautică/comori care pornește dintr-o roză a vânturilor
 * în stânga și leagă jucăuș cele 3 camere de dedesubt, fiecare cu eticheta ei de mână
 * și semnul „×” de destinație la final.
 */
export default function CoastalJourneyPath({ rooms }: { rooms: DisplayRoom[] }) {
  const reduce = useReducedMotion();

  const used = new Set<string>();
  const stories = rooms.slice(0, 3).map((room, idx) => getRoomStoryMeta(room, idx, used));

  if (stories.length === 0) return null;

  // Centrele exacte ale celor 3 coloane din grid-cols-3 (16.67%, 50%, 83.33%)
  const colPositions = [
    { xPct: 16.67, yPct: 54, tilt: "-rotate-2" },
    { xPct: 50, yPct: 38, tilt: "rotate-1" },
    { xPct: 83.33, yPct: 52, tilt: "-rotate-2" },
  ];

  // Traseu organic tip hartă a comorilor în viewBox 1200 x 148,
  // trecând prin (200, 80) -> buclă jucăușă -> (600, 56) -> buclă -> (1000, 77)
  const treasureRoute =
    "M 62 96 C 102 126, 152 114, 200 80 C 266 34, 336 122, 434 106 C 504 94, 542 56, 600 56 C 674 56, 720 124, 816 112 C 892 102, 944 52, 1000 77 C 1054 100, 1110 86, 1144 62";

  return (
    <div className="hidden lg:block relative mb-6 h-[154px] w-full select-none" aria-hidden="true">
      {/* Crisp fixed-aspect nautical compass rose at left start (never stretches) */}
      <motion.div
        initial={reduce ? false : { opacity: 0, rotate: -25 }}
        whileInView={{ opacity: 1, rotate: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute left-1 top-[46%] -translate-y-1/2"
      >
        <svg width="46" height="54" viewBox="0 0 46 54" fill="none">
          <text
            x="23"
            y="10"
            textAnchor="middle"
            fill="#0f2950"
            fontSize="10"
            fontWeight="800"
            letterSpacing="0.08em"
          >
            N
          </text>
          <circle cx="23" cy="31" r="17" stroke="#0f2950" strokeOpacity="0.22" strokeWidth="1.4" strokeDasharray="3 3" />
          <path
            d="M23 16 L26.5 27.5 L38 31 L26.5 34.5 L23 46 L19.5 34.5 L8 31 L19.5 27.5 Z"
            fill="#0284c7"
            fillOpacity="0.16"
            stroke="#0f2950"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M23 16 L26.5 27.5 L23 31 Z" fill="#0284c7" />
        </svg>
      </motion.div>

      <svg
        viewBox="0 0 1200 148"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        {/* Subtle hand-drawn sea wave doodles along the map */}
        <path
          d="M 332 42 Q 344 34 356 42 T 380 42"
          stroke="#0284c7"
          strokeOpacity="0.34"
          strokeWidth="1.8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 738 48 Q 750 40 762 48 T 786 48"
          stroke="#0284c7"
          strokeOpacity="0.34"
          strokeWidth="1.8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Main pirate/treasure-map style winding dashed route */}
        <motion.path
          d={treasureRoute}
          stroke="#0f2950"
          strokeOpacity="0.72"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray="11 9"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Delicate vertical curved pointers dipping from each checkpoint toward its card */}
        {stories.map((_, idx) => {
          const cx = idx === 0 ? 200 : idx === 1 ? 600 : 1000;
          const cy = idx === 0 ? 80 : idx === 1 ? 56 : 77;
          const tipY = 136;
          const bendX = idx === 1 ? cx + 10 : cx - 10;
          return (
            <motion.g
              key={cx}
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: 0.45 + idx * 0.25 }}
            >
              <path
                d={`M ${cx} ${cy + 14} Q ${bendX} ${(cy + tipY) / 2} ${cx} ${tipY}`}
                stroke="#0284c7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="5 6"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={`M ${cx - 6} ${tipY - 7} L ${cx} ${tipY} L ${cx + 6} ${tipY - 7}`}
                stroke="#0284c7"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </motion.g>
          );
        })}
      </svg>

      {/* Iconic hand-drawn Treasure "X" mark at the right end of the route */}
      <motion.div
        initial={reduce ? false : { scale: 0.4, opacity: 0, rotate: -15 }}
        whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 1.2 }}
        className="pointer-events-none absolute right-[2.5%] top-[36%] -translate-y-1/2"
      >
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
          <path
            d="M5 5 C10 10, 16 16, 21 21 M21 5 C16 10, 10 16, 5 21"
            stroke="#0284c7"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>

      {/* 3 Per-Room Handwritten Checkpoints positioned dead-center above each card */}
      {stories.map((story, idx) => {
        const pos = colPositions[idx];
        const isLast = idx === 2;
        return (
          <motion.div
            key={`${story.tag}-${idx}`}
            style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: 0.25 + idx * 0.24 }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            {/* Waypoint marker right on the dashed map route */}
            {isLast ? (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white ring-2 ring-[#0284c7]/25 shadow-xs">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3 3 L13 13 M13 3 L3 13"
                    stroke="#0284c7"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            ) : (
              <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#0f2950] bg-white shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#0284c7]" />
              </div>
            )}

            {/* Handwritten Caveat callout floating cleanly ABOVE the waypoint */}
            <div
              className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/85 px-2.5 py-0.5 backdrop-blur-xs ${pos.tilt}`}
            >
              <MiniDoodle accent={story.accent} />
              <span
                className="text-[23px] leading-none text-[#0f2950]"
                style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
              >
                {story.tag}
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
