import { AlertTriangle, DoorOpen, Plus } from "lucide-react";
import type { AdminUser, Room, RoomBooking, RoomUnit } from "../../../lib/admin";
import { Card, TableSkeleton } from "../ui";
import { isOngoing, roomLabel } from "./unitsHelpers";
import type { UnitFilterKey } from "./UnitsKpiRow";
import UnitRow from "./UnitRow";
import UnitDetail from "./UnitDetail";
import BookingRow from "./BookingRow";
import AssignUnitDropdown from "./AssignUnitDropdown";

export default function UnitsWorkspaceCard({
  selectedRoom,
  units,
  unitsLoading,
  activeBookings,
  bookingsByUnit,
  bookingsLoading,
  unassigned,
  users,
  kpis,
  unitFilter,
  onUnitFilter,
  unitNumber,
  onUnitNumberChange,
  adding,
  onAddUnit,
  openUnit,
  onToggleUnit,
  onChangeStatus,
  onEditUnit,
  onDeleteUnit,
  onCopy,
  onAssignUnit,
  onCancelBooking,
}: {
  selectedRoom: Room | null;
  units: RoomUnit[];
  unitsLoading: boolean;
  activeBookings: RoomBooking[];
  bookingsByUnit: Map<string, RoomBooking[]>;
  bookingsLoading: boolean;
  unassigned: RoomBooking[];
  users: AdminUser[];
  kpis: { total: number; free: number; occupied: number; cleaning: number; maintenance: number };
  unitFilter: UnitFilterKey;
  onUnitFilter: (f: UnitFilterKey) => void;
  unitNumber: string;
  onUnitNumberChange: (v: string) => void;
  adding: boolean;
  onAddUnit: () => void;
  openUnit: string | null;
  onToggleUnit: (uid: string | null) => void;
  onChangeStatus: (u: RoomUnit, status: string) => void;
  onEditUnit: (u: RoomUnit, i: number) => void;
  onDeleteUnit: (u: RoomUnit, i: number) => void;
  onCopy: (text: string, label: string) => void;
  onAssignUnit: (bookingId: string, unitId: string | null) => void;
  onCancelBooking: (bookingId: string) => void;
}) {
  const filterTabs: Array<{ id: UnitFilterKey; label: string; count: number; dot: string; activeCls: string }> = [
    { id: "all", label: "Toate", count: kpis.total, dot: "bg-[#0d2c5c]", activeCls: "bg-[#0d2c5c] text-white border-[#0d2c5c]" },
    { id: "free", label: "Libere", count: kpis.free, dot: "bg-emerald-500", activeCls: "bg-emerald-600 text-white border-emerald-600" },
    { id: "occupied", label: "Ocupate", count: kpis.occupied, dot: "bg-indigo-500", activeCls: "bg-indigo-600 text-white border-indigo-600" },
    { id: "cleaning", label: "Curățenie", count: kpis.cleaning, dot: "bg-orange-500", activeCls: "bg-orange-500 text-white border-orange-500" },
    { id: "maintenance", label: "Mentenanță", count: kpis.maintenance, dot: "bg-rose-500", activeCls: "bg-rose-600 text-white border-rose-600" },
  ];

  const visibleUnits = units.filter((u) => {
    const s = u.status || "active";
    const busy = (bookingsByUnit.get(String(u.id)) || []).some(isOngoing);
    if (unitFilter === "free") return s !== "cleaning" && s !== "maintenance" && !busy;
    if (unitFilter === "occupied") return busy;
    if (unitFilter === "cleaning") return s === "cleaning";
    if (unitFilter === "maintenance") return s === "maintenance";
    return true;
  });

  return (
    <div className="space-y-5 min-w-0">
      <Card className="p-5 sm:p-6 space-y-5">
        {/* Clean White Header + Add Unit Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 border border-slate-200/70 text-[#0d2c5c]">
              <DoorOpen size={20} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-slate-900 leading-tight truncate">
                  {selectedRoom ? roomLabel(selectedRoom) : "—"}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-extrabold text-indigo-700 tabular-nums">
                  {units.length} {units.length === 1 ? "unitate" : "unități"}
                </span>
              </div>
              <p className="text-[12px] text-slate-500 mt-0.5">
                {activeBookings.length} rezervări active
                {unassigned.length > 0 && (
                  <span className="ml-1.5 font-bold text-orange-600">· {unassigned.length} fără unitate atribuită</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex w-full xl:w-auto gap-2">
            <input
              value={unitNumber}
              onChange={(e) => onUnitNumberChange(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") onAddUnit(); }}
              placeholder="Număr nou — ex: 204"
              className="flex-1 xl:w-48 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#0d2c5c] transition"
            />
            <button
              type="button"
              disabled={adding || !unitNumber.trim()}
              onClick={onAddUnit}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0d2c5c] hover:bg-[#133b78] px-4 py-2 text-[11.5px] font-extrabold text-white shadow-xs transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Plus size={14} />
              {adding ? "Se adaugă..." : "Adaugă unitate"}
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((f) => {
            const active = unitFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onUnitFilter(f.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-bold transition cursor-pointer ${
                  active ? `${f.activeCls} shadow-xs` : "bg-white text-slate-600 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-white" : f.dot}`} />
                <span>{f.label}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-extrabold tabular-nums ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Unit List */}
        <div className="space-y-3">
          {unitsLoading ? (
            <TableSkeleton />
          ) : visibleUnits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-12 text-center">
              <DoorOpen size={28} className="mx-auto mb-2 text-slate-300" />
              <p className="text-[13px] font-bold text-slate-600">
                {units.length === 0 ? "Nicio unitate fizică configurată pentru această cameră." : "Nicio unitate nu corespunde filtrului ales."}
              </p>
              <p className="text-[12px] text-slate-400 mt-0.5">
                {units.length === 0 ? "Adaugă primul număr de cameră din câmpul de sus." : "Selectează «Toate» pentru a vedea toate unitățile."}
              </p>
            </div>
          ) : (
            visibleUnits.map((u, i) => {
              const uid = String(u.id);
              const ub = bookingsByUnit.get(uid) || [];
              const expanded = openUnit === uid;
              return (
                <UnitRow
                  key={uid}
                  unit={u}
                  index={i}
                  bookings={ub}
                  expanded={expanded}
                  onToggle={() => onToggleUnit(expanded ? null : uid)}
                  onStatus={(s) => onChangeStatus(u, s)}
                  onEdit={() => onEditUnit(u, i)}
                  onDelete={() => onDeleteUnit(u, i)}
                >
                  <UnitDetail
                    embedded
                    unit={u}
                    index={i}
                    bookings={ub}
                    users={users}
                    loading={bookingsLoading}
                    onCopy={onCopy}
                    onUnassign={(id) => onAssignUnit(id, null)}
                    onCancelBooking={onCancelBooking}
                    onClose={() => onToggleUnit(null)}
                  />
                </UnitRow>
              );
            })
          )}
        </div>
      </Card>

      {unassigned.length > 0 && (
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <span className="w-10 h-10 rounded-xl border border-orange-200/80 bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900">
                Rezervări fără unitate atribuită ({unassigned.length})
              </h3>
              <p className="text-[12px] text-slate-500">Atribuie fiecărei rezervări o cameră fizică liberă pe perioada sejurului.</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {unassigned.map((b) => (
              <BookingRow
                key={b.id}
                booking={b}
                users={users}
                onCopy={onCopy}
                accent="amber"
                actions={
                  <AssignUnitDropdown
                    booking={b}
                    units={units}
                    bookingsByUnit={bookingsByUnit}
                    onAssign={(unitId) => onAssignUnit(String(b.id), unitId)}
                    onCancelBooking={() => onCancelBooking(String(b.id))}
                  />
                }
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
