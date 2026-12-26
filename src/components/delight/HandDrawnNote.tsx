import { motion, useReducedMotion } from "framer-motion";

type HandDrawnNoteProps = {
  text: string;
  /** "dark" = text pentru fundal alb, "light" = pentru fundal bleumarin */
  tone?: "dark" | "light";
  /** Săgeata coboară spre stânga sau spre dreapta față de text */
  arrow?: "down-left" | "down-right";
  className?: string;
};

const TONES = {
  dark: { text: "#0f2950", stroke: "#0284c7" },
  light: { text: "#cce3f9", stroke: "#7dd3fc" },
} as const;

/** Adnotare scrisă de mână cu o săgeată curbată care se trasează o singură dată. */
export default function HandDrawnNote({
  text,
  tone = "dark",
  arrow = "down-left",
  className = "",
}: HandDrawnNoteProps) {
  const reduce = useReducedMotion();
  const colors = TONES[tone];
  const flip = arrow === "down-right";

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      initial={reduce ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5 }}
    >
      <p
        className="m-0 whitespace-nowrap text-[22px] leading-none -rotate-3"
        style={{ fontFamily: "'Caveat', cursive", fontWeight: 600, color: colors.text }}
      >
        {text}
      </p>
      <svg
        width="64"
        height="44"
        viewBox="0 0 64 44"
        fill="none"
        className={`mt-0.5 ${flip ? "ml-auto -scale-x-100" : ""}`}
      >
        <motion.path
          d="M58 4 C 40 2, 18 8, 10 34"
          stroke={colors.stroke}
          strokeWidth="2"
          strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, delay: 0.3, ease: "easeInOut" }}
        />
        <motion.path
          d="M3 27 L10 36 L19 29"
          stroke={colors.stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.35, delay: 1.1 }}
        />
      </svg>
    </motion.div>
  );
}
