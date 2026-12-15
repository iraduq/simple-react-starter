import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState, SectionHeader, TableSkeleton } from "./ui";
import { get, post, patch, del, list, errMsg, type Room, type RoomUnit, type RoomBooking, type AdminUser } from "../../lib/admin";
import { useToast } from "../Toast";
import { ConfirmDialog } from "../feedback";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { roomLabel, statusLabel, unitIdOf, isOngoing, unitLabel } from "./units/unitsHelpers";
import UnitsKpiRow, { type UnitFilterKey } from "./units/UnitsKpiRow";
import RoomCategorySidebar from "./units/RoomCategorySidebar";
import UnitsWorkspaceCard from "./units/UnitsWorkspaceCard";
import EditUnitModal from "./units/EditUnitModal";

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
  const [unitFilter, setUnitFilter] = useState<UnitFilterKey>("all");
  const [pendingConfirm, setPendingConfirm] = useState<
    | { kind: "delete-unit"; unit: RoomUnit; index: number }
    | { kind: "cancel-booking"; bookingId: string }
    | null
  >(null);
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

  useAdminLiveSync({
    topic: "units",
    onSync: async () => {
      await loadRoomsAndUsers(true);
      if (selectedId) await Promise.all([loadUnits(selectedId, true), loadBookings(selectedId, true)]);
    },
  });

  useEffect(() => { void loadRoomsAndUsers(); }, [loadRoomsAndUsers]);

  useEffect(() => {
    if (selectedId !== null) {
      setOpenUnit(null);
      setUnitFilter("all");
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
    for (const arr of map.values()) arr.sort((a, b) => new Date(a.check_in || 0).getTime() - new Date(b.check_in || 0).getTime());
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
    } catch (e) { toast(errMsg(e), "error"); } finally { setAdding(false); }
  };

  const changeStatus = async (u: RoomUnit, status: string) => {
    if (!selectedId) return;
    try {
      await patch(`/rooms/${selectedId}/units/${u.id}`, { status });
      toast(`Status actualizat: ${statusLabel(status)}.`, "success");
      await loadUnits(selectedId, true);
    } catch (e) { toast(errMsg(e), "error"); }
  };

  const removeUnit = (u: RoomUnit, i: number) => {
    if (!selectedId) return;
    setPendingConfirm({ kind: "delete-unit", unit: u, index: i });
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
    } catch (e) { toast(errMsg(e), "error"); }
  };

  const assignUnitToBooking = async (bookingId: string, unitId: string | null) => {
    try {
      await patch(`/bookings/${bookingId}`, { room_unit_id: unitId });
      toast(unitId ? "Unitate atribuită cu succes." : "Rezervare scoasă de pe unitate.", "success");
      await reload();
    } catch (err) { toast(errMsg(err), "error"); }
  };

  const handleCancelBooking = (bookingId: string) => {
    setPendingConfirm({ kind: "cancel-booking", bookingId });
  };

  const executePendingConfirm = async () => {
    const action = pendingConfirm;
    if (!action) return;
    setPendingConfirm(null);
    if (action.kind === "delete-unit") {
      if (!selectedId) return;
      try {
        await del(`/rooms/${selectedId}/units/${action.unit.id}`);
        toast("Unitate ștearsă.", "success");
        if (openUnit === String(action.unit.id)) setOpenUnit(null);
        await loadUnits(selectedId);
      } catch (e) { toast(errMsg(e), "error"); }
      return;
    }
    try {
      await patch(`/bookings/${action.bookingId}`, { status: "cancelled" });
      toast("Rezervare anulată.", "success");
      await reload();
    } catch (err) { toast(errMsg(err), "error"); }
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
      />

      {loading ? (
        <TableSkeleton />
      ) : rooms.length === 0 ? (
        <EmptyState title="Nicio cameră" hint="Adaugă mai întâi camere din tabul «Camere»." />
      ) : (
        <>
          <UnitsKpiRow kpis={kpis} activeFilter={unitFilter} onSelectFilter={setUnitFilter} />
          <div className="grid gap-5 lg:grid-cols-[290px_1fr] items-start">
            <RoomCategorySidebar
              rooms={rooms}
              filteredRooms={filteredRooms}
              selectedId={selectedId}
              query={query}
              onQueryChange={setQuery}
              onSelectRoom={setSelectedId}
            />
            <UnitsWorkspaceCard
              selectedRoom={selectedRoom}
              units={units}
              unitsLoading={unitsLoading}
              activeBookings={activeBookings}
              bookingsByUnit={bookingsByUnit}
              bookingsLoading={bookingsLoading}
              unassigned={unassigned}
              users={users}
              kpis={kpis}
              unitFilter={unitFilter}
              onUnitFilter={setUnitFilter}
              unitNumber={unitNumber}
              onUnitNumberChange={setUnitNumber}
              adding={adding}
              onAddUnit={() => void addUnit()}
              openUnit={openUnit}
              onToggleUnit={setOpenUnit}
              onChangeStatus={(u, s) => void changeStatus(u, s)}
              onEditUnit={(u, i) => setEditingUnit({ unit: u, index: i })}
              onDeleteUnit={(u, i) => void removeUnit(u, i)}
              onCopy={copyToClipboard}
              onAssignUnit={(bid, uid) => void assignUnitToBooking(bid, uid)}
              onCancelBooking={(bid) => void handleCancelBooking(bid)}
            />
          </div>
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

      <ConfirmDialog
        open={Boolean(pendingConfirm)}
        tone="destructive"
        title={
          pendingConfirm?.kind === "delete-unit"
            ? "Ștergi această unitate fizică?"
            : "Anulezi această rezervare?"
        }
        description={
          pendingConfirm?.kind === "delete-unit"
            ? `Unitatea ${unitLabel(pendingConfirm.unit, pendingConfirm.index)} va fi eliminată definitiv. Acțiunea nu poate fi anulată.`
            : "Rezervarea va fi marcată ca anulată, iar unitatea va deveni disponibilă pentru alte sejururi."
        }
        confirmLabel={
          pendingConfirm?.kind === "delete-unit" ? "Șterge unitatea" : "Confirmă anularea"
        }
        cancelLabel="Renunț"
        onConfirm={() => void executePendingConfirm()}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
