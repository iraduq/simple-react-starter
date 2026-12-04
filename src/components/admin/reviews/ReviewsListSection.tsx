import React from "react";
import { ArrowUpDown, MessageSquare } from "lucide-react";
import { Card, Pagination, SearchInput } from "../ui";
import type {
  AdminReviewItem,
  ReviewFilterMode,
  ReviewSortMode,
} from "./reviewTypes";
import ReviewCard from "./ReviewCard";

export default function ReviewsListSection({
  reviews,
  filtered,
  pagedSlice,
  page,
  pages,
  total,
  perPage,
  loading,
  filterMode,
  sortMode,
  search,
  positiveCount,
  negativeCount,
  unrepliedCount,
  onFilterMode,
  onSortMode,
  onSearch,
  onPage,
  onPerPageChange,
  onReply,
  onToggleVisible,
  onDelete,
}: {
  reviews: AdminReviewItem[];
  filtered: AdminReviewItem[];
  pagedSlice: AdminReviewItem[];
  page: number;
  pages: number;
  total: number;
  perPage: number;
  loading: boolean;
  filterMode: ReviewFilterMode;
  sortMode: ReviewSortMode;
  search: string;
  positiveCount: number;
  negativeCount: number;
  unrepliedCount: number;
  onFilterMode: (mode: ReviewFilterMode) => void;
  onSortMode: (sort: ReviewSortMode) => void;
  onSearch: (q: string) => void;
  onPage: (p: number) => void;
  onPerPageChange: (n: number) => void;
  onReply: (r: AdminReviewItem) => void;
  onToggleVisible: (r: AdminReviewItem) => void;
  onDelete: (r: AdminReviewItem) => void;
}) {
  const filters: Array<{
    id: ReviewFilterMode;
    label: string;
    count: number;
    dot: string;
    activeCls: string;
    activeBadge: string;
  }> = [
    {
      id: "all",
      label: "Toate",
      count: reviews.length,
      dot: "bg-[#0d2c5c]",
      activeCls: "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs",
      activeBadge: "bg-white/20 text-white",
    },
    {
      id: "positive",
      label: "Pozitive",
      count: positiveCount,
      dot: "bg-emerald-500",
      activeCls: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
      activeBadge: "bg-white/20 text-white",
    },
    {
      id: "negative",
      label: "Reclamații",
      count: negativeCount,
      dot: "bg-rose-500",
      activeCls: "bg-rose-600 text-white border-rose-600 shadow-xs",
      activeBadge: "bg-white/20 text-white",
    },
    {
      id: "unreplied",
      label: "Fără răspuns",
      count: unrepliedCount,
      dot: "bg-indigo-500",
      activeCls: "bg-indigo-600 text-white border-indigo-600 shadow-xs",
      activeBadge: "bg-white/20 text-white",
    },
    {
      id: "replied",
      label: "Cu răspuns",
      count: Math.max(0, reviews.length - unrepliedCount),
      dot: "bg-sky-500",
      activeCls: "bg-sky-600 text-white border-sky-600 shadow-xs",
      activeBadge: "bg-white/20 text-white",
    },
  ];

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
              Recenziile oaspeților
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-extrabold text-indigo-700 tabular-nums">
              {filtered.length}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative inline-flex items-center">
              <ArrowUpDown size={13} className="pointer-events-none absolute left-3 text-slate-400" />
              <select
                aria-label="Sortează recenziile"
                value={sortMode}
                onChange={(e) => onSortMode(e.target.value as ReviewSortMode)}
                className="appearance-none rounded-xl border border-slate-200 bg-white pl-8 pr-7 py-2 text-[12px] font-bold text-slate-700 outline-none hover:border-slate-300 focus:border-[#0d2c5c] transition cursor-pointer"
              >
                <option value="newest">Cele mai recente</option>
                <option value="highest">Scor maxim</option>
                <option value="lowest">Scor minim</option>
              </select>
            </div>
            <div className="w-full sm:w-64">
              <SearchInput value={search} onChange={onSearch} placeholder="Caută oaspete, #BK, cameră..." />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => {
            const active = filterMode === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterMode(f.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-[12px] font-bold transition-all cursor-pointer ${
                  active
                    ? f.activeCls
                    : "bg-white text-slate-600 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white" : f.dot}`} />
                <span>{f.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-extrabold tabular-nums ${
                    active ? f.activeBadge : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-[430px] rounded-2xl bg-slate-50 border border-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 p-12 text-center">
          <MessageSquare size={26} className="mx-auto text-slate-300" />
          <p className="mt-2.5 text-[13.5px] font-bold text-slate-600">
            Nu există recenzii care să corespundă filtrului selectat.
          </p>
          <p className="mt-1 text-[12px] text-slate-400">
            Încearcă un alt filtru sau șterge termenul de căutare.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {pagedSlice.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                onReply={onReply}
                onToggleVisible={onToggleVisible}
                onDelete={onDelete}
              />
            ))}
          </div>

          <Pagination
            page={page}
            pages={pages}
            total={total}
            perPage={perPage}
            onPage={onPage}
            onPerPageChange={onPerPageChange}
          />
        </div>
      )}
    </Card>
  );
}
