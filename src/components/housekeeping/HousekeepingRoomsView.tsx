import { RefreshCw, LayoutGrid, CheckCircle2, BrushCleaning, SearchCode, Wrench } from "lucide-react";
import { Card, EmptyState, Pagination, SectionHeader, Skeleton } from "../admin/ui";
import { LiveSyncBadge } from "../../context/AdminLiveSyncContext";
import type { HousekeepingUnit } from "../../services/housekeepingService";
import { unitId, roomTitle, unitNumber } from "../../types/housekeeping";
import Kpi from "./HousekeepingKpi";
import HousekeepingSummaryRow from "./HousekeepingSummaryRow";
import HousekeepingFilters from "./HousekeepingFilters";
import HousekeepingCard from "./HousekeepingCard";

interface HousekeepingRoomsViewProps {
  roleCopy: { eyebrow: string; heading: string; badge: string };
  isSyncing: boolean;
  connectionStatus: any;
  loadUnits: (silent?: boolean) => Promise<void>;
  refreshing: boolean;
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
  handleStatusChange: (
    u: HousekeepingUnit,
    payload: { status: "active" | "cleaning" | "maintenance"; clean_status?: "clean" | "dirty" | "inspecting" },
    successText: string
  ) => Promise<void>;
  onOpenMaintenanceModal: (u: HousekeepingUnit) => void;
  onOpenLostFoundModal: (u: HousekeepingUnit) => void;
}

export default function HousekeepingRoomsView({
  roleCopy,
  isSyncing,
  connectionStatus,
  loadUnits,
  refreshing,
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
  handleStatusChange,
  onOpenMaintenanceModal,
  onOpenLostFoundModal,
}: HousekeepingRoomsViewProps) {
  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow={roleCopy.eyebrow}
        title={roleCopy.heading}
        description="Monitorizează starea igienizării, prioritățile de check-out de azi, inspecția camerelor și raportează instant defecțiuni."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <LiveSyncBadge isSyncing={isSyncing} status={connectionStatus} />
            <button
              type="button"
              onClick={() => void loadUnits(false)}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-[11.5px] font-extrabold text-slate-700 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={refreshing ? "animate-spin" : ""} />
              Reîmprospătează
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[120px] rounded-2xl" />)
        ) : (
          <>
            <Kpi icon={LayoutGrid} label="Total camere" value={String(counts.all)} hint={`${floors.length} etaje monitorizate`} tone="navy" active={filter === "all"} onClick={() => setFilter("all")} />
            <Kpi icon={CheckCircle2} label="Curate" value={String(counts.clean)} hint="Disponibile check-in" tone="emerald" active={filter === "clean"} onClick={() => setFilter(filter === "clean" ? "all" : "clean")} />
            <Kpi icon={BrushCleaning} label="De curățat" value={String(counts.dirty)} hint={counts.checkoutToday > 0 ? `${counts.checkoutToday} check-out azi` : "În așteptare"} tone="orange" active={filter === "dirty"} onClick={() => setFilter(filter === "dirty" ? "all" : "dirty")} />
            <Kpi icon={SearchCode} label="În inspecție" value={String(counts.inspecting)} hint="Verificare calitate" tone="indigo" active={filter === "inspecting"} onClick={() => setFilter(filter === "inspecting" ? "all" : "inspecting")} />
            <Kpi icon={Wrench} label="Mentenanță" value={String(counts.maintenance)} hint={counts.openTickets > 0 ? `${counts.openTickets} tichete active` : "Fără defecțiuni"} tone="rose" active={filter === "maintenance"} onClick={() => setFilter(filter === "maintenance" ? "all" : "maintenance")} />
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

      <Card className="p-6 sm:p-7">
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
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[316px] rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8">
            <EmptyState title="Nicio cameră găsită" hint="Modifică filtrul de etaj, status sau căutarea." />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
