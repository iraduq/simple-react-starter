import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface HeroAccentUnderlineProps {
  children: ReactNode;
  delay?: number;
}

/**
 * Subliniere fină, ușor curbată, trasată animat sub cuvântul-cheie din titlul Hero.
 */
export default function HeroAccentUnderline({
  children,
  delay = 0.45,
}: HeroAccentUnderlineProps) {
  const reduced = useReducedMotion();

  return (
    <span className="relative inline-block">
      <span className="bg-gradient-to-r from-[#7dd3fc] via-[#38bdf8] to-white bg-clip-text text-transparent">
        {children}
      </span>
      <svg
        viewBox="0 0 220 14"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-[8px] sm:h-[11px] overflow-visible"
      >
        <motion.path
          d="M 4 10 C 56 3, 148 2, 216 9"
          stroke="#38bdf8"
          strokeWidth="3"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0, opacity: 0.25 }}
          animate={{ pathLength: 1, opacity: 0.9 }}
          transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  );
}
