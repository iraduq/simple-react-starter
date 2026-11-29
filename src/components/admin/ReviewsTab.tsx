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
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { dateFmt } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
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

      {/* ── PARTEA DE JOS: FILTRE RAFINATE & CĂUTARE ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-3 sm:p-3.5 rounded-2xl border border-[#e1e8f0] shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "all" as const, label: `Toate (${reviews.length})`, icon: null },
            { id: "positive" as const, label: "Pozitive", icon: Smile },
            { id: "negative" as const, label: "Reclamații", icon: AlertTriangle },
            { id: "unreplied" as const, label: `Fără răspuns (${stats.unreplied})`, icon: null },
            {
              id: "replied" as const,
              label: `Cu răspuns (${reviews.length - stats.unreplied})`,
              icon: CheckCircle2,
            },
          ].map((btn) => {
            const Icon = btn.icon;
            const active = filterMode === btn.id;
            return (
              <button
                key={btn.id}
                onClick={() => setFilterMode(btn.id)}
                className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] transition-all cursor-pointer inline-flex items-center gap-1.5 shrink-0 ${
                  active
                    ? "bg-[#0d2c5c] text-white shadow-xs"
                    : "bg-white text-[#4f6280] border border-[#e1e8f0] hover:bg-[#f8fafd] hover:text-[#0d2c5c]"
                }`}
              >
                {Icon && <Icon size={13} className={active ? "text-white" : "text-[#6b7c99]"} />}
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>

        <div className="w-full sm:w-72">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Caută după oaspete, #BK sau cameră…"
          />
        </div>
      </div>

      {/* ── PARTEA DE JOS: LISTA DE RECENZII REPROIECTATĂ COMPLET ── */}
      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-64 rounded-2xl bg-white border border-[#e1e8f0] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#e1e8f0] p-12 text-center text-sm text-[#6b7c99] shadow-xs">
          Nu există recenzii care să corespundă filtrului selectat.
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
            {paged.slice.map((r) => {
              const cleanRoomTitle =
                !r.room_title || /^([a-zA-Z0-9])\1{5,}$/.test(r.room_title.trim())
                  ? "Cameră Hotel Radu"
                  : r.room_title;

              return (
                <div
                  key={r.id}
                  className={`rounded-2xl bg-white border p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${
                    r.is_visible
                      ? "border-[#e1e8f0]"
                      : "border-[#e1e8f0] bg-[#f8fafd]/60 opacity-80"
                  }`}
                >
                  <div className="space-y-4">
                    {/* Header: Profil Oaspete & Scor */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#0d2c5c] text-white font-['Outfit'] font-bold text-sm flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                          {getInitials(r.guest_name)}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-['Outfit'] font-bold text-[16px] text-[#0d2c5c] leading-tight">
                              {r.guest_name}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.14em] bg-[#e6f2ea] text-[#1f6b45] border border-[#1f6b45]/20">
                              <ShieldCheck size={11} />
                              Sejur #{(r.booking_code || "BK-VERIFICAT").replace(/^#/, "")}
                            </span>
                            {r.unit_number && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#f1f5f9] text-[#0d2c5c] border border-[#e1e8f0]">
                                Cam. {r.unit_number}
                              </span>
                            )}
                            {!r.is_visible && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                                <EyeOff size={10} /> Ascunsă
                              </span>
                            )}
                          </div>

                          <div className="text-[12px] text-[#6b7c99] mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="font-medium text-[#4f6280] truncate max-w-[220px]">
                              {cleanRoomTitle}
                            </span>
                            <span>•</span>
                            <span>{dateFmt(r.created_at)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Scor & Insignă Sentiment */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <div className="flex items-center gap-1.5 bg-[#f8fafd] px-3 py-1 rounded-full border border-[#e1e8f0]">
                          <span className="font-['Outfit'] text-[15px] font-extrabold text-[#0d2c5c]">
                            {formatScore(r.rating_overall)}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < r.rating_overall
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        {r.ai_sentiment === "positive" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#e6f2ea] text-[#1f6b45] border border-[#1f6b45]/20">
                            <Smile size={11} /> Pozitiv ({Math.round((r.ai_confidence || 0.95) * 100)}%)
                          </span>
                        )}
                        {r.ai_sentiment === "neutral" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#f1f5f9] text-[#475569] border border-[#cbd5e1]">
                            <Meh size={11} /> Neutru ({Math.round((r.ai_confidence || 0.75) * 100)}%)
                          </span>
                        )}
                        {r.ai_sentiment === "negative" && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#fdf2f2] text-[#8c2f39] border border-[#fecaca]">
                            <Frown size={11} /> Atenție ({Math.round((r.ai_confidence || 0.88) * 100)}%)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Evaluări pe sub-criterii */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafd] border border-[#e1e8f0] text-[11px] text-[#4f6280]">
                        Curățenie: <strong className="text-[#0d2c5c] font-bold">{r.rating_cleanliness}/5</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafd] border border-[#e1e8f0] text-[11px] text-[#4f6280]">
                        Confort: <strong className="text-[#0d2c5c] font-bold">{r.rating_comfort}/5</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafd] border border-[#e1e8f0] text-[11px] text-[#4f6280]">
                        Personal: <strong className="text-[#0d2c5c] font-bold">{r.rating_service}/5</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafd] border border-[#e1e8f0] text-[11px] text-[#4f6280]">
                        Restaurant & Bar: <strong className="text-[#0d2c5c] font-bold">{r.rating_restaurant ?? 5}/5</strong>
                      </span>
                    </div>

                    {/* Cuvinte cheie / Aspecte extrase de AI */}
                    {r.ai_keywords && r.ai_keywords.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold text-[#6b7c99] uppercase tracking-wider inline-flex items-center gap-1 mr-0.5">
                          <Sparkles size={11} className="text-[#0d2c5c]" /> Aspecte remarcate:
                        </span>
                        {r.ai_keywords.map((kw, i) => (
                          <span
                            key={i}
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              kw.toLowerCase().includes("atenție") || kw.toLowerCase().includes("reclam")
                                ? "bg-[#fdf2f2] text-[#8c2f39] border border-[#fecaca]"
                                : "bg-[#eef2f7] text-[#0d2c5c] border border-[#d8e2ee]"
                            }`}
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Comentariul oaspetelui */}
                    <div className="rounded-xl bg-[#f8fafd] border border-[#eef2f7] p-4 text-[13.5px] text-[#2a3b52] leading-relaxed">
                      <p className="italic font-normal">„{r.comment}”</p>
                    </div>

                    {/* Răspuns oficial Hotel Radu */}
                    {r.admin_reply && (
                      <div className="rounded-xl bg-[#f0f4f9] border border-[#e1e8f0] p-4 flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#0d2c5c] text-white font-['Outfit'] font-bold text-[11px] flex items-center justify-center shrink-0 shadow-xs">
                          HR
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-bold text-[#0d2c5c]">
                              Răspuns oficial · Conducerea Hotel Radu
                            </span>
                            <span className="inline-flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-wider text-[#1f6b45] bg-[#e6f2ea] px-2 py-0.5 rounded-full border border-[#1f6b45]/20">
                              <CheckCircle2 size={10} /> Publicat
                            </span>
                          </div>
                          <p className="text-[12.5px] text-[#4f6280] leading-relaxed">{r.admin_reply}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bara de acțiuni din subsolul cardului */}
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#eef2f7]">
                    <button
                      onClick={() => {
                        setReplyTarget(r);
                        setReplyText(r.admin_reply || "");
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d2c5c] hover:bg-[#123a72] text-white text-[10.5px] font-semibold uppercase tracking-[0.14em] shadow-xs transition active:scale-[0.99] cursor-pointer"
                    >
                      <MessageSquareReply size={13} className="text-white" />
                      <span>{r.admin_reply ? "Editează răspunsul" : "Răspunde oficial"}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleVisible(r)}
                        className="px-3.5 py-1.5 rounded-full border border-[#e1e8f0] bg-white text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4f6280] hover:bg-[#f8fafd] hover:text-[#0d2c5c] inline-flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
                      >
                        {r.is_visible ? (
                          <>
                            <EyeOff size={12} /> <span>Ascunde</span>
                          </>
                        ) : (
                          <>
                            <Eye size={12} /> <span>Afișează</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(r)}
                        className="w-8 h-8 rounded-full border border-[#e1e8f0] text-[#6b7c99] hover:text-[#8c2f39] hover:bg-[#fdf2f2] hover:border-[#fecaca] inline-flex items-center justify-center transition cursor-pointer shadow-2xs"
                        title="Șterge recenzia"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white shadow-xs">
            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              perPage={paged.perPage}
              onPage={paged.setPage}
              onPerPageChange={paged.setPerPage}
            />
          </div>
        </div>
      )}

      {/* Modal Răspuns Oficial */}
      <Modal
        open={Boolean(replyTarget)}
        onClose={() => setReplyTarget(null)}
        title="Răspuns oficial Hotel Radu"
        subtitle={
          replyTarget
            ? `Răspunzi recenziei lăsate de ${replyTarget.guest_name} (${replyTarget.booking_code || "Sejur confirmat"})`
            : ""
        }
        footer={
          <>
            <GhostButton onClick={() => setReplyTarget(null)}>Anulează</GhostButton>
            <PrimaryButton disabled={savingReply} onClick={handleSaveReply}>
              {savingReply ? "Se salvează..." : "Publică răspunsul oficial"}
            </PrimaryButton>
          </>
        }
      >
        <Field label="Mesajul oficial al conducerii Hotel Radu">
          <Textarea
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Vă mulțumim din suflet pentru vizită și pentru cuvintele frumoase! Vă așteptăm cu drag și la următorul sejur la Hotel Radu..."
          />
        </Field>
      </Modal>
    </div>
  );
}
