import React from "react";
import { Card, EmptyState, Pagination, SearchInput, TableSkeleton, usePaged } from "../ui";
import {
  formatReadableDate,
  type BreakfastItem,
  type BreakfastModeFilter,
  type BreakfastStatusFilter,
  type BreakfastSummary,
} from "./breakfastTypes";
import BreakfastTableRow from "./BreakfastTableRow";

export default function BreakfastTableCard({
  items,
  loading,
  summary,
  selectedDate,
  statusFilter,
  modeFilter,
  search,
  busyKey,
  onStatusFilter,
  onModeFilter,
  onSearch,
  onStatusUpdate,
  onOpenNotes,
}: {
  items: BreakfastItem[];
  loading: boolean;
  summary?: BreakfastSummary;
  selectedDate: string;
  statusFilter: BreakfastStatusFilter;
  modeFilter: BreakfastModeFilter;
  search: string;
  busyKey: string | null;
  onStatusFilter: (f: BreakfastStatusFilter) => void;
  onModeFilter: (m: BreakfastModeFilter) => void;
  onSearch: (q: string) => void;
  onStatusUpdate: (item: BreakfastItem, next: "pending" | "preparing" | "served") => void;
  onOpenNotes: (item: BreakfastItem) => void;
}) {
  const paged = usePaged(items, 10);

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
            Plan zilnic mic dejun ({items.length})
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: `Toate (${summary?.total_tasks ?? 0})` },
                { key: "pending", label: `De pregătit (${summary?.pending_count ?? 0})` },
                { key: "preparing", label: `În preparare (${summary?.preparing_count ?? 0})` },
                { key: "served", label: `Servite (${summary?.served_count ?? 0})` },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => onStatusFilter(f.key)}
                className={`px-3 py-1.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                  statusFilter === f.key
                    ? "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/25"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: "Toate zonele" },
                { key: "buffet", label: "Bufet" },
                { key: "in_room", label: "În cameră" },
              ] as const
            ).map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => onModeFilter(m.key)}
                className={`px-3 py-1.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider border transition cursor-pointer ${
                  modeFilter === m.key
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="w-full sm:w-64">
            <SearchInput value={search} onChange={onSearch} placeholder="Caută cameră, oaspete, cod..." />
          </div>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : items.length === 0 ? (
        <div className="py-6">
          <EmptyState
            title="Niciun mic dejun programat pentru criteriile alese"
            hint={
              summary && summary.arriving_today_count > 0
                ? `Pentru ${formatReadableDate(selectedDate)} nu sunt servicii restante, însă ${summary.arriving_today_count} camere sosesc azi și vor servi micul dejun mâine dimineață.`
                : "Rezervările cu plan tarifar «Mic dejun inclus», suplimentele cumpărate pe folio și recompensele VIP apar automat aici."
            }
          />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3.5">Cameră și sejur</th>
                  <th className="py-3 px-3.5">Oaspete</th>
                  <th className="py-3 px-3.5 text-[#003580]">Pachet și sursă</th>
                  <th className="py-3 px-3.5 text-[#c69a3f]">Porții</th>
                  <th className="py-3 px-3.5">Observații și alergii</th>
                  <th className="py-3 px-3.5 text-[#1f6b45]">Status</th>
                  <th className="py-3 px-3.5 text-right">Acțiuni zilnice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {paged.slice.map((item) => (
                  <BreakfastTableRow
                    key={item.item_key}
                    item={item}
                    isBusy={busyKey === item.item_key}
                    onStatusUpdate={onStatusUpdate}
                    onOpenNotes={onOpenNotes}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              perPage={paged.perPage}
              onPage={paged.setPage}
              onPerPageChange={paged.setPerPage}
            />
          </div>
        </>
      )}
    </Card>
  );
}
