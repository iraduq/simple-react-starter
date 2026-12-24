export type AiInsightSeverity = "info" | "warning" | "critical" | "opportunity";

export type AiFeedbackVerdict = "useful" | "not_relevant" | "snooze";

export interface AiInsightLink {
  tab: string;
  query?: string | null;
}

export interface AiInsightEvidence {
  label: string;
  value: string;
  link: AiInsightLink | null;
}

export interface AiInsightAction {
  id: string;
  label: string;
  kind: "navigate" | "propose";
  tab?: string | null;
  query?: string | null;
}

export interface AiInsight {
  id: string;
  section: string;
  title: string;
  message: string;
  severity: AiInsightSeverity;
  score: number;
  confidence: number;
  evidence: AiInsightEvidence[];
  actions: AiInsightAction[];
  related: string[];
  first_seen: string;
}

export interface AiSectionInsightsResponse {
  section: string;
  generated_at: string;
  summary: string | null;
  insights: AiInsight[];
}

export interface AiPendingAction {
  token: string;
  kind: "recovery_resolve" | "price_decision" | (string & {});
  preview: string;
  status: "pending" | "confirmed" | "cancelled" | "expired" | "failed";
  expires_in: number;
  result?: string;
}

export interface AiProposeActionResponse {
  pending_action: AiPendingAction;
}

export interface AiFeedbackResponse {
  ok: boolean;
}

export interface AiOverviewSection {
  count: number;
  max_severity: AiInsightSeverity;
}

export interface AiOverviewResponse {
  sections: Record<string, AiOverviewSection>;
}

export interface AiCorrelation {
  id: string;
  title: string;
  message: string;
  sections: string[];
  insight_ids: string[];
  severity: AiInsightSeverity;
}

export interface AiSectionStats {
  total: number;
  useful: number;
  not_relevant: number;
}

export interface AiStatsResponse {
  total: number;
  useful: number;
  not_relevant: number;
  snoozed: number;
  acceptance_rate: number;
  by_section: Record<string, AiSectionStats>;
}

/** Mapare tab admin -> secțiune AI Insights. */
export const TAB_TO_AI_SECTION: Readonly<Record<string, string>> = {
  bookings: "bookings",
  tape_chart: "occupancy",
  housekeeping: "housekeeping",
  maintenance: "maintenance",
  reviews: "reviews",
  analytics: "reports",
  system_health: "system",
};

/** Mapare inversă secțiune AI Insights -> tab admin. */
export const AI_SECTION_TO_TAB: Readonly<Record<string, string>> = {
  bookings: "bookings",
  occupancy: "tape_chart",
  housekeeping: "housekeeping",
  maintenance: "maintenance",
  reviews: "reviews",
  reports: "analytics",
  system: "system_health",
};

/** Etichete în română pentru secțiunile AI Insights. */
export const AI_SECTION_LABELS: Readonly<Record<string, string>> = {
  bookings: "Rezervări",
  occupancy: "Diagramă ocupare",
  housekeeping: "Housekeeping",
  maintenance: "Mentenanță",
  reviews: "Recenzii",
  reports: "Rapoarte",
  system: "Stare sistem",
};

export function resolveTabForAiSection(sectionOrTab: string): string {
  return AI_SECTION_TO_TAB[sectionOrTab] ?? sectionOrTab;
}

export function aiSectionLabel(section: string): string {
  return AI_SECTION_LABELS[section] ?? section;
}

/** Păstrează `:` (valid RFC 3986 în segmente de cale) pentru ID-uri stabile precum `bookings:no_show:2026-12-24`. */
export function encodeInsightPathSegment(segment: string): string {
  return encodeURIComponent(segment).replace(/%3A/gi, ":");
}
