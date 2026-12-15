import { API_URL } from "./config";
import { emitSyncMutation } from "./broadcastSync";
import { hasStoredAuth, clearAuthSession, isRefreshDue, markAuthSession } from "./session";
import {
  extractPydanticFieldErrors,
  humanizeError,
  parseRetryAfter,
  type ErrorContext,
} from "./errorMessages";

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

function inferContextFromPath(path: string): ErrorContext {
  const p = path.toLowerCase();
  if (p.includes("/auth/login")) return "login";
  if (p.includes("/auth/register")) return "register";
  if (p.includes("/payment") || p.includes("/stripe")) return "payment";
  if (p.includes("/chat")) return "chat";
  if (p.includes("/checkin")) return "checkin";
  if (p.includes("/feedback") || p.includes("/review")) return "feedback";
  if (p.includes("/contact")) return "contact";
  if (p.includes("/booking") || p.includes("/room")) return "booking";
  if (p.includes("/admin")) return "admin";
  if (p.includes("/users/me") || p.includes("/loyalty")) return "profile";
  return "general";
}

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

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body,
      credentials: "include",
      signal: options.signal,
    });
  } catch (err) {
    const humanized = humanizeError(err, inferContextFromPath(path));
    throw new ApiError(
      humanized.message,
      humanized.kind === "offline" ? 0 : humanized.kind === "timeout" ? 408 : 503,
      undefined,
      undefined,
      {
        code: humanized.code,
        retryAfter: humanized.retryAfter,
        requestId: humanized.requestId,
      },
    );
  }

  if (res.status !== 401) {
    if (!res.ok) throw await extractError(res, path);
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
  if (isAuthBypass) throw await extractError(res, path);

  // Un 401 cauzat de parolă sau cod 2FA greșit (ex. dezactivare 2FA) NU înseamnă sesiune expirată.
  const NON_SESSION_401_CODES = new Set([
    "invalid_credentials",
    "invalid_two_factor_code",
    "two_factor_required",
    "password_confirmation_failed",
  ]);
  try {
    const peek = (await res.clone().json()) as { code?: unknown } | null;
    if (peek && typeof peek.code === "string" && NON_SESSION_401_CODES.has(peek.code.toLowerCase())) {
      throw await extractError(res, path);
    }
  } catch (peekErr) {
    if (peekErr instanceof ApiError) throw peekErr;
  }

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

async function extractError(res: Response, path = ""): Promise<ApiError> {
  let details: ValidationIssue[] | undefined;
  let rawData: unknown;
  const retryAfter = parseRetryAfter(res.headers.get("Retry-After"));
  const requestId =
    res.headers.get("X-Request-ID") ||
    res.headers.get("x-request-id") ||
    undefined;

  try {
    const data = await res.json();
    rawData = data;
    if (Array.isArray(data?.details) && data.details.length > 0) {
      details = data.details as ValidationIssue[];
    }
  } catch {
    // non-JSON response body
  }

  const fieldErrors = extractPydanticFieldErrors(rawData);
  const humanized = humanizeError(
    {
      status: res.status,
      response: rawData !== undefined ? { data: rawData } : undefined,
      details,
      retryAfter,
      requestId,
    },
    inferContextFromPath(path),
  );

  // Dacă serverul a trimis o listă `details` cu mesaje scurte deja în română,
  // le păstrăm formatate lizibil (ex: „Validare (email: invalid)” sau „a · b”).
  let finalMessage = humanized.message;
  if (details && details.length > 0) {
    const cleanItems = details
      .map((d) => {
        const msg = typeof d.message === "string" ? d.message.trim() : "";
        if (!msg) return "";
        const field = typeof d.field === "string" ? d.field.trim() : "";
        return field ? `${field}: ${msg}` : msg;
      })
      .filter(Boolean);
    if (cleanItems.length > 0) {
      const baseMsg =
        rawData &&
        typeof rawData === "object" &&
        "message" in rawData &&
        typeof (rawData as { message?: unknown }).message === "string"
          ? (rawData as { message: string }).message.trim()
          : "";
      finalMessage = baseMsg ? `${baseMsg} (${cleanItems.join(" · ")})` : cleanItems.join(" · ");
    }
  }

  return new ApiError(finalMessage, res.status, details, rawData, {
    code: humanized.code,
    retryAfter: humanized.retryAfter,
    requestId: humanized.requestId,
    fieldErrors:
      Object.keys(fieldErrors).length > 0 ? fieldErrors : humanized.fieldErrors,
  });
}

export class ApiError extends Error {
  status: number;
  details?: ValidationIssue[];
  response?: { data?: unknown };
  code?: string;
  retryAfter?: number;
  requestId?: string;
  fieldErrors?: Record<string, string>;
  constructor(
    message: string,
    status: number,
    details?: ValidationIssue[],
    data?: unknown,
    meta?: {
      code?: string;
      retryAfter?: number;
      requestId?: string;
      fieldErrors?: Record<string, string>;
    },
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.response = data !== undefined ? { data } : undefined;
    this.code = meta?.code;
    this.retryAfter = meta?.retryAfter;
    this.requestId = meta?.requestId;
    this.fieldErrors = meta?.fieldErrors;
  }
}
