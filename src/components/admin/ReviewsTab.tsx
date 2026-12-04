import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import { LiveSyncBadge, useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { SectionHeader, usePaged } from "./ui";
import type {
  AdminReviewItem,
  ReviewAnalyticsData,
  ReviewFilterMode,
  ReviewSortMode,
} from "./reviews/reviewTypes";
import ReviewsOverviewSection from "./reviews/ReviewsOverviewSection";
import ReviewsListSection from "./reviews/ReviewsListSection";
import ReviewReplyModal from "./reviews/ReviewReplyModal";

export type { AdminReviewItem, ReviewAnalyticsData } from "./reviews/reviewTypes";

export default function ReviewsTab() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [analytics, setAnalytics] = useState<ReviewAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<ReviewFilterMode>("all");
  const [sortMode, setSortMode] = useState<ReviewSortMode>("newest");
  const [search, setSearch] = useState("");

  const [replyTarget, setReplyTarget] = useState<AdminReviewItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [savingReply, setSavingReply] = useState(false);

  const loadData = useCallback(async (silent = false) => {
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
  }, [toast]);

  useEffect(() => { void loadData(); }, [loadData]);

  const { isSyncing, connectionStatus } = useAdminLiveSync({
    topic: "all",
    onSync: () => loadData(true),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = reviews.filter((r) => {
      if (filterMode === "unreplied" && r.admin_reply) return false;
      if (filterMode === "replied" && !r.admin_reply) return false;
      if (filterMode === "positive" && r.ai_sentiment !== "positive") return false;
      if (filterMode === "negative" && r.ai_sentiment !== "negative") return false;
      if (!q) return true;
      return (
        r.guest_name.toLowerCase().includes(q) ||
        r.room_title.toLowerCase().includes(q) ||
        (r.booking_code || "").toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      );
    });
    if (sortMode === "highest") return [...list].sort((a, b) => Number(b.rating_overall) - Number(a.rating_overall));
    if (sortMode === "lowest") return [...list].sort((a, b) => Number(a.rating_overall) - Number(b.rating_overall));
    return list;
  }, [reviews, filterMode, sortMode, search]);

  const paged = usePaged(filtered, 6);
  const { setPage } = paged;

  useEffect(() => { setPage(1); }, [filterMode, sortMode, search, setPage]);

  const stats = useMemo(() => {
    const count = reviews.length;
    const avg = count > 0 ? reviews.reduce((a, r) => a + Number(r.rating_overall || 5), 0) / count : 5;
    const unreplied = reviews.filter((r) => !r.admin_reply).length;
    const positiveCount = reviews.filter((r) => r.ai_sentiment === "positive").length;
    const neutralCount = reviews.filter((r) => r.ai_sentiment === "neutral").length;
    const negativeCount = reviews.filter((r) => r.ai_sentiment === "negative").length;
    return { count, avg, unreplied, positiveCount, neutralCount, negativeCount };
  }, [reviews]);

  const overallScore = analytics?.overall_score ?? stats.avg;
  const posPct = analytics?.sentiment_distribution?.positive_pct ?? (stats.count > 0 ? Math.round((stats.positiveCount / stats.count) * 100) : 100);
  const neuPct = analytics?.sentiment_distribution?.neutral_pct ?? (stats.count > 0 ? Math.round((stats.neutralCount / stats.count) * 100) : 0);
  const negPct = analytics?.sentiment_distribution?.negative_pct ?? (stats.count > 0 ? Math.round((stats.negativeCount / stats.count) * 100) : 0);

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
      toast(updated.is_visible ? "Recenzia este acum vizibilă pe pagina camerei." : "Recenzia a fost ascunsă.", "info");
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
        action={<LiveSyncBadge isSyncing={isSyncing} status={connectionStatus} />}
      />

      <ReviewsOverviewSection
        overallScore={overallScore}
        totalCount={stats.count}
        unrepliedCount={stats.unreplied}
        negativeCount={stats.negativeCount}
        posPct={posPct}
        neuPct={neuPct}
        negPct={negPct}
        analytics={analytics}
        activeFilter={filterMode}
        onSelectFilter={setFilterMode}
      />

      <ReviewsListSection
        reviews={reviews}
        filtered={filtered}
        pagedSlice={paged.slice}
        page={paged.page}
        pages={paged.pages}
        total={paged.total}
        perPage={paged.perPage}
        loading={loading}
        filterMode={filterMode}
        sortMode={sortMode}
        search={search}
        positiveCount={stats.positiveCount}
        negativeCount={stats.negativeCount}
        unrepliedCount={stats.unreplied}
        onFilterMode={setFilterMode}
        onSortMode={setSortMode}
        onSearch={setSearch}
        onPage={paged.setPage}
        onPerPageChange={paged.setPerPage}
        onReply={(r) => { setReplyTarget(r); setReplyText(r.admin_reply || ""); }}
        onToggleVisible={(r) => void handleToggleVisible(r)}
        onDelete={(r) => void handleDelete(r)}
      />

      <ReviewReplyModal
        target={replyTarget}
        replyText={replyText}
        saving={savingReply}
        onChangeText={setReplyText}
        onClose={() => setReplyTarget(null)}
        onSave={() => void handleSaveReply()}
      />
    </div>
  );
}
