import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck, KeyRound, Waves, Sparkles } from "lucide-react";

interface Checkpoint {
  step: string;
  label: string;
  detail: string;
  icon: typeof CalendarCheck;
  /** Position along the 1200x120 SVG curve (percentages for responsive overlay) */
  xPct: number;
  yPct: number;
  /** Place text neatly above or below the winding dot */
  labelPos: "top" | "bottom";
}

const CHECKPOINTS: Checkpoint[] = [
  {
    step: "01",
    label: "Rezervi direct",
    detail: "cel mai bun tarif, fără comisioane",
    icon: CalendarCheck,
    xPct: 12,
    yPct: 68.57,
    labelPos: "top",
  },
  {
    step: "02",
    label: "Self Check-in & PIN",
    detail: "intri direct în cameră din telefon",
    icon: KeyRound,
    xPct: 38,
    yPct: 31.43,
    labelPos: "bottom",
  },
  {
    step: "03",
    label: "2 min până la plajă",
    detail: "150 m de Marea Neagră",
    icon: Waves,
    xPct: 64,
    yPct: 68.57,
    labelPos: "top",
  },
  {
    step: "04",
    label: "Concierge AI 24/7",
    detail: "recepție și asistență non-stop",
    icon: Sparkles,
    xPct: 88,
    yPct: 31.43,
    labelPos: "bottom",
  },
];

const TRAIL_PATH =
  "M 8 76 C 56 96, 98 96, 144 96 C 246 96, 354 44, 456 44 C 558 44, 666 96, 768 96 C 864 96, 960 44, 1056 44 C 1118 44, 1164 68, 1186 106";

/**
 * Traseu șerpuit punctat din stânga spre dreapta cu 4 checkpoint-uri ale sejurului,
 * poziționat aerisit deasupra colecției de camere fără să se suprapună peste text.
 */
export default function CoastalJourneyPath() {
  const reduce = useReducedMotion();

  return (
    <div className="mb-10 sm:mb-14 select-none">
      {/* ── DESKTOP / TABLET: SERPENTINE DOTTED TRAIL WITH 4 CHECKPOINTS ── */}
      <div className="relative hidden md:block h-[140px] w-full">
        {/* Winding dotted SVG path sweeping gracefully from left edge to right */}
        <svg
          viewBox="0 0 1200 140"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          {/* Soft atmospheric sky ribbon behind the dots */}
          <path
            d={TRAIL_PATH}
            stroke="#e0f2fe"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Main serpentine dotted path drawn smoothly left-to-right */}
          <motion.path
            d={TRAIL_PATH}
            stroke="#0284c7"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="3 9"
            initial={reduce ? false : { pathLength: 0, opacity: 0.25 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Delicate hand-drawn end tip dipping gently toward the rooms */}
          <motion.path
            d="M 1176 101 L 1186 109 L 1192 96"
            stroke="#0284c7"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: 1.15 }}
          />
        </svg>

        {/* 4 Checkpoint Nodes placed organically along the winding curve */}
        {CHECKPOINTS.map((cp, idx) => {
          const Icon = cp.icon;
          const isTop = cp.labelPos === "top";
          return (
            <motion.div
              key={cp.step}
              style={{ left: `${cp.xPct}%`, top: `${cp.yPct}%` }}
              initial={reduce ? false : { opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.45,
                delay: 0.18 + idx * 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
            >
              {/* Glowing checkpoint dot on the line */}
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0284c7] bg-white shadow-[0_6px_18px_-4px_rgba(2,132,199,0.42)] transition-transform duration-300 group-hover:scale-110">
                <span className="pointer-events-none absolute -inset-1.5 rounded-full bg-sky-300/25" />
                <Icon size={14} className="relative z-10 text-[#0f2950]" strokeWidth={2.2} />
              </div>

              {/* Clean, airy editorial label above or below the dot */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 w-max max-w-[200px] text-center ${
                  isTop ? "bottom-full mb-2.5" : "top-full mt-2.5"
                }`}
              >
                <div className="inline-flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold tracking-[0.14em] text-[#0284c7] tabular-nums">
                    {cp.step}
                  </span>
                  <span className="text-[13px] font-bold text-[#0f2950] tracking-[-0.01em] whitespace-nowrap">
                    {cp.label}
                  </span>
                </div>
                <span className="block text-[11.5px] text-slate-400 leading-tight mt-0.5 whitespace-nowrap">
                  {cp.detail}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── MOBILE (< md): CLEAN COMPACT VERTICAL DOTTED CHECKPOINTS (0 HORIZONTAL SCROLL) ── */}
      <div className="relative md:hidden pl-7 space-y-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[13px] top-3 bottom-3 w-px border-l-2 border-dashed border-[#0284c7]/45"
        />
        {CHECKPOINTS.map((cp) => {
          const Icon = cp.icon;
          return (
            <div key={cp.step} className="relative flex items-center gap-3">
              <span className="absolute -left-7 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0284c7] bg-white text-[#0f2950] shadow-xs">
                <Icon size={12.5} strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[10px] font-extrabold tracking-[0.14em] text-[#0284c7] tabular-nums">
                    {cp.step}
                  </span>
                  <span className="text-[13px] font-bold text-[#0f2950] truncate">
                    {cp.label}
                  </span>
                </div>
                <p className="m-0 text-[11.5px] text-slate-500 leading-snug">
                  {cp.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
