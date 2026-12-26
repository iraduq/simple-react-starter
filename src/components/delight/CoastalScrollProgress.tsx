import { useLocation } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { MOTION_CONFIG } from "../../lib/motionConfig";

const EXCLUDED_PREFIXES = [
  "/admin",
  "/housekeeping",
  "/dev",
  "/termeni-si-conditii",
  "/confidentialitate",
  "/cookies",
  "/gdpr",
];

export default function CoastalScrollProgress() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  if (!MOTION_CONFIG.scrollProgressBar || prefersReducedMotion) return null;
  if (EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2.5px] bg-transparent"
    >
      <motion.div
        style={{ scaleX: smoothScaleX, transformOrigin: "0% 50%" }}
        className="h-full w-full bg-gradient-to-r from-[#0f2950] via-[#0284c7] to-[#38bdf8]"
      />
    </div>
  );
}
