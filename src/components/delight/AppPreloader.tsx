import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { APP_LOADER_CONFIG } from "../../lib/loaderConfig";

const SESSION_SEEN_KEY = "hotel_radu_loader_seen_v1";
const EASE_DRAPE = [0.76, 0, 0.24, 1] as const;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type LoaderStage = "loading" | "exiting" | "done";

/** 3 cadre curatoriate care se succed lin în portalul arcuit central */
const PORTAL_FRAMES = [
  {
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=720&q=80",
    caption: "01 · Marea Neagră, la 150 m",
  },
  {
    src: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=720&q=80",
    caption: "02 · Lumină naturală & confort",
  },
  {
    src: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=720&q=80",
    caption: "03 · Bun venit la Hotel Radu",
  },
] as const;

/** 5 panouri verticale care se ridică în cascadă din centru spre margini (efect cortină Awwwards) */
const SHUTTER_COLUMNS = [
  { id: 0, exitDelay: 0.11 },
  { id: 1, exitDelay: 0.055 },
  { id: 2, exitDelay: 0 },
  { id: 3, exitDelay: 0.055 },
  { id: 4, exitDelay: 0.11 },
] as const;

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
      // ignore private mode storage restrictions
    }
  }

  return true;
}

function getFrameIndex(progress: number): number {
  if (progress < 36) return 0;
  if (progress < 72) return 1;
  return 2;
}

export default function AppPreloader() {
  const location = useLocation();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [stage, setStage] = useState<LoaderStage>(() =>
    shouldShowPreloader(location.pathname, location.search) ? "loading" : "done",
  );
  const [progress, setProgress] = useState(0);

  // Blochează scroll-ul strict cât timp ecranul de încărcare acoperă pagina
  useEffect(() => {
    if (stage !== "loading") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [stage]);

  // Preîncărcare ușoară în fundal a celor 3 cadre din portal
  useEffect(() => {
    if (stage !== "loading") return;
    PORTAL_FRAMES.forEach((frame) => {
      const img = new Image();
      img.src = frame.src;
    });
  }, [stage]);

  // Progres fluid sincronizat cu încărcarea documentului + ritm editorial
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
    let doneTimer: number | null = null;

    const triggerExit = () => {
      setStage("exiting");
      doneTimer = window.setTimeout(
        () => setStage("done"),
        prefersReducedMotion ? 360 : 980,
      );
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawRatio = Math.min(elapsed / minDuration, 1);
      // Curba S-out cinematografică: start alert, așezare mătăsoasă spre 100
      const eased =
        rawRatio < 0.5
          ? 2 * rawRatio * rawRatio
          : 1 - Math.pow(-2 * rawRatio + 2, 3) / 2;
      const canFinish = pageLoaded || elapsed >= maxWait;

      const nextVal = canFinish
        ? Math.round(eased * 100)
        : Math.min(95, Math.round(eased * 95));

      setProgress(nextVal);

      if (rawRatio >= 1 && canFinish) {
        setProgress(100);
        holdTimer = window.setTimeout(triggerExit, prefersReducedMotion ? 60 : 180);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("load", onLoad);
      window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
    };
  }, [stage, prefersReducedMotion]);

  if (stage === "done") return null;

  const isExiting = stage === "exiting";
  const frameIdx = getFrameIndex(progress);
  const activeFrame = PORTAL_FRAMES[frameIdx];
  const formattedCounter = String(progress).padStart(2, "0");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Se încarcă Hotel Radu, ${progress}%`}
      className={`fixed inset-0 z-[9999] overflow-hidden select-none ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* ── FUNDAL DIN 5 PANOURI ARHITECTURALE (CORTINĂ ÎN CASCADĂ DIN CENTRU) ── */}
      <div aria-hidden="true" className="absolute inset-0 grid grid-cols-5">
        {SHUTTER_COLUMNS.map((col) => (
          <motion.div
            key={col.id}
            initial={{ y: "0%" }}
            animate={
              isExiting
                ? prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: "-104%" }
                : { y: "0%", opacity: 1 }
            }
            transition={
              isExiting
                ? prefersReducedMotion
                  ? { duration: 0.28, ease: "easeOut" }
                  : {
                      duration: 0.78,
                      delay: col.exitDelay,
                      ease: EASE_DRAPE,
                    }
                : { duration: 0 }
            }
            className="relative h-full w-[calc(100%+1px)] bg-[#06142a] border-r border-white/[0.05] last:border-r-0 will-change-transform"
          >
            {/* Strat discret de adâncime oceanică */}
            <div className="absolute inset-0 bg-[linear-gradient(180deg,#051022_0%,#081c3b_52%,#0c2750_100%)]" />
            {/* Linie fină luminoasă la marginea de jos, vizibilă când panourile se ridică în cascadă */}
            <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#38bdf8]/45 to-transparent" />
          </motion.div>
        ))}
      </div>

      {/* Lumină atmosferică radială discretă în spatele portalului */}
      <motion.div
        aria-hidden="true"
        animate={isExiting ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(620px_420px_at_50%_47%,rgba(56,189,248,0.16),rgba(2,132,199,0.04)_48%,transparent_76%)]"
      />

      {/* ── CONȚINUT EDITORIAL PRINCIPAL ── */}
      <motion.div
        animate={
          isExiting
            ? { opacity: 0, scale: prefersReducedMotion ? 1 : 0.96, y: prefersReducedMotion ? 0 : -20 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
        className="relative z-10 flex h-full w-full flex-col justify-between text-white"
      >
        {/* BARA DE SUS */}
        <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              {!prefersReducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400/75 opacity-75" />
              )}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#38bdf8]" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-sky-200/80">
              Eforie Nord · Marea Neagră
            </span>
          </div>

          <div className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/55">
            <span className="hidden sm:inline">44°04&apos;N · 28°38&apos;E</span>
            <span className="hidden sm:inline opacity-35">·</span>
            <span className="text-sky-200/85">★ ★ ★</span>
          </div>
        </header>

        {/* CENTRU: MONUMENTAL TYPOGRAPHY + SCULPTURAL ARCH PHOTO PORTAL */}
        <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col items-center justify-center px-5">
          {/* Etichetă subtilă deasupra */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="mb-4 sm:mb-6 flex items-center gap-3"
          >
            <span className="h-px w-7 bg-sky-300/45" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.3em] text-sky-200/80">
              Coastal Retreat
            </span>
            <span className="h-px w-7 bg-sky-300/45" />
          </motion.div>

          {/* Compoziție: HOTEL — [Portal Arcuit] — RADU */}
          <div className="relative flex w-full flex-col md:flex-row items-center justify-center gap-5 md:gap-9 lg:gap-14">
            {/* Cuvânt stânga: HOTEL */}
            <div className="overflow-hidden md:flex-1 md:flex md:justify-end">
              <motion.span
                translate="no"
                initial={
                  prefersReducedMotion
                    ? false
                    : { y: "105%", opacity: 0 }
                }
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.12, ease: EASE_OUT_EXPO }}
                className="notranslate block font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,8.5vw,4.8rem)] font-extrabold uppercase leading-none tracking-[0.16em] text-white"
              >
                HOTEL
              </motion.span>
            </div>

            {/* Portal arhitectural central cu 3 cadre marine + inel orbital */}
            <div className="relative flex shrink-0 items-center justify-center">
              {/* Inel orbital fin care se rotește lent în spatele arcadei */}
              {!prefersReducedMotion && (
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 340 340"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
                  className="pointer-events-none absolute -inset-7 sm:-inset-9 h-[calc(100%+56px)] w-[calc(100%+56px)] sm:h-[calc(100%+72px)] sm:w-[calc(100%+72px)] opacity-45"
                >
                  <circle
                    cx="170"
                    cy="170"
                    r="160"
                    fill="none"
                    stroke="#7dd3fc"
                    strokeWidth="0.9"
                    strokeDasharray="3 8"
                  />
                  <circle cx="170" cy="10" r="3" fill="#38bdf8" />
                </motion.svg>
              )}

              {/* Fereastra arcuită (clip-path curtain reveal de jos în sus) */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        clipPath: "inset(100% 0% 0% 0% round 999px 999px 26px 26px)",
                        scale: 0.94,
                      }
                }
                animate={{
                  clipPath: "inset(0% 0% 0% 0% round 999px 999px 26px 26px)",
                  scale: 1,
                }}
                transition={{ duration: 0.92, delay: 0.06, ease: EASE_OUT_EXPO }}
                className="relative h-[220px] w-[172px] sm:h-[290px] sm:w-[222px] lg:h-[340px] lg:w-[258px] overflow-hidden rounded-t-[999px] rounded-b-[24px] border border-sky-200/35 bg-gradient-to-b from-[#0e3263] via-[#0b254b] to-[#06142a] p-1.5 shadow-[0_36px_90px_-24px_rgba(0,0,0,0.75)]"
              >
                <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[18px] bg-[#0a2347]">
                  <AnimatePresence mode="sync">
                    <motion.img
                      key={activeFrame.src}
                      src={activeFrame.src}
                      alt=""
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, scale: 1.16 }
                      }
                      animate={{ opacity: 1, scale: 1.03 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 1 }
                      }
                      transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </AnimatePresence>

                  {/* Grading marin subtil + siglă discretă în baza arcadei */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06142a]/70 via-[#081c3b]/15 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-3.5 flex justify-center">
                    <span className="rounded-full border border-white/25 bg-[#06142a]/60 px-3 py-1 text-[9.5px] font-bold uppercase tracking-[0.2em] text-sky-100 backdrop-blur-md">
                      {String(frameIdx + 1).padStart(2, "0")} / 03
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Cuvânt dreapta: RADU */}
            <div className="overflow-hidden md:flex-1 md:flex md:justify-start">
              <motion.span
                translate="no"
                initial={
                  prefersReducedMotion
                    ? false
                    : { y: "105%", opacity: 0 }
                }
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.72, delay: 0.2, ease: EASE_OUT_EXPO }}
                className="notranslate block font-['Plus_Jakarta_Sans',sans-serif] text-[clamp(2rem,8.5vw,4.8rem)] font-extrabold uppercase leading-none tracking-[0.16em] text-[#38bdf8]"
              >
                RADU
              </motion.span>
            </div>
          </div>

          {/* Șoaptă editorială italică dedesubt */}
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.36, ease: EASE_OUT_EXPO }}
            className="m-0 mt-5 sm:mt-7 font-['Cormorant_Garamond',serif] italic text-[21px] sm:text-[26px] font-medium tracking-[0.02em] text-sky-100/85 text-center"
          >
            Eleganță liniștită la malul Mării Negre
          </motion.p>
        </div>

        {/* BARA DE JOS: PROGRES ORIZONT + CAPITOL + CONTOR ARHITECTURAL */}
        <footer className="mx-auto w-full max-w-[1440px] px-6 pb-6 sm:px-10 sm:pb-8">
          <div className="relative h-[1.5px] w-full overflow-hidden bg-white/12">
            <div
              className="h-full bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-white transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="min-h-[22px]">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeFrame.caption}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: "easeOut" }}
                  className="block text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.22em] text-sky-200/75"
                >
                  {activeFrame.caption}
                </motion.span>
              </AnimatePresence>
            </div>

            <div className="flex items-baseline gap-1 font-['Plus_Jakarta_Sans',sans-serif] tabular-nums">
              <span className="text-[clamp(2.4rem,5.5vw,4.4rem)] font-extralight leading-[0.9] tracking-[-0.05em] text-white">
                {formattedCounter}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#38bdf8]">
                %
              </span>
            </div>
          </div>
        </footer>
      </motion.div>
    </div>
  );
}
