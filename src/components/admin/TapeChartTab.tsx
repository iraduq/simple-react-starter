import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  FileDown,
  KeyRound,
  UserCheck,
  Sparkles,
  BedDouble,
  RefreshCw,
  Radio,
} from "lucide-react";
import {
  get,
  list,
  money,
  dateFmt,
  downloadBookingInvoicePdf,
  type Room,
  type RoomUnit,
  type RoomBooking,
} from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import {
  SectionHeader,
  PrimaryButton,
  GhostButton,
  SearchInput,
  Modal,
  Badge,
  Card,
  statusTone,
} from "./ui";

interface EnrichedUnitRow {
  unitId: string;
  unitNumber: string;
  unitStatus: string;
  roomId: string;
  roomTitle: string;
  bookings: RoomBooking[];
}

const MONTHS_RO = [
  "Ianuarie",
  "Februarie",
  "Martie",
  "Aprilie",
  "Mai",
  "Iunie",
  "Iulie",
  "August",
  "Septembrie",
  "Octombrie",
  "Noiembrie",
  "Decembrie",
];

const DAYS_SHORT_RO = ["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sâ"];

function getGuestDisplay(b: RoomBooking): string {
  const full = [b.user?.first_name, b.user?.last_name].filter(Boolean).join(" ");
  return b.guest_name || full || b.user?.email || b.guest_email || "Oaspete Hotel Radu";
}

export default function TapeChartTab() {
  const { toast } = useToast();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-11
  const [loading, setLoading] = useState(true);
  const [unitRows, setUnitRows] = useState<EnrichedUnitRow[]>([]);
  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<{
    booking: RoomBooking;
    roomTitle: string;
    unitNumber: string;
  } | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const loadAllTimelineData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const rawRooms = await get<unknown>("/rooms");
        const rooms = list<Room>(rawRooms);

        const detailed = await Promise.all(
          rooms.map(async (r) => {
            try {
              const [roomDetail, roomBks] = await Promise.all([
                get<Room>(`/rooms/${r.id}`),
                get<unknown>(`/rooms/${r.id}/bookings`),
              ]);
              return {
                room: roomDetail || r,
                units: roomDetail?.units || r.units || [],
                bookings: list<RoomBooking>(roomBks).filter((b) => b.status !== "cancelled"),
              };
            } catch {
              return { room: r, units: r.units || [], bookings: [] as RoomBooking[] };
            }
          }),
        );

        const rows: EnrichedUnitRow[] = [];
        for (const item of detailed) {
          const rTitle = item.room.title || item.room.name || `Cameră #${item.room.id}`;
          const rId = String(item.room.id);
          const unitsList: RoomUnit[] = item.units;

          const assignedIds = new Set<string>();
          unitsList.forEach((u, idx) => {
            const uId = String(u.id);
            const uNum = u.unit_number || u.name || u.code || `${idx + 1}`;
            const unitBks = item.bookings.filter((b) => {
              const bUnitId = String(b.unit_id ?? b.room_unit_id ?? b.unit?.id ?? "");
              if (bUnitId === uId) {
                assignedIds.add(String(b.id));
                return true;
              }
              return false;
            });
            rows.push({
              unitId: uId,
              unitNumber: `Camera ${uNum}`,
              unitStatus: u.status || "active",
              roomId: rId,
              roomTitle: rTitle,
              bookings: unitBks,
            });
          });

          // If there are bookings not yet assigned to a specific physical unit or room has 0 units
          const unassigned = item.bookings.filter((b) => !assignedIds.has(String(b.id)));
          if (unassigned.length > 0 || unitsList.length === 0) {
            rows.push({
              unitId: `unassigned-${rId}`,
              unitNumber: unitsList.length === 0 ? `Unitate Principală` : `Alocare Automată`,
              unitStatus: "active",
              roomId: rId,
              roomTitle: rTitle,
              bookings: unassigned,
            });
          }
        }

        setUnitRows(rows);
      } catch (err: any) {
        if (!silent) toast(err?.message || "Eroare la încărcarea diagramei de ocupare.", "error");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    void loadAllTimelineData();
  }, [loadAllTimelineData]);

  useAdminLiveSync({
    topic: "all",
    onSync: () => loadAllTimelineData(true),
  });

  const daysInMonth = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);

  const dayColumns = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const d = new Date(year, month, dayNum);
      const dow = d.getDay();
      const isWeekend = dow === 0 || dow === 6;
      const isToday =
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate();
      return {
        dayNum,
        dowLabel: DAYS_SHORT_RO[dow],
        isWeekend,
        isToday,
        dateObj: d,
      };
    });
  }, [year, month, daysInMonth]);

  const distinctRooms = useMemo(() => {
    const map = new Map<string, string>();
    unitRows.forEach((r) => map.set(r.roomId, r.roomTitle));
    return Array.from(map.entries());
  }, [unitRows]);

  const filteredRows = useMemo(() => {
    return unitRows.filter((row) => {
      if (roomFilter !== "all" && row.roomId !== roomFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const unitMatch = row.unitNumber.toLowerCase().includes(q) || row.roomTitle.toLowerCase().includes(q);
        const bkMatch = row.bookings.some(
          (b) =>
            getGuestDisplay(b).toLowerCase().includes(q) ||
            String(b.booking_code || "").toLowerCase().includes(q),
        );
        return unitMatch || bkMatch;
      }
      return true;
    });
  }, [unitRows, roomFilter, search]);

  const monthStartMs = useMemo(() => new Date(year, month, 1, 0, 0, 0).getTime(), [year, month]);
  const monthEndMs = useMemo(
    () => new Date(year, month, daysInMonth, 23, 59, 59).getTime(),
    [year, month, daysInMonth],
  );

  // Compute daily occupancy counts for footer & KPI summary
  const stats = useMemo(() => {
    const dailyBooked = new Array(daysInMonth).fill(0);
    let activeBookingsCount = 0;
    let monthRevenue = 0;
    const seenBk = new Set<string>();

    filteredRows.forEach((row) => {
      row.bookings.forEach((b) => {
        if (!b.check_in || !b.check_out) return;
        const ci = new Date(b.check_in).getTime();
        const co = new Date(b.check_out).getTime();
        if (co < monthStartMs || ci > monthEndMs) return;

        if (!seenBk.has(String(b.id))) {
          seenBk.add(String(b.id));
          activeBookingsCount++;
          monthRevenue += Number(b.total_price || 0);
        }

        for (let d = 1; d <= daysInMonth; d++) {
          const dayTime = new Date(year, month, d, 14, 0, 0).getTime();
          if (dayTime >= ci && dayTime < co) {
            dailyBooked[d - 1] += 1;
          }
        }
      });
    });

    const totalUnitDays = Math.max(1, filteredRows.length * daysInMonth);
    const totalOccupiedUnitDays = dailyBooked.reduce((a, b) => a + b, 0);
    const avgOccupancy = Math.min(100, Math.round((totalOccupiedUnitDays / totalUnitDays) * 100));

    return {
      dailyBooked,
      activeBookingsCount,
      monthRevenue,
      avgOccupancy,
    };
  }, [filteredRows, daysInMonth, monthStartMs, monthEndMs, year, month]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const t = new Date();
    setYear(t.getFullYear());
    setMonth(t.getMonth());
  };

  return (
    <div>
      <SectionHeader
        eyebrow="Sistem de gestiune hotelieră (PMS)"
        title="Diagramă de ocupare a camerelor (tape chart)"
        description="Vizualizare completă pe unități fizice (Camera 101, 102...) și zilele lunii. Apasă pe orice bară de rezervare pentru detalii, PIN Smart Lock sau descărcarea facturii PDF."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="green">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse mr-1.5 inline-block" />
              WebSocket live
            </Badge>
            <GhostButton size="sm" onClick={prevMonth} aria-label="Luna anterioară">
              <ChevronLeft className="w-3.5 h-3.5" />
            </GhostButton>
            <button
              type="button"
              onClick={goToday}
              title="Mergi la luna curentă"
              className="px-4 py-2 rounded-xl bg-white border border-[#e1e8f0] hover:border-[#c69a3f] font-['Outfit',sans-serif] font-bold text-[13.5px] min-w-[170px] text-center shadow-xs text-[#0d2c5c] transition-colors cursor-pointer"
            >
              {MONTHS_RO[month]} {year}
            </button>
            <GhostButton size="sm" onClick={nextMonth} aria-label="Luna următoare">
              <ChevronRight className="w-3.5 h-3.5" />
            </GhostButton>
          </div>
        }
      />

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
              Unități afișate
            </div>
            <div className="font-['Outfit',sans-serif] font-bold text-2xl text-[#0d2c5c] mt-0.5">
              {filteredRows.length} <span className="text-[13px] font-medium text-[#4f6280]">camere</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#eef2f7] text-[#0d2c5c] flex items-center justify-center shrink-0">
            <DoorOpen className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
              Sejururi în {MONTHS_RO[month]}
            </div>
            <div className="font-['Outfit',sans-serif] font-bold text-2xl text-[#0d2c5c] mt-0.5">
              {stats.activeBookingsCount} <span className="text-[13px] font-medium text-[#4f6280]">rezervări</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#e6f2ea] text-[#1f6b45] flex items-center justify-center shrink-0">
            <CalendarRange className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
              Grad mediu de ocupare
            </div>
            <div className="font-['Outfit',sans-serif] font-bold text-2xl text-[#0d2c5c] mt-0.5">
              {stats.avgOccupancy}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#f4e5c8] text-[#8a6420] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
              Valoare sejururi lună
            </div>
            <div className="font-['Outfit',sans-serif] font-bold text-2xl text-[#0d2c5c] mt-0.5">
              {money(stats.monthRevenue)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#eef2f7] text-[#0d2c5c] flex items-center justify-center shrink-0">
            <BedDouble className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Filters & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRoomFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
              roomFilter === "all"
                ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                : "bg-white text-[#0d2c5c] border-[#e1e8f0] hover:border-[#c69a3f] hover:bg-[#f8fafd]"
            }`}
          >
            Toate tipurile de camere
          </button>
          {distinctRooms.map(([rId, rTitle]) => (
            <button
              key={rId}
              type="button"
              onClick={() => setRoomFilter(rId)}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                roomFilter === rId
                  ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs"
                  : "bg-white text-[#0d2c5c] border-[#e1e8f0] hover:border-[#c69a3f] hover:bg-[#f8fafd]"
              }`}
            >
              {rTitle}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            <Badge tone="navy">Confirmată</Badge>
            <Badge tone="gold">În așteptare</Badge>
            <Badge tone="green">Check-in efectuat</Badge>
          </div>
          <div className="w-64">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Caută oaspete, #BK sau cameră..."
            />
          </div>
        </div>
      </div>

      {/* Horizontal Tape Chart Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <div className="min-w-[1600px]">
            {/* Header Row: Days of the Month */}
            <div
              className="grid border-b border-[#e1e8f0] bg-[#f8fafd]"
              style={{
                gridTemplateColumns: `220px repeat(${daysInMonth}, minmax(48px, 1fr))`,
              }}
            >
              <div
                style={{ gridRow: "1", gridColumn: "1" }}
                className="p-3 border-r border-[#e1e8f0] sticky left-0 bg-[#f8fafd] z-20 flex items-center justify-between"
              >
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                  Unitate fizică
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c69a3f]">
                  {MONTHS_RO[month].slice(0, 3)}
                </span>
              </div>
              {dayColumns.map((col) => (
                <div
                  key={col.dayNum}
                  style={{ gridRow: "1", gridColumn: `${col.dayNum + 1}` }}
                  className={`py-2 text-center border-r border-[#eef2f7] flex flex-col items-center justify-center transition-colors ${
                    col.isToday
                      ? "bg-[#fdf8ec] text-[#8a6420]"
                      : col.isWeekend
                        ? "bg-[#f0f4f9] text-[#4f6280]"
                        : "text-[#2a3b52]"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99]">
                    {col.dowLabel}
                  </span>
                  <span className="text-[13px] font-bold text-[#0d2c5c]">
                    {col.dayNum}
                  </span>
                </div>
              ))}
            </div>

            {/* Body Rows: Physical Units */}
            {loading ? (
              <div className="p-12 text-center text-[13px] text-[#4f6280]">
                Se încarcă diagrama de ocupare...
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="p-12 text-center text-[13px] text-[#4f6280]">
                Nicio unitate fizică nu corespunde filtrului selectat.
              </div>
            ) : (
              filteredRows.map((row) => {
                // Filter bookings that overlap the current month
                const monthBookings = row.bookings
                  .map((b) => {
                    if (!b.check_in || !b.check_out) return null;
                    const ci = new Date(b.check_in);
                    const co = new Date(b.check_out);
                    if (co.getTime() < monthStartMs || ci.getTime() > monthEndMs) return null;

                    const startDay =
                      ci.getFullYear() < year || (ci.getFullYear() === year && ci.getMonth() < month)
                        ? 1
                        : ci.getDate();
                    const endDay =
                      co.getFullYear() > year || (co.getFullYear() === year && co.getMonth() > month)
                        ? daysInMonth + 1
                        : Math.max(startDay + 1, co.getDate());

                    const clampedStart = Math.max(1, Math.min(daysInMonth, startDay));
                    const clampedEnd = Math.max(clampedStart + 1, Math.min(daysInMonth + 1, endDay));

                    return {
                      booking: b,
                      startCol: clampedStart,
                      spanCols: clampedEnd - clampedStart,
                    };
                  })
                  .filter((x): x is NonNullable<typeof x> => x !== null);

                return (
                  <div
                    key={row.unitId}
                    className="relative grid border-b border-[#eef2f7] hover:bg-[#f8fafd]/80 transition-colors"
                    style={{
                      gridTemplateColumns: `220px repeat(${daysInMonth}, minmax(48px, 1fr))`,
                      minHeight: "56px",
                      height: "56px",
                    }}
                  >
                    {/* Sticky Left Unit Cell */}
                    <div
                      style={{ gridRow: "1", gridColumn: "1" }}
                      className="p-2.5 border-r border-[#e1e8f0] sticky left-0 bg-white z-20 flex flex-col justify-center shadow-[2px_0_6px_rgba(13,44,92,0.03)]"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[13px] font-medium text-[#0d2c5c] truncate">
                          {row.unitNumber}
                        </span>
                        <Badge
                          tone={
                            row.unitStatus === "cleaning"
                              ? "gold"
                              : row.unitStatus === "maintenance"
                                ? "red"
                                : "green"
                          }
                        >
                          {row.unitStatus === "cleaning"
                            ? "Curățenie"
                            : row.unitStatus === "maintenance"
                              ? "Mentenanță"
                              : "Activă"}
                        </Badge>
                      </div>
                      <span className="text-[13px] font-normal text-[#4f6280] truncate mt-0.5">
                        {row.roomTitle}
                      </span>
                    </div>

                    {/* Background Day Cells */}
                    {dayColumns.map((col) => (
                      <div
                        key={col.dayNum}
                        style={{ gridRow: "1", gridColumn: `${col.dayNum + 1}` }}
                        className={`border-r border-[#eef2f7] ${
                          col.isToday
                            ? "bg-[#fdf8ec]/40"
                            : col.isWeekend
                              ? "bg-[#f8fafd]/60"
                              : ""
                        }`}
                      />
                    ))}

                    {/* Overlay Booking Bars */}
                    {monthBookings.map(({ booking, startCol, spanCols }) => {
                      const guest = getGuestDisplay(booking);
                      const isPending = booking.status === "pending";
                      const isCheckedIn = Boolean(booking.self_checkin_completed_at);
                      const barStyle = isCheckedIn
                        ? "bg-[#1f6b45] hover:bg-[#165234] text-white border-[#1f6b45] shadow-xs"
                        : isPending
                          ? "bg-[#f4e5c8] hover:bg-[#ebd5ab] text-[#8a6420] border-[#c69a3f] shadow-xs"
                          : "bg-[#0d2c5c] hover:bg-[#07203f] text-white border-[#0d2c5c] shadow-xs";

                      return (
                        <button
                          key={String(booking.id)}
                          type="button"
                          onClick={() =>
                            setSelectedBooking({
                              booking,
                              roomTitle: row.roomTitle,
                              unitNumber: row.unitNumber,
                            })
                          }
                          style={{
                            gridRow: "1",
                            gridColumnStart: startCol + 1,
                            gridColumnEnd: startCol + 1 + spanCols,
                            zIndex: 15,
                          }}
                          title={`${guest} (${booking.booking_code || `#${booking.id}`}) • ${dateFmt(booking.check_in)} → ${dateFmt(booking.check_out)}`}
                          className={`self-center my-auto h-9 mx-0.5 rounded-xl border ${
                            spanCols === 1 ? "px-1 justify-center" : "px-2.5 justify-between gap-1.5"
                          } flex items-center text-[11px] font-semibold uppercase tracking-[0.14em] transition-all cursor-pointer overflow-hidden ${barStyle}`}
                        >
                          <span className="truncate flex items-center gap-1.5 min-w-0">
                            {spanCols === 1 ? (
                              <span className="truncate font-mono font-bold text-[10px] tracking-tight">
                                {booking.booking_code ? booking.booking_code.replace("BK-", "#") : guest.split(" ")[0]}
                              </span>
                            ) : (
                              <>
                                {(booking as any).channel === "booking.com" && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#003580] text-white text-[9px] font-bold shrink-0">
                                    B.
                                  </span>
                                )}
                                {(booking as any).channel === "airbnb" && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#FF385C] text-white text-[9px] font-bold shrink-0">
                                    A.
                                  </span>
                                )}
                                {(booking as any).channel === "expedia" && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#ffc600] text-[#002244] text-[9px] font-bold shrink-0">
                                    E.
                                  </span>
                                )}
                                <span className="truncate normal-case">{guest}</span>
                              </>
                            )}
                          </span>
                          {booking.booking_code && spanCols >= 2 && (
                            <span className={`text-[10px] font-mono font-bold shrink-0 px-1.5 py-0.5 rounded-md hidden sm:inline ${
                              isPending
                                ? "bg-[#c69a3f]/20 text-[#8a6420]"
                                : "bg-black/20 text-white"
                            }`}>
                              {booking.booking_code}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}

            {/* Footer Row: Daily Occupancy Count */}
            <div
              className="grid bg-[#f8fafd] border-t border-[#e1e8f0]"
              style={{
                gridTemplateColumns: `220px repeat(${daysInMonth}, minmax(48px, 1fr))`,
              }}
            >
              <div className="p-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#6b7c99] border-r border-[#e1e8f0] sticky left-0 bg-[#f8fafd] z-10">
                Camere ocupate / zi
              </div>
              {stats.dailyBooked.map((count, idx) => {
                const ratio = filteredRows.length > 0 ? count / filteredRows.length : 0;
                const cellColor =
                  ratio >= 0.8
                    ? "bg-[#e6f2ea] text-[#1f6b45] font-bold"
                    : ratio > 0
                      ? "bg-[#fdf8ec] text-[#8a6420] font-semibold"
                      : "text-[#94a3b8]";
                return (
                  <div
                    key={idx}
                    className={`py-2 text-center text-[13px] font-medium border-r border-[#eef2f7] ${cellColor}`}
                  >
                    {count}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Modal Detalii Rezervare din Tape Chart */}
      <Modal
        open={Boolean(selectedBooking)}
        onClose={() => setSelectedBooking(null)}
        title={
          selectedBooking
            ? `Rezervare ${selectedBooking.booking.booking_code || `#${selectedBooking.booking.id}`}`
            : "Detalii rezervare"
        }
        subtitle={
          selectedBooking ? `${selectedBooking.unitNumber} • ${selectedBooking.roomTitle}` : ""
        }
        footer={
          selectedBooking ? (
            <>
              <GhostButton onClick={() => setSelectedBooking(null)}>Închide</GhostButton>
              <PrimaryButton
                disabled={downloadingPdf}
                onClick={async () => {
                  const ref = String(
                    selectedBooking.booking.booking_code || selectedBooking.booking.id,
                  );
                  setDownloadingPdf(true);
                  try {
                    await downloadBookingInvoicePdf(ref, selectedBooking.booking.booking_code || undefined);
                    toast(`Factura PDF pentru ${ref} a fost descărcată!`, "success");
                  } catch (e: any) {
                    toast(e?.message || "Eroare la descărcarea facturii PDF.", "error");
                  } finally {
                    setDownloadingPdf(false);
                  }
                }}
              >
                <FileDown className="w-4 h-4" />
                {downloadingPdf ? "Se generează PDF..." : "Descarcă factură PDF"}
              </PrimaryButton>
            </>
          ) : null
        }
      >
        {selectedBooking && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-[#f8fafd] p-4 rounded-2xl border border-[#e1e8f0]">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Oaspete titular
                </div>
                <div className="font-semibold text-[13.5px] text-[#0d2c5c] flex items-center gap-1.5 mt-1">
                  <UserCheck className="w-4 h-4 text-[#0d2c5c]" />
                  {getGuestDisplay(selectedBooking.booking)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Status sejur
                </div>
                <div className="mt-1">
                  <Badge tone={statusTone(selectedBooking.booking.status)}>
                    {selectedBooking.booking.status === "confirmed"
                      ? "Confirmată"
                      : selectedBooking.booking.status === "pending"
                        ? "În așteptare"
                        : selectedBooking.booking.status || "Activă"}
                  </Badge>
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Check-in
                </div>
                <div className="font-medium text-[13px] text-[#0d2c5c] mt-1">
                  {dateFmt(selectedBooking.booking.check_in)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Check-out
                </div>
                <div className="font-medium text-[13px] text-[#0d2c5c] mt-1">
                  {dateFmt(selectedBooking.booking.check_out)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Total sejur
                </div>
                <div className="font-['Outfit',sans-serif] font-bold text-lg text-[#0d2c5c] mt-0.5">
                  {money(selectedBooking.booking.total_price)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Cod acces smart lock
                </div>
                <div className="font-mono font-bold text-[13.5px] text-[#0d2c5c] bg-white px-2.5 py-1 rounded-xl border border-[#e1e8f0] flex items-center gap-1.5 mt-1 w-fit">
                  <KeyRound className="w-3.5 h-3.5 text-[#c69a3f]" />
                  {selectedBooking.booking.access_pin || "Se generează la check-in online"}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
                  Canal de distribuție
                </div>
                <div className="text-[13px] font-medium text-[#0d2c5c] flex items-center gap-1.5 mt-1">
                  {(selectedBooking.booking as any).channel === "booking.com" ? (
                    <span className="px-2.5 py-1 rounded-full bg-[#003580] text-white text-[10px] font-bold uppercase tracking-[0.14em]">
                      Booking.com {(selectedBooking.booking as any).external_reference ? `(${(selectedBooking.booking as any).external_reference})` : ""}
                    </span>
                  ) : (selectedBooking.booking as any).channel === "airbnb" ? (
                    <span className="px-2.5 py-1 rounded-full bg-[#FF385C] text-white text-[10px] font-bold uppercase tracking-[0.14em]">
                      Airbnb {(selectedBooking.booking as any).external_reference ? `(${(selectedBooking.booking as any).external_reference})` : ""}
                    </span>
                  ) : (selectedBooking.booking as any).channel === "expedia" ? (
                    <span className="px-2.5 py-1 rounded-full bg-[#ffc600] text-[#002244] text-[10px] font-bold uppercase tracking-[0.14em]">
                      Expedia {(selectedBooking.booking as any).external_reference ? `(${(selectedBooking.booking as any).external_reference})` : ""}
                    </span>
                  ) : (
                    <Badge tone="gold">
                      Rezervare directă Hotel Radu
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
