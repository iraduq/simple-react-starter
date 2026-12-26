import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const LINES = [
  "Ne vedem la răsărit?",
  "Marea e la 2 minute!",
  "Ai luat crema de plajă?",
  "Te așteptăm la Hotel Radu!",
];

/**
 * Pescăruș care „trage cu ochiul" peste marginea de sus a footerului.
 * Se montează într-un părinte `relative`; se așază deasupra lui.
 */
export default function PeekingSeagull({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const [line, setLine] = useState(0);
  const [raised, setRaised] = useState(false);
  const [blink, setBlink] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true });
  const y = reduce ? 24 : !inView ? 70 : raised ? 4 : 24;

  const next = () => {
    setLine((n) => (n + 1) % LINES.length);
    setBlink((n) => n + 1);
  };

  return (
    <div
      ref={wrapRef}
      className={`absolute bottom-full z-20 h-28 w-[min(280px,75vw)] overflow-hidden ${className}`}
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
        className="absolute bottom-0 left-0 flex cursor-pointer items-end gap-2 border-0 bg-transparent p-0"
        initial={false}
        animate={{ y }}
        transition={{ type: "spring", stiffness: 180, damping: 16 }}
      >
        <svg width="88" height="88" viewBox="0 0 72 72" fill="none" aria-hidden="true">
          {/* corp */}
          <ellipse cx="36" cy="58" rx="26" ry="20" fill="#ffffff" />
          <path d="M14 56 C 22 46, 40 46, 52 56 L50 66 L18 66 Z" fill="#cce3f9" />
          {/* cap */}
          <circle cx="36" cy="30" r="16" fill="#ffffff" />
          {/* șapcă */}
          <path d="M20 26 C 22 12, 50 12, 52 26 Z" fill="#133466" />
          <rect x="19" y="24" width="34" height="4.5" rx="2" fill="#0284c7" />
          <path d="M44 25 C 54 24, 62 26, 64 29 C 58 30, 50 29, 44 28 Z" fill="#0f2950" />
          {/* cioc */}
          <path d="M50 34 L63 38 L50 42 Z" fill="#fdba74" />
          {/* ochi */}
          <motion.ellipse
            key={blink}
            cx="43"
            cy="33"
            rx="2.4"
            ry="2.6"
            fill="#081c3b"
            style={{ originX: "43px", originY: "33px" }}
            animate={reduce ? undefined : { scaleY: [1, 0.1, 1] }}
            transition={{ duration: 0.28, delay: 0.15 }}
          />
        </svg>
        <motion.span
          key={line}
          initial={reduce ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-9 inline-block -rotate-3 whitespace-nowrap rounded-full bg-[#0f2950] px-3 py-1 text-[19px] leading-none text-[#bae6fd]"
          style={{ fontFamily: "'Caveat', cursive", fontWeight: 600 }}
        >
          {LINES[line]}
        </motion.span>
      </motion.button>
    </div>
  );
}
