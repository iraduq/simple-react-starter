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
  kind: "recovery_resolve" | "price_decision" | "payment_reminder" | (string & {});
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

/** Toate secțiunile valide suportate de backend-ul AI Insights. */
export const VALID_AI_SECTIONS = [
  "bookings",
  "occupancy",
  "housekeeping",
  "maintenance",
  "reviews",
  "reports",
  "system",
  "pricing",
  "channels",
  "coupons",
  "orders",
  "lost_found",
  "recovery",
  "breakfast",
  "loyalty",
  "menu",
  "rooms",
  "units",
  "users",
  "audit",
  "conversations",
  "communication",
] as const;

export type AiInsightSection = (typeof VALID_AI_SECTIONS)[number];

/** Harta unică tab admin -> secțiune AI Insights (folosită peste tot). */
export const TAB_TO_AI_SECTION: Readonly<Record<string, AiInsightSection>> = {
  bookings: "bookings",
  tape_chart: "occupancy",
  hotel_map: "occupancy",
  channel_manager: "channels",
  recovery: "recovery",
  revenue_ai: "pricing",
  pricing: "pricing",
  broadcast: "communication",
  email_studio: "communication",
  maintenance: "maintenance",
  loyalty: "loyalty",
  breakfast: "breakfast",
  orders_kds: "orders",
  coupons: "coupons",
  reviews: "reviews",
  housekeeping: "housekeeping",
  rooms: "rooms",
  units: "units",
  smartlocks: "units",
  lost_found: "lost_found",
  menu: "menu",
  analytics: "reports",
  conversations: "conversations",
  users: "users",
  audit: "audit",
  env_config: "system",
  system_health: "system",
};

/** Tab-uri din AdminDashboard excluse intenționat de la bara AI observă. */
export const AI_INSIGHTS_EXCLUDED_TABS: ReadonlyArray<string> = [
  "nomenclature",
  "places",
  "qr_studio",
  "load_testing",
  "ai_thinking",
  "ai_eval",
  "fiscal_settings",
  "accounting",
];

/** Harta inversă secțiune AI Insights -> tab admin implicit (derivată din TAB_TO_AI_SECTION). */
export const AI_SECTION_TO_TAB: Readonly<Record<string, string>> = (() => {
  const inverse: Record<string, string> = {};
  for (const [tabKey, section] of Object.entries(TAB_TO_AI_SECTION)) {
    if (!(section in inverse)) {
      inverse[section] = tabKey;
    }
  }
  return inverse;
})();

/** Etichete în română pentru toate secțiunile AI Insights. */
export const AI_SECTION_LABELS: Readonly<Record<string, string>> = {
  bookings: "Rezervări",
  occupancy: "Diagramă ocupare",
  housekeeping: "Housekeeping",
  maintenance: "Mentenanță",
  reviews: "Recenzii",
  reports: "Rapoarte",
  system: "Sistem",
  pricing: "Prețuri și venituri",
  channels: "Channel manager",
  coupons: "Cupoane",
  orders: "Comenzi room service",
  lost_found: "Obiecte pierdute",
  recovery: "Recuperare oaspeți",
  breakfast: "Mic dejun",
  loyalty: "Program VIP",
  menu: "Meniu și bar",
  rooms: "Camere",
  units: "Unități fizice",
  users: "Utilizatori",
  audit: "Securitate și audit",
  conversations: "Conversații AI",
  communication: "Comunicare",
};

export function resolveTabForAiSection(section: string): string {
  return AI_SECTION_TO_TAB[section] ?? section;
}

export function aiSectionLabel(section: string): string {
  return AI_SECTION_LABELS[section] ?? section;
}

/** Păstrează `:` (valid RFC 3986 în segmente de cale) pentru ID-uri stabile precum `bookings:no_show:2026-12-24`. */
export function encodeInsightPathSegment(segment: string): string {
  return encodeURIComponent(segment).replace(/%3A/gi, ":");
}
