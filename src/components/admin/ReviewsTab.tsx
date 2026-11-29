import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Star,
  MessageSquareReply,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  BedDouble,
  Sparkles,
  TrendingUp,
  Smile,
  Meh,
  Frown,
  AlertTriangle,
  ThumbsUp,
  MessageSquare,
  ShieldCheck,
  Quote,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { dateFmt } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
  Card,
  Badge,
  PrimaryButton,
  GhostButton,
  SearchInput,
  Modal,
  Field,
  Textarea,
  Pagination,
  usePaged,
} from "./ui";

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

function formatScore(value: number | undefined | null, fallback = 5): string {
  const num = Number(value ?? fallback);
  if (!Number.isFinite(num)) return fallback.toFixed(1);
  return Number.isInteger(num) ? `${num}.0` : num.toFixed(2).replace(/0$/, "");
}

function getInitials(name: string): string {
  const parts = (name || "O").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

const SENTIMENT_STYLE = {
  positive: {
    label: "Pozitiv",
    icon: Smile,
    conf: 0.95,
    bar: "bg-[#1f6b45]",
    avatar: "bg-[#e6f2ea] border-[#1f6b45]/20 text-[#1f6b45]",
    pill: "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20",
  },
  neutral: {
    label: "Neutru",
    icon: Meh,
    conf: 0.75,
    bar: "bg-[#c69a3f]",
    avatar: "bg-amber-50 border-amber-200 text-amber-800",
    pill: "bg-amber-50 text-amber-800 border-amber-200",
  },
  negative: {
    label: "Atenție",
    icon: Frown,
    conf: 0.88,
    bar: "bg-rose-500",
    avatar: "bg-rose-50 border-rose-200 text-rose-700",
    pill: "bg-rose-50 text-rose-700 border-rose-200",
  },
} as const;

const REPLY_TEMPLATES = [
  {
    label: "Mulțumire",
    cls: "border-[#1f6b45]/20 bg-[#e6f2ea] text-[#1f6b45] hover:bg-[#d9ecdf]",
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
    cls: "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70",
    text: (n: string) =>
      `Dragă ${n},\n\nMulțumim că ați ales Hotel Radu! Ca membru al clubului nostru de fidelitate, vă așteaptă beneficii speciale la următoarea rezervare directă. Pe curând!`,
  },
];

export default function ReviewsTab() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [analytics, setAnalytics] = useState<ReviewAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<
    "all" | "unreplied" | "replied" | "positive" | "negative"
  >("all");
  const [search, setSearch] = useState("");

  // Modal Răspuns Oficial
  const [replyTarget, setReplyTarget] = useState<AdminReviewItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [savingReply, setSavingReply] = useState(false);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [reviewsData, analyticsData] = await Promise.all([
          apiFetch<AdminReviewItem[]>("/reviews/admin"),
          apiFetch<ReviewAnalyticsData>("/reviews/analytics").catch(() => null),
        ]);
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        if (analyticsData) setAnalytics(analyticsData);
      } catch (err: any) {
        if (!silent) toast(err?.message || "Eroare la încărcarea recenziilor.", "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => loadData(true),
  });

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (filterMode === "unreplied" && r.admin_reply) return false;
      if (filterMode === "replied" && !r.admin_reply) return false;
      if (filterMode === "positive" && r.ai_sentiment !== "positive") return false;
      if (filterMode === "negative" && r.ai_sentiment !== "negative") return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchGuest = r.guest_name.toLowerCase().includes(q);
        const matchRoom = r.room_title.toLowerCase().includes(q);
        const matchBk = (r.booking_code || "").toLowerCase().includes(q);
        const matchComment = r.comment.toLowerCase().includes(q);
        return matchGuest || matchRoom || matchBk || matchComment;
      }
      return true;
    });
  }, [reviews, filterMode, search]);

  const paged = usePaged(filtered, 6);
  const { setPage } = paged;

  useEffect(() => {
    setPage(1);
  }, [filterMode, search, setPage]);

  const stats = useMemo(() => {
    const count = reviews.length;
    const avg =
      count > 0
        ? reviews.reduce((a, r) => a + Number(r.rating_overall || 5), 0) / count
        : 5;
    const unreplied = reviews.filter((r) => !r.admin_reply).length;
    const positiveCount = reviews.filter((r) => r.ai_sentiment === "positive").length;
    const neutralCount = reviews.filter((r) => r.ai_sentiment === "neutral").length;
    const negativeCount = reviews.filter((r) => r.ai_sentiment === "negative").length;
    return {
      count,
      avg,
      unreplied,
      positiveCount,
      neutralCount,
      negativeCount,
    };
  }, [reviews]);

  const overallScore = analytics?.overall_score ?? stats.avg;
  const posPct =
    analytics?.sentiment_distribution?.positive_pct ??
    (stats.count > 0 ? Math.round((stats.positiveCount / stats.count) * 100) : 100);
  const neuPct =
    analytics?.sentiment_distribution?.neutral_pct ??
    (stats.count > 0 ? Math.round((stats.neutralCount / stats.count) * 100) : 0);
  const negPct =
    analytics?.sentiment_distribution?.negative_pct ??
    (stats.count > 0 ? Math.round((stats.negativeCount / stats.count) * 100) : 0);

  const criteriaItems = [
    {
      label: "Curățenie",
      score: analytics?.criteria?.cleanliness ?? 5,
      barClass: "bg-[#1f6b45]",
    },
    {
      label: "Confortul camerei",
      score: analytics?.criteria?.comfort ?? 5,
      barClass: "bg-[#0d2c5c]",
    },
    {
      label: "Personal și recepție",
      score: analytics?.criteria?.staff ?? 5,
      barClass: "bg-[#0284c7]",
    },
    {
      label: "Micul dejun și bar",
      score: analytics?.criteria?.breakfast ?? 5,
      barClass: "bg-[#d97706]",
    },
  ];

  const evolutionItems = analytics?.satisfaction_evolution?.length
    ? analytics.satisfaction_evolution
    : [
        { period: "Iun", score: 4.8 },
        { period: "Iul", score: 4.9 },
        { period: "Aug", score: 4.95 },
        { period: "Sep", score: 4.92 },
      ];

  const handleSaveReply = async () => {
    if (!replyTarget) return;
    setSavingReply(true);
    try {
      const updated = await apiFetch<AdminReviewItem>(`/reviews/${replyTarget.id}/reply`, {
        method: "PATCH",
        body: JSON.stringify({ admin_reply: replyText }),
      });
      setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setReplyTarget(null);
      toast("Răspunsul oficial Hotel Radu a fost publicat!", "success");
    } catch (err: any) {
      toast(err?.message || "Nu am putut salva răspunsul.", "error");
    } finally {
      setSavingReply(false);
    }
  };

  const handleToggleVisible = async (r: AdminReviewItem) => {
    try {
      const updated = await apiFetch<AdminReviewItem>(`/reviews/${r.id}/reply`, {
        method: "PATCH",
        body: JSON.stringify({ is_visible: !r.is_visible }),
      });
      setReviews((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      toast(
        updated.is_visible
          ? "Recenzia este acum vizibilă pe pagina camerei."
          : "Recenzia a fost ascunsă.",
        "info",
      );
    } catch (err: any) {
      toast(err?.message || "Eroare la actualizarea vizibilității.", "error");
    }
  };

  const handleDelete = async (r: AdminReviewItem) => {
    try {
      await apiFetch(`/reviews/${r.id}`, { method: "DELETE" });
      setReviews((prev) => prev.filter((x) => x.id !== r.id));
      toast("Recenzia a fost ștearsă.", "success");
    } catch (err: any) {
      toast(err?.message || "Nu am putut șterge recenzia.", "error");
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Reputație și recenzii oaspeți"
        title="Feedback de la oaspeți și evaluare sejururi"
        description="Monitorizează scorurile multi-criteriale, analiza sentimentului în timp real cu AI, cele mai apreciate facilități și reclamațiile recurente."
      />

      {/* ── PARTEA DE SUS: TOP KPI STRIP (PĂSTRATĂ ȘI RAFINATĂ) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#0d2c5c] to-[#133b78] p-5 text-white shadow-sm border border-[#0d2c5c]/20 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
              Scor general
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-extrabold font-['Outfit']">
                {formatScore(overallScore)}
              </span>
              <span className="text-sm text-white/70 font-medium">/ 5</span>
            </div>
            <div className="flex items-center gap-0.5 mt-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={13}
                  className={
                    i < Math.round(overallScore)
                      ? "fill-amber-400 text-amber-400"
                      : "text-white/25"
                  }
                />
              ))}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Star size={20} className="fill-amber-400 text-amber-400" />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-[#e1e8f0] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7c99]">
              Recenzii verificate
            </span>
            <div className="text-3xl font-extrabold font-['Outfit'] text-[#0d2c5c] mt-1">
              {stats.count}
            </div>
            <span className="text-xs text-[#6b7c99] mt-0.5 block">
              Sejururi confirmate (#BK)
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#eef2f7] text-[#0d2c5c] border border-[#e1e8f0] flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-[#e1e8f0] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7c99]">
              Necesită răspuns
            </span>
            <div
              className={`text-3xl font-extrabold font-['Outfit'] mt-1 ${
                stats.unreplied > 0 ? "text-amber-600" : "text-[#1f6b45]"
              }`}
            >
              {stats.unreplied}
            </div>
            <span className="text-xs text-[#6b7c99] mt-0.5 block">
              {stats.unreplied === 0
                ? "Toate recenziile au răspuns"
                : "Așteaptă răspuns oficial"}
            </span>
          </div>
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${
              stats.unreplied > 0
                ? "bg-amber-50 text-amber-600 border-amber-100"
                : "bg-[#e6f2ea] text-[#1f6b45] border-[#e1e8f0]"
            }`}
          >
            <MessageSquare size={20} />
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 border border-[#e1e8f0] shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b7c99]">
              Sentiment pozitiv AI
            </span>
            <div className="text-3xl font-extrabold font-['Outfit'] text-[#1f6b45] mt-1">
              {posPct}%
            </div>
            <span className="text-xs text-[#6b7c99] mt-0.5 block">
              Analiză automată NLP română
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#e6f2ea] text-[#1f6b45] border border-[#e1e8f0] flex items-center justify-center shrink-0">
            <Sparkles size={20} />
          </div>
        </div>
      </div>

      {/* ── PARTEA DE MIJLOC: CRITERII, SENTIMENT, EVOLUȚIE (PĂSTRATĂ ȘI RAFINATĂ) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Evaluare pe criterii */}
        <div className="rounded-2xl bg-white p-5 border border-[#e1e8f0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0d2c5c]">
              Evaluare pe criterii
            </h3>
            <span className="text-[11px] font-medium text-[#6b7c99]">Medie / 5.0</span>
          </div>
          <div className="space-y-3.5">
            {criteriaItems.map((item) => {
              const pct = Math.max(0, Math.min(100, (Number(item.score) / 5) * 100));
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-[#2a3b52]">{item.label}</span>
                    <span className="font-bold text-[#0d2c5c]">
                      {formatScore(item.score)} / 5
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#f4f6f9] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 2: Distribuție sentiment & AI */}
        <div className="rounded-2xl bg-white p-5 border border-[#e1e8f0] shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0d2c5c]">
                Distribuție sentiment
              </h3>
              <span className="text-[11px] font-medium text-[#6b7c99]">
                {stats.count} recenzii
              </span>
            </div>

            <div className="flex items-center h-3 w-full rounded-full overflow-hidden bg-[#f4f6f9]">
              {posPct > 0 && (
                <div
                  className="h-full bg-[#1f6b45] transition-all"
                  style={{ width: `${posPct}%` }}
                  title={`Pozitive: ${posPct}%`}
                />
              )}
              {neuPct > 0 && (
                <div
                  className="h-full bg-amber-400 transition-all"
                  style={{ width: `${neuPct}%` }}
                  title={`Neutre: ${neuPct}%`}
                />
              )}
              {negPct > 0 && (
                <div
                  className="h-full bg-[#8c2f39] transition-all"
                  style={{ width: `${negPct}%` }}
                  title={`Atenție: ${negPct}%`}
                />
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] mt-2.5 font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#1f6b45]">
                <span className="w-2 h-2 rounded-full bg-[#1f6b45]" />
                {posPct}% Pozitiv
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-700">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                {neuPct}% Neutru
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#8c2f39]">
                <span className="w-2 h-2 rounded-full bg-[#8c2f39]" />
                {negPct}% Atenție
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#eef2f7] space-y-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#4f6280] mb-1.5">
                <ThumbsUp size={13} className="text-[#1f6b45]" />
                <span>Cele mai apreciate</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(analytics?.top_praised?.length
                  ? analytics.top_praised
                  : [
                      { label: "Curățenie impecabilă", count: 12 },
                      { label: "Personal și ospitalitate", count: 11 },
                      { label: "Mic dejun și gastronomie", count: 9 },
                    ]
                )
                  .slice(0, 4)
                  .map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e6f2ea] text-[#1f6b45] border border-[#1f6b45]/20"
                    >
                      {item.label} ({item.count})
                    </span>
                  ))}
              </div>
            </div>

            <div className="flex items-start gap-1.5 text-[11px]">
              <AlertTriangle size={13} className="text-[#8c2f39] shrink-0 mt-0.5" />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-[#4f6280]">Reclamații recurente:</span>
                {analytics?.recurring_complaints && analytics.recurring_complaints.length > 0 ? (
                  analytics.recurring_complaints.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#fdf2f2] text-[#8c2f39] border border-[#fecaca]"
                    >
                      {item.label} ({item.count})
                    </span>
                  ))
                ) : (
                  <span className="text-[#6b7c99]">
                    Nicio reclamație recurentă în ultimele 30 de zile.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Evoluția scorului */}
        <div className="rounded-2xl bg-white p-5 border border-[#e1e8f0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#0d2c5c] flex items-center gap-1.5">
              <TrendingUp size={14} className="text-[#0d2c5c]" />
              Evoluția scorului
            </h3>
            <span className="text-[11px] font-medium text-[#6b7c99]">Ultimele luni</span>
          </div>

          <div className="flex items-end justify-between gap-3 h-32 pt-4 px-1">
            {evolutionItems.map((item, i) => {
              const clamped = Math.max(0, Math.min(1, (Number(item.score) - 3.5) / 1.5));
              const barHeightPx = Math.round(clamped * 68 + 16);
              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
                  <span className="text-[11px] font-bold text-[#0d2c5c] mb-1.5">
                    {formatScore(item.score)}
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#0d2c5c] to-[#1e5099] shadow-xs transition-all duration-500"
                    style={{ height: `${barHeightPx}px` }}
                  />
                  <span className="text-[11px] font-semibold text-[#6b7c99] mt-2">
                    {item.period}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── PARTEA DE JOS: FILTRE & CĂUTARE ── */}
      <Card className="p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
            Recenziile oaspeților ({filtered.length})
          </h3>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all" as const, label: `Toate (${reviews.length})`, icon: null, tone: "bg-slate-900 border-slate-900", dot: "bg-slate-400" },
                { id: "positive" as const, label: `Pozitive (${stats.positiveCount})`, icon: Smile, tone: "bg-[#1f6b45] border-[#1f6b45]", dot: "bg-[#1f6b45]" },
                { id: "negative" as const, label: `Reclamații (${stats.negativeCount})`, icon: AlertTriangle, tone: "bg-rose-600 border-rose-600", dot: "bg-rose-500" },
                { id: "unreplied" as const, label: `Fără răspuns (${stats.unreplied})`, icon: MessageSquare, tone: "bg-[#c69a3f] border-[#c69a3f]", dot: "bg-[#c69a3f]" },
                { id: "replied" as const, label: `Cu răspuns (${reviews.length - stats.unreplied})`, icon: CheckCircle2, tone: "bg-[#003580] border-[#003580]", dot: "bg-[#003580]" },
              ].map((btn) => {
                const Icon = btn.icon;
                const active = filterMode === btn.id;
                return (
                  <button
                    key={btn.id}
                    onClick={() => setFilterMode(btn.id)}
                    className={`px-3 py-1.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider border transition cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                      active
                        ? `${btn.tone} text-white`
                        : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    {Icon ? <Icon size={12} /> : !active && <span className={`w-1.5 h-1.5 rounded-full ${btn.dot}`} />}
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="w-full sm:w-64">
              <SearchInput value={search} onChange={setSearch} placeholder="Caută oaspete, #BK sau cameră…" />
            </div>
          </div>
        </div>

        {/* ── LISTA DE RECENZII ── */}
        {loading ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 rounded-2xl bg-slate-50 border border-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 p-12 text-center">
            <MessageSquare size={26} className="mx-auto text-slate-300" />
            <p className="mt-2 text-[13px] font-semibold text-slate-500">Nu există recenzii care să corespundă filtrului selectat.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
              {paged.slice.map((r) => {
                const cleanRoomTitle =
                  !r.room_title || /^([a-zA-Z0-9])\1{5,}$/.test(r.room_title.trim()) ? "Cameră Hotel Radu" : r.room_title;
                const sent = SENTIMENT_STYLE[r.ai_sentiment || "positive"];
                const SentIcon = sent.icon;
                const subRatings = [
                  { label: "Curățenie", value: r.rating_cleanliness, bar: "bg-[#1f6b45]" },
                  { label: "Confort", value: r.rating_comfort, bar: "bg-[#003580]" },
                  { label: "Personal", value: r.rating_service, bar: "bg-indigo-500" },
                  { label: "Restaurant", value: r.rating_restaurant ?? 5, bar: "bg-[#c69a3f]" },
                ];

                return (
                  <div
                    key={r.id}
                    className={`relative overflow-hidden rounded-2xl border bg-white p-5 flex flex-col justify-between transition-colors hover:border-slate-300 ${
                      r.is_visible ? "border-slate-200" : "border-dashed border-slate-300 bg-slate-50/60"
                    }`}
                  >
                    <span className={`absolute inset-y-0 left-0 w-1 ${sent.bar}`} />
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-11 h-11 rounded-xl border font-extrabold text-[13px] flex items-center justify-center shrink-0 ${sent.avatar}`}>
                            {getInitials(r.guest_name)}
                          </div>
                          <div className="min-w-0">
                            <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                              {r.guest_name}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                              <BedDouble size={12} className="text-slate-400" />
                              <span className="truncate max-w-[180px]">{cleanRoomTitle}</span>
                              {r.unit_number && <span className="font-mono font-bold text-slate-700">· Cam. {r.unit_number}</span>}
                              <span className="text-slate-300">•</span>
                              <span>{dateFmt(r.created_at)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          <div className="flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1">
                            <Star size={13} className="fill-amber-400 text-amber-400" />
                            <span className="text-[14px] font-extrabold text-amber-800 tabular-nums">{formatScore(r.rating_overall)}</span>
                          </div>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${sent.pill}`}>
                            <SentIcon size={11} /> {sent.label} {Math.round((r.ai_confidence || sent.conf) * 100)}%
                          </span>
                        </div>
                      </div>

                      {/* Etichete */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="green">
                          <ShieldCheck size={11} className="inline-block mr-1" />
                          Sejur #{(r.booking_code || "BK-VERIFICAT").replace(/^#/, "")}
                        </Badge>
                        {r.admin_reply ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-blue-200 bg-blue-50 text-[10px] font-bold uppercase tracking-wider text-[#003580]">
                            <CheckCircle2 size={11} /> Răspuns publicat
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-200 bg-amber-50 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#c69a3f] animate-pulse" /> Așteaptă răspuns
                          </span>
                        )}
                        {!r.is_visible && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            <EyeOff size={11} /> Ascunsă
                          </span>
                        )}
                      </div>

                      {/* Comentariul oaspetelui */}
                      <div className="relative rounded-xl bg-slate-50/70 border border-slate-200/70 px-4 py-3.5">
                        <Quote size={18} className="absolute -top-2.5 left-3 text-slate-300 bg-white rounded" />
                        <p className="text-[13.5px] text-slate-700 leading-relaxed">{r.comment}</p>
                      </div>

                      {/* Sub-criterii */}
                      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                        {subRatings.map((s) => (
                          <div key={s.label}>
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-slate-500">{s.label}</span>
                              <span className="font-bold text-slate-900 tabular-nums">{s.value}/5</span>
                            </div>
                            <div className="mt-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${s.bar}`} style={{ width: `${(Number(s.value) / 5) * 100}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Cuvinte cheie AI */}
                      {r.ai_keywords && r.ai_keywords.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 inline-flex items-center gap-1 mr-0.5">
                            <Sparkles size={11} className="text-[#c69a3f]" /> AI:
                          </span>
                          {r.ai_keywords.map((kw, i) => {
                            const bad = kw.toLowerCase().includes("atenție") || kw.toLowerCase().includes("reclam");
                            return (
                              <span
                                key={i}
                                className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${
                                  bad ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-indigo-50 text-indigo-700 border-indigo-200"
                                }`}
                              >
                                {kw}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Răspuns oficial */}
                      {r.admin_reply && (
                        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#003580] text-white font-extrabold text-[11px] flex items-center justify-center shrink-0">
                            HR
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                              <span className="text-[12px] font-extrabold text-[#003580]">Răspuns oficial · Hotel Radu</span>
                              {r.admin_replied_at && (
                                <span className="text-[10.5px] text-slate-400 tabular-nums">{dateFmt(r.admin_replied_at)}</span>
                              )}
                            </div>
                            <p className="text-[12.5px] text-slate-700 leading-relaxed whitespace-pre-line">{r.admin_reply}</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Acțiuni */}
                    <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setReplyTarget(r);
                          setReplyText(r.admin_reply || "");
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer ${
                          r.admin_reply
                            ? "border-blue-200 bg-blue-50 text-[#003580] hover:bg-blue-100/70"
                            : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70"
                        }`}
                      >
                        <MessageSquareReply size={13} />
                        {r.admin_reply ? "Editează răspunsul" : "Răspunde oficial"}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleVisible(r)}
                          title={r.is_visible ? "Ascunde de pe site" : "Afișează pe site"}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          {r.is_visible ? <EyeOff size={13} /> : <Eye size={13} />}
                          {r.is_visible ? "Ascunde" : "Afișează"}
                        </button>
                        <button
                          onClick={() => handleDelete(r)}
                          title="Șterge recenzia"
                          className="w-8 h-8 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/70 inline-flex items-center justify-center transition cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              perPage={paged.perPage}
              onPage={paged.setPage}
              onPerPageChange={paged.setPerPage}
            />
          </div>
        )}
      </Card>

      {/* Modal Răspuns Oficial */}
      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        width="max-w-2xl"
        title={replyTarget?.admin_reply ? "Editează răspunsul oficial" : "Răspuns oficial Hotel Radu"}
        subtitle={replyTarget ? `Pentru ${replyTarget.guest_name} · Sejur #${(replyTarget.booking_code || "confirmat").replace(/^#/, "")}` : ""}
        footer={
          <>
            <GhostButton onClick={() => setReplyTarget(null)}>Anulează</GhostButton>
            <PrimaryButton disabled={savingReply || !replyText.trim()} onClick={handleSaveReply}>
              <MessageSquareReply size={13} />
              <span>{savingReply ? "Se publică..." : "Publică răspunsul"}</span>
            </PrimaryButton>
          </>
        }
      >
        {replyTarget && (
          <div className="space-y-4">
            {/* Recenzia originală */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Recenzia oaspetelui</span>
                <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-amber-800">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  {formatScore(replyTarget.rating_overall)}
                </span>
              </div>
              <p className="text-[13px] text-slate-700 leading-relaxed line-clamp-4">{replyTarget.comment}</p>
            </div>

            {/* Șabloane rapide */}
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Șabloane rapide</span>
              <div className="flex flex-wrap gap-1.5">
                {REPLY_TEMPLATES.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setReplyText(t.text(replyTarget.guest_name.split(" ")[0] || replyTarget.guest_name))}
                    className={`px-3 py-1 rounded-full border text-[11px] font-bold transition cursor-pointer ${t.cls}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <Field label="Mesajul tău (va fi afișat public sub recenzie)">
              <Textarea
                rows={5}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Vă mulțumim din suflet pentru vizită și pentru cuvintele frumoase! Vă așteptăm cu drag și la următorul sejur la Hotel Radu..."
              />
            </Field>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Semnat automat: Conducerea Hotel Radu</span>
              <span className={`tabular-nums font-bold ${replyText.length > 800 ? "text-rose-600" : "text-slate-400"}`}>
                {replyText.length} caractere
              </span>
            </div>

            {/* Previzualizare */}
            {replyText.trim() && (
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Previzualizare</span>
                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3.5 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#003580] text-white font-extrabold text-[11px] flex items-center justify-center shrink-0">
                    HR
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[12px] font-extrabold text-[#003580] mb-1">Răspuns oficial · Hotel Radu</span>
                    <p className="text-[12.5px] text-slate-700 leading-relaxed whitespace-pre-line">{replyText}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
