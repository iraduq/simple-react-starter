import { API_URL } from "./config";
import { emitSyncMutation } from "./broadcastSync";
import { hasStoredAuth, clearAuthSession, isRefreshDue, markAuthSession } from "./session";

/* ─────────────── Reînnoirea sesiunii ─────────────── */
let refreshPromise: Promise<boolean> | null = null;
let onSessionExpired: (() => void) | null = null;
let sessionExpiredNotified = false;
const inflightGetRequests = new Map<string, Promise<unknown>>();

export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

const expireActiveSession = () => {
  clearAuthSession();
  if (!sessionExpiredNotified) {
    sessionExpiredNotified = true;
    if (onSessionExpired) onSessionExpired();
  }
};

const unreachable = () => new ApiError("Serverul nu răspunde momentan. Încearcă din nou.", 503);

const requestNewCookies = async (): Promise<boolean> => {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include", // Cookie-ul HttpOnly pleacă automat aici
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    throw unreachable();
  }
  // Doar refuzul explicit înseamnă sesiune încheiată; 429/5xx sunt temporare.
  if (response.status === 401 || response.status === 403) {
    clearAuthSession();
    return false;
  }
  if (!response.ok) throw unreachable();
  markAuthSession();
  sessionExpiredNotified = false;
  return true;
};

/** `false` = serverul a refuzat sesiunea. Aruncă eroare dacă nu s-a putut întreba. */
export function refreshSession(): Promise<boolean> {
  if (!hasStoredAuth()) return Promise.resolve(false);
  refreshPromise ??= requestNewCookies().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

/** Reînnoiește cookie-ul dacă e aproape expirat. Nu aruncă și nu redirecționează. */
export async function ensureFreshSession(): Promise<void> {
  if (refreshPromise || isRefreshDue()) {
    await refreshSession().catch(() => false);
  }
}

type RequestOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit | null;
  signal?: AbortSignal;
  _retry?: boolean;
  _coalesced?: boolean;
};

const shouldCoalesceRequest = (options: RequestOptions) => {
  const method = (options.method || "GET").toUpperCase();
  return (
    method === "GET" &&
    !options.signal &&
    !options._retry &&
    !options._coalesced
  );
};

const makeRequestKey = (path: string, options: RequestOptions) => {
  const headers = options.headers ? JSON.stringify(options.headers) : "";
  return `${path}|${headers}`;
};

const AUTH_BYPASS = [
  "/auth/login",
  "/auth/refresh",
  "/auth/register",
  "/auth/google",
  "/auth/verify-email",
  "/auth/resend-code",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/logout",
];

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (shouldCoalesceRequest(options)) {
    const key = makeRequestKey(path, options);
    const existing = inflightGetRequests.get(key);
    if (existing) return existing as Promise<T>;

    const request = apiFetch<T>(path, { ...options, _coalesced: true }).finally(
      () => {
        inflightGetRequests.delete(key);
      },
    );
    inflightGetRequests.set(key, request as Promise<unknown>);
    return request;
  }

  const isAuthBypass = AUTH_BYPASS.includes(path);

  if (!isAuthBypass) await ensureFreshSession();

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body,
    credentials: "include",
    signal: options.signal,
  });

  if (res.status !== 401) {
    if (!res.ok) throw await extractError(res);
    const method = (options.method || "GET").toUpperCase();
    // Anunțăm doar CE s-a schimbat, niciodată conținutul: mesajul ajunge în localStorage,
    // iar cererile conțin parole și chei secrete.
    if (["POST", "PATCH", "PUT", "DELETE"].includes(method) && path !== "/admin/env/confirm-password") {
      emitSyncMutation(path, { path, action: method });
    }
    if (res.status === 204) return undefined as T;
    const data = (await res.json().catch(() => undefined)) as T;
    if (path.startsWith("/auth/")) {
      sessionExpiredNotified = false;
    }
    return data;
  }

  // 401 — nu încercăm refresh pe rutele de autentificare de bază
  if (isAuthBypass) throw await extractError(res);

  if (options._retry) {
    expireActiveSession();
    throw new ApiError("Sesiunea a expirat. Autentifică-te din nou.", 401);
  }

  const refreshed = await refreshSession();
  if (!refreshed) {
    expireActiveSession();
    throw new ApiError("Sesiunea a expirat. Autentifică-te din nou.", 401);
  }

  return apiFetch<T>(path, { ...options, _retry: true });
}

export type ValidationIssue = {
  field?: string;
  message?: string;
  type?: string;
};

async function extractError(res: Response): Promise<ApiError> {
  let message = `Error ${res.status}`;
  let details: ValidationIssue[] | undefined;
  let rawData: unknown;
  try {
    const data = await res.json();
    rawData = data;
    if (Array.isArray(data?.details) && data.details.length > 0) {
      details = data.details as ValidationIssue[];
      const formatted = details
        .map((d) => (d.field ? `${d.field}: ${d.message}` : d.message))
        .filter(Boolean)
        .join(" · ");
      if (formatted) {
        message = data?.message ? `${data.message} (${formatted})` : formatted;
      } else if (typeof data?.message === "string") {
        message = data.message;
      }
    } else if (data?.detail) {
      if (typeof data.detail === "string") message = data.detail;
      else if (data.detail?.message) message = data.detail.message;
    } else if (typeof data?.message === "string") {
      message = data.message;
    }
  } catch {
    // ignore
  }
  return new ApiError(message, res.status, details, rawData);
}

export class ApiError extends Error {
  status: number;
  details?: ValidationIssue[];
  response?: { data?: unknown };
  constructor(
    message: string,
    status: number,
    details?: ValidationIssue[],
    data?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.response = data !== undefined ? { data } : undefined;
  }
}
