import React, { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PrimaryButton, SectionHeader } from "./ui";
import {
  downloadBookingInvoicePdf,
  errMsg,
  get,
  list,
  post,
  type AdminUser,
  type Room,
} from "../../lib/admin";
import { useToast } from "../Toast";
import {
  LiveSyncBadge,
  useAdminLiveSync,
} from "../../context/AdminLiveSyncContext";
import BookingsStatsCards from "./bookings/BookingsStatsCards";
import BookingsFilterBar from "./bookings/BookingsFilterBar";
import BookingsTableCard from "./bookings/BookingsTableCard";
import { BookingCancelModal, BookingEditModal } from "./bookings/BookingModals";
import type { BookingItem, DatePreset, SortKey } from "./bookings/bookingTypes";

export default function BookingsTab() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [status, setStatus] = useState("all");
  const [roomId, setRoomId] = useState("all");
  const [unitId, setUnitId] = useState("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [exactDate, setExactDate] = useState("");
  const [email, setEmail] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<SortKey>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [editTarget, setEditTarget] = useState<BookingItem | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [b, r, u] = await Promise.all([
          get<unknown>("/bookings"),
          get<unknown>("/rooms"),
          get<unknown>("/users/admin/all").catch(() => []),
        ]);
        setBookings(list<BookingItem>(b));
        setRooms(list<Room>(r));
        setUsers(list<AdminUser>(u));
      } catch (e) {
        if (!silent) toast(errMsg(e), "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  const { isSyncing, connectionStatus } = useAdminLiveSync({
    topic: "bookings",
    onSync: () => load(true),
  });

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    setPage(1);
  }, [status, roomId, unitId, datePreset, exactDate, email]);

  const handleRefreshNow = async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
    toast("Registrul de rezervări a fost sincronizat live!", "success");
  };

  const selectedRoomUnits = useMemo(() => {
    if (roomId === "all") return [];
    const r = rooms.find((rm) => String(rm.id) === roomId) as any;
    if (Array.isArray(r?.units) && r.units.length > 0) {
      return r.units.map((u: any) => ({
        id: String(u.id),
        unit_number: String(u.unit_number || u.id),
      }));
    }
    const map = new Map<string, string>();
    bookings.forEach((b) => {
      if (String(b.room_id) === roomId && b.room_unit_id) {
        map.set(
          String(b.room_unit_id),
          String(
            b.room_unit?.unit_number || b.room_unit_number || b.room_unit_id,
          ),
        );
      }
    });
    return Array.from(map.entries()).map(([id, unit_number]) => ({
      id,
      unit_number,
    }));
  }, [roomId, rooms, bookings]);

  const filtered = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const next7Date = new Date();
    next7Date.setDate(next7Date.getDate() + 7);
    const next7Str = next7Date.toISOString().slice(0, 10);
    const monthPrefix = todayStr.slice(0, 7);
    const q = email.trim().toLowerCase();

    return bookings.filter((b) => {
      const userObj = users.find((u) => String(u.id) === String(b.user_id));
      const roomObj = rooms.find((r) => String(r.id) === String(b.room_id));
      const sEmail = b.user_email || b.guest_email || userObj?.email || "";
      const sName =
        b.guest_name ||
        b.user_name ||
        (userObj
          ? `${userObj.first_name || ""} ${userObj.last_name || ""}`.trim()
          : "");
      const sRoom =
        b.room_name || (roomObj as any)?.title || roomObj?.name || "";
      const ci = (b.check_in || "").slice(0, 10);
      const co = (b.check_out || "").slice(0, 10);

      let dateOk = true;
      if (datePreset === "today")
        dateOk = Boolean(ci && co && ci <= todayStr && co >= todayStr);
      else if (datePreset === "next7")
        dateOk = Boolean(ci && ci >= todayStr && ci <= next7Str);
      else if (datePreset === "this_month")
        dateOk = Boolean(
          ci && (ci.startsWith(monthPrefix) || co.startsWith(monthPrefix)),
        );
      else if (datePreset === "upcoming")
        dateOk = Boolean(co && co >= todayStr);
      else if (datePreset === "exact" && exactDate)
        dateOk = Boolean(ci && co && ci <= exactDate && co >= exactDate);

      const matchesQuery =
        !q ||
        [
          sEmail,
          sName,
          String(b.booking_code || ""),
          String(b.id || ""),
          sRoom,
          String(b.room_unit_number || ""),
          String(b.status || ""),
        ].some((val) => val.toLowerCase().includes(q));
      return (
        (status === "all" || b.status === status) &&
        (roomId === "all" || String(b.room_id) === roomId) &&
        (unitId === "all" || String(b.room_unit_id || "") === unitId) &&
        dateOk &&
        matchesQuery
      );
    });
  }, [
    bookings,
    status,
    roomId,
    unitId,
    datePreset,
    exactDate,
    email,
    users,
    rooms,
  ]);

  const sortedFiltered = useMemo(() => {
    if (!sortKey) return filtered;
    const copy = [...filtered];
    const dir = sortDir === "asc" ? 1 : -1;
    copy.sort((a, b) => {
      if (sortKey === "client")
        return (
          String(a.guest_name || a.guest_email || "").localeCompare(
            String(b.guest_name || b.guest_email || ""),
            "ro",
          ) * dir
        );
      if (sortKey === "room")
        return (
          String(a.room_name || "").localeCompare(
            String(b.room_name || ""),
            "ro",
          ) * dir
        );
      if (sortKey === "stay")
        return (
          (a.check_in || "")
            .slice(0, 10)
            .localeCompare((b.check_in || "").slice(0, 10)) * dir
        );
      if (sortKey === "status")
        return (
          String(a.status || "").localeCompare(String(b.status || "")) * dir
        );
      if (sortKey === "total")
        return (Number(a.total_price || 0) - Number(b.total_price || 0)) * dir;
      return 0;
    });
    return copy;
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.ceil(sortedFiltered.length / pageSize) || 1;
  const paginatedBookings = sortedFiltered.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const toggleSort = (key: Exclude<SortKey, null>) => {
    if (sortKey === key) {
      if (sortDir === "asc") setSortDir("desc");
      else setSortKey(null);
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const runAction = async (b: BookingItem, kind: "confirm" | "complete") => {
    try {
      await post(`/bookings/${b.id}/${kind}`);
      toast(
        kind === "confirm" ? "Rezervare confirmată." : "Rezervare finalizată.",
        "success",
      );
      await load();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Gestionare rezervări"
        description="Registru centralizat în timp real pentru toate rezervările directe și cele preluate prin Channel Manager. Verifică disponibilitatea, mută camere și emite facturi PDF."
        actions={
          <div className="flex items-center gap-3">
            <LiveSyncBadge isSyncing={isSyncing} status={connectionStatus} />
            <PrimaryButton onClick={handleRefreshNow} disabled={refreshing}>
              <RefreshCw
                size={13}
                className={refreshing ? "animate-spin" : ""}
              />
              <span>
                {refreshing ? "Se actualizează..." : "Actualizează rezervările"}
              </span>
            </PrimaryButton>
          </div>
        }
      />

      <BookingsStatsCards bookings={bookings} activeStatus={status} onSelectStatus={setStatus} />

      <BookingsFilterBar
        status={status}
        setStatus={setStatus}
        roomId={roomId}
        setRoomId={setRoomId}
        unitId={unitId}
        setUnitId={setUnitId}
        datePreset={datePreset}
        setDatePreset={setDatePreset}
        exactDate={exactDate}
        setExactDate={setExactDate}
        email={email}
        setEmail={setEmail}
        rooms={rooms}
        selectedRoomUnits={selectedRoomUnits}
        totalFiltered={sortedFiltered.length}
        onReset={() => {
          setStatus("all");
          setRoomId("all");
          setUnitId("all");
          setDatePreset("all");
          setExactDate("");
          setEmail("");
        }}
      />

      <BookingsTableCard
        loading={loading}
        bookings={paginatedBookings}
        totalFiltered={sortedFiltered.length}
        rooms={rooms}
        users={users}
        sortKey={sortKey}
        sortDir={sortDir}
        onToggleSort={toggleSort}
        page={page}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(sz) => {
          setPageSize(sz);
          setPage(1);
        }}
        onCopy={(txt, lbl) => {
          if (txt) {
            navigator.clipboard.writeText(txt);
            toast(`${lbl} copiat în clipboard!`, "success");
          }
        }}
        onRunAction={(b, k) => void runAction(b, k)}
        onOpenEdit={setEditTarget}
        onOpenCancel={setCancelTarget}
        onDownloadPdf={(b) =>
          void downloadBookingInvoicePdf(
            String(b.booking_code || b.id),
            b.booking_code || String(b.id),
          ).catch((err) => toast(errMsg(err), "error"))
        }
      />

      <BookingCancelModal
        target={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onSuccess={() => load(true)}
      />
      <BookingEditModal
        target={editTarget}
        bookings={bookings}
        rooms={rooms}
        onClose={() => setEditTarget(null)}
        onSuccess={() => load(true)}
      />
    </div>
  );
}
