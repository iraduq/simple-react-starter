import { apiFetch, ApiError, setSessionExpiredHandler } from "./api";
import { API_URL } from "./config";
import { clearAuthSession, hasStoredAuth } from "./session";

export { apiFetch, ApiError, setSessionExpiredHandler };

const SESSION_CHANGED_EVENT = "auth-session-changed";

/* ─────────────── Session Manager ─────────────── */
export type SessionUser = {
  email: string;
  role: string;
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  avatar_url?: string | null;
  provider?: string | null;
  created_at?: string | null;
  permissions?: string[];
} | null;

let cachedUser: SessionUser = null;
let hasFetched = false;
let fetchPromise: Promise<SessionUser> | null = null;

export const fetchSession = async (force = false): Promise<SessionUser> => {
  if (fetchPromise) return fetchPromise;
  if (!force && hasFetched) return cachedUser;
  if (!hasStoredAuth()) {
    cachedUser = null;
    hasFetched = true;
    return null;
  }

  fetchPromise = (async () => {
    try {
      const data = await apiFetch<SessionUser>("/auth/me");
      cachedUser = data;
      hasFetched = true;
      return data;
    } catch (error) {
      // Server indisponibil: păstrăm ce știam și întrebăm din nou data viitoare.
      const refused = error instanceof ApiError && (error.status === 401 || error.status === 403);
      if (refused) cachedUser = null;
      hasFetched = refused;
      return cachedUser;
    } finally {
      fetchPromise = null;
    }
  })();

  return fetchPromise;
};

export const getCachedUser = () => cachedUser;

export const hasSession = () => Boolean(cachedUser);

// 🌟 Funcție nouă pentru a goli cache-ul atunci când utilizatorul se loghează
export const invalidateSession = () => {
  cachedUser = null;
  hasFetched = false;
  notifySessionChange();
};

export const notifySessionChange = () => {
  window.dispatchEvent(new Event(SESSION_CHANGED_EVENT));
};

export const clearSession = async () => {
  const hadStoredAuth = hasStoredAuth();
  clearAuthSession();
  try {
    localStorage.removeItem("casa_esy_active_order_code");
    localStorage.removeItem("casa_esy_active_order_owner");
    localStorage.removeItem("hotelradu_role_preview_v1");
  } catch {
    // ignore storage errors
  }
  cachedUser = null;
  hasFetched = true; // Setăm true pentru că sigur nu mai are sesiune
  notifySessionChange();
  window.dispatchEvent(new Event("casa-esy-active-order-changed"));
  window.dispatchEvent(new Event("hotelradu-role-preview-changed"));

  try {
    if (hadStoredAuth) {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    }
  } catch {
    // ignorăm eroarea de rețea
  }
};

export const onSessionChange = (callback: () => void) => {
  window.addEventListener(SESSION_CHANGED_EVENT, callback);
  return () => window.removeEventListener(SESSION_CHANGED_EVENT, callback);
};

setSessionExpiredHandler(() => {
  cachedUser = null;
  hasFetched = true;
  fetchPromise = null;
  notifySessionChange();
});
