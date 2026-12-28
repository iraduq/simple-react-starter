import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ConciergeBell } from "lucide-react";
import { Button, SectionHeader } from "./ui";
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
  useAdminLiveSync,
} from "../../context/AdminLiveSyncContext";
import BookingsStatsCards from "./bookings/BookingsStatsCards";
import BookingsFilterBar from "./bookings/BookingsFilterBar";
import BookingsTableCard from "./bookings/BookingsTableCard";
import { BookingCancelModal, BookingEditModal } from "./bookings/BookingModals";
import WalkInBookingModal from "./bookings/WalkInBookingModal";
import GuestFolioModal from "./bookings/GuestFolioModal";
import { detectBookingChannel, type BookingBalanceSummary, type BookingItem, type DatePreset, type SortKey } from "./bookings/bookingTypes";

export default function BookingsTab() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [balances, setBalances] = useState<Record<string, BookingBalanceSummary>>({});
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState("all");
  const [segment, setSegment] = useState<"all" | "in_house" | "debts" | "reception" | "online" | "refunds">("all");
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
  const [walkInOpen, setWalkInOpen] = useState(false);
  const [folioBookingId, setFolioBookingId] = useState<string | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [b, r, u, bal] = await Promise.all([
          get<unknown>("/bookings"),
          get<unknown>("/rooms"),
          get<unknown>("/users/admin/all").catch(() => []),
          get<Record<string, BookingBalanceSummary>>("/bookings/admin/balances").catch(() => ({})),
        ]);
        setBookings(list<BookingItem>(b));
        setRooms(list<Room>(r));
        setUsers(list<AdminUser>(u));
        setBalances(
          bal && typeof bal === "object" && !Array.isArray(bal)
            ? (bal as Record<string, BookingBalanceSummary>)
            : {},
        );
      } catch (e) {
        if (!silent) toast(errMsg(e), "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useAdminLiveSync({
    topic: "all",
    onSync: () => load(true),
  });

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    setPage(1);
  }, [status, segment, roomId, unitId, datePreset, exactDate, email]);

  const segmentCounts = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    let inHouse = 0;
    let debts = 0;
    let reception = 0;
    let online = 0;
    let refunds = 0;
    for (const b of bookings) {
      const ci = (b.check_in || "").slice(0, 10);
      const co = (b.check_out || "").slice(0, 10);
      const isActiveStay =
        b.status === "checked_in" ||
        (b.status === "confirmed" && Boolean(ci && co && ci <= todayStr && co >= todayStr));
      if (isActiveStay) inHouse += 1;
      const bal = balances[String(b.id)];
      if (b.status !== "cancelled" && ((bal && bal.balance_due > 0) || (!bal && b.payment_status !== "paid"))) {
        debts += 1;
      }
      if (b.payment_status === "refunded" || b.status === "cancelled") {
        refunds += 1;
      }
      const ch = detectBookingChannel(b).key;
      if (ch === "walkin" || ch === "phone" || b.is_walk_in) reception += 1;
      else online += 1;
    }
    return { all: bookings.length, inHouse, debts, reception, online, refunds };
  }, [bookings, balances]);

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
      const chKey = detectBookingChannel(b).key;
      const isReception = chKey === "walkin" || chKey === "phone" || Boolean(b.is_walk_in);
      const isInHouse =
        b.status === "checked_in" ||
        (b.status === "confirmed" && Boolean(ci && co && ci <= todayStr && co >= todayStr));
      const bal = balances[String(b.id)];
      const hasDebt =
        b.status !== "cancelled" &&
        ((bal && bal.balance_due > 0) || (!bal && b.payment_status !== "paid"));
      const segmentOk =
        segment === "all" ||
        (segment === "in_house" && isInHouse) ||
        (segment === "debts" && hasDebt) ||
        (segment === "reception" && isReception) ||
        (segment === "online" && !isReception) ||
        (segment === "refunds" && (b.payment_status === "refunded" || b.status === "cancelled"));

      return (
        segmentOk &&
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
    segment,
    roomId,
    unitId,
    datePreset,
    exactDate,
    email,
    users,
    rooms,
    balances,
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
        description="Registru centralizat în timp real pentru toate rezervările directe, la recepție și cele preluate prin Channel Manager. Verifică disponibilitatea, gestionează rambursările și emite facturi PDF."
        action={
          <Button variant="primary" onClick={() => setWalkInOpen(true)}>
            <ConciergeBell size={15} />
            <span>Rezervare nouă</span>
          </Button>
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
        segmentSlot={
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all" as const, label: "Toate rezervările", count: segmentCounts.all, warn: false },
              { key: "in_house" as const, label: "Cazați acum", count: segmentCounts.inHouse, warn: false },
              { key: "debts" as const, label: "Cu restanțe de plată", count: segmentCounts.debts, warn: segmentCounts.debts > 0 },
              { key: "reception" as const, label: "Recepție fizică", count: segmentCounts.reception, warn: false },
              { key: "online" as const, label: "Online și OTA", count: segmentCounts.online, warn: false },
              { key: "refunds" as const, label: "Anulări și rambursări", count: segmentCounts.refunds, warn: false },
            ].map((tab) => {
              const active = segment === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSegment(tab.key)}
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3.5 text-[12.5px] font-semibold transition cursor-pointer ${
                    active
                      ? "border-[#081c3b] bg-[#081c3b] text-white shadow-xs"
                      : tab.warn
                        ? "border-rose-200 bg-rose-50/75 text-rose-700 hover:border-rose-300"
                        : "border-[#d4e4f5] bg-[#f7faff] text-[#081c3b] hover:border-[#0284c7] hover:bg-[#eef6ff]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : tab.warn
                          ? "bg-rose-100 text-rose-800"
                          : "bg-white text-[#0284c7]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        }
        rooms={rooms}
        selectedRoomUnits={selectedRoomUnits}
        totalFiltered={sortedFiltered.length}
        onReset={() => {
          setStatus("all");
          setSegment("all");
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
        balances={balances}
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
        onOpenFolio={(b) => setFolioBookingId(String(b.id))}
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
      <WalkInBookingModal
        open={walkInOpen}
        rooms={rooms}
        bookings={bookings}
        onClose={() => setWalkInOpen(false)}
        onCreated={() => load(true)}
      />
      <GuestFolioModal
        bookingId={folioBookingId}
        onClose={() => setFolioBookingId(null)}
        onUpdated={() => load(true)}
      />
    </div>
  );
}
