import {
  Activity,
  BedDouble,
  CalendarDays,
  CalendarRange,
  ChefHat,
  Coffee,
  Crown,
  DollarSign,
  DoorOpen,
  Gauge,
  Globe,
  HeartHandshake,
  KeyRound,
  LineChart,
  Mail,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  PackageSearch,
  QrCode,
  Radio,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tags,
  TicketPercent,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { ApiError } from "../../../lib/api";
import { humanizeError } from "../../../lib/errorMessages";
import type { TabKey } from "../AdminDashboard";

export type PendingActionKind =
  | "recovery_resolve"
  | "price_decision"
  | "payment_reminder"
  | (string & {});

export type PendingActionStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "expired"
  | "failed";

export interface PendingCopilotAction {
  token: string;
  kind: PendingActionKind;
  preview: string;
  status: PendingActionStatus;
  expires_in: number;
  result?: string;
}

export interface CopilotActionConfirmResponse extends PendingCopilotAction {
  result: string;
}

export interface CopilotCapabilities {
  role: string;
  role_label: string;
  tools: string[];
  suggestions: string[];
}

export interface CopilotAskResponse {
  reply: string;
  role: string;
  tools_available: string[];
  tools_used: string[];
  actions: string[];
  pending_actions?: PendingCopilotAction[];
  suggestions: string[];
  model: string;
}

export interface CopilotActionErrorInfo {
  status: number | null;
  message: string;
  canRetry: boolean;
}

const TECHNICAL_ERROR_RE =
  /\b(not found|forbidden|unauthorized|internal server error|bad request|conflict|gone|http\s*\d{3}|error\s*\d{3})\b/i;

function extractDetailString(data: unknown): string | null {
  if (!data || typeof data !== "object") return null;
  const rec = data as Record<string, unknown>;
  if (typeof rec.detail === "string") {
    const trimmed = rec.detail.trim();
    if (trimmed && !TECHNICAL_ERROR_RE.test(trimmed)) return trimmed;
  }
  if (typeof rec.message === "string") {
    const trimmed = rec.message.trim();
    if (trimmed && !TECHNICAL_ERROR_RE.test(trimmed)) return trimmed;
  }
  return null;
}

/** Transformă erorile confirmării/anulării într-un mesaj uman în română, fără coduri HTTP. */
export function formatCopilotActionError(err: unknown): CopilotActionErrorInfo {
  const status = err instanceof ApiError ? err.status : null;
  const rawData = err instanceof ApiError ? err.response?.data : undefined;
  const detail = extractDetailString(rawData);

  if (status === 410) {
    return {
      status,
      message: detail ?? "Acțiunea a expirat. Cere propunerea din nou.",
      canRetry: true,
    };
  }
  if (status === 409) {
    return {
      status,
      message:
        detail ??
        "Acțiunea a fost deja tratată sau datele s-au schimbat între timp.",
      canRetry: true,
    };
  }
  if (status === 403) {
    return {
      status,
      message:
        detail ?? "Rolul tău nu mai are permisiunea să confirme această acțiune.",
      canRetry: true,
    };
  }
  if (status === 404) {
    return {
      status,
      message: detail ?? "Această acțiune nu mai există sau a fost deja închisă.",
      canRetry: true,
    };
  }

  return {
    status,
    message: detail ?? humanizeError(err, "admin").message,
    canRetry: true,
  };
}

export function pendingActionTitle(kind: PendingActionKind): string {
  if (kind === "recovery_resolve") return "Rezolvare caz de oaspete";
  if (kind === "price_decision") return "Decizie de preț";
  if (kind === "payment_reminder") return "Memento de plată";
  return "Acțiune propusă";
}

export interface CopilotBriefingPulse {
  arrivalsCount: number;
  dirtyUnits: number;
  openRecovery: number;
  overdueTickets: number;
  occupancyPct: number | null;
  revenueMonthRon: number | null;
}

export interface SlashCommand {
  cmd: string;
  label: string;
  prompt: string;
  category: string;
}

export const SLASH_COMMANDS: SlashCommand[] = [
  { cmd: "/sosiri", label: "Sosiri azi", prompt: "Cine sosește azi și ce camere au atribuite?", category: "Recepție" },
  { cmd: "/plecari", label: "Plecări azi", prompt: "Cine are check-out azi?", category: "Recepție" },
  { cmd: "/curatenie", label: "Plan Housekeeping", prompt: "În ce ordine trebuie curățate camerele azi?", category: "Housekeeping" },
  { cmd: "/venituri", label: "Venituri & comparație", prompt: "Cât am încasat luna aceasta față de luna trecută?", category: "Management" },
  { cmd: "/ocupare", label: "Grad ocupare", prompt: "Care e gradul de ocupare săptămâna aceasta?", category: "Management" },
  { cmd: "/tichete", label: "Tichete urgente", prompt: "Ce tichete de mentenanță sunt deschise și care e cel mai urgent?", category: "Mentenanță" },
  { cmd: "/plaja", label: "Status plajă", prompt: "Câte locuri sunt ocupate la plajă azi?", category: "Recepție" },
  { cmd: "/reclamatii", label: "Reclamații recente", prompt: "Ce reclamații am avut în ultimele 30 de zile?", category: "Calitate" },
  { cmd: "/micdejun", label: "Porții mic dejun", prompt: "Câte mic dejunuri am azi și mâine?", category: "Bucătărie" },
  { cmd: "/raport", label: "Raport executiv azi", prompt: "Fă un rezumat scurt al situației hotelului de azi: sosiri, ocupare, curățenie și tichete.", category: "Executive" },
];

export interface ToolCatalogEntry {
  code: string;
  label: string;
  department: "Recepție" | "Housekeeping" | "Mentenanță" | "Bucătărie" | "Management";
  samplePrompt: string;
}

export const TOOL_CATALOG: Record<string, ToolCatalogEntry> = {
  unit_status: { code: "unit_status", label: "Status camere live", department: "Recepție", samplePrompt: "Care este starea camerei 102?" },
  list_arrivals: { code: "list_arrivals", label: "Sosiri azi", department: "Recepție", samplePrompt: "Cine sosește azi?" },
  list_departures: { code: "list_departures", label: "Plecări / check-out", department: "Recepție", samplePrompt: "Cine pleacă azi?" },
  unassigned_bookings: { code: "unassigned_bookings", label: "Rezervări neatribuite", department: "Recepție", samplePrompt: "Ce rezervări n-au cameră atribuită?" },
  assign_free_unit: { code: "assign_free_unit", label: "Atribuire automată cameră", department: "Recepție", samplePrompt: "Ce rezervări au nevoie de atribuire cameră?" },
  find_booking: { code: "find_booking", label: "Căutare rezervare", department: "Recepție", samplePrompt: "Caută rezervările confirmate de săptămâna aceasta" },
  beach_overview: { code: "beach_overview", label: "Plajă & șezlonguri", department: "Recepție", samplePrompt: "Câte locuri mai sunt libere la plajă azi?" },
  cleaning_plan: { code: "cleaning_plan", label: "Plan optim curățenie", department: "Housekeeping", samplePrompt: "În ce ordine curăț azi?" },
  set_unit_clean_status: { code: "set_unit_clean_status", label: "Actualizare status igienizare", department: "Housekeeping", samplePrompt: "Ce camere sunt de inspectat sau de curățat?" },
  my_tickets: { code: "my_tickets", label: "Tichete mentenanță", department: "Mentenanță", samplePrompt: "Ce tichete am deschise?" },
  update_ticket: { code: "update_ticket", label: "Actualizare tichet", department: "Mentenanță", samplePrompt: "Care e cel mai urgent tichet deschis?" },
  report_room_issue: { code: "report_room_issue", label: "Raportare defecțiune", department: "Mentenanță", samplePrompt: "Ce camere sunt în mentenanță acum?" },
  breakfast_forecast: { code: "breakfast_forecast", label: "Prognoză mic dejun", department: "Bucătărie", samplePrompt: "Câte mic dejunuri am mâine?" },
  kitchen_orders: { code: "kitchen_orders", label: "Comenzi KDS active", department: "Bucătărie", samplePrompt: "Ce comenzi sunt în lucru acum?" },
  set_order_status: { code: "set_order_status", label: "Actualizare status comandă", department: "Bucătărie", samplePrompt: "Ce comenzi room service așteaptă livrarea?" },
  business_metric: { code: "business_metric", label: "Indicatori KPI live", department: "Management", samplePrompt: "Ce camere au adus cel mai mult luna aceasta?" },
  compare_periods: { code: "compare_periods", label: "Comparație perioade", department: "Management", samplePrompt: "Cât am încasat luna aceasta față de luna trecută?" },
  attention_today: { code: "attention_today", label: "Atenția zilei", department: "Recepție", samplePrompt: "Ce cere atenție azi la hotel?" },
  open_recovery_cases: { code: "open_recovery_cases", label: "Cazuri recuperare", department: "Recepție", samplePrompt: "Ce oaspeți nemulțumiți au cazuri deschise?" },
  propose_resolve_recovery_case: { code: "propose_resolve_recovery_case", label: "Propunere recuperare", department: "Recepție", samplePrompt: "Propune rezolvarea celui mai urgent caz de oaspete" },
  room_overview: { code: "room_overview", label: "Situație cameră live", department: "Recepție", samplePrompt: "Care este situația completă a camerei 101?" },
  pending_price_proposals: { code: "pending_price_proposals", label: "Propuneri preț AI", department: "Management", samplePrompt: "Ce propuneri de preț așteaptă aprobare?" },
  propose_price_decision: { code: "propose_price_decision", label: "Decizie preț AI", department: "Management", samplePrompt: "Ce propunere de preț recomanzi să aprobăm?" },
};

export interface NavShortcut {
  tab: TabKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}

export const ALL_NAV_SHORTCUTS: NavShortcut[] = [
  { tab: "hotel_map", label: "Harta hotelului", hint: "Secțiune live pe etaje", icon: MapIcon, tone: "bg-sky-50 text-[#0284c7] border-sky-200/80" },
  { tab: "bookings", label: "Rezervări", hint: "Sosiri, plecări și plăți", icon: CalendarDays, tone: "bg-indigo-50 text-indigo-600 border-indigo-200/80" },
  { tab: "tape_chart", label: "Diagramă ocupare", hint: "Gantt pe unități", icon: CalendarRange, tone: "bg-sky-50 text-[#0369a1] border-sky-200/80" },
  { tab: "housekeeping", label: "Housekeeping", hint: "Turn-over & curățenie", icon: Sparkles, tone: "bg-emerald-50 text-emerald-600 border-emerald-200/80" },
  { tab: "recovery", label: "Recuperare oaspeți", hint: "Sesizări & cupoane", icon: HeartHandshake, tone: "bg-rose-50 text-rose-600 border-rose-200/80" },
  { tab: "maintenance", label: "Mentenanță", hint: "Tichete tehnice & SLA", icon: Wrench, tone: "bg-amber-50 text-amber-600 border-amber-200/80" },
  { tab: "load_testing", label: "Teste & Performanță", hint: "Load, Spike, Stress, Securitate", icon: Gauge, tone: "bg-slate-100 text-[#0f2950] border-slate-200/90" },
  { tab: "revenue_ai", label: "Manager venituri AI", hint: "Propuneri dinamice preț", icon: LineChart, tone: "bg-emerald-50 text-emerald-700 border-emerald-200/80" },
  { tab: "orders_kds", label: "Comenzi room service", hint: "Bucătărie KDS live", icon: ChefHat, tone: "bg-orange-50 text-orange-600 border-orange-200/80" },
  { tab: "breakfast", label: "Mic dejun", hint: "Listă porții & preferințe", icon: Coffee, tone: "bg-amber-50 text-amber-700 border-amber-200/80" },
  { tab: "smartlocks", label: "Smart lock & PIN", hint: "Coduri acces & clanțe", icon: KeyRound, tone: "bg-sky-50 text-[#0f2950] border-sky-200/80" },
  { tab: "analytics", label: "Rapoarte & KPI", hint: "ADR, RevPAR, evoluție", icon: TrendingUp, tone: "bg-sky-50 text-[#0284c7] border-sky-200/80" },
  { tab: "audit", label: "Securitate & Firewall", hint: "Centru 3-în-1, IP-uri, audit", icon: Shield, tone: "bg-slate-100 text-[#0f2950] border-slate-200/80" },
  { tab: "rooms", label: "Camere", hint: "Tipuri & poze", icon: BedDouble, tone: "bg-sky-50 text-[#0369a1] border-sky-200/80" },
  { tab: "units", label: "Unități fizice", hint: "Numere camere", icon: DoorOpen, tone: "bg-slate-100 text-slate-700 border-slate-200/80" },
  { tab: "pricing", label: "Prețuri & calendar", hint: "Tarife și restricții", icon: DollarSign, tone: "bg-emerald-50 text-emerald-700 border-emerald-200/80" },
  { tab: "channel_manager", label: "Channel manager", hint: "Sincronizare iCal / OTA", icon: Globe, tone: "bg-sky-50 text-[#0284c7] border-sky-200/80" },
  { tab: "loyalty", label: "Program VIP", hint: "Puncte și beneficii", icon: Crown, tone: "bg-amber-50 text-amber-700 border-amber-200/80" },
  { tab: "coupons", label: "Cupoane promo", hint: "Coduri reducere", icon: TicketPercent, tone: "bg-sky-50 text-[#0369a1] border-sky-200/80" },
  { tab: "reviews", label: "Recenzii oaspeți", hint: "Sentiment AI & răspunsuri", icon: Star, tone: "bg-amber-50 text-amber-600 border-amber-200/80" },
  { tab: "lost_found", label: "Obiecte pierdute", hint: "Registru obiecte găsite", icon: PackageSearch, tone: "bg-slate-100 text-slate-700 border-slate-200/80" },
  { tab: "conversations", label: "Conversații & DB", hint: "Istoric AI & securitate", icon: MessageSquare, tone: "bg-sky-50 text-[#0284c7] border-sky-200/80" },
  { tab: "qr_studio", label: "Studio QR & Wi-Fi", hint: "Carduri printabile & email", icon: QrCode, tone: "bg-slate-100 text-[#0f2950] border-slate-200/80" },
  { tab: "email_studio", label: "Șabloane email", hint: "Editor HTML emailuri", icon: Mail, tone: "bg-sky-50 text-[#0369a1] border-sky-200/80" },
  { tab: "broadcast", label: "Alerte live", hint: "Anunțuri pe site", icon: Radio, tone: "bg-rose-50 text-rose-600 border-rose-200/80" },
  { tab: "places", label: "Locații", hint: "Restaurant, SPA, plajă", icon: MapPin, tone: "bg-emerald-50 text-emerald-700 border-emerald-200/80" },
  { tab: "menu", label: "Meniu & bar", hint: "Produse & prețuri", icon: UtensilsCrossed, tone: "bg-orange-50 text-orange-600 border-orange-200/80" },
  { tab: "nomenclature", label: "Facilități", hint: "Nomenclator dotări", icon: Tags, tone: "bg-slate-100 text-slate-600 border-slate-200/80" },
  { tab: "users", label: "Utilizatori", hint: "Roluri & conturi", icon: Users, tone: "bg-sky-50 text-[#0f2950] border-sky-200/80" },
  { tab: "env_config", label: "Variabile & Cloud", hint: "Configurări securizate", icon: SlidersHorizontal, tone: "bg-slate-100 text-slate-700 border-slate-200/80" },
  { tab: "system_health", label: "Starea sistemului", hint: "DB, AI, Stripe, Telegram", icon: Activity, tone: "bg-emerald-50 text-emerald-700 border-emerald-200/80" },
];

export function suggestionMeta(text: string): { tag: string; icon: LucideIcon; tone: string } {
  const lower = text.toLowerCase();
  if (lower.includes("încasat") || lower.includes("venit") || lower.includes("adus") || lower.includes("preț")) {
    return { tag: "Venituri & Prețuri", icon: TrendingUp, tone: "bg-emerald-50 text-emerald-600" };
  }
  if (lower.includes("ocupare") || lower.includes("sosește") || lower.includes("pleacă")) {
    return { tag: "Ocupare & Sosiri", icon: BedDouble, tone: "bg-sky-50 text-[#0284c7]" };
  }
  if (lower.includes("reclama") || lower.includes("nemulțum") || lower.includes("cupon") || lower.includes("caz")) {
    return { tag: "Recuperare Oaspeți", icon: HeartHandshake, tone: "bg-rose-50 text-rose-600" };
  }
  if (lower.includes("tichet") || lower.includes("mentenan") || lower.includes("curge")) {
    return { tag: "Mentenanță", icon: Wrench, tone: "bg-amber-50 text-amber-600" };
  }
  if (lower.includes("mic dejun") || lower.includes("comenzi") || lower.includes("restaurant")) {
    return { tag: "Gastronomie", icon: ChefHat, tone: "bg-orange-50 text-orange-600" };
  }
  return { tag: "Asistent Live", icon: Sparkles, tone: "bg-sky-50 text-[#0284c7]" };
}

const RECENT_PROMPTS_KEY = "hotelradu_copilot_recent_v1";

export function loadRecentPrompts(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_PROMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

export function saveRecentPrompt(prompt: string): string[] {
  const clean = prompt.trim();
  if (!clean) return loadRecentPrompts();
  const next = [clean, ...loadRecentPrompts().filter((p) => p.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
  try {
    localStorage.setItem(RECENT_PROMPTS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
