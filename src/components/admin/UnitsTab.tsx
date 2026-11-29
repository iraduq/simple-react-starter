import { useCallback, useEffect, useMemo, useState } from "react";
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
  ChevronRight,
} from "lucide-react";
import { Card, TableSkeleton, EmptyState, SectionHeader } from "./ui";
import { get, post, patch, del, list, errMsg, type Room, type RoomUnit, type RoomBooking, type AdminUser } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync, LiveSyncBadge } from "../../context/AdminLiveSyncContext";
import { roomLabel, statusLabel, unitIdOf, isOngoing, unitLabel } from "./units/unitsHelpers";
import UnitRow from "./units/UnitRow";
import UnitDetail from "./units/UnitDetail";
import EditUnitModal from "./units/EditUnitModal";
import AssignUnitDropdown from "./units/AssignUnitDropdown";
import BookingRow from "./units/BookingRow";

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

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Stare și ocupare"
        title="Unități fizice și ocupare"
        description="Alege tipul de cameră, adaugă sau redenumește unitățile fizice, schimbă-le statusul și vezi calendarul de ocupare cu oaspeții aferenți."
        action={<LiveSyncBadge isSyncing={isSyncing} status={connectionStatus} />}
      />

      {loading ? (
        <TableSkeleton />
      ) : rooms.length === 0 ? (
        <EmptyState title="Nicio cameră" hint="Adaugă mai întâi camere din tabul «Camere și poze»." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[300px_1fr] items-start">
          {/* ── COLOANA STÂNGA: TIPURI DE CAMERĂ ── */}
          <Card className="overflow-hidden lg:sticky lg:top-24">
            <div className="border-b border-[#e1e8f0] bg-[#f8fafd] px-4 py-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">Tipuri de cameră</span>
                <span className="rounded-full bg-[#0d2c5c] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">{rooms.length}</span>
              </div>
              <div className="relative">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b7c99]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Caută cameră…"
                  className="w-full rounded-xl border border-[#e1e8f0] bg-white py-2 pl-8 pr-3 text-[13px] text-[#0d2c5c] outline-none focus:border-[#0d2c5c] transition"
                />
              </div>
            </div>
            <div className="max-h-[560px] overflow-y-auto p-2 space-y-1">
              {filteredRooms.length === 0 && (
                <p className="px-3 py-6 text-center text-[12px] text-[#6b7c99]">Nicio cameră găsită.</p>
              )}
              {filteredRooms.map((r) => {
                const active = String(r.id) === String(selectedId);
                const count = Array.isArray((r as any).units) ? (r as any).units.length : null;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                      active ? "bg-[#0d2c5c] text-white shadow-[0_8px_20px_rgba(13,44,92,0.25)]" : "text-[#2a3b52] hover:bg-[#f8fafd]"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                        active ? "border-white/15 bg-white/10 text-[#e8c987]" : "border-amber-200 bg-amber-50 text-[#c69a3f]"
                      }`}
                    >
                      <BedDouble size={16} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold">{roomLabel(r)}</span>
                      {count !== null && (
                        <span className={`block text-[10px] font-bold uppercase tracking-[0.14em] ${active ? "text-white/60" : "text-[#6b7c99]"}`}>
                          {count} {count === 1 ? "unitate" : "unități"}
                        </span>
                      )}
                    </span>
                    <ChevronRight size={14} className={active ? "text-white/70" : "text-[#94a3b8] opacity-0 group-hover:opacity-100 transition"} />
                  </button>
                );
              })}
            </div>
          </Card>

          {/* ── COLOANA DREAPTA ── */}
          <div className="space-y-5 min-w-0">
            <Card className="overflow-hidden">
              {/* Antet cameră selectată */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#0d2c5c] to-[#16407d] px-6 py-5 text-white">
                <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/5" />
                <div className="pointer-events-none absolute right-24 -bottom-20 h-40 w-40 rounded-full bg-[#c69a3f]/10" />
                <div className="relative flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e8c987]">Cameră selectată</span>
                    <h3 className="font-['Outfit',sans-serif] text-[24px] font-bold leading-tight mt-0.5">
                      {selectedRoom ? roomLabel(selectedRoom) : "—"}
                    </h3>
                    <p className="text-[12px] text-white/70 mt-1">
                      {units.length} unități fizice · {activeBookings.length} rezervări active
                      {unassigned.length > 0 && <span className="text-[#e8c987] font-bold"> · {unassigned.length} fără unitate</span>}
                    </p>
                  </div>
                  <div className="flex w-full sm:w-auto gap-2">
                    <input
                      value={unitNumber}
                      onChange={(e) => setUnitNumber(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void addUnit();
                      }}
                      placeholder="Număr nou — ex: 101"
                      className="flex-1 sm:w-48 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-[13px] font-semibold text-white placeholder:text-white/50 outline-none focus:bg-white/15 focus:border-[#e8c987] transition"
                    />
                    <button
                      type="button"
                      disabled={adding || !unitNumber.trim()}
                      onClick={() => void addUnit()}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#c69a3f] hover:bg-[#b5892f] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-sm transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus size={14} />
                      {adding ? "Se adaugă…" : "Adaugă unitate"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Mini KPI */}
              <div className="grid grid-cols-2 sm:grid-cols-5 divide-x divide-y sm:divide-y-0 divide-[#eef2f7] border-b border-[#e1e8f0]">
                {[
                  { icon: LayoutGrid, label: "Total", value: kpis.total, cls: "text-[#0d2c5c]", ic: "text-[#2a3b52]" },
                  { icon: CheckCircle2, label: "Libere", value: kpis.free, cls: "text-[#1f6b45]", ic: "text-[#1f6b45]" },
                  { icon: UserCheck, label: "Ocupate", value: kpis.occupied, cls: "text-[#003580]", ic: "text-[#003580]" },
                  { icon: BrushCleaning, label: "Curățenie", value: kpis.cleaning, cls: "text-[#c69a3f]", ic: "text-[#c69a3f]" },
                  { icon: Wrench, label: "Mentenanță", value: kpis.maintenance, cls: "text-rose-700", ic: "text-rose-600" },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="px-5 py-3.5">
                      <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                        <Icon size={12} className={k.ic} /> {k.label}
                      </span>
                      <span className={`mt-1 block font-['Outfit',sans-serif] text-[24px] font-bold leading-none tabular-nums ${k.cls}`}>
                        {k.value}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Listă unități */}
              <div className="p-5 sm:p-6 space-y-3">
                {unitsLoading ? (
                  <TableSkeleton />
                ) : units.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#e1e8f0] bg-[#f8fafd]/70 py-12 text-center">
                    <DoorOpen size={28} className="mx-auto mb-2 text-[#94a3b8]" />
                    <p className="text-[13px] font-semibold text-[#4f6280]">Nicio unitate fizică configurată pentru această cameră.</p>
                    <p className="text-[12px] text-[#6b7c99] mt-0.5">Adaugă primul număr de cameră din câmpul de sus.</p>
                  </div>
                ) : (
                  units.map((u, i) => {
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
                        onToggle={() => setOpenUnit(expanded ? null : uid)}
                        onStatus={(s) => void changeStatus(u, s)}
                        onEdit={() => setEditingUnit({ unit: u, index: i })}
                        onDelete={() => void removeUnit(u, i)}
                      >
                        <UnitDetail
                          embedded
                          unit={u}
                          index={i}
                          bookings={ub}
                          users={users}
                          loading={bookingsLoading}
                          onCopy={copyToClipboard}
                          onUnassign={(id) => void assignUnitToBooking(id, null)}
                          onCancelBooking={(id) => void handleCancelBooking(id)}
                          onClose={() => setOpenUnit(null)}
                        />
                      </UnitRow>
                    );
                  })
                )}
              </div>
            </Card>

            {/* ── REZERVĂRI FĂRĂ UNITATE ── */}
            {unassigned.length > 0 && (
              <Card className="overflow-hidden">
                <div className="flex items-center gap-3 border-b border-amber-200 bg-amber-50/60 px-6 py-4">
                  <span className="w-10 h-10 rounded-xl border border-amber-200 bg-white text-[#c69a3f] flex items-center justify-center">
                    <AlertTriangle size={18} />
                  </span>
                  <div>
                    <h3 className="font-['Outfit',sans-serif] text-[16px] font-bold text-[#0d2c5c]">
                      Rezervări fără unitate atribuită ({unassigned.length})
                    </h3>
                    <p className="text-[12px] text-[#6b7c99]">Atribuie fiecărei rezervări o cameră fizică liberă pe perioada sejurului.</p>
                  </div>
                </div>
                <div className="p-5 sm:p-6 space-y-2">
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
          </div>
        </div>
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
