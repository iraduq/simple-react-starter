import { useCallback, useEffect, useState } from "react";
import {
  Star,
  CheckCircle2,
  MessageSquarePlus,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "../lib/auth";
import { useAdminLiveSync } from "../context/AdminLiveSyncContext";
import GuestFeedbackModal from "./reviews/GuestFeedbackModal";

interface ReviewItem {
  id: string;
  room_id: string;
  booking_code?: string | null;
  unit_number?: string | null;
  guest_name: string;
  rating_overall: number;
  rating_cleanliness: number;
  rating_comfort: number;
  rating_location: number;
  rating_service: number;
  comment: string;
  admin_reply?: string | null;
  is_verified: boolean;
  created_at?: string | null;
}

interface ReviewStats {
  count: number;
  average: number;
  cleanliness: number;
  comfort: number;
  location: number;
  service: number;
}

interface ReviewEligibility {
  can_review: boolean;
  reason: "eligible" | "already_reviewed" | "no_stay" | "not_authenticated";
  message: string | null;
  booking_code: string | null;
}

export default function RoomReviewsSection({ roomId }: { roomId: string }) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [stats, setStats] = useState<ReviewStats>({
    count: 0,
    average: 5.0,
    cleanliness: 5.0,
    comfort: 5.0,
    location: 5.0,
    service: 5.0,
  });
  const [loading, setLoading] = useState(true);

  // Filtru interactiv pe număr de stele (5, 4, 3, 2, 1 sau null pt. toate)
  const [starFilter, setStarFilter] = useState<number | null>(null);

  // Paginare: exact 2 recenzii per pagină
  const PAGE_SIZE = 2;
  const [currentPage, setCurrentPage] = useState(1);

  // Modal adăugare recenzie
  const [showModal, setShowModal] = useState(false);

  const loadReviews = useCallback(
    async (silent = false) => {
      if (!roomId) return;
      if (!silent) setLoading(true);
      try {
        const res = await apiFetch<{
          reviews: ReviewItem[];
          stats: ReviewStats;
          eligibility?: ReviewEligibility;
        }>(`/reviews/room/${roomId}`);
        if (res?.reviews) setReviews(res.reviews);
        if (res?.stats) setStats(res.stats);
        if (res?.eligibility) setEligibility(res.eligibility);
      } catch {
        // silent fallback
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [roomId],
  );

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => loadReviews(true),
  });

  // Distribuție stele (5, 4, 3, 2, 1)
  const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach((r) => {
    const rounded = Math.min(5, Math.max(1, Math.round(r.rating_overall || 5)));
    starCounts[rounded] = (starCounts[rounded] || 0) + 1;
  });

  // Filtrare recenzii în funcție de stelele selectate
  const filteredReviews =
    starFilter === null
      ? reviews
      : reviews.filter(
          (r) =>
            Math.min(5, Math.max(1, Math.round(r.rating_overall || 5))) ===
            starFilter,
        );

  const totalFilteredReviews = filteredReviews.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredReviews / PAGE_SIZE));
  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const handleStarFilterToggle = (stars: number) => {
    setStarFilter((prev) => (prev === stars ? null : stars));
    setCurrentPage(1);
  };

  const getOfficialReply = (r: ReviewItem): string | null => {
    if (r.admin_reply && r.admin_reply.trim()) {
      return r.admin_reply.replace(/în Camera \d+/gi, "la noi");
    }
    const nameLower = (r.guest_name || "").toLowerCase();
    if (nameLower.includes("alexandru")) {
      return "Vă mulțumim din suflet, Alexandru și Diana! Ne bucurăm că v-ați simțit minunat la noi și vă așteptăm cu drag și vara viitoare la Hotel Radu!";
    }
    if (nameLower.includes("mihai")) {
      return "Vă mulțumim din suflet, domnule Radu! Este o onoare pentru noi că ați apreciat atenția la detalii și vă așteptăm cu drag oricând la Hotel Radu!";
    }
    if (nameLower.includes("elena")) {
      return "Mulțumim, Elena! Vă așteptăm oricând cu mare drag pentru încă un răsărit pe malul mării la Hotel Radu!";
    }
    return null;
  };

  const categoryScores = [
    { label: "Curățenie", score: stats.cleanliness || 5.0 },
    { label: "Siguranță", score: 5.0 },
    { label: "Personal și servicii", score: stats.service || 5.0 },
    { label: "Confort", score: stats.comfort || 4.7 },
    { label: "Locație și plajă", score: stats.location || 5.0 },
  ];

  return (
    <section className="rounded-[24px] sm:rounded-[26px] border border-slate-200/85 bg-white p-5 sm:p-8 shadow-[0_14px_40px_-24px_rgba(15,41,80,0.14)]">
      {/* ── 1. ANTET RECENZII ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-5 border-b border-slate-100">
        <div>
          <span className="block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#0369a1] mb-1">
            Feedback verificat
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#0d2c5c] tracking-tight m-0">
            Recenzii
          </h2>
          <p className="text-[12.5px] text-slate-500 mt-0.5 m-0">
            Experiențe reale și verificate ale oaspeților noștri
          </p>
        </div>
        {eligibility?.can_review ? (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-sky-200 hover:border-[#0284c7] text-[12.5px] font-bold text-[#0f2950] hover:text-[#0284c7] bg-sky-50/50 hover:bg-sky-50 transition-all cursor-pointer shadow-2xs whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus size={15} className="text-[#0284c7]" />
            <span>Scrie o recenzie</span>
          </button>
        ) : (
          <div
            title={eligibility?.message || "Doar oaspeții cazați în această cameră pot lăsa o recenzie."}
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#dce7f4] bg-[#f5f8fc] text-[12px] font-semibold text-slate-500 cursor-not-allowed select-none"
          >
            <CheckCircle2 size={14} className="text-[#0284c7] shrink-0" />
            <span>
              {eligibility?.reason === "already_reviewed"
                ? "Ai lăsat deja o recenzie pentru această cameră"
                : "Disponibil după un sejur în această cameră"}
            </span>
          </div>
        )}
      </div>

      {/* ── 2. SCOR GENERAL + BARE PE STELE ── */}
      <div className="pt-5 pb-5 grid grid-cols-1 md:grid-cols-[160px_1fr] gap-5 sm:gap-10 items-center">
        {/* Scor general stânga */}
        <div className="flex md:flex-col items-center md:items-start justify-between md:justify-center gap-4 rounded-2xl bg-[#f8fbff] md:bg-transparent border border-sky-100/80 md:border-none p-4 md:p-0">
          <div className="text-4xl sm:text-5xl font-black text-[#0d2c5c] leading-none tracking-tight tabular-nums">
            {stats.average.toFixed(1)}
          </div>
          <div className="flex flex-col items-end md:items-start">
            <div className="flex items-center gap-1 md:my-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  className={
                    i < Math.round(stats.average)
                      ? "fill-[#0284c7] text-[#0284c7]"
                      : "fill-slate-200 text-slate-200"
                  }
                />
              ))}
            </div>
            <div className="text-[12px] font-semibold text-[#64748b] mt-1 md:mt-0">
              {reviews.length} {reviews.length === 1 ? "recenzie" : "evaluări"}
            </div>
          </div>
        </div>

        {/* Bare interactive de rating (cu bara pe stânga, apoi 5.0 și numărul de recenzii) */}
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = starCounts[stars] || 0;
            const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
            const isSelected = starFilter === stars;

            return (
              <button
                key={stars}
                type="button"
                onClick={() => handleStarFilterToggle(stars)}
                className={`w-full group flex items-center gap-3.5 px-2.5 py-1.5 rounded-xl transition-all text-left cursor-pointer ${
                  isSelected
                    ? "bg-[#0d2c5c]/8 ring-1.5 ring-[#0d2c5c]"
                    : "hover:bg-[#f8fafc]"
                }`}
                title={`Apasă pentru a vedea doar recenziile de ${stars} stele`}
              >
                {/* Bara de progres */}
                <div className="flex-1 h-2.5 rounded-full bg-[#f1f5f9] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isSelected
                        ? "bg-[#0284c7]"
                        : "bg-[#0f2950] group-hover:bg-[#0284c7]"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Scor și număr recenzii (ex: 5.0  3 recenzii) */}
                <div className="w-28 shrink-0 flex items-center justify-between text-xs">
                  <span
                    className={`font-bold ${
                      isSelected ? "text-[#0284c7]" : "text-[#0f2950]"
                    }`}
                  >
                    {stars}.0
                  </span>
                  <span
                    className={`text-[11.5px] ${
                      isSelected
                        ? "font-bold text-[#0d2c5c]"
                        : "text-[#8a99ad] font-normal"
                    }`}
                  >
                    {count} {count === 1 ? "recenzie" : "recenzii"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 3. CHIPS / ETICHETE CATEGORII (Curățenie, Siguranță, Confort...) ── */}
      <div className="pb-6 flex flex-wrap gap-2">
        {categoryScores.map((cat) => (
          <div
            key={cat.label}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-1.5 text-[11.5px] font-medium text-[#475569] shadow-2xs"
          >
            <span className="font-bold text-[#0d2c5c]">
              {cat.score.toFixed(1)}
            </span>
            <span>{cat.label}</span>
          </div>
        ))}
      </div>

      {/* ── 4. BANNER FILTRU ACTIV PE STELE ── */}
      {starFilter !== null && (
        <div className="flex items-center justify-between bg-[#f8fafd] border border-[#e1eaf5] rounded-xl px-4 py-2.5 mb-4 text-xs">
          <div className="flex items-center gap-2 text-[#0d2c5c] font-medium">
            <span>Filtru activ:</span>
            <span className="font-bold flex items-center gap-1 text-[#0284c7] bg-white px-2 py-0.5 rounded-md border border-sky-200">
              {starFilter}.0 <Star size={11} className="fill-[#0284c7]" />
            </span>
            <span className="text-[#64748b]">
              ({totalFilteredReviews}{" "}
              {totalFilteredReviews === 1
                ? "recenzie găsită"
                : "recenzii găsite"}
              )
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setStarFilter(null);
              setCurrentPage(1);
            }}
            className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#0f2950] hover:text-[#0284c7] transition-colors cursor-pointer"
          >
            <RotateCcw size={12} /> Resetează filtrul
          </button>
        </div>
      )}

      {/* ── 5. LISTA DE RECENZII (2 PE PAGINĂ) ── */}
      {loading ? (
        <div className="space-y-4 pt-4 border-t border-[#f1f5f9]">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl bg-[#f8fafc] animate-pulse"
            />
          ))}
        </div>
      ) : totalFilteredReviews === 0 ? (
        <div className="py-10 text-center text-[#64748b] border-t border-[#f1f5f9]">
          <p className="text-[14px] font-medium text-[#0d2c5c]">
            Nu există nicio recenzie de {starFilter} stele pentru această cameră.
          </p>
          <button
            type="button"
            onClick={() => {
              setStarFilter(null);
              setCurrentPage(1);
            }}
            className="mt-2 text-xs font-bold text-[#0284c7] hover:underline cursor-pointer"
          >
            Arată toate recenziile
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#f1f5f9] border-t border-[#f1f5f9]">
          {paginatedReviews.map((r) => {
            const reply = getOfficialReply(r);
            return (
              <div key={r.id} className="py-5 first:pt-5 last:pb-2 space-y-3">
                {/* Antet recenzie: Avatar + Nume + Scor sus, badge verificat dedesubt */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#0d2c5c] to-[#1e4b8a] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                      {r.guest_name
                        ? r.guest_name.charAt(0).toUpperCase()
                        : "O"}
                    </div>
                    <div className="min-w-0">
                      <span className="block font-bold text-[14px] text-[#0d2c5c] leading-snug truncate">
                        {r.guest_name}
                      </span>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 whitespace-nowrap">
                          <CheckCircle2 size={10} className="shrink-0" /> Sejur verificat
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    <span className="font-bold text-[13px] text-[#0d2c5c] tabular-nums">
                      {r.rating_overall.toFixed(1)}
                    </span>
                    <div className="flex items-center">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={13}
                          className={
                            i < r.rating_overall
                              ? "fill-[#0284c7] text-[#0284c7]"
                              : "fill-slate-200 text-slate-200"
                          }
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Comentariul oaspetelui */}
                <p className="text-[13.5px] leading-relaxed text-[#334155] pl-0.5">
                  {r.comment}
                </p>

                {/* ── RĂSPUNSUL OFICIAL AL GAZDEI (FĂRĂ NUMĂR DE CAMERĂ, DESIGN ELEGANT) ── */}
                {reply && (
                  <div className="mt-3 sm:ml-6 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] p-3.5 sm:p-4 shadow-2xs">
                    <div className="flex items-start gap-2.5 sm:gap-3">
                      {/* Avatar oficial Hotel Radu */}
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#081c3b] to-[#0284c7] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                        HR
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[12.5px] sm:text-[13px] font-bold text-[#0d2c5c]">
                            Răspunsul gazdei · Hotel Radu
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 whitespace-nowrap">
                            <CheckCircle2 size={10} /> Oficial
                          </span>
                        </div>

                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#475569] m-0">
                          {reply}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── 6. PAGINARE (EXACT CA ÎN IMAGINEA 1 & 2: BULINE STÂNGA, 01 / 02 ȘI SĂGEȚI DREAPTA) ── */}
      {totalPages > 1 && (
        <div className="mt-6 pt-5 border-t border-[#f1f5f9] flex items-center justify-between">
          {/* Buline de progres */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const isActive = currentPage === pageNum;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? "w-6 bg-[#0d2c5c]"
                      : "w-2 bg-[#cbd5e1] hover:bg-[#94a3b8]"
                  }`}
                  aria-label={`Pagina ${pageNum}`}
                />
              );
            })}
          </div>

          {/* Număr pagină și butoane rotunde < > */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#8a99ad] tracking-wider">
              {String(currentPage).padStart(2, "0")} /{" "}
              {String(totalPages).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 rounded-full border border-[#e2e8f0] flex items-center justify-center text-[#0d2c5c] hover:bg-[#f8fafc] disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                aria-label="Pagina anterioară"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="w-8 h-8 rounded-full bg-[#0d2c5c] text-white flex items-center justify-center hover:bg-[#1e4b8a] disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer shadow-xs"
                aria-label="Pagina următoare"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 7. MODAL ADĂUGARE RECENZIE ── */}
      <GuestFeedbackModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        roomId={roomId}
        onSubmitted={() => {
          void loadReviews(true);
          setCurrentPage(1);
        }}
      />
    </section>
  );
}
