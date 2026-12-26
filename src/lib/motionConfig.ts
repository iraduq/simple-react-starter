/**
 * Configurație centralizată pentru micro-interacțiunile și animațiile premium
 * din aplicația Hotel Radu. Fiecare efect poate fi pornit/oprit independent.
 */
export const MOTION_CONFIG = {
  /** Fir fin de progres pe scroll în partea de sus a paginilor publice */
  scrollProgressBar: true,

  /** Efect cinematic de profunzime (zoom & paralaxă) pe Hero la scroll */
  heroScrollParallax: true,

  /** Manifest editorial pe Home unde fiecare cuvânt se aprinde 1:1 la scroll */
  wordByWordManifesto: true,

  /** Efect magnetic subtil + animație verticală a textului pe butoanele cheie */
  magneticSplitButtons: true,

  /** Dezvăluire cinematică (aperture clip + micro-zoom) pe imaginile camerelor */
  imageApertureReveal: true,

  /** Previzualizare interactivă Smart Lock PIN pe pagina de detalii a camerei */
  smartLockPreview: true,
} as const;
