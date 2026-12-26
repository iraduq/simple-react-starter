/**
 * Configurație pentru animația de încărcare (preloader) a aplicației Hotel Radu.
 *
 * Pentru a dezactiva complet animația de încărcare, setează `enabled: false`.
 */
export const APP_LOADER_CONFIG = {
  /** `true` = pornit | `false` = dezactivat complet din cod */
  enabled: true,

  /**
   * `false` = apare la fiecare încărcare/refresh al paginii (ideal pentru prezentări).
   * `true`  = apare o singură dată per sesiune de browser (sessionStorage).
   */
  oncePerSession: false,

  /** Durata minimă a animației în milisecunde (recomandat 1500–2000 ms). */
  minDurationMs: 1750,

  /** Timp maxim de așteptare după resursele paginii înainte de dezvăluire (ms). */
  maxWaitMs: 3200,

  /** Nu afișa preloader-ul pe panourile interne de staff (/admin, /housekeeping, /dev). */
  skipOnAdminRoutes: true,

  /** Nu afișa preloader-ul în browser automatizat (ex. teste Playwright E2E). */
  skipInAutomation: true,
} as const;
