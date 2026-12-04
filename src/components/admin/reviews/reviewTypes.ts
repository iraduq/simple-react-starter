import { Frown, Meh, Smile } from "lucide-react";

export interface AdminReviewItem {
  id: string;
  room_id: string;
  room_title: string;
  booking_code?: string | null;
  unit_number?: string | null;
  guest_name: string;
  rating_overall: number;
  rating_cleanliness: number;
  rating_comfort: number;
  rating_location: number;
  rating_service: number;
  rating_restaurant?: number;
  rating_breakfast?: number;
  ai_sentiment?: "positive" | "neutral" | "negative";
  ai_confidence?: number;
  ai_keywords?: string[];
  comment: string;
  admin_reply?: string | null;
  admin_replied_at?: string | null;
  is_verified: boolean;
  is_visible: boolean;
  created_at?: string | null;
}

export interface ReviewAnalyticsData {
  total_reviews: number;
  overall_score: number;
  criteria: {
    cleanliness: number;
    staff: number;
    comfort: number;
    restaurant: number;
    breakfast: number;
  };
  sentiment_distribution: {
    positive_count: number;
    positive_pct: number;
    neutral_count: number;
    neutral_pct: number;
    negative_count: number;
    negative_pct: number;
  };
  top_praised: Array<{ label: string; count: number }>;
  recurring_complaints: Array<{ label: string; count: number }>;
  satisfaction_evolution: Array<{ period: string; score: number }>;
}

export type ReviewFilterMode = "all" | "positive" | "negative" | "unreplied" | "replied";
export type ReviewSortMode = "newest" | "highest" | "lowest";

export function formatScore(value: number | undefined | null, fallback = 5): string {
  const num = Number(value ?? fallback);
  if (!Number.isFinite(num)) return fallback.toFixed(1);
  return Number.isInteger(num) ? `${num}.0` : num.toFixed(2).replace(/0$/, "");
}

export function getInitials(name: string): string {
  const parts = (name || "O").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export const SENTIMENT_STYLE = {
  positive: {
    label: "Pozitiv",
    icon: Smile,
    conf: 0.95,
    topBar: "bg-gradient-to-r from-emerald-500 to-teal-500",
    accentBorder: "border-emerald-400",
    avatar: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xs",
    scoreBadge: "bg-emerald-50 border-emerald-200/90 text-emerald-700",
    starCls: "fill-emerald-500 text-emerald-500",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
  },
  neutral: {
    label: "Neutru",
    icon: Meh,
    conf: 0.75,
    topBar: "bg-gradient-to-r from-blue-500 to-indigo-500",
    accentBorder: "border-indigo-400",
    avatar: "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-xs",
    scoreBadge: "bg-indigo-50 border-indigo-200/90 text-indigo-700",
    starCls: "fill-indigo-500 text-indigo-500",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    dot: "bg-indigo-500",
  },
  negative: {
    label: "Atenție",
    icon: Frown,
    conf: 0.88,
    topBar: "bg-gradient-to-r from-rose-500 to-pink-500",
    accentBorder: "border-rose-400",
    avatar: "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xs",
    scoreBadge: "bg-rose-50 border-rose-200/90 text-rose-700",
    starCls: "fill-rose-500 text-rose-500",
    pill: "bg-rose-50 text-rose-700 border-rose-200/80",
    dot: "bg-rose-500",
  },
} as const;

export const REPLY_TEMPLATES = [
  {
    label: "Mulțumire",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70",
    text: (n: string) =>
      `Dragă ${n},\n\nVă mulțumim din suflet pentru recenzie și pentru cuvintele frumoase! Ne bucurăm că v-ați simțit ca acasă la Hotel Radu și vă așteptăm cu drag la următorul sejur.`,
  },
  {
    label: "Scuze & remediere",
    cls: "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/70",
    text: (n: string) =>
      `Dragă ${n},\n\nVă mulțumim pentru feedback și ne cerem scuze pentru neplăcerile întâmpinate. Am transmis observațiile echipei și am luat deja măsuri pentru remediere. Ne-ar face plăcere să vă primim din nou pentru a vă oferi experiența pe care o meritați.`,
  },
  {
    label: "Invitație revenire",
    cls: "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100/70",
    text: (n: string) =>
      `Dragă ${n},\n\nMulțumim că ați ales Hotel Radu! Ca membru al clubului nostru de fidelitate, vă așteaptă beneficii speciale la următoarea rezervare directă. Pe curând!`,
  },
];
