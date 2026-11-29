import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  DoorOpen,
  Search,
  BedDouble,
  LayoutGrid,
  CheckCircle2,
  UserCheck,
  BrushCleaning,
  Wrench,
  AlertTriangle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card, TableSkeleton, EmptyState, SectionHeader, PrimaryButton } from "./ui";
import { get, post, patch, del, list, errMsg, type Room, type RoomUnit, type RoomBooking, type AdminUser } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync, LiveSyncBadge } from "../../context/AdminLiveSyncContext";
import { roomLabel, statusLabel, unitIdOf, isOngoing, unitLabel } from "./units/unitsHelpers";
import UnitTile from "./units/UnitTile";
import UnitDetail from "./units/UnitDetail";
import EditUnitModal from "./units/EditUnitModal";
import AssignUnitDropdown from "./units/AssignUnitDropdown";
import BookingRow from "./units/BookingRow";

function Kpi({ icon: Icon, label, value, iconCls, valueCls, bar }: {
  icon: LucideIcon;
  label: string;
  value: number;
  iconCls: string;
  valueCls: string;
  bar: string;
}) {
  return (
    <Card className="relative overflow-hidden p-4">
      <span className={`absolute inset-x-0 top-0 h-1 ${bar}`} />
      <div className="flex items-center gap-3">
        <span className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconCls}`}>
          <Icon size={18} />
        </span>
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">{label}</span>
          <span className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[22px] font-extrabold leading-tight tabular-nums ${valueCls}`}>
            {value}
          </span>
        </div>
      </div>
    </Card>
  );
}

export default function UnitsTab() {
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | number | null>(null);
  const [units, setUnits] = useState<RoomUnit[]>([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [bookings, setBookings] = useState<RoomBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [unitNumber, setUnitNumber] = useState("");
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  const [openUnit, setOpenUnit] = useState<string | null>(null);
  const [editingUnit, setEditingUnit] = useState<{ unit: RoomUnit; index: number } | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const loadRoomsAndUsers = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [r, u] = await Promise.all([get<unknown>("/rooms"), get<unknown>("/users/admin/all").catch(() => [])]);
      const rs = list<Room>(r);
      setRooms(rs);
      setUsers(list<AdminUser>(u));
      if (rs.length) setSelectedId((prev) => prev ?? rs[0].id);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [toast]);

  const loadUnits = useCallback(async (roomId: string | number, silent = false) => {
    if (!silent) setUnitsLoading(true);
    try {
      const room = await get<Room>(`/rooms/${roomId}`);
      setUnits(room?.units || []);
    } catch (e) {
      toast(errMsg(e), "error");
      setUnits([]);
    } finally {
      if (!silent) setUnitsLoading(false);
    }
  }, [toast]);

  const loadBookings = useCallback(async (roomId: string | number, silent = false) => {
    if (!silent) setBookingsLoading(true);
    try {
      setBookings(list<RoomBooking>(await get<unknown>(`/rooms/${roomId}/bookings`)));
    } catch {
      setBookings([]);
    } finally {
      if (!silent) setBookingsLoading(false);
    }
  }, []);

  const { isSyncing, connectionStatus } = useAdminLiveSync({
    topic: "units",
    onSync: async () => {
      await loadRoomsAndUsers(true);
      if (selectedId) await Promise.all([loadUnits(selectedId, true), loadBookings(selectedId, true)]);
    },
  });

  useEffect(() => {
    void loadRoomsAndUsers();
  }, [loadRoomsAndUsers]);

  useEffect(() => {
    if (selectedId !== null) {
      setOpenUnit(null);
      void loadUnits(selectedId);
      void loadBookings(selectedId);
    }
  }, [selectedId, loadUnits, loadBookings]);

  useEffect(() => {
    if (openUnit && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [openUnit]);

  const reload = async () => {
    if (!selectedId) return;
    await Promise.all([loadUnits(selectedId, true), loadBookings(selectedId, true)]);
  };

  const selectedRoom = useMemo(() => rooms.find((r) => String(r.id) === String(selectedId)) || null, [rooms, selectedId]);

  const filteredRooms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rooms.filter((r) => roomLabel(r).toLowerCase().includes(q)) : rooms;
  }, [rooms, query]);

  const activeBookings = useMemo(() => bookings.filter((b) => b.status !== "cancelled"), [bookings]);

  const bookingsByUnit = useMemo(() => {
    const map = new Map<string, RoomBooking[]>();
    for (const b of activeBookings) {
      const key = unitIdOf(b) || "__unassigned__";
      map.set(key, [...(map.get(key) || []), b]);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => new Date(a.check_in || 0).getTime() - new Date(b.check_in || 0).getTime());
    }
    return map;
  }, [activeBookings]);

  const unassigned = bookingsByUnit.get("__unassigned__") || [];

  const kpis = useMemo(() => {
    let free = 0, occupied = 0, cleaning = 0, maintenance = 0;
    for (const u of units) {
      const s = u.status || "active";
      const busy = (bookingsByUnit.get(String(u.id)) || []).some(isOngoing);
      if (busy) occupied++;
      if (s === "cleaning") cleaning++;
      else if (s === "maintenance") maintenance++;
      else if (!busy) free++;
    }
    return { total: units.length, free, occupied, cleaning, maintenance };
  }, [units, bookingsByUnit]);

  const addUnit = async () => {
    if (!selectedId || !unitNumber.trim()) return;
    setAdding(true);
    try {
      await post(`/rooms/${selectedId}/units`, { unit_number: unitNumber.trim() });
      toast("Unitate adăugată.", "success");
      setUnitNumber("");
      await loadUnits(selectedId);
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setAdding(false);
    }
  };

  const changeStatus = async (u: RoomUnit, status: string) => {
    if (!selectedId) return;
    try {
      await patch(`/rooms/${selectedId}/units/${u.id}`, { status });
      toast(`Status actualizat: ${statusLabel(status)}.`, "success");
      await loadUnits(selectedId, true);
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const removeUnit = async (u: RoomUnit, i: number) => {
    if (!selectedId) return;
    if (!window.confirm(`Ștergi unitatea ${unitLabel(u, i)}? Acțiunea nu poate fi anulată.`)) return;
    try {
      await del(`/rooms/${selectedId}/units/${u.id}`);
      toast("Unitate ștearsă.", "success");
      if (openUnit === String(u.id)) setOpenUnit(null);
      await loadUnits(selectedId);
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const saveUnitEdits = async (u: RoomUnit, payload: { unitNumber: string; status: string }) => {
    if (!selectedId) return;
    try {
      const body: Record<string, unknown> = {};
      if (payload.unitNumber && payload.unitNumber !== u.unit_number) body.unit_number = payload.unitNumber;
      if (payload.status && payload.status !== (u.status || "active")) body.status = payload.status;
      if (Object.keys(body).length > 0) {
        await patch(`/rooms/${selectedId}/units/${u.id}`, body);
        toast("Unitate actualizată.", "success");
        await loadUnits(selectedId);
      }
      setEditingUnit(null);
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const assignUnitToBooking = async (bookingId: string, unitId: string | null) => {
    try {
      await patch(`/bookings/${bookingId}`, { room_unit_id: unitId });
      toast(unitId ? "Unitate atribuită cu succes." : "Rezervare scoasă de pe unitate.", "success");
      await reload();
    } catch (err) {
      toast(errMsg(err), "error");
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm("Ești sigur că vrei să anulezi această rezervare?")) return;
    try {
      await patch(`/bookings/${bookingId}`, { status: "cancelled" });
      toast("Rezervare anulată.", "success");
      await reload();
    } catch (err) {
      toast(errMsg(err), "error");
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text || !navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    toast(`${label} copiat în clipboard!`, "success");
  };

  const openIndex = openUnit ? units.findIndex((u) => String(u.id) === openUnit) : -1;
  const openUnitObj = openIndex >= 0 ? units[openIndex] : null;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Unități fizice și ocupare"
        description="Alege tipul de cameră, gestionează unitățile fizice (numerele de cameră), schimbă-le statusul și vezi calendarul de ocupare cu oaspeții aferenți."
        action={<LiveSyncBadge isSyncing={isSyncing} status={connectionStatus} />}
      />

      {loading ? (
        <TableSkeleton />
      ) : rooms.length === 0 ? (
        <EmptyState title="Nicio cameră" hint="Adaugă mai întâi camere din tabul «Camere și poze»." />
      ) : (
        <>
          {/* ── SELECTOR TIP CAMERĂ ── */}
          <Card className="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900">
                Tip cameră <span className="text-slate-400 font-bold">({rooms.length})</span>
              </h3>
              <div className="relative w-full sm:w-64">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Caută cameră…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-[13px] text-slate-900 outline-none focus:bg-white focus:border-slate-400 transition"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {filteredRooms.map((r) => {
                const active = String(r.id) === String(selectedId);
                const count = Array.isArray((r as any).units) ? (r as any).units.length : null;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                        active ? "border-white/20 bg-white/10 text-[#e8c987]" : "border-amber-200 bg-amber-50 text-[#c69a3f]"
                      }`}
                    >
                      <BedDouble size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold">{roomLabel(r)}</span>
                      {count !== null && (
                        <span className={`block text-[10.5px] font-bold uppercase tracking-wider ${active ? "text-white/60" : "text-slate-400"}`}>
                          {count} unități
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* ── KPI CAMERĂ SELECTATĂ ── */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <Kpi icon={LayoutGrid} label="Unități totale" value={kpis.total} iconCls="bg-slate-50 border-slate-200 text-slate-700" valueCls="text-slate-900" bar="bg-slate-700" />
            <Kpi icon={CheckCircle2} label="Libere acum" value={kpis.free} iconCls="bg-[#e6f2ea] border-[#1f6b45]/20 text-[#1f6b45]" valueCls="text-[#1f6b45]" bar="bg-[#1f6b45]" />
            <Kpi icon={UserCheck} label="Ocupate acum" value={kpis.occupied} iconCls="bg-blue-50 border-blue-200 text-[#003580]" valueCls="text-[#003580]" bar="bg-[#003580]" />
            <Kpi icon={BrushCleaning} label="În curățenie" value={kpis.cleaning} iconCls="bg-amber-50 border-amber-200 text-[#c69a3f]" valueCls="text-[#c69a3f]" bar="bg-[#c69a3f]" />
            <Kpi icon={Wrench} label="Mentenanță" value={kpis.maintenance} iconCls="bg-rose-50 border-rose-200 text-rose-700" valueCls="text-rose-700" bar="bg-rose-500" />
          </div>

          {/* ── UNITĂȚI ── */}
          <Card className="p-6 sm:p-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
                  {selectedRoom ? roomLabel(selectedRoom) : "—"}
                </h3>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  {units.length} unități fizice · {activeBookings.length} rezervări active
                  {unassigned.length > 0 && <span className="text-amber-700 font-bold"> · {unassigned.length} fără unitate</span>}
                </p>
              </div>
              <div className="flex w-full lg:w-auto gap-2">
                <input
                  value={unitNumber}
                  onChange={(e) => setUnitNumber(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void addUnit();
                  }}
                  placeholder="Număr unitate — ex: 101"
                  className="flex-1 lg:w-56 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-[13px] font-semibold text-slate-900 outline-none focus:bg-white focus:border-slate-400 transition"
                />
                <PrimaryButton disabled={adding || !unitNumber.trim()} onClick={() => void addUnit()}>
                  <Plus size={13} />
                  <span>{adding ? "Se adaugă…" : "Adaugă unitate"}</span>
                </PrimaryButton>
              </div>
            </div>

            {unitsLoading ? (
              <TableSkeleton />
            ) : units.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 py-12 text-center">
                <DoorOpen size={28} className="mx-auto mb-2 text-slate-300" />
                <p className="text-[13px] font-semibold text-slate-500">Nicio unitate fizică configurată pentru această cameră.</p>
                <p className="text-[12px] text-slate-400 mt-0.5">Adaugă primul număr de cameră din câmpul de mai sus.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                {units.map((u, i) => {
                  const uid = String(u.id);
                  return (
                    <UnitTile
                      key={uid}
                      unit={u}
                      index={i}
                      bookings={bookingsByUnit.get(uid) || []}
                      selected={openUnit === uid}
                      onSelect={() => setOpenUnit(openUnit === uid ? null : uid)}
                      onStatus={(s) => void changeStatus(u, s)}
                      onEdit={() => setEditingUnit({ unit: u, index: i })}
                      onDelete={() => void removeUnit(u, i)}
                    />
                  );
                })}
              </div>
            )}
          </Card>

          {/* ── REZERVĂRI FĂRĂ UNITATE ── */}
          {unassigned.length > 0 && (
            <Card className="relative overflow-hidden p-6 sm:p-7">
              <span className="absolute inset-x-0 top-0 h-1 bg-[#c69a3f]" />
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 rounded-xl border border-amber-200 bg-amber-50 text-[#c69a3f] flex items-center justify-center">
                  <AlertTriangle size={18} />
                </span>
                <div>
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900">
                    Rezervări fără unitate atribuită ({unassigned.length})
                  </h3>
                  <p className="text-[12px] text-slate-500">Atribuie fiecărei rezervări o cameră fizică liberă pe perioada sejurului.</p>
                </div>
              </div>
              <div className="space-y-2">
                {unassigned.map((b) => (
                  <BookingRow
                    key={b.id}
                    booking={b}
                    users={users}
                    onCopy={copyToClipboard}
                    accent="amber"
                    actions={
                      <AssignUnitDropdown
                        booking={b}
                        units={units}
                        bookingsByUnit={bookingsByUnit}
                        onAssign={(unitId) => void assignUnitToBooking(String(b.id), unitId)}
                        onCancelBooking={() => void handleCancelBooking(String(b.id))}
                      />
                    }
                  />
                ))}
              </div>
            </Card>
          )}

          {/* ── DETALII UNITATE ── */}
          {openUnitObj && (
            <div ref={detailRef} className="scroll-mt-24">
              <UnitDetail
                unit={openUnitObj}
                index={openIndex}
                bookings={bookingsByUnit.get(String(openUnitObj.id)) || []}
                users={users}
                loading={bookingsLoading}
                onCopy={copyToClipboard}
                onUnassign={(id) => void assignUnitToBooking(id, null)}
                onCancelBooking={(id) => void handleCancelBooking(id)}
                onClose={() => setOpenUnit(null)}
              />
            </div>
          )}
        </>
      )}

      {editingUnit && (
        <EditUnitModal
          unit={editingUnit.unit}
          index={editingUnit.index}
          onClose={() => setEditingUnit(null)}
          onSave={(payload) => saveUnitEdits(editingUnit.unit, payload)}
        />
      )}
    </div>
  );
}
