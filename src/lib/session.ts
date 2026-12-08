/**
 * Tokenurile de autentificare stau DOAR în cookie-uri HttpOnly, puse de backend:
 * JavaScript-ul nu le poate citi. Aici reținem doar un marcaj ne-secret („există
 * o sesiune”), ca să nu întrebăm serverul pentru fiecare vizitator anonim.
 */
const AUTH_SESSION_KEY = "casaesy_auth_session";
const LEGACY_TOKEN_KEYS = ["casaesy_access_token", "casaesy_refresh_token"];

const withStorage = <T>(action: () => T, fallback: T): T => {
  try {
    return action();
  } catch {
    return fallback;
  }
};

/** Versiunile vechi puteau lăsa tokenuri în localStorage; le ștergem. */
export const purgeLegacyTokens = () =>
  withStorage(() => LEGACY_TOKEN_KEYS.forEach((key) => localStorage.removeItem(key)), undefined);

export const markAuthSession = () =>
  withStorage(() => localStorage.setItem(AUTH_SESSION_KEY, "1"), undefined);

export const hasStoredAuth = () =>
  withStorage(() => localStorage.getItem(AUTH_SESSION_KEY) === "1", false);

export const clearAuthSession = () => {
  purgeLegacyTokens();
  withStorage(() => localStorage.removeItem(AUTH_SESSION_KEY), undefined);
};

purgeLegacyTokens();
