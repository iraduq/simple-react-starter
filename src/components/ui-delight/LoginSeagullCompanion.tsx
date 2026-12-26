import { motion, useReducedMotion } from "framer-motion";

export type SeagullMood = "idle" | "email" | "password" | "peek" | "error";

interface LoginSeagullCompanionProps {
  mood: SeagullMood;
  /** 0..1 progress of email typing so pupils gently track input */
  lookProgress?: number;
}

const MOOD_CAPTION: Record<SeagullMood, string> = {
  idle: "Bine ai revenit la Hotel Radu",
  email: "Îți recunoaștem contul...",
  password: "Nu ne uităm la parolă",
  peek: "Verificăm parola...",
  error: "Hai să încercăm din nou",
};

export default function LoginSeagullCompanion({
  mood,
  lookProgress = 0.5,
}: LoginSeagullCompanionProps) {
  const reduced = useReducedMotion();

  const lookX = mood === "email" ? (Math.min(1, Math.max(0, lookProgress)) - 0.5) * 6.5 : 0;
  const lookY = mood === "email" ? 2.2 : mood === "peek" ? 1.5 : 0;

  const leftWingRaised = mood === "password" || mood === "peek";
  const rightWingRaised = mood === "password";
  const rightWingPeeking = mood === "peek";

  const spring = reduced
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 260, damping: 22 };

  return (
    <div className="flex flex-col items-center mb-4 select-none" aria-hidden="true">
      <div className="relative flex h-[92px] w-[132px] items-end justify-center overflow-hidden rounded-[26px] border border-[#dce6f2] bg-gradient-to-b from-[#eef6ff] via-[#f7fbff] to-white shadow-[0_12px_28px_-18px_rgba(15,41,80,0.22)]">
        {/* Subtle sea horizon waves inside badge */}
        <svg
          viewBox="0 0 132 34"
          className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-7 opacity-60"
          fill="none"
        >
          <path
            d="M0 18 Q 22 10 44 18 T 88 18 T 132 18 L 132 34 L 0 34 Z"
            fill="#dbeefe"
          />
          <path
            d="M0 24 Q 26 17 52 24 T 104 24 T 132 24 L 132 34 L 0 34 Z"
            fill="#cce3f9"
          />
        </svg>

        {/* Animated Seagull SVG */}
        <motion.svg
          viewBox="0 0 120 92"
          className="relative z-10 h-[86px] w-[114px]"
          animate={
            reduced
              ? {}
              : mood === "error"
                ? { x: [0, -5, 5, -3, 3, 0] }
                : { y: [0, -2.5, 0] }
          }
          transition={
            mood === "error"
              ? { duration: 0.42 }
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          {/* Body / Shoulders */}
          <path
            d="M28 94 C28 68, 40 58, 60 58 C80 58, 92 68, 92 94 Z"
            fill="#ffffff"
            stroke="#0f2950"
            strokeWidth="2.4"
          />
          {/* Little Coastal Navy Scarf / Collar */}
          <path
            d="M42 66 Q 60 74 78 66 L 75 74 Q 60 80 45 74 Z"
            fill="#0284c7"
          />
          <circle cx="60" cy="73" r="2.2" fill="#e0f2fe" />

          {/* Head */}
          <motion.g
            animate={{ rotate: mood === "email" ? lookX * 0.7 : mood === "peek" ? -4 : 0 }}
            style={{ originX: "60px", originY: "52px" }}
            transition={spring}
          >
            <ellipse
              cx="60"
              cy="44"
              rx="23"
              ry="20"
              fill="#ffffff"
              stroke="#0f2950"
              strokeWidth="2.4"
            />

            {/* Soft blush cheeks */}
            <ellipse cx="43.5" cy="48.5" rx="3.4" ry="2" fill="#bae6fd" opacity="0.85" />
            <ellipse cx="76.5" cy="48.5" rx="3.4" ry="2" fill="#bae6fd" opacity="0.85" />

            {/* Minimalist Captain's Cap (Hotel Radu Navy + Sky trim) */}
            <path
              d="M39 30 C41 18, 79 18, 81 30 Z"
              fill="#0f2950"
              stroke="#0f2950"
              strokeWidth="1.8"
            />
            <path
              d="M36 30 Q 60 26 84 30 Q 84 33.5 60 32.5 Q 36 33.5 36 30 Z"
              fill="#133466"
            />
            <rect x="41" y="26.5" width="38" height="2.4" rx="1.2" fill="#38bdf8" />
            <circle cx="60" cy="23.5" r="2.1" fill="#e0f2fe" />

            {/* Eyes */}
            <g>
              {/* Left eye white */}
              <circle cx="50.5" cy="43" r="4.8" fill="#f8fbff" stroke="#0f2950" strokeWidth="1.5" />
              {/* Right eye white */}
              <circle cx="69.5" cy="43" r="4.8" fill="#f8fbff" stroke="#0f2950" strokeWidth="1.5" />

              {/* Tracking pupils */}
              <motion.g
                animate={{ x: lookX, y: lookY }}
                transition={spring}
              >
                <circle cx="50.5" cy="43" r="2.4" fill="#0f2950" />
                <circle cx="51.4" cy="42" r="0.85" fill="#ffffff" />

                <circle cx="69.5" cy="43" r="2.4" fill="#0f2950" />
                <circle cx="70.4" cy="42" r="0.85" fill="#ffffff" />
              </motion.g>
            </g>

            {/* Beak */}
            <path
              d="M55 48.5 Q 60 46 65 48.5 L 60 55 Z"
              fill="#f59e0b"
              stroke="#0f2950"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* Left Wing — sweeps smoothly up over left eye on password / peek */}
          <motion.path
            d="M32 72 C24 62, 26 48, 36 47 C43 46, 48 56, 44 69 Z"
            fill="#eef6ff"
            stroke="#0f2950"
            strokeWidth="2.3"
            strokeLinejoin="round"
            animate={
              leftWingRaised
                ? { x: 11, y: -15, rotate: 28 }
                : { x: 0, y: 0, rotate: 0 }
            }
            style={{ originX: "34px", originY: "68px" }}
            transition={spring}
          />

          {/* Right Wing — covers right eye on password, drops slightly to peek when showing password */}
          <motion.path
            d="M88 72 C96 62, 94 48, 84 47 C77 46, 72 56, 76 69 Z"
            fill="#eef6ff"
            stroke="#0f2950"
            strokeWidth="2.3"
            strokeLinejoin="round"
            animate={
              rightWingRaised
                ? { x: -11, y: -15, rotate: -28 }
                : rightWingPeeking
                  ? { x: -5, y: -6, rotate: -10 }
                  : { x: 0, y: 0, rotate: 0 }
            }
            style={{ originX: "86px", originY: "68px" }}
            transition={spring}
          />
        </motion.svg>
      </div>

      <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#dce6f2] bg-[#f8fbff] px-3 py-0.5 text-[11px] font-semibold text-[#0369a1]">
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            mood === "error"
              ? "bg-rose-500"
              : mood === "password"
                ? "bg-[#0f2950]"
                : "bg-[#0284c7]"
          }`}
        />
        {MOOD_CAPTION[mood]}
      </span>
    </div>
  );
}
