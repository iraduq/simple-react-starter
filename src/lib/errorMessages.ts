export type ErrorContext =
  | "login"
  | "register"
  | "booking"
  | "payment"
  | "chat"
  | "profile"
  | "admin"
  | "checkin"
  | "feedback"
  | "contact"
  | "general";

export type ErrorKind =
  | "validation"
  | "auth"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limit"
  | "server"
  | "waking_up"
  | "offline"
  | "timeout"
  | "chunk"
  | "cancelled"
  | "unknown";

export interface ErrorAction {
  label: string;
  to?: string;
  type?: "retry" | "reload" | "login" | "back" | "contact";
}

export interface HumanizedError {
  title: string;
  message: string;
  action?: ErrorAction;
  kind: ErrorKind;
  status?: number;
  code?: string;
  retryAfter?: number;
  requestId?: string;
  fieldErrors?: Record<string, string>;
}

interface RawErrorShape {
  status?: number;
  code?: string;
  message?: string;
  retryAfter?: number;
  requestId?: string;
  details?: unknown;
  response?: { data?: unknown };
  data?: unknown;
  body?: unknown;
}

const CONTEXT_FALLBACKS: Record<ErrorContext, { title: string; message: string }> = {
  login: {
    title: "Nu am putut finaliza autentificarea",
    message: "Verifică datele introduse și încearcă din nou peste câteva clipe.",
  },
  register: {
    title: "Nu am putut crea contul",
    message: "Verifică datele completate și încearcă din nou.",
  },
  booking: {
    title: "Nu am putut salva rezervarea",
    message: "A apărut o problemă temporară. Încearcă din nou sau alege alte date.",
  },
  payment: {
    title: "Plata nu a putut fi procesată",
    message: "Nu a fost retrasă nicio sumă. Verifică datele cardului sau încearcă din nou.",
  },
  chat: {
    title: "Nu am putut trimite mesajul",
    message: "Asistentul are o scurtă întrerupere. Încearcă din nou în câteva secunde.",
  },
  profile: {
    title: "Nu am putut actualiza profilul",
    message: "Modificările nu au fost salvate încă. Încearcă din nou.",
  },
  admin: {
    title: "Operațiunea nu a putut fi finalizată",
    message: "Nu am putut salva modificarea în panoul de administrare. Încearcă din nou.",
  },
  checkin: {
    title: "Nu am putut verifica rezervarea",
    message: "Verifică codul rezervării din email și încearcă din nou.",
  },
  feedback: {
    title: "Nu am putut trimite părerea ta",
    message: "Îți mulțumim pentru răbdare — te rugăm să încerci din nou.",
  },
  contact: {
    title: "Nu am putut trimite mesajul",
    message: "Te rugăm să încerci din nou sau să ne suni direct la recepție.",
  },
  general: {
    title: "Ceva nu a mers la noi",
    message: "Am întâmpinat o situație neașteptată. Te rugăm să încerci din nou.",
  },
};

const BACKEND_CODE_MESSAGES: Record<
  string,
  { title: string; message: string; kind: ErrorKind; action?: ErrorAction }
> = {
  invalid_credentials: {
    title: "Datele de autentificare nu se potrivesc",
    message: "Verifică adresa de email și parola, apoi încearcă din nou.",
    kind: "auth",
  },
  account_locked: {
    title: "Cont blocat temporar",
    message:
      "Pentru siguranța ta, autentificarea a fost oprită temporar după mai multe încercări. Încearcă din nou mai târziu.",
    kind: "rate_limit",
  },
  user_disabled: {
    title: "Cont dezactivat",
    message: "Acest cont nu este activ momentan. Contactează recepția dacă ai nevoie de ajutor.",
    kind: "forbidden",
    action: { label: "Contactează recepția", to: "/contact", type: "contact" },
  },
  email_already_exists: {
    title: "Adresa de email este deja folosită",
    message: "Există deja un cont cu acest email. Te poți autentifica direct.",
    kind: "conflict",
    action: { label: "Autentifică-te", to: "/login", type: "login" },
  },
  user_already_exists: {
    title: "Cont deja existent",
    message: "Există deja un cont cu aceste date. Încearcă să te autentifici.",
    kind: "conflict",
    action: { label: "Autentifică-te", to: "/login", type: "login" },
  },
  invalid_two_factor_code: {
    title: "Cod 2FA incorect",
    message: "Codul din 6 cifre nu este valid sau a expirat. Încearcă din nou.",
    kind: "validation",
  },
  invalid_verification_code: {
    title: "Cod de verificare invalid",
    message: "Codul introdus nu este valid sau a expirat. Poți solicita un cod nou.",
    kind: "validation",
  },
  invalid_password_reset_code: {
    title: "Cod de resetare expirat sau incorect",
    message: "Codul pentru resetarea parolei nu mai este valid. Solicită un cod nou.",
    kind: "validation",
  },
  password_confirmation_failed: {
    title: "Parolă incorectă",
    message: "Parola introdusă pentru confirmare nu este corectă. Încearcă din nou.",
    kind: "auth",
  },
  checkin_identity_mismatch: {
    title: "Numele nu corespunde rezervării",
    message: "Introdu numele de familie exact așa cum apare pe confirmarea rezervării.",
    kind: "validation",
  },
  smart_lock_invalid_pin: {
    title: "Cod PIN incorect",
    message: "Codul PIN introdus nu corespunde acestei camere. Verifică emailul de check-in.",
    kind: "validation",
  },
  smart_lock_access_denied: {
    title: "Codul de acces nu este disponibil",
    message: "Accesul digital este activ doar pe durata sejurului confirmat.",
    kind: "forbidden",
  },
  forbidden_access: {
    title: "Nu ai acces aici",
    message: "Contul tău nu are permisiunea necesară pentru această secțiune.",
    kind: "forbidden",
    action: { label: "Înapoi", type: "back" },
  },
  payment_amount_mismatch: {
    title: "Tariful s-a actualizat",
    message: "Suma s-a modificat între timp. Reîncarcă oferta pentru a vedea prețul final.",
    kind: "conflict",
    action: { label: "Reîncarcă oferta", type: "retry" },
  },
  room_unavailable: {
    title: "Camera nu mai este disponibilă",
    message: "Această cameră tocmai a fost rezervată în perioada aleasă. Îți arătăm alte opțiuni libere.",
    kind: "conflict",
    action: { label: "Vezi camerele", to: "/camere" },
  },
  room_already_booked: {
    title: "Camera nu mai este disponibilă",
    message: "Perioada selectată conține zile deja ocupate. Alege alte date sau o altă cameră.",
    kind: "conflict",
    action: { label: "Vezi camerele", to: "/camere" },
  },
  coupon_expired: {
    title: "Cod de reducere expirat",
    message: "Acest cod promoțional a expirat și nu mai poate fi aplicat.",
    kind: "validation",
  },
  coupon_invalid: {
    title: "Cod de reducere invalid",
    message: "Nu am găsit un cod promoțional activ cu acest nume.",
    kind: "validation",
  },
  rate_limited: {
    title: "Prea multe încercări",
    message: "Ai trimis prea multe cereri într-un timp scurt. Așteaptă puțin și încearcă din nou.",
    kind: "rate_limit",
  },
};

const FIELD_LABELS_RO: Record<string, string> = {
  email: "Emailul",
  user_email: "Emailul",
  password: "Parola",
  new_password: "Parola nouă",
  current_password: "Parola actuală",
  confirm_password: "Confirmarea parolei",
  phone: "Numărul de telefon",
  telefon: "Numărul de telefon",
  first_name: "Prenumele",
  last_name: "Numele de familie",
  nume: "Numele",
  mesaj: "Mesajul",
  comment: "Comentariul",
  rating: "Nota",
  check_in: "Data de check-in",
  check_out: "Data de check-out",
  guests: "Numărul de oaspeți",
  guests_adults: "Numărul de adulți",
  guests_children: "Numărul de copii",
  code: "Codul",
  coupon_code: "Codul promoțional",
  booking_code: "Codul rezervării",
  room_id: "Camera selectată",
  ip: "Adresa IP",
  title: "Titlul",
  price: "Prețul",
};

const ENGLISH_OR_TECHNICAL_PATTERNS: RegExp[] = [
  /^\s*(undefined|null|nan|\[object object\])\s*$/i,
  /^error\s+\d{3}\b/i,
  /^http\s+\d{3}\b/i,
  /^\s*[[{].*[\]}]\s*$/s,
  /\b(not found|forbidden|unauthorized|internal server error|bad request|bad gateway|service unavailable|gateway timeout|unprocessable entity|too many requests|method not allowed|conflict)\b/i,
  /\b(failed to fetch|load failed|networkerror|network request failed|network error|typeerror|syntaxerror|referenceerror|aborterror|err_network|econnrefused|etimedout)\b/i,
  /\b(dynamically imported module|chunkloaderror|loading chunk|importing a module script failed)\b/i,
  /\b(field required|value is not a valid|string should have at least|string should have at most|input should be|ensure this value|not authenticated|could not validate credentials|incorrect username or password|invalid credentials|user not found|room not found|booking not found|detail|traceback|sqlalchemy|pydantic|exception|stack trace)\b/i,
  /\bat\s+[A-Za-z0-9_$.]+\s*\([^)]+:\d+:\d+\)/,
];

export function isTechnicalOrEnglishMessage(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > 360 && /\n\s*at\s+/.test(trimmed)) return true;
  return ENGLISH_OR_TECHNICAL_PATTERNS.some((re) => re.test(trimmed));
}

export function isChunkLoadError(err: unknown): boolean {
  const name =
    err instanceof Error
      ? err.name
      : typeof err === "object" && err !== null && "name" in err
        ? String((err as { name?: unknown }).name ?? "")
        : "";
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === "string"
        ? err
        : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message?: unknown }).message ?? "")
          : "";
  return (
    /chunkloaderror/i.test(name) ||
    /failed to fetch dynamically imported module|loading chunk|importing a module script failed|chunkloaderror|unable to preload css/i.test(
      msg,
    )
  );
}

export function parseRetryAfter(headerValue: string | null | undefined): number | undefined {
  if (!headerValue) return undefined;
  const trimmed = headerValue.trim();
  if (!trimmed) return undefined;
  const asNum = Number(trimmed);
  if (Number.isFinite(asNum) && asNum > 0) {
    return Math.ceil(asNum);
  }
  const asDate = Date.parse(trimmed);
  if (!Number.isNaN(asDate)) {
    const diffSec = Math.ceil((asDate - Date.now()) / 1000);
    if (diffSec > 0) return diffSec;
  }
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function humanizeSingleFieldIssue(
  rawField: string,
  rawMessage: string,
  rawType = "",
): string {
  const fieldKey = rawField.toLowerCase();
  const fieldLabel = FIELD_LABELS_RO[fieldKey] || "Acest câmp";
  const msgLower = rawMessage.toLowerCase();
  const typeLower = rawType.toLowerCase();

  // Keep clean Romanian server validation message when present
  if (rawMessage && !isTechnicalOrEnglishMessage(rawMessage)) {
    return rawMessage;
  }

  if (fieldKey.includes("email") || typeLower.includes("email") || msgLower.includes("email")) {
    return "Emailul nu pare corect.";
  }

  if (fieldKey.includes("password") || fieldKey.includes("parola")) {
    const minMatch = msgLower.match(/at least\s+(\d+)/);
    if (minMatch) {
      return `Parola trebuie să aibă minim ${minMatch[1]} caractere.`;
    }
    if (typeLower.includes("too_short") || msgLower.includes("short")) {
      return "Parola trebuie să aibă minim 8 caractere.";
    }
    if (typeLower.includes("missing") || msgLower.includes("required")) {
      return "Te rugăm să introduci parola.";
    }
    return "Parola introdusă nu îndeplinește cerințele de siguranță.";
  }

  if (fieldKey.includes("phone") || fieldKey.includes("telefon")) {
    return "Numărul de telefon nu pare corect.";
  }

  if (fieldKey.includes("check_in") || fieldKey.includes("check_out") || typeLower.includes("date")) {
    return "Data aleasă nu este validă.";
  }

  if (typeLower.includes("missing") || msgLower.includes("field required") || msgLower.includes("required")) {
    return `${fieldLabel} este obligatoriu.`;
  }

  const minChars = msgLower.match(/at least\s+(\d+)\s+character/);
  if (minChars) {
    return `${fieldLabel} trebuie să aibă minim ${minChars[1]} caractere.`;
  }

  const maxChars = msgLower.match(/at most\s+(\d+)\s+character/);
  if (maxChars) {
    return `${fieldLabel} poate avea cel mult ${maxChars[1]} caractere.`;
  }

  if (
    typeLower.includes("int_") ||
    typeLower.includes("float_") ||
    msgLower.includes("valid integer") ||
    msgLower.includes("valid number")
  ) {
    return `${fieldLabel} trebuie să fie un număr valid.`;
  }

  return `${fieldLabel} nu pare completat corect.`;
}

export function extractPydanticFieldErrors(payload: unknown): Record<string, string> {
  const result: Record<string, string> = {};
  if (!payload) return result;

  let list: unknown[] | null = null;
  if (Array.isArray(payload)) {
    list = payload;
  } else if (isRecord(payload)) {
    if (Array.isArray(payload.detail)) list = payload.detail;
    else if (Array.isArray(payload.details)) list = payload.details;
  }

  if (!list) return result;

  for (const entry of list) {
    if (!isRecord(entry)) continue;
    let field = "";
    if (typeof entry.field === "string") {
      field = entry.field;
    } else if (Array.isArray(entry.loc) && entry.loc.length > 0) {
      const meaningful = entry.loc
        .map((part) => String(part))
        .filter((part) => !["body", "query", "path", "header"].includes(part.toLowerCase()));
      field = meaningful[meaningful.length - 1] || String(entry.loc[entry.loc.length - 1]);
    }
    const rawMsg =
      typeof entry.msg === "string"
        ? entry.msg
        : typeof entry.message === "string"
          ? entry.message
          : "";
    const rawType = typeof entry.type === "string" ? entry.type : "";
    const key = field || "general";
    if (!result[key]) {
      result[key] = humanizeSingleFieldIssue(field, rawMsg, rawType);
    }
  }

  return result;
}

function pickCleanServerMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;

  // Prefer explicit Romanian `message` field first
  if (typeof payload.message === "string" && !isTechnicalOrEnglishMessage(payload.message)) {
    return payload.message.trim();
  }

  // Fallback to string `detail` ONLY if it is genuinely human Romanian text
  if (typeof payload.detail === "string" && !isTechnicalOrEnglishMessage(payload.detail)) {
    return payload.detail.trim();
  }

  if (isRecord(payload.detail) && typeof payload.detail.message === "string") {
    if (!isTechnicalOrEnglishMessage(payload.detail.message)) {
      return payload.detail.message.trim();
    }
  }

  return undefined;
}

function extractPayloadCode(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;
  if (typeof payload.code === "string" && payload.code.trim()) {
    return payload.code.trim().toLowerCase();
  }
  if (isRecord(payload.detail) && typeof payload.detail.code === "string") {
    return payload.detail.code.trim().toLowerCase();
  }
  return undefined;
}

function extractRetryFromPayload(payload: unknown): number | undefined {
  if (!isRecord(payload)) return undefined;
  const candidate = payload.retry_after ?? payload.retryAfter;
  if (typeof candidate === "number" && candidate > 0) return Math.ceil(candidate);
  if (typeof candidate === "string") return parseRetryAfter(candidate);
  return undefined;
}

function extractRequestIdFromPayload(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined;
  const candidate = payload.request_id ?? payload.requestId;
  if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
  return undefined;
}

export function humanizeError(
  error: unknown,
  context: ErrorContext = "general",
): HumanizedError {
  const ctxFallback = CONTEXT_FALLBACKS[context] ?? CONTEXT_FALLBACKS.general;

  // 1. Chunk / dynamic import load error (after new deploy)
  if (isChunkLoadError(error)) {
    return {
      title: "Există o versiune nouă a site-ului",
      message:
        "Aplicația tocmai a fost actualizată. Reîncarcă pagina pentru a continua fără probleme.",
      action: { label: "Reîncarcă", type: "reload" },
      kind: "chunk",
    };
  }

  // 2. AbortError / timeout
  if (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error &&
      (error.name === "AbortError" || error.name === "TimeoutError" || /timed?\s*out/i.test(error.message)))
  ) {
    return {
      title: "Cererea a durat prea mult",
      message:
        "Serverul răspunde greu momentan. Te rugăm să încerci din nou peste câteva secunde.",
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "timeout",
    };
  }

  // 3. Offline detection
  const browserOffline =
    typeof navigator !== "undefined" && navigator.onLine === false;

  // 4. Direct Fetch Response object
  if (typeof Response !== "undefined" && error instanceof Response) {
    const retryAfter = parseRetryAfter(error.headers.get("Retry-After"));
    const requestId =
      error.headers.get("X-Request-ID") ||
      error.headers.get("x-request-id") ||
      undefined;
    return humanizeByStatus({
      status: error.status,
      context,
      retryAfter,
      requestId,
    });
  }

  // 5. Structured ApiError or error-like object with status / response
  const shape: RawErrorShape | null =
    typeof error === "object" && error !== null ? (error as RawErrorShape) : null;

  const status = typeof shape?.status === "number" ? shape.status : undefined;
  const payload = shape?.response?.data ?? shape?.data ?? shape?.body;
  const code =
    (typeof shape?.code === "string" && shape.code.trim().toLowerCase()) ||
    extractPayloadCode(payload);
  const retryAfter =
    (typeof shape?.retryAfter === "number" && shape.retryAfter > 0
      ? Math.ceil(shape.retryAfter)
      : undefined) ?? extractRetryFromPayload(payload);
  const requestId =
    (typeof shape?.requestId === "string" && shape.requestId.trim()) ||
    extractRequestIdFromPayload(payload);

  const fieldErrors = extractPydanticFieldErrors(payload ?? shape?.details);
  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  // 5a. Match explicit backend code first
  if (code && BACKEND_CODE_MESSAGES[code]) {
    const mapped = BACKEND_CODE_MESSAGES[code];
    const cleanServerMsg = pickCleanServerMessage(payload);
    return {
      title: mapped.title,
      message: cleanServerMsg || mapped.message,
      action: mapped.action,
      kind: mapped.kind,
      status,
      code,
      retryAfter,
      requestId,
      fieldErrors: hasFieldErrors ? fieldErrors : undefined,
    };
  }

  // 5b. Match HTTP status
  if (typeof status === "number" && status > 0) {
    const cleanServerMsg = pickCleanServerMessage(payload);
    const directErrorMsg =
      error instanceof Error && !isTechnicalOrEnglishMessage(error.message)
        ? error.message.trim()
        : undefined;

    return humanizeByStatus({
      status,
      context,
      serverMessage: cleanServerMsg || directErrorMsg,
      retryAfter,
      requestId,
      code,
      fieldErrors: hasFieldErrors ? fieldErrors : undefined,
    });
  }

  // 6. Network / TypeError ("Failed to fetch")
  if (
    error instanceof TypeError ||
    (error instanceof Error &&
      /failed to fetch|load failed|networkerror|network error|err_network/i.test(error.message))
  ) {
    if (browserOffline) {
      return {
        title: "Nu ai conexiune la internet",
        message:
          "Verifică conexiunea Wi-Fi sau datele mobile și încearcă din nou imediat ce revii online.",
        action: { label: "Încearcă din nou", type: "retry" },
        kind: "offline",
      };
    }
    return {
      title: "Hotelul se trezește, durează câteva secunde",
      message:
        "Serverul nostru pornește sau conexiunea s-a întrerupt scurt. Încearcă din nou peste câteva clipe.",
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "waking_up",
    };
  }

  // 7. Plain Error or string
  if (error instanceof Error) {
    if (!isTechnicalOrEnglishMessage(error.message)) {
      return {
        title: ctxFallback.title,
        message: error.message.trim(),
        action: { label: "Încearcă din nou", type: "retry" },
        kind: "unknown",
        requestId,
      };
    }
    return {
      title: ctxFallback.title,
      message: ctxFallback.message,
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "unknown",
      requestId,
    };
  }

  if (typeof error === "string") {
    if (!isTechnicalOrEnglishMessage(error)) {
      return {
        title: ctxFallback.title,
        message: error.trim(),
        kind: "unknown",
      };
    }
    return {
      title: ctxFallback.title,
      message: ctxFallback.message,
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "unknown",
    };
  }

  // 8. Completely unknown value
  if (browserOffline) {
    return {
      title: "Nu ai conexiune la internet",
      message: "Verifică rețeaua și încearcă din nou.",
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "offline",
    };
  }

  return {
    title: ctxFallback.title,
    message: ctxFallback.message,
    action: { label: "Încearcă din nou", type: "retry" },
    kind: "unknown",
  };
}

function humanizeByStatus(opts: {
  status: number;
  context: ErrorContext;
  serverMessage?: string;
  retryAfter?: number;
  requestId?: string;
  code?: string;
  fieldErrors?: Record<string, string>;
}): HumanizedError {
  const { status, context, serverMessage, retryAfter, requestId, code, fieldErrors } = opts;
  const ctxFallback = CONTEXT_FALLBACKS[context] ?? CONTEXT_FALLBACKS.general;
  const hasFieldErrors = Boolean(fieldErrors && Object.keys(fieldErrors).length > 0);

  if (status === 400) {
    return {
      title: "Datele trimise au nevoie de o verificare",
      message: serverMessage || ctxFallback.message,
      kind: "validation",
      status,
      code,
      requestId,
      fieldErrors,
    };
  }

  if (status === 401) {
    if (context === "login") {
      return {
        title: "Email sau parolă incorectă",
        message:
          serverMessage ||
          "Datele introduse nu se potrivesc. Verifică emailul și parola sau resetează parola.",
        kind: "auth",
        status,
        code,
        requestId,
      };
    }
    return {
      title: "Sesiunea ta a expirat",
      message:
        serverMessage ||
        "Te rugăm să te autentifici din nou pentru a continua în siguranță.",
      action: { label: "Autentifică-te", to: "/login", type: "login" },
      kind: "auth",
      status,
      code,
      requestId,
    };
  }

  if (status === 403) {
    return {
      title: "Nu ai acces aici",
      message:
        serverMessage ||
        "Contul tău nu are permisiunea necesară pentru această acțiune. Dacă crezi că este o eroare, cere acces administratorului hotelului.",
      action: { label: "Înapoi", type: "back" },
      kind: "forbidden",
      status,
      code,
      requestId,
    };
  }

  if (status === 404) {
    const byContext: Partial<Record<ErrorContext, string>> = {
      checkin: "Nu găsim rezervarea cu acest cod. Verifică codul din emailul de confirmare.",
      feedback: "Nu găsim rezervarea pentru acest link de feedback.",
      booking: "Camera sau rezervarea căutată nu mai este disponibilă.",
      payment: "Nu am găsit sesiunea de plată. Verifică rezervările tale în cont.",
      login: "Nu am găsit un cont cu această adresă de email.",
    };
    return {
      title: "Nu am găsit ce căutai",
      message:
        serverMessage ||
        byContext[context] ||
        "Pagina sau înregistrarea solicitată nu mai există sau a fost mutată.",
      action: { label: "Înapoi acasă", to: "/" },
      kind: "not_found",
      status,
      code,
      requestId,
    };
  }

  if (status === 408) {
    return {
      title: "Cererea a durat prea mult",
      message: "Conexiunea a expirat înainte să primim răspunsul. Încearcă din nou.",
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "timeout",
      status,
      code,
      requestId,
    };
  }

  if (status === 409) {
    const byContext: Partial<Record<ErrorContext, string>> = {
      booking: "Camera nu mai este disponibilă în perioada selectată. Te rugăm să alegi alte date.",
      register: "Există deja un cont înregistrat cu această adresă de email.",
      payment: "Această plată a fost deja procesată sau tariful s-a modificat între timp.",
    };
    return {
      title: "A apărut un conflict cu datele actuale",
      message: serverMessage || byContext[context] || "Starea s-a schimbat între timp. Reîncarcă și încearcă din nou.",
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "conflict",
      status,
      code,
      requestId,
    };
  }

  if (status === 422) {
    const fieldSummary = hasFieldErrors
      ? Object.values(fieldErrors!).slice(0, 3).join(" ")
      : undefined;
    return {
      title: "Verifică datele din formular",
      message:
        fieldSummary ||
        serverMessage ||
        "Câteva câmpuri nu sunt completate corect. Verifică informațiile introduse.",
      kind: "validation",
      status,
      code,
      requestId,
      fieldErrors,
    };
  }

  if (status === 429) {
    const waitText = retryAfter
      ? `Încearcă din nou peste ${retryAfter} ${retryAfter === 1 ? "secundă" : "secunde"}.`
      : "Așteaptă un minut și încearcă din nou.";
    return {
      title: "Prea multe încercări",
      message: serverMessage ? `${serverMessage}` : `Ai făcut prea multe încercări într-un timp scurt. ${waitText}`,
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "rate_limit",
      status,
      code,
      retryAfter: retryAfter ?? 60,
      requestId,
    };
  }

  if (status === 502 || status === 503 || status === 504) {
    return {
      title: "Hotelul se trezește, durează câteva secunde",
      message:
        serverMessage ||
        "Serverul nostru tocmai pornește după o scurtă pauză. Reîncercăm automat în câteva momente.",
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "waking_up",
      status,
      code,
      retryAfter: retryAfter ?? 5,
      requestId,
    };
  }

  if (status >= 500) {
    const serverDefault =
      context === "login"
        ? "A apărut o problemă pe server. Te rugăm să încerci din nou peste câteva clipe."
        : `${ctxFallback.message}${requestId ? "" : " A apărut o problemă pe server — echipa noastră o verifică."}`;
    return {
      title: "Ceva nu a mers la noi",
      message: serverMessage || serverDefault,
      action: { label: "Încearcă din nou", type: "retry" },
      kind: "server",
      status,
      code,
      requestId,
    };
  }

  return {
    title: ctxFallback.title,
    message: serverMessage || ctxFallback.message,
    action: { label: "Încearcă din nou", type: "retry" },
    kind: "unknown",
    status,
    code,
    requestId,
  };
}
