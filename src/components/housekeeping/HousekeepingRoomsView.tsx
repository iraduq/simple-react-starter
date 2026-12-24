import { useState } from "react";
import {
  LayoutGrid,
  CheckCircle2,
  BrushCleaning,
  SearchCode,
  Wrench,
  RefreshCw,
  Loader2,
  PackagePlus,
  AlertTriangle,
} from "lucide-react";
import { Button, Card, EmptyState, Pagination, SectionHeader, Skeleton } from "../admin/ui";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import {
  unitId,
  roomTitle,
  unitNumber,
  extractFloor,
  normalizedCleanState,
  stateMeta,
} from "../../types/housekeeping";
import Kpi from "./HousekeepingKpi";
import HousekeepingSummaryRow from "./HousekeepingSummaryRow";
import HousekeepingFilters, { type HousekeepingViewMode } from "./HousekeepingFilters";
import HousekeepingCard from "./HousekeepingCard";
import { HOUSEKEEPING_ACTIONS, formatCleanedTime, sanitizeRoomTitle } from "./housekeepingHelpers";

interface HousekeepingRoomsViewProps {
  roleCopy: { eyebrow: string; heading: string; badge: string };
  loading: boolean;
  units: HousekeepingUnit[];
  counts: {
    all: number;
    clean: number;
    dirty: number;
    inspecting: number;
    maintenance: number;
    checkoutToday: number;
    openTickets: number;
  };
  floors: number[];
  filter: string;
  setFilter: (f: string) => void;
  search: string;
  setSearch: (s: string) => void;
  floorFilter: number | "all";
  setFloorFilter: (fl: number | "all") => void;
  filtered: HousekeepingUnit[];
  paged: {
    slice: HousekeepingUnit[];
    page: number;
    pages: number;
    total: number;
    perPage: number;
    setPage: (p: number) => void;
    setPerPage?: (size: number) => void;
  };
  updatingId: string | null;
  syncingToday?: boolean;
  onSyncToday?: () => void;
  handleStatusChange: (
    u: HousekeepingUnit,
    payload: { status: "active" | "cleaning" | "maintenance"; clean_status?: "clean" | "dirty" | "inspecting" },
    successText: string,
  ) => Promise<void>;
  onOpenMaintenanceModal: (u: HousekeepingUnit) => void;
  onOpenLostFoundModal: (u: HousekeepingUnit) => void;
}

const LIST_STATUS_PILL: Record<string, { pill: string; dot: string }> = {
  clean: { pill: "bg-emerald-50/85 text-emerald-700 border-emerald-200/75", dot: "bg-emerald-500" },
  dirty: { pill: "bg-amber-50/90 text-amber-800 border-amber-200/80", dot: "bg-amber-500" },
  inspecting: { pill: "bg-sky-50/90 text-[#0369a1] border-sky-200/80", dot: "bg-[#0284c7]" },
  maintenance: { pill: "bg-rose-50/90 text-rose-700 border-rose-200/80", dot: "bg-rose-500" },
};

export default function HousekeepingRoomsView({
  roleCopy,
  loading,
  units,
  counts,
  floors,
  filter,
  setFilter,
  search,
  setSearch,
  floorFilter,
  setFloorFilter,
  filtered,
  paged,
  updatingId,
  syncingToday = false,
  onSyncToday,
  handleStatusChange,
  onOpenMaintenanceModal,
  onOpenLostFoundModal,
}: HousekeepingRoomsViewProps) {
  const [viewMode, setViewMode] = useState<HousekeepingViewMode>("cards");

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow={roleCopy.eyebrow}
        title={roleCopy.heading}
        description="Automatizare zilnică la 06:00 și la fiecare check-out (turn-over, eliberări și refresh zilnic), ordonate după prioritate."
        action={
          onSyncToday ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={syncingToday}
              onClick={onSyncToday}
              title="Verifică rezervările de azi și marchează automat camerele de curățat (fără a afecta camerele deja curățate azi)"
            >
              {syncingToday ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              Sincronizează planul de azi
            </Button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 items-stretch auto-rows-fr">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[120px] rounded-2xl" />)
        ) : (
          <>
            <Kpi
              icon={LayoutGrid}
              label="Total camere"
              value={String(counts.all)}
              hint={`${floors.length} etaje monitorizate`}
              tone="navy"
              active={filter === "all"}
              onClick={() => setFilter("all")}
            />
            <Kpi
              icon={CheckCircle2}
              label="Curate"
              value={String(counts.clean)}
              hint="Disponibile check-in"
              tone="emerald"
              active={filter === "clean"}
              onClick={() => setFilter(filter === "clean" ? "all" : "clean")}
            />
            <Kpi
              icon={BrushCleaning}
              label="De curățat"
              value={String(counts.dirty)}
              hint={counts.checkoutToday > 0 ? `${counts.checkoutToday} check-out azi` : "În așteptare"}
              tone="orange"
              active={filter === "dirty"}
              onClick={() => setFilter(filter === "dirty" ? "all" : "dirty")}
            />
            <Kpi
              icon={SearchCode}
              label="În inspecție"
              value={String(counts.inspecting)}
              hint="Verificare calitate"
              tone="indigo"
              active={filter === "inspecting"}
              onClick={() => setFilter(filter === "inspecting" ? "all" : "inspecting")}
            />
            <Kpi
              icon={Wrench}
              label="Mentenanță"
              value={String(counts.maintenance)}
              hint={counts.openTickets > 0 ? `${counts.openTickets} tichete active` : "Fără defecțiuni"}
              tone="rose"
              active={filter === "maintenance"}
              onClick={() => setFilter(filter === "maintenance" ? "all" : "maintenance")}
            />
          </>
        )}
      </div>

      {!loading && (
        <HousekeepingSummaryRow
          units={units}
          counts={counts}
          floors={floors}
          floorFilter={floorFilter}
          onSelectFloor={setFloorFilter}
        />
      )}

      <Card className="p-5 sm:p-6">
        <HousekeepingFilters
          counts={counts}
          filteredCount={filtered.length}
          filter={filter}
          setFilter={setFilter}
          search={search}
          setSearch={setSearch}
          floors={floors}
          floorFilter={floorFilter}
          setFloorFilter={setFloorFilter}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[228px] rounded-[20px]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dce6f2] bg-[#f8fbff] p-8">
            <EmptyState title="Nicio cameră găsită" hint="Modifică filtrul de etaj, status sau căutarea." />
          </div>
        ) : (
          <div className="space-y-5">
            {viewMode === "cards" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 items-stretch auto-rows-fr">
                {paged.slice.map((u, i) => (
                  <HousekeepingCard
                    key={unitId(u) || `${roomTitle(u)}-${unitNumber(u)}`}
                    unit={u}
                    index={i}
                    updating={updatingId === unitId(u)}
                    onStatusChange={handleStatusChange}
                    onReportMaintenance={() => onOpenMaintenanceModal(u)}
                    onReportLostFound={() => onOpenLostFoundModal(u)}
                  />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#dce6f2] bg-white">
                <table className="w-full min-w-[740px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#e6eef8] bg-[#f4f8fd] text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      <th className="py-3 pl-4 pr-3">Cameră</th>
                      <th className="py-3 px-3">Stare</th>
                      <th className="py-3 px-3">Ocupare</th>
                      <th className="py-3 px-3">Schimbă rapid</th>
                      <th className="py-3 pl-3 pr-4 text-right">Raportare</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef3f9] text-[12.5px]">
                    {paged.slice.map((u) => {
                      const uid = unitId(u);
                      const cleanState = normalizedCleanState(u);
                      const meta = stateMeta(cleanState);
                      const pillStyle = LIST_STATUS_PILL[cleanState] ?? LIST_STATUS_PILL.dirty;
                      const floor = extractFloor(u);
                      const title = sanitizeRoomTitle(roomTitle(u));
                      const occ = u.occupancy_state || "vacant";
                      const isUpdating = updatingId === uid;
                      const cleanedLabel = cleanState === "clean" ? formatCleanedTime(u.last_cleaned_at) : null;
                      const ticketsCount = u.open_tickets_count || 0;

                      return (
                        <tr
                          key={uid || `${title}-${unitNumber(u)}`}
                          className="hover:bg-[#f8fbff] transition-colors"
                        >
                          <td className="py-3 pl-4 pr-3">
                            <div className="flex items-center gap-3">
                              <span className="inline-flex h-9 min-w-[44px] items-center justify-center rounded-xl border border-[#dce6f2] bg-[#f4f8fd] font-mono text-[13px] font-bold text-[#133466]">
                                {unitNumber(u)}
                              </span>
                              <div className="min-w-0">
                                <div className="font-bold text-[#133466] truncate max-w-[200px]" title={title}>
                                  {title}
                                </div>
                                <div className="text-[11px] text-slate-400">Etajul {floor}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${pillStyle.pill}`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full ${pillStyle.dot}`} />
                                {meta.label}
                              </span>
                              {ticketsCount > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10.5px] font-semibold text-rose-700">
                                  <AlertTriangle size={10} /> {ticketsCount}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div className="font-medium text-slate-600">
                              {occ === "checkout_today"
                                ? "Check-out azi"
                                : occ === "checkin_today"
                                  ? "Sosire azi"
                                  : occ === "occupied"
                                    ? u.guest_name || "Ocupată"
                                    : "Liberă"}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                              {u.notes || cleanedLabel || "Disponibilă"}
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div className="inline-flex items-center gap-1 rounded-xl bg-[#f4f8fd] p-1 border border-[#e3ecf7]">
                              {HOUSEKEEPING_ACTIONS.map((a) => {
                                const Icon = a.icon;
                                const active = cleanState === a.state;
                                return (
                                  <button
                                    key={a.state}
                                    type="button"
                                    disabled={isUpdating}
                                    title={a.label}
                                    aria-label={`${a.label} pentru camera ${unitNumber(u)}`}
                                    onClick={() => handleStatusChange(u, a.payload, a.success)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition border-none cursor-pointer disabled:opacity-50 ${
                                      active
                                        ? "bg-white text-[#133466] shadow-xs ring-1 ring-[#d3e1f1]"
                                        : "bg-transparent text-slate-500 hover:text-[#133466] hover:bg-white/70"
                                    }`}
                                  >
                                    <Icon size={12} className={active ? a.activeIcon : "text-slate-400"} />
                                    <span className="hidden 2xl:inline">{a.shortLabel}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </td>

                          <td className="py-3 pl-3 pr-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onOpenMaintenanceModal(u)}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700 bg-transparent border-none transition cursor-pointer"
                              >
                                <Wrench size={12} className="text-rose-400" />
                                <span>Defecțiune</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenLostFoundModal(u)}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-semibold text-slate-500 hover:bg-[#eef5fc] hover:text-[#0369a1] bg-transparent border-none transition cursor-pointer"
                              >
                                <PackagePlus size={12} className="text-[#0284c7]" />
                                <span>Obiect</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <Pagination
              page={paged.page}
              pages={paged.pages}
              total={paged.total}
              perPage={paged.perPage}
              onPage={paged.setPage}
              onPerPageChange={paged.setPerPage}
              perPageOptions={[6, 12, 24, 48]}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
