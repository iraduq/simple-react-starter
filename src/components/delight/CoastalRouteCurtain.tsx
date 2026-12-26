import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "../../lib/motionConfig";

const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;

function isExcludedPath(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/housekeeping") ||
    pathname.startsWith("/dev")
  );
}

/**
 * Cortină curbată rapidă (0.56s) care se ridică fluid la schimbarea rutelor publice,
 * eliminând tăietura bruscă dintre pagini — în același limbaj vizual cu AppPreloader.
 */
export default function CoastalRouteCurtain() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const prevPathRef = useRef<string>(pathname);
  const [transitionKey, setTransitionKey] = useState<number>(0);

  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = pathname;

    if (prev === pathname) return;
    if (!MOTION_CONFIG.routeTransitions) return;
    if (prefersReducedMotion) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;
    if (isExcludedPath(pathname) || isExcludedPath(prev)) return;

    const rafId = window.requestAnimationFrame(() => {
      setTransitionKey((k) => k + 1);
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, prefersReducedMotion]);

  useEffect(() => {
    if (transitionKey === 0) return;
    const clearTimer = window.setTimeout(() => {
      setTransitionKey(0);
    }, 760);
    return () => window.clearTimeout(clearTimer);
  }, [transitionKey]);

  if (!MOTION_CONFIG.routeTransitions || prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {transitionKey > 0 && (
        <motion.div
          key={transitionKey}
          aria-hidden="true"
          initial={{ y: "0%" }}
          animate={{ y: "-116%" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.62, delay: 0.05, ease: EASE_CURTAIN }}
          className="pointer-events-none fixed inset-0 z-[9990] flex flex-col items-center justify-center bg-[#081c3b] will-change-transform"
        >
          {/* Accent discret de brand în centrul cortinei */}
          <motion.div
            initial={{ opacity: 0.9, y: 0 }}
            animate={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.34, ease: "easeOut" }}
            className="flex flex-col items-center gap-2 select-none"
          >
            <span className="h-[1px] w-10 bg-gradient-to-r from-transparent via-sky-300/80 to-transparent" />
            <span
              translate="no"
              className="notranslate font-['Plus_Jakarta_Sans',sans-serif] text-[12px] font-semibold uppercase tracking-[0.34em] text-white/90 pl-[0.34em]"
            >
              HOTEL RADU
            </span>
          </motion.div>

          {/* Margine curbată identică cu AppPreloader */}
          <svg
            viewBox="0 0 1440 140"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-0 top-[calc(100%-2px)] h-[13vh] w-full"
          >
            <motion.path
              fill="#081c3b"
              initial={{ d: "M0,0 L1440,0 Q720,140 0,0 Z" }}
              animate={{ d: "M0,0 L1440,0 Q720,0 0,0 Z" }}
              transition={{ duration: 0.62, delay: 0.05, ease: EASE_CURTAIN }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
