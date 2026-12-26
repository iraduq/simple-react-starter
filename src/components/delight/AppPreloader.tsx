import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { APP_LOADER_CONFIG } from "../../lib/loaderConfig";

const SESSION_SEEN_KEY = "hotel_radu_loader_seen_v1";
const BRAND_LETTERS = "HOTEL RADU".split("");
const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type LoaderStage = "loading" | "exiting" | "done";

function isAdminOrDevPath(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/housekeeping") ||
    pathname.startsWith("/dev")
  );
}

function shouldShowPreloader(pathname: string, search: string): boolean {
  if (typeof window === "undefined") return false;

  const params = new URLSearchParams(search);
  const override = params.get("loader");
  if (override === "0" || override === "false") return false;
  if (override === "1" || override === "true") return true;

  if (!APP_LOADER_CONFIG.enabled) return false;
  if (APP_LOADER_CONFIG.skipInAutomation && navigator.webdriver) return false;
  if (APP_LOADER_CONFIG.skipOnAdminRoutes && isAdminOrDevPath(pathname)) return false;

  if (APP_LOADER_CONFIG.oncePerSession) {
    try {
      if (window.sessionStorage.getItem(SESSION_SEEN_KEY) === "1") {
        return false;
      }
    } catch {
      // sessionStorage poate fi blocat în modul privat strict
    }
  }

  return true;
}

function getPhaseCaption(progress: number): string {
  if (progress < 36) return "Pregătim atmosfera";
  if (progress < 78) return "Briza mării · 150 m de plajă";
  return "Bine ai venit";
}

export default function AppPreloader() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const [stage, setStage] = useState<LoaderStage>(() =>
    shouldShowPreloader(location.pathname, location.search) ? "loading" : "done",
  );
  const [progress, setProgress] = useState(0);

  // Blochează scroll-ul doar cât timp cortina acoperă viewport-ul
  useEffect(() => {
    if (stage !== "loading") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [stage]);

  // Progres fluid sincronizat cu încărcarea paginii + prag minim editorial
  useEffect(() => {
    if (stage !== "loading") return;

    if (APP_LOADER_CONFIG.oncePerSession) {
      try {
        window.sessionStorage.setItem(SESSION_SEEN_KEY, "1");
      } catch {
        // ignore storage errors
      }
    }

    let pageLoaded = document.readyState === "complete";
    const onLoad = () => {
      pageLoaded = true;
    };
    if (!pageLoaded) {
      window.addEventListener("load", onLoad, { once: true });
    }

    const startTime = performance.now();
    const minDuration = prefersReducedMotion ? 360 : APP_LOADER_CONFIG.minDurationMs;
    const maxWait = prefersReducedMotion ? 600 : APP_LOADER_CONFIG.maxWaitMs;

    let rafId = 0;
    let holdTimer: number | null = null;
    let finishFallbackTimer: number | null = null;

    const triggerExit = () => {
      setStage("exiting");
      // Siguranță în caz că onAnimationComplete nu se declanșează (tab în fundal)
      finishFallbackTimer = window.setTimeout(() => {
        setStage("done");
      }, prefersReducedMotion ? 450 : 1200);
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawRatio = Math.min(elapsed / minDuration, 1);
      // Curbă cubică elegantă: pornire energică, așezare fină spre final
      const easedRatio = 1 - Math.pow(1 - rawRatio, 3);
      const canFinish = pageLoaded || elapsed >= maxWait;

      // Dacă resursele externe încă se încarcă, ținem lin progresul la 92–96% până e gata
      const targetProgress = canFinish
        ? Math.round(easedRatio * 100)
        : Math.min(96, Math.round(easedRatio * 96));

      setProgress(targetProgress);

      if (rawRatio >= 1 && canFinish) {
        setProgress(100);
        holdTimer = window.setTimeout(triggerExit, prefersReducedMotion ? 80 : 200);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("load", onLoad);
      window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      if (finishFallbackTimer !== null) window.clearTimeout(finishFallbackTimer);
    };
  }, [stage, prefersReducedMotion]);

  if (stage === "done") return null;

  const isExiting = stage === "exiting";
  const ringOffset = RING_CIRCUMFERENCE * (1 - progress / 100);
  const formattedProgress = String(progress).padStart(2, "0");
  const phaseCaption = getPhaseCaption(progress);

  // Coordonatele punctului luminos de la capătul arcului de progres
  const angleRad = ((progress / 100) * 360 - 90) * (Math.PI / 180);
  const dotX = 64 + RING_RADIUS * Math.cos(angleRad);
  const dotY = 64 + RING_RADIUS * Math.sin(angleRad);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={`Se încarcă Hotel Radu, ${progress}%`}
      initial={false}
      animate={
        isExiting
          ? prefersReducedMotion
            ? { opacity: 0 }
            : { y: "-116%" }
          : { opacity: 1, y: "0%" }
      }
      transition={
        isExiting
          ? prefersReducedMotion
            ? { duration: 0.3, ease: "easeOut" }
            : { duration: 0.9, ease: EASE_CURTAIN }
          : { duration: 0 }
      }
      onAnimationComplete={() => {
        if (isExiting) setStage("done");
      }}
      className={`fixed inset-0 z-[9999] flex flex-col justify-between bg-[#081c3b] text-white select-none will-change-transform ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Fundal atmosferic marin subtil (fără glow agresiv) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#06152d_0%,#0a2247_48%,#081c3b_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(56,189,248,0.14)_0%,rgba(2,132,199,0.04)_40%,transparent_72%)]" />

        {/* Grilă arhitecturală editorială (linii verticale discrete) */}
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-4 px-6 sm:px-10">
          <div className="border-r border-white/[0.035]" />
          <div className="border-r border-white/[0.035]" />
          <div className="border-r border-white/[0.035]" />
          <div />
        </div>
      </div>

      {/* Bara editorială de sus */}
      <motion.header
        animate={isExiting ? { opacity: 0, y: -14 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8"
      >
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            {!prefersReducedMotion && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400/70 opacity-75" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-400" />
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.26em] text-sky-200/75">
            Eforie Nord · Marea Neagră
          </span>
        </div>

        <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-white/45">
          Hotel 3★
        </span>
      </motion.header>

      {/* Centru: Emblema arhitecturală + Wordmark mascat + Notă de mână */}
      <motion.div
        animate={
          isExiting
            ? { opacity: 0, y: -26, scale: 0.97 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
        className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
      >
        {/* Emblemă SVG desenată live + inel de progres */}
        <div className="relative mb-7 flex h-32 w-32 items-center justify-center sm:mb-8 sm:h-36 sm:w-36">
          <svg
            viewBox="0 0 128 128"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hotelRaduLoaderArc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" />
                <stop offset="60%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>

            {/* Inel exterior fin de ghidaj */}
            <circle
              cx="64"
              cy="64"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />

            {/* Inel interior discret punctat */}
            <circle
              cx="64"
              cy="64"
              r="47"
              fill="none"
              stroke="rgba(186,230,253,0.12)"
              strokeWidth="0.75"
              strokeDasharray="2 5"
            />

            {/* Arc de progres sincronizat 0–100% */}
            <circle
              cx="64"
              cy="64"
              r={RING_RADIUS}
              fill="none"
              stroke="url(#hotelRaduLoaderArc)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 64 64)"
            />

            {/* Punct luminos la capătul progresului */}
            {progress > 2 && (
              <circle
                cx={dotX}
                cy={dotY}
                r="2.6"
                fill="#ffffff"
              />
            )}

            {/* 3 stele geometrice fine deasupra arcului arhitectural */}
            {[
              { cx: 53, cy: 36, s: 2.3, delay: 0.35 },
              { cx: 64, cy: 32, s: 3.1, delay: 0.48 },
              { cx: 75, cy: 36, s: 2.3, delay: 0.6 },
            ].map((star, idx) => (
              <motion.path
                key={idx}
                d={`M ${star.cx} ${star.cy - star.s} Q ${star.cx} ${star.cy} ${star.cx + star.s} ${star.cy} Q ${star.cx} ${star.cy} ${star.cx} ${star.cy + star.s} Q ${star.cx} ${star.cy} ${star.cx - star.s} ${star.cy} Q ${star.cx} ${star.cy} ${star.cx} ${star.cy - star.s} Z`}
                fill={idx === 1 ? "#ffffff" : "#7dd3fc"}
                initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: star.delay, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: `${star.cx}px ${star.cy}px` }}
              />
            ))}

            {/* Portal arhitectural de hotel (arcadă curată) */}
            <motion.path
              d="M 46 84 V 59 A 18 18 0 0 1 82 59 V 84"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EASE_OUT_EXPO }}
            />

            {/* Soare de răsărit în interiorul arcadei */}
            <motion.path
              d="M 55 71 A 9 9 0 0 1 73 71"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.65, delay: 0.32, ease: EASE_OUT_EXPO }}
            />

            {/* Linia orizontului mării */}
            <motion.path
              d="M 41 76 Q 52.5 72.5 64 76 T 87 76"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="1.4"
              strokeLinecap="round"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.42, ease: EASE_OUT_EXPO }}
            />

            {/* Al doilea val fin sub arcadă */}
            <motion.path
              d="M 45 83 Q 54.5 80 64 83 T 83 83"
              fill="none"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1.2"
              strokeLinecap="round"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, delay: 0.54, ease: EASE_OUT_EXPO }}
            />
          </svg>
        </div>

        {/* Wordmark cu reveal literă cu literă din mască */}
        <div
          translate="no"
          className="notranslate flex items-center justify-center overflow-hidden py-1 pl-[0.26em]"
        >
          {BRAND_LETTERS.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className={`inline-block overflow-hidden ${char === " " ? "w-3 sm:w-4" : ""}`}
            >
              <motion.span
                initial={
                  prefersReducedMotion
                    ? { y: "0%", opacity: 1 }
                    : { y: "115%", opacity: 0 }
                }
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 0.65,
                  delay: 0.14 + idx * 0.032,
                  ease: EASE_OUT_EXPO,
                }}
                className="inline-block font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-semibold uppercase tracking-[0.26em] text-white sm:text-[28px]"
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            </span>
          ))}
        </div>

        {/* Subtitlu discret de mână (Caveat) + undă desenată */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.45, ease: EASE_OUT_EXPO }}
          className="mt-2.5 flex flex-col items-center"
        >
          <span className="font-['Caveat',cursive] text-[22px] font-medium tracking-[0.02em] text-sky-200/85 sm:text-[25px]">
            Liniște la malul Mării Negre
          </span>
          <svg
            viewBox="0 0 132 10"
            className="mt-1 h-2.5 w-28"
            fill="none"
            aria-hidden="true"
          >
            <motion.path
              d="M 4 6 Q 35 1.5 66 5.5 T 128 4.5"
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeOpacity="0.7"
              initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, delay: 0.6, ease: EASE_OUT_EXPO }}
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* Bara de jos: linie de orizont + mesaj de fază + contor editorial */}
      <motion.footer
        animate={isExiting ? { opacity: 0, y: 14 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-7 sm:px-10 sm:pb-9"
      >
        {/* Hairline progress track */}
        <div className="relative h-[1px] w-full overflow-hidden bg-white/12">
          <div
            className="h-full bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-white transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <div className="min-h-[20px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={phaseCaption}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-sky-100/65 sm:text-xs"
              >
                {phaseCaption}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="flex items-baseline gap-1 font-['Plus_Jakarta_Sans',sans-serif] tabular-nums">
            <span className="text-3xl font-light leading-none tracking-[-0.04em] text-white sm:text-5xl">
              {formattedProgress}
            </span>
            <span className="text-xs font-medium text-sky-300/80 sm:text-sm">%</span>
          </div>
        </div>
      </motion.footer>

      {/* Marginea curbată de cortină — se vede fluid când overlay-ul se ridică spre cer */}
      {!prefersReducedMotion && (
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[calc(100%-2px)] h-[16vh] w-full"
        >
          <motion.path
            fill="#081c3b"
            initial={{ d: "M0,0 L1440,0 Q720,160 0,0 Z" }}
            animate={
              isExiting
                ? { d: "M0,0 L1440,0 Q720,0 0,0 Z" }
                : { d: "M0,0 L1440,0 Q720,160 0,0 Z" }
            }
            transition={{ duration: 0.9, ease: EASE_CURTAIN }}
          />
        </svg>
      )}
    </motion.div>
  );
}
