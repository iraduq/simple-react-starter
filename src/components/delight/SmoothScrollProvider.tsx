import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import { useReducedMotion } from "framer-motion";
import { MOTION_CONFIG } from "../../lib/motionConfig";

let activeLenis: Lenis | null = null;

/** Resetează instant poziția de scroll (folosit de ScrollToTop la schimbarea rutei). */
export function scrollInstantToTop() {
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true, force: true });
    activeLenis.resize();
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

function isExcludedRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/housekeeping") ||
    pathname.startsWith("/dev")
  );
}

/** Verifică dacă un element (sau un părinte) are propriul scroll intern sau e o hartă. */
function shouldPreventLenis(node: Element): boolean {
  let current: Element | null = node;
  while (current && current !== document.body && current !== document.documentElement) {
    if (
      current.hasAttribute("data-lenis-prevent") ||
      current.classList.contains("leaflet-container") ||
      current.tagName === "TEXTAREA" ||
      current.tagName === "SELECT"
    ) {
      return true;
    }

    const style = window.getComputedStyle(current);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      current.scrollHeight > current.clientHeight + 2
    ) {
      return true;
    }

    current = current.parentElement;
  }
  return false;
}

export default function SmoothScrollProvider() {
  const { pathname } = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const excluded = isExcludedRoute(pathname);

  useEffect(() => {
    if (!MOTION_CONFIG.smoothScroll) return;
    if (prefersReducedMotion) return;
    if (typeof window === "undefined") return;
    if (navigator.webdriver) return;
    if (excluded) return;

    // Pe ecrane touch (telefon/tabletă) păstrăm inerția nativă a sistemului
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.2,
      prevent: shouldPreventLenis,
    });

    activeLenis = lenis;
    let rafId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
    };
  }, [excluded, prefersReducedMotion]);

  return null;
}
