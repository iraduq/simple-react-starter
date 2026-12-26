import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { MOTION_CONFIG } from "../../lib/motionConfig";

interface MagneticWrapProps {
  children: ReactNode;
  className?: string;
  /** Deplasare maximă în pixeli pe axele X/Y (recomandat 4–7px) */
  strength?: number;
}

/**
 * Wrapper subtil magnetic cu spring physics pentru CTA-uri cheie.
 * Activ doar pe dispozitive cu cursor precis (pointer: fine) și fără reduced-motion.
 */
export function MagneticWrap({
  children,
  className = "",
  strength = 5,
}: MagneticWrapProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 20, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 260, damping: 20, mass: 0.35 });

  const enabled = MOTION_CONFIG.magneticSplitButtons && !reduced;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, dx)) * strength);
    rawY.set(Math.max(-1, Math.min(1, dy)) * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SplitTextLabelProps {
  text: string;
  className?: string;
}

/**
 * Etichetă de tip "editorial slot-flip" — la hover pe elementul părinte cu clasa `group`,
 * textul urcă fluid din mască și intră copia lui identică de dedesubt.
 */
export function SplitTextLabel({ text, className = "" }: SplitTextLabelProps) {
  const reduced = useReducedMotion();

  if (!MOTION_CONFIG.magneticSplitButtons || reduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span
      className={`relative inline-flex overflow-hidden align-middle leading-[1.2] ${className}`}
    >
      <span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[115%]">
        {text}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 inline-block translate-y-[115%] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {text}
      </span>
    </span>
  );
}
