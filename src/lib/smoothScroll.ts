import type Lenis from "lenis";

let activeLenis: Lenis | null = null;

export function registerLenisInstance(instance: Lenis | null) {
  activeLenis = instance;
}

export function unregisterLenisInstance(instance: Lenis) {
  if (activeLenis === instance) {
    activeLenis = null;
  }
}

/** Resetează instant poziția de scroll (folosit de ScrollToTop la schimbarea rutei). */
export function scrollInstantToTop() {
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true, force: true });
    activeLenis.resize();
  }
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}
