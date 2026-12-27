import { motion, useReducedMotion } from "framer-motion";

interface ProfileCoastalJourneyProps {
  vipTier: string;
  hasDebt: boolean;
  hasActiveStay: boolean;
}

function HandDoodle({ kind }: { kind: "crown" | "key" | "wave" }) {
  if (kind === "crown") {
    return (
      <svg width="19" height="15" viewBox="0 0 22 18" fill="none" aria-hidden="true" className="shrink-0">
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
      <svg width="19" height="15" viewBox="0 0 22 18" fill="none" aria-hidden="true" className="shrink-0">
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
    <svg width="21" height="14" viewBox="0 0 24 14" fill="none" aria-hidden="true" className="shrink-0">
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
 * Hartă nautică arhitecturală Hotel Radu:
 * bandă cartografică fină cu roză a vânturilor, traseu punctat animat prin mască SVG
 * și 3 repere olografe sincronizate cu starea reală a contului.
 */
export default function ProfileCoastalJourney({
  vipTier,
  hasDebt,
  hasActiveStay,
}: ProfileCoastalJourneyProps) {
  const reduce = useReducedMotion();

  const checkpoints = [
    {
      xPct: 21,
      yPct: 58,
      tilt: "-rotate-1",
      doodle: "crown" as const,
      code: "01",
      label: `Privilège ${vipTier}`,
    },
    {
      xPct: 50,
      yPct: 39,
      tilt: "rotate-1",
      doodle: "key" as const,
      code: "02",
      label: hasActiveStay ? "Cheia ta Smart Lock" : "Check-in digital instant",
    },
    {
      xPct: 79,
      yPct: 56,
      tilt: "-rotate-1",
      doodle: "wave" as const,
      code: "03",
      label: hasDebt ? "Situație financiară live" : "Totul achitat · 0 RON",
    },
  ];

  const routePath =
    "M 84 74 C 148 98, 210 88, 276 62 C 350 32, 425 96, 520 82 C 585 72, 615 44, 660 44 C 725 44, 785 96, 885 84 C 960 76, 1015 44, 1085 62 C 1145 78, 1195 68, 1236 48";

  return (
    <div
      aria-hidden="true"
      className="relative hidden h-[120px] w-full select-none overflow-hidden rounded-[26px] border border-[#d6e6f6] bg-gradient-to-r from-[#f4f9ff] via-white to-[#f2f8ff] shadow-[inset_0_1px_0_#ffffff] lg:block"
    >
      {/* Top & bottom nautical chart ruler ticks */}
      <div
        className="pointer-events-none absolute inset-x-10 top-0 h-2 opacity-35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, #0284c7 0px, #0284c7 1px, transparent 1px, transparent 28px)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-10 bottom-0 h-2 opacity-35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, #0284c7 0px, #0284c7 1px, transparent 1px, transparent 28px)",
        }}
      />

      {/* Left nautical compass rose */}
      <motion.div
        initial={reduce ? false : { opacity: 0, rotate: -22 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2"
      >
        <svg width="46" height="54" viewBox="0 0 46 54" fill="none">
          <text
            x="23"
            y="10"
            textAnchor="middle"
            fill="#081c3b"
            fontSize="9.5"
            fontWeight="800"
            letterSpacing="0.08em"
          >
            N
          </text>
          <circle
            cx="23"
            cy="31"
            r="16.5"
            stroke="#0284c7"
            strokeOpacity="0.32"
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
          <path
            d="M23 16 L26.5 27.5 L38 31 L26.5 34.5 L23 46 L19.5 34.5 L8 31 L19.5 27.5 Z"
            fill="#0284c7"
            fillOpacity="0.16"
            stroke="#081c3b"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M23 16 L26.5 27.5 L23 31 Z" fill="#0284c7" />
        </svg>
      </motion.div>

      {/* Main dashed nautical curve revealed via mask so dashes stay crisp */}
      <svg
        viewBox="0 0 1320 120"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <mask id="profileRouteRevealMask">
            <motion.path
              d={routePath}
              stroke="#ffffff"
              strokeWidth="14"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            />
          </mask>
        </defs>

        {/* Subtle bathymetric echo line */}
        <path
          d="M 84 86 C 240 112, 460 54, 660 58 C 860 62, 1060 96, 1236 60"
          stroke="#38bdf8"
          strokeOpacity="0.18"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />

        <path
          d={routePath}
          mask="url(#profileRouteRevealMask)"
          stroke="#0f2950"
          strokeOpacity="0.62"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray="10 8"
          vectorEffect="non-scaling-stroke"
        />

        {/* Delicate wave curls along the route */}
        <path
          d="M 426 52 C 438 43, 452 61, 464 52"
          stroke="#0284c7"
          strokeOpacity="0.48"
          strokeWidth="1.6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 856 48 C 868 39, 882 57, 894 48"
          stroke="#0284c7"
          strokeOpacity="0.48"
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
          <circle cx="1262" cy="48" r="13" fill="#eef6ff" stroke="#bfd7f0" strokeWidth="1.2" />
          <path
            d="M 1256.5 42.5 L 1267.5 53.5 M 1267.5 42.5 L 1256.5 53.5"
            stroke="#0284c7"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>

      {/* 3 Handwritten Caveat Checkpoints */}
      {checkpoints.map((cp, idx) => (
        <motion.div
          key={cp.code}
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: 0.22 + idx * 0.14,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ left: `${cp.xPct}%`, top: `${cp.yPct}%` }}
          className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
        >
          <div
            className={`mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#c8ddf3] bg-white px-3.5 py-1 shadow-[0_8px_20px_-10px_rgba(8,28,59,0.22)] ${cp.tilt}`}
          >
            <span className="font-mono text-[10px] font-bold text-[#0284c7]/75">
              {cp.code}
            </span>
            <HandDoodle kind={cp.doodle} />
            <span
              className="whitespace-nowrap text-[20.5px] leading-none text-[#081c3b]"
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
