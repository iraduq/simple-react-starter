import { get } from "../lib/admin";

export type SecuritySeverity = "low" | "medium" | "high" | "critical";

export type SecurityEventType =
  | "LOGIN_FAILED"
  | "ACCOUNT_LOCKED"
  | "LOGIN_WHILE_LOCKED"
  | "LOGIN_DISABLED_ACCOUNT"
  | "INVALID_VERIFICATION_CODE"
  | "INVALID_RESET_CODE"
  | "ATTEMPT_LIMIT_REACHED"
  | "PASSWORD_CONFIRM_FAILED"
  | "CHECKIN_IDENTITY_FAILED"
  | "SMART_LOCK_PIN_FAILED"
  | "SMART_LOCK_ACCESS_DENIED"
  | "PERMISSION_DENIED"
  | "RATE_LIMITED"
  | "CSRF_BLOCKED"
  | "BLOCKED_IP_REQUEST"
  | "PAYMENT_AMOUNT_MISMATCH"
  | "TWO_FACTOR_FAILED"
  | "TWO_FACTOR_DISABLED"
  | "REPEATED_DENIALS";

export interface SecurityEventItem {
  id: number;
  event_type: SecurityEventType | string;
  severity: SecuritySeverity | string;
  ip_address: string | null;
  user_email: string | null;
  method: string | null;
  path: string | null;
  request_id: string | null;
  user_agent: string | null;
  details: Record<string, unknown> | null;
  occurrences: number;
  created_at: string;
  last_seen_at: string;
}

export interface CountByType {
  event_type: string;
  occurrences: number;
  events: number;
}

export interface CountBySeverity {
  severity: string;
  occurrences: number;
  events: number;
}

export interface CountByIp {
  ip_address: string;
  occurrences: number;
  events: number;
}

export interface CountByAccount {
  user_email: string;
  occurrences: number;
  events: number;
}

export interface SecuritySummaryResponse {
  since: string;
  hours: number;
  total_events: number;
  total_occurrences: number;
  by_type: CountByType[];
  by_severity: CountBySeverity[];
  top_ips: CountByIp[];
  top_accounts: CountByAccount[];
}

export interface AuditEntryBrief {
  id: number;
  action: string;
  resource: string | null;
  status: string | null;
  details: string | null;
  user_email: string | null;
  ip_address: string | null;
  request_id: string | null;
  created_at: string;
}

export interface IpBlockInfo {
  ip: string;
  reason: string | null;
  created_at: string | null;
}

export interface AccountStatus {
  email: string;
  exists: boolean;
  is_active: boolean | null;
  locked_until: string | null;
  failed_login_attempts: number | null;
}

export interface InvestigationStats {
  events: number;
  occurrences: number;
  first_seen: string | null;
  last_seen: string | null;
  by_type: Record<string, number>;
}

export interface InvestigationResponse {
  ip: string | null;
  email: string | null;
  since: string;
  ip_block: IpBlockInfo | null;
  account: AccountStatus | null;
  stats: InvestigationStats;
  security_events: SecurityEventItem[];
  audit_logs: AuditEntryBrief[];
}

export interface ListSecurityEventsParams {
  event_type?: string;
  severity?: string;
  ip?: string;
  email?: string;
  request_id?: string;
  since?: string;
  until?: string;
  skip?: number;
  limit?: number;
}

export async function listSecurityEvents(
  params: ListSecurityEventsParams = {},
): Promise<SecurityEventItem[]> {
  const qs = new URLSearchParams();
  if (params.event_type) qs.set("event_type", params.event_type);
  if (params.severity) qs.set("severity", params.severity);
  if (params.ip?.trim()) qs.set("ip", params.ip.trim());
  if (params.email?.trim()) qs.set("email", params.email.trim());
  if (params.request_id?.trim()) qs.set("request_id", params.request_id.trim());
  if (params.since) qs.set("since", params.since);
  if (params.until) qs.set("until", params.until);
  if (typeof params.skip === "number" && params.skip > 0) {
    qs.set("skip", String(params.skip));
  }
  if (typeof params.limit === "number") {
    qs.set("limit", String(params.limit));
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  const data = await get<SecurityEventItem[]>(`/admin/security-events/${suffix}`);
  return Array.isArray(data) ? data : [];
}

export async function getSecuritySummary(
  hours = 24,
): Promise<SecuritySummaryResponse> {
  const qs = new URLSearchParams({ hours: String(hours) });
  return get<SecuritySummaryResponse>(`/admin/security-events/summary?${qs.toString()}`);
}

export async function investigateSecurityTarget(params: {
  ip?: string;
  email?: string;
  hours?: number;
}): Promise<InvestigationResponse> {
  const qs = new URLSearchParams();
  if (params.ip?.trim()) qs.set("ip", params.ip.trim());
  if (params.email?.trim()) qs.set("email", params.email.trim());
  if (params.hours) qs.set("hours", String(params.hours));
  return get<InvestigationResponse>(`/admin/security-events/investigate?${qs.toString()}`);
}
