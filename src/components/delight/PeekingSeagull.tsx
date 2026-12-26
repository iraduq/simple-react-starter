import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const LINES = [
  "Ne vedem la răsărit?",
  "Marea e la 2 minute!",
  "Ai luat crema de plajă?",
  "Te așteptăm la Hotel Radu!",
];

/**
 * Pescăruș care trage cu ochiul DE DUPĂ creasta valului de deasupra footerului.
 * Folosește z-[15] (sub WaveDivider z-20), astfel încât valul bleumarin maschează
 * natural baza lui chiar pe curba valului, iar capul și replica plutesc curat deasupra.
 */
export default function PeekingSeagull({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const [line, setLine] = useState(0);
  const [raised, setRaised] = useState(false);
  const [blink, setBlink] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true });

  // Stă ascuns în spatele valului până ajunge în viewport, apoi urcă natural peste creastă
  const y = reduce ? 16 : !inView ? 92 : raised ? 0 : 16;

  const next = () => {
    setLine((n) => (n + 1) % LINES.length);
    setBlink((n) => n + 1);
  };

  return (
    <div
      ref={wrapRef}
      className={`pointer-events-none absolute bottom-full z-[15] h-[126px] sm:h-[144px] lg:h-[158px] w-[min(320px,82vw)] overflow-hidden ${className}`}
    >
      <motion.button
        type="button"
        onClick={next}
        onHoverStart={() => {
          setRaised(true);
          setBlink((n) => n + 1);
        }}
        onHoverEnd={() => setRaised(false)}
        onFocus={() => setRaised(true)}
        onBlur={() => setRaised(false)}
        aria-label={`Pescăruș: ${LINES[line]}. Apasă pentru altă replică.`}
        className="pointer-events-auto absolute bottom-0 left-0 flex cursor-pointer items-start gap-2.5 border-0 bg-transparent p-0 focus:outline-none"
        initial={false}
        animate={{ y }}
        transition={{ type: "spring", stiffness: 170, damping: 18 }}
      >
        {/* Siluetă alungită spre bază astfel încât valul z-20 să o acopere cursiv pe orice lățime */}
        <svg
          viewBox="0 0 88 128"
          fill="none"
          aria-hidden="true"
          className="h-[116px] w-[80px] sm:h-[132px] sm:w-[90px] lg:h-[144px] lg:w-[98px] shrink-0 drop-shadow-[0_6px_14px_rgba(8,28,59,0.12)]"
        >
          {/* Corp înalt care coboară în spatele valului */}
          <path
            d="M16 128 L16 86 C16 62, 28 50, 44 50 C60 50, 72 62, 72 86 L72 128 Z"
            fill="#ffffff"
            stroke="#0f2950"
            strokeWidth="2.2"
          />
          {/* Aripă discretă pe piept */}
          <path
            d="M21 76 C31 66, 48 67, 62 79 C55 92, 34 95, 21 86 Z"
            fill="#eef6ff"
          />
          {/* Guler marin */}
          <path
            d="M29 58 Q 44 65 59 58 L 57 65 Q 44 71 31 65 Z"
            fill="#0284c7"
          />
          {/* Cap */}
          <circle
            cx="44"
            cy="37"
            r="18"
            fill="#ffffff"
            stroke="#0f2950"
            strokeWidth="2.2"
          />
          {/* Șapcă bleumarin Hotel Radu */}
          <path
            d="M26 30 C28 15, 60 15, 62 30 Z"
            fill="#133466"
            stroke="#0f2950"
            strokeWidth="1.8"
          />
          <rect x="25" y="27.5" width="38" height="4" rx="2" fill="#0284c7" />
          <path
            d="M52 28.5 C63 27.5, 72 29.5, 74 32.5 C67 33.5, 58 32.5, 52 31.5 Z"
            fill="#0f2950"
          />
          {/* Cioc cald */}
          <path
            d="M60 36 L75 40.5 L60 44.5 Z"
            fill="#f59e0b"
            stroke="#0f2950"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Ochi care clipește */}
          <motion.ellipse
            key={blink}
            cx="51.5"
            cy="37"
            rx="2.6"
            ry="2.9"
            fill="#081c3b"
            style={{ originX: "51.5px", originY: "37px" }}
            animate={reduce ? undefined : { scaleY: [1, 0.1, 1] }}
            transition={{ duration: 0.28, delay: 0.12 }}
          />
          <circle cx="52.4" cy="36" r="0.85" fill="#ffffff" />
        </svg>

        {/* Bulă de dialog curată, poziționată clar deasupra crestei valului */}
        <motion.span
          key={line}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 sm:mt-4 inline-block -rotate-2 whitespace-nowrap rounded-full border border-sky-200/80 bg-white/95 px-3.5 py-1.5 text-[18px] sm:text-[20px] leading-none text-[#0f2950] shadow-[0_8px_24px_-8px_rgba(8,28,59,0.22)] backdrop-blur-sm"
          style={{ fontFamily: "'Caveat', cursive", fontWeight: 600 }}
        >
          {LINES[line]}
        </motion.span>
      </motion.button>
    </div>
  );
}
