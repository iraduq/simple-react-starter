import { motion, useReducedMotion } from "framer-motion";

interface ProfileCoastalJourneyProps {
  vipTier: string;
  hasDebt: boolean;
  hasActiveStay: boolean;
}

function HandDoodle({ kind }: { kind: "crown" | "key" | "wave" }) {
  if (kind === "crown") {
    return (
      <svg width="20" height="16" viewBox="0 0 22 18" fill="none" aria-hidden="true" className="shrink-0">
        <path
          d="M2.5 14 L4.2 5.2 L8.6 9.5 L11 3.5 L13.4 9.5 L17.8 5.2 L19.5 14 Z"
          stroke="#0284c7"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M3.5 16.5 H18.5" stroke="#0f2950" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "key") {
    return (
      <svg width="20" height="16" viewBox="0 0 22 18" fill="none" aria-hidden="true" className="shrink-0">
        <circle cx="7" cy="9" r="4" stroke="#0284c7" strokeWidth="1.8" />
        <path
          d="M11 9 H19.5 M16.5 9 V12.5 M19 9 V11.8"
          stroke="#0284c7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="22" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true" className="shrink-0">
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
 * Semnătură vizuală rară și unică în stilul hărții nautice Hotel Radu:
 * roză a vânturilor + traseu punctat fluid cu 3 repere desenate de mână.
 */
export default function ProfileCoastalJourney({
  vipTier,
  hasDebt,
  hasActiveStay,
}: ProfileCoastalJourneyProps) {
  const reduce = useReducedMotion();

  const checkpoints = [
    {
      xPct: 19,
      yPct: 54,
      tilt: "-rotate-1",
      doodle: "crown" as const,
      label: `Privilège ${vipTier}`,
    },
    {
      xPct: 50,
      yPct: 36,
      tilt: "rotate-1",
      doodle: "key" as const,
      label: hasActiveStay ? "Cheia ta Smart Lock" : "Check-in digital instant",
    },
    {
      xPct: 81,
      yPct: 52,
      tilt: "-rotate-1",
      doodle: "wave" as const,
      label: hasDebt ? "Situație financiară live" : "Totul achitat · 0 RON",
    },
  ];

  const routePath =
    "M 66 76 C 125 104, 185 94, 240 66 C 315 28, 395 102, 495 86 C 560 76, 595 44, 660 44 C 735 44, 795 102, 895 90 C 970 80, 1030 42, 1095 62 C 1150 80, 1210 70, 1254 48";

  return (
    <div
      className="relative hidden h-[116px] w-full select-none lg:block"
      aria-hidden="true"
    >
      {/* Left nautical compass rose */}
      <motion.div
        initial={reduce ? false : { opacity: 0, rotate: -20 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute top-[54%] left-0 -translate-y-1/2"
      >
        <svg width="44" height="52" viewBox="0 0 46 54" fill="none">
          <text
            x="23"
            y="10"
            textAnchor="middle"
            fill="#081c3b"
            fontSize="10"
            fontWeight="800"
            letterSpacing="0.08em"
          >
            N
          </text>
          <circle
            cx="23"
            cy="31"
            r="16.5"
            stroke="#081c3b"
            strokeOpacity="0.26"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <path
            d="M23 16 L26.5 27.5 L38 31 L26.5 34.5 L23 46 L19.5 34.5 L8 31 L19.5 27.5 Z"
            fill="#0284c7"
            fillOpacity="0.18"
            stroke="#081c3b"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M23 16 L26.5 27.5 L23 31 Z" fill="#0284c7" />
        </svg>
      </motion.div>

      {/* Main dashed nautical curve revealed via mask so dashes stay crisp */}
      <svg
        viewBox="0 0 1320 116"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <mask id="profileRouteRevealMask">
            <motion.path
              d={routePath}
              stroke="#ffffff"
              strokeWidth="12"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            />
          </mask>
        </defs>

        <path
          d={routePath}
          mask="url(#profileRouteRevealMask)"
          stroke="#0f2950"
          strokeOpacity="0.68"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="11 9"
          vectorEffect="non-scaling-stroke"
        />

        {/* Subtle hand-drawn wave curls along the path */}
        <path
          d="M 412 50 C 424 41, 438 59, 450 50"
          stroke="#0284c7"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 852 46 C 864 37, 878 55, 890 46"
          stroke="#0284c7"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Coastal X destination mark at right end */}
        <motion.g
          initial={reduce ? false : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.75 }}
        >
          <path
            d="M 1272 40 L 1286 54 M 1286 40 L 1272 54"
            stroke="#0284c7"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>

      {/* 3 Handwritten Caveat Checkpoints */}
      {checkpoints.map((cp, idx) => (
        <motion.div
          key={cp.label}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: 0.25 + idx * 0.14,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ left: `${cp.xPct}%`, top: `${cp.yPct}%` }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
        >
          <div
            className={`mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-0.5 shadow-2xs ring-1 ring-[#dce6f2]/80 ${cp.tilt}`}
          >
            <HandDoodle kind={cp.doodle} />
            <span
              className="whitespace-nowrap text-[21px] leading-none text-[#081c3b]"
              style={{ fontFamily: "'Caveat', cursive", fontWeight: 700 }}
            >
              {cp.label}
            </span>
          </div>

          <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#081c3b] bg-white shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7]" />
          </span>
        </motion.div>
      ))}
    </div>
  );
}
