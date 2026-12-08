/**
 * Tokenurile de autentificare stau DOAR în cookie-uri HttpOnly, puse de backend:
 * JavaScript-ul nu le poate citi. Aici reținem doar un marcaj ne-secret („există
 * o sesiune”), ca să nu întrebăm serverul pentru fiecare vizitator anonim.
 */
const AUTH_SESSION_KEY = "casaesy_auth_session";
const REFRESHED_AT_KEY = "casaesy_refreshed_at";
/** Cookie-ul de acces ține 30 de minute; îl reînnoim din timp. */
const REFRESH_AFTER_MS = 20 * 60_000;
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

/** Se apelează când serverul tocmai a pus cookie-uri noi (login sau reînnoire). */
export const markAuthSession = () =>
  withStorage(() => {
    localStorage.setItem(AUTH_SESSION_KEY, "1");
    localStorage.setItem(REFRESHED_AT_KEY, String(Date.now()));
  }, undefined);

/** Momentul e în localStorage, deci toate taburile văd aceeași reînnoire. */
export const isRefreshDue = () =>
  hasStoredAuth() &&
  withStorage(() => Date.now() - Number(localStorage.getItem(REFRESHED_AT_KEY) || 0) > REFRESH_AFTER_MS, false);

export const hasStoredAuth = () =>
  withStorage(() => localStorage.getItem(AUTH_SESSION_KEY) === "1", false);

export const clearAuthSession = () => {
  purgeLegacyTokens();
  withStorage(() => {
    localStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(REFRESHED_AT_KEY);
  }, undefined);
};

purgeLegacyTokens();
