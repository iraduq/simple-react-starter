/**
 * Configurație centralizată pentru micro-interacțiunile și animațiile premium
 * din aplicația Hotel Radu. Fiecare efect poate fi pornit/oprit independent.
 */
export const MOTION_CONFIG = {
  /** Scroll catifelat cu inerție (Lenis) pe paginile publice (desktop) */
  smoothScroll: true,

  /** Tranziție fluidă cu cortină curbată și alunecare fină între paginile publice */
  routeTransitions: true,

  /** Fir fin de progres pe scroll în partea de sus a paginilor publice */
  scrollProgressBar: true,

  /** Efect cinematic de profunzime (zoom & paralaxă) pe Hero la scroll */
  heroScrollParallax: true,

  /** Efect magnetic subtil + animație verticală a textului pe butoanele cheie */
  magneticSplitButtons: true,

  /** Dezvăluire cinematică (aperture clip + micro-zoom) pe imaginile camerelor */
  imageApertureReveal: true,

  /** Previzualizare interactivă Smart Lock PIN pe pagina de detalii a camerei */
  smartLockPreview: true,

  /** Tranziții fluide direcționale + swipe în galeria foto și lightbox */
  smoothLightbox: true,
} as const;
