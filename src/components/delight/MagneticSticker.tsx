import { useRef, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

type MagneticStickerProps = {
  to: string;
  className?: string;
};

const MAX_PULL = 10;

/** Insignă rotundă care se mută ușor spre cursor (doar mouse, fără reduced-motion). */
export default function MagneticSticker({ to, className = "" }: MagneticStickerProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    x.set(Math.max(-1, Math.min(1, dx)) * MAX_PULL);
    y.set(Math.max(-1, Math.min(1, dy)) * MAX_PULL);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ x: sx, y: sy, rotate: -6 }}
      whileTap={{ scale: 0.94 }}
      className={`inline-block ${className}`}
    >
      <Link
        to={to}
        aria-label="Rezervă direct și primești 10% reducere"
        className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-center text-white no-underline shadow-[0_16px_34px_-12px_rgba(8,28,59,0.55)] ring-4 ring-white transition-shadow hover:shadow-[0_20px_40px_-10px_rgba(2,132,199,0.6)]"
      >
        <span className="text-[9px] font-bold uppercase leading-[1.15] tracking-[0.1em] text-sky-100">
          Rezervă
          <br />
          direct
        </span>
        <span className="mt-0.5 text-[22px] font-extrabold leading-none tracking-tight">-10%</span>
      </Link>
    </motion.div>
  );
}
