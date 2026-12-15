import type {
  SecurityEventType,
  SecuritySeverity,
} from "../../../services/securityEventsService";

export interface EventTypeMeta {
  code: SecurityEventType;
  label: string;
  group: "auth" | "limits" | "access" | "payments";
  defaultSeverity: SecuritySeverity;
}

export const SECURITY_EVENT_TYPES: EventTypeMeta[] = [
  {
    code: "LOGIN_FAILED",
    label: "Autentificare eșuată",
    group: "auth",
    defaultSeverity: "low",
  },
  {
    code: "ACCOUNT_LOCKED",
    label: "Cont blocat temporar",
    group: "auth",
    defaultSeverity: "high",
  },
  {
    code: "LOGIN_WHILE_LOCKED",
    label: "Încercare login pe cont blocat",
    group: "auth",
    defaultSeverity: "medium",
  },
  {
    code: "LOGIN_DISABLED_ACCOUNT",
    label: "Login pe cont dezactivat",
    group: "auth",
    defaultSeverity: "medium",
  },
  {
    code: "TWO_FACTOR_FAILED",
    label: "Cod 2FA incorect",
    group: "auth",
    defaultSeverity: "medium",
  },
  {
    code: "TWO_FACTOR_DISABLED",
    label: "2FA dezactivat",
    group: "auth",
    defaultSeverity: "high",
  },
  {
    code: "INVALID_VERIFICATION_CODE",
    label: "Cod verificare invalid",
    group: "auth",
    defaultSeverity: "low",
  },
  {
    code: "INVALID_RESET_CODE",
    label: "Cod resetare parolă invalid",
    group: "auth",
    defaultSeverity: "medium",
  },
  {
    code: "PASSWORD_CONFIRM_FAILED",
    label: "Confirmare parolă eșuată",
    group: "auth",
    defaultSeverity: "medium",
  },
  {
    code: "ATTEMPT_LIMIT_REACHED",
    label: "Limită de încercări atinsă",
    group: "limits",
    defaultSeverity: "high",
  },
  {
    code: "RATE_LIMITED",
    label: "Limită trafic depășită (429)",
    group: "limits",
    defaultSeverity: "low",
  },
  {
    code: "REPEATED_DENIALS",
    label: "Rafală de refuzuri repetate",
    group: "limits",
    defaultSeverity: "high",
  },
  {
    code: "PERMISSION_DENIED",
    label: "Acces neautorizat (403)",
    group: "access",
    defaultSeverity: "medium",
  },
  {
    code: "CSRF_BLOCKED",
    label: "Cerere blocată CSRF",
    group: "access",
    defaultSeverity: "medium",
  },
  {
    code: "BLOCKED_IP_REQUEST",
    label: "Cerere de la IP blocat",
    group: "access",
    defaultSeverity: "low",
  },
  {
    code: "CHECKIN_IDENTITY_FAILED",
    label: "Identitate check-in respinsă",
    group: "access",
    defaultSeverity: "medium",
  },
  {
    code: "SMART_LOCK_PIN_FAILED",
    label: "PIN Smart Lock greșit",
    group: "access",
    defaultSeverity: "medium",
  },
  {
    code: "SMART_LOCK_ACCESS_DENIED",
    label: "Acces Smart Lock refuzat",
    group: "access",
    defaultSeverity: "medium",
  },
  {
    code: "PAYMENT_AMOUNT_MISMATCH",
    label: "Nepotrivire sumă plată",
    group: "payments",
    defaultSeverity: "critical",
  },
];

const EVENT_TYPE_MAP = new Map<string, EventTypeMeta>(
  SECURITY_EVENT_TYPES.map((e) => [e.code, e]),
);

export function getEventTypeLabel(code: string): string {
  return EVENT_TYPE_MAP.get(code)?.label || code;
}

export const SEVERITY_OPTIONS: Array<{
  value: SecuritySeverity;
  label: string;
  tone: "red" | "gold" | "navy" | "muted";
  barClass: string;
  dotClass: string;
}> = [
  {
    value: "critical",
    label: "Critic",
    tone: "red",
    barClass: "bg-rose-600",
    dotClass: "bg-rose-600",
  },
  {
    value: "high",
    label: "Ridicat",
    tone: "red",
    barClass: "bg-orange-500",
    dotClass: "bg-orange-500",
  },
  {
    value: "medium",
    label: "Mediu",
    tone: "gold",
    barClass: "bg-amber-500",
    dotClass: "bg-amber-500",
  },
  {
    value: "low",
    label: "Scăzut",
    tone: "navy",
    barClass: "bg-[#0284c7]",
    dotClass: "bg-[#0284c7]",
  },
];

export function getSeverityMeta(severity?: string | null) {
  const s = (severity || "").toLowerCase();
  return (
    SEVERITY_OPTIONS.find((o) => o.value === s) || {
      value: "low" as SecuritySeverity,
      label: severity || "Scăzut",
      tone: "muted" as const,
      barClass: "bg-slate-400",
      dotClass: "bg-slate-400",
    }
  );
}

export const REQUEST_ID_REGEX = /^[A-Za-z0-9._-]+$/;

export function looksLikeIp(val: string): boolean {
  const v = val.trim();
  if (!v) return false;
  // Simple IPv4 or IPv6 heuristic
  if (/^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(v)) return true;
  if (v.includes(":") && /^[0-9a-fA-F:/]+$/.test(v)) return true;
  return false;
}
