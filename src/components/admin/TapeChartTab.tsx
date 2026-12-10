import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { dateFmt, downloadBookingInvoicePdf, get, list, type Room, type RoomBooking, type RoomUnit } from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";
import { Badge, Card, GhostButton, SectionHeader } from "./ui";
import { OtaChannelLogo } from "./channel-manager/OtaBrandLogos";
import { detectTapeChannel, getGuestDisplay, TapeBookingDetailsModal, TapeChartKpiHeader, type EnrichedUnitRow } from "./tape-chart/TapeChartWidgets";

const MONTHS_RO = ["Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];
const DAYS_SHORT_RO = ["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sâ"];

function getSoftBarStyle(booking: RoomBooking) {
  if (booking.status === "pending") return "bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200/90";
  const ch = detectTapeChannel(booking);
  if (ch === "booking.com") return "bg-blue-50 hover:bg-blue-100/90 text-[#003580] border-blue-200/90";
  if (ch === "airbnb") return "bg-rose-50 hover:bg-rose-100/90 text-[#FF385C] border-rose-200/90";
  if (ch === "expedia") return "bg-slate-100 hover:bg-slate-200/80 text-slate-800 border-slate-300";
  return "bg-emerald-50 hover:bg-emerald-100/90 text-emerald-700 border-emerald-200/90";
}

export default function TapeChartTab() {
  const { toast } = useToast();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [loading, setLoading] = useState(true);
  const [unitRows, setUnitRows] = useState<EnrichedUnitRow[]>([]);
  const [roomFilter, setRoomFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<{ booking: RoomBooking; roomTitle: string; unitNumber: string } | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const loadAllTimelineData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const rooms = list<Room>(await get<unknown>("/rooms"));
      const detailed = await Promise.all(rooms.map(async (r) => {
        try {
          const [roomDetail, roomBks] = await Promise.all([get<Room>(`/rooms/${r.id}`), get<unknown>(`/rooms/${r.id}/bookings`)]);
          return { room: roomDetail || r, units: roomDetail?.units || r.units || [], bookings: list<RoomBooking>(roomBks).filter((b) => b.status !== "cancelled") };
        } catch { return { room: r, units: r.units || [], bookings: [] as RoomBooking[] }; }
      }));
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
            if (String(b.unit_id ?? b.room_unit_id ?? b.unit?.id ?? "") === uId) { assignedIds.add(String(b.id)); return true; }
            return false;
          });
          rows.push({ unitId: uId, unitNumber: `Camera ${uNum}`, unitStatus: u.status || "active", roomId: rId, roomTitle: rTitle, bookings: unitBks });
        });
        const unassigned = item.bookings.filter((b) => !assignedIds.has(String(b.id)));
        if (unassigned.length > 0 || unitsList.length === 0) {
          rows.push({ unitId: `unassigned-${rId}`, unitNumber: unitsList.length === 0 ? "Unitate Principală" : "Alocare Automată", unitStatus: "active", roomId: rId, roomTitle: rTitle, bookings: unassigned });
        }
      }
      setUnitRows(rows);
    } catch (err: any) { if (!silent) toast(err?.message || "Eroare la încărcarea diagramei de ocupare.", "error"); }
    finally { if (!silent) setLoading(false); }
  }, [toast]);

  useEffect(() => { void loadAllTimelineData(); }, [loadAllTimelineData]);
  useAdminLiveSync({ topic: "all", onSync: () => loadAllTimelineData(true) });

  const daysInMonth = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);
  const dayColumns = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const d = new Date(year, month, dayNum);
    const dow = d.getDay();
    return { dayNum, dowLabel: DAYS_SHORT_RO[dow], isWeekend: dow === 0 || dow === 6, isToday: d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate() };
  }), [year, month, daysInMonth]);

  const distinctRooms = useMemo(() => {
    const map = new Map<string, string>();
    unitRows.forEach((r) => map.set(r.roomId, r.roomTitle));
    return Array.from(map.entries());
  }, [unitRows]);

  const filteredRows = useMemo(() => unitRows.filter((row) => {
    if (roomFilter !== "all" && row.roomId !== roomFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return row.unitNumber.toLowerCase().includes(q) || row.roomTitle.toLowerCase().includes(q) || row.bookings.some((b) => getGuestDisplay(b).toLowerCase().includes(q) || String(b.booking_code || "").toLowerCase().includes(q));
  }), [unitRows, roomFilter, search]);

  const monthStartMs = useMemo(() => new Date(year, month, 1, 0, 0, 0).getTime(), [year, month]);
  const monthEndMs = useMemo(() => new Date(year, month, daysInMonth, 23, 59, 59).getTime(), [year, month, daysInMonth]);

  const stats = useMemo(() => {
    const dailyBooked = new Array(daysInMonth).fill(0);
    let activeBookingsCount = 0; let monthRevenue = 0;
    const seenBk = new Set<string>();
    filteredRows.forEach((row) => row.bookings.forEach((b) => {
      if (!b.check_in || !b.check_out) return;
      const ci = new Date(b.check_in).getTime(); const co = new Date(b.check_out).getTime();
      if (co < monthStartMs || ci > monthEndMs) return;
      if (!seenBk.has(String(b.id))) { seenBk.add(String(b.id)); activeBookingsCount++; monthRevenue += Number(b.total_price || 0); }
      for (let d = 1; d <= daysInMonth; d++) {
        const dayTime = new Date(year, month, d, 14, 0, 0).getTime();
        if (dayTime >= ci && dayTime < co) dailyBooked[d - 1] += 1;
      }
    }));
    const avgOccupancy = Math.min(100, Math.round((dailyBooked.reduce((a, b) => a + b, 0) / Math.max(1, filteredRows.length * daysInMonth)) * 100));
    return { dailyBooked, activeBookingsCount, monthRevenue, avgOccupancy };
  }, [filteredRows, daysInMonth, monthStartMs, monthEndMs, year, month]);

  return (
    <div>
      <SectionHeader
        eyebrow="Sistem de gestiune hotelieră (PMS)"
        title="Diagramă de ocupare a camerelor (tape chart)"
        description="Vizualizare completă pe unități fizice (Camera 101, 102...) și zilele lunii. Apasă pe orice rezervare pentru detalii, PIN Smart Lock sau descărcarea facturii PDF."
        actions={<div className="flex flex-wrap items-center gap-2"><GhostButton size="sm" onClick={() => month === 0 ? (setMonth(11), setYear((y) => y - 1)) : setMonth((m) => m - 1)} aria-label="Luna anterioară"><ChevronLeft className="w-3.5 h-3.5" /></GhostButton><button type="button" onClick={() => { const t = new Date(); setYear(t.getFullYear()); setMonth(t.getMonth()); }} className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 font-extrabold text-xs min-w-[160px] text-center shadow-2xs text-slate-900 transition cursor-pointer">{MONTHS_RO[month]} {year}</button><GhostButton size="sm" onClick={() => month === 11 ? (setMonth(0), setYear((y) => y + 1)) : setMonth((m) => m + 1)} aria-label="Luna următoare"><ChevronRight className="w-3.5 h-3.5" /></GhostButton></div>}
      />

      <TapeChartKpiHeader unitCount={filteredRows.length} monthLabel={MONTHS_RO[month]} activeBookingsCount={stats.activeBookingsCount} avgOccupancy={stats.avgOccupancy} monthRevenue={stats.monthRevenue} distinctRooms={distinctRooms} roomFilter={roomFilter} setRoomFilter={setRoomFilter} search={search} setSearch={setSearch} />

      <Card className="p-3 sm:p-7 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">Matrice de ocupare zilnică (Direct vs. OTA)</h3>
          <Badge tone="green"><ShieldCheck size={13} className="text-[#1f6b45] inline-block mr-1" /><span>Alocare fără suprapuneri</span></Badge>
        </div>
        <div className="overflow-x-auto overscroll-x-contain">
          {/* Pe telefon: coloana camerelor și zilele sunt mai înguste, ca să încapă mai multe zile pe ecran. */}
          <div className="[--unit-col:108px] [--day-col:40px] sm:[--unit-col:220px] sm:[--day-col:46px] min-w-[1348px] sm:min-w-[1580px]">
            <div className="grid border-b border-slate-200/80 bg-white" style={{ gridTemplateColumns: `var(--unit-col) repeat(${daysInMonth}, minmax(var(--day-col), 1fr))` }}>
              <div style={{ gridRow: "1", gridColumn: "1" }} className="py-3 px-2 sm:px-3.5 border-r border-slate-100 sticky left-0 bg-white z-20 flex items-center justify-between gap-1">
                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">Cameră<span className="hidden sm:inline"> / Unitate</span></span>
                <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-indigo-600">{MONTHS_RO[month].slice(0, 3)}</span>
              </div>
              {dayColumns.map((col) => (
                <div key={col.dayNum} style={{ gridRow: "1", gridColumn: `${col.dayNum + 1}` }} className={`py-2 text-center border-r border-slate-100 flex flex-col items-center justify-center ${col.isToday ? "bg-indigo-50/80 text-indigo-700" : col.isWeekend ? "bg-slate-50/70 text-slate-700" : "text-slate-600"}`}>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{col.dowLabel}</span>
                  <span className="text-[13px] font-extrabold text-slate-900">{col.dayNum}</span>
                </div>
              ))}
            </div>

            {loading ? <div className="p-12 text-center text-sm text-slate-500">Se încarcă diagrama de ocupare...</div> : filteredRows.length === 0 ? <div className="p-12 text-center text-sm text-slate-500">Nicio unitate fizică găsită.</div> : filteredRows.map((row) => {
              const monthBookings = row.bookings.map((b) => {
                if (!b.check_in || !b.check_out) return null;
                const ci = new Date(b.check_in); const co = new Date(b.check_out);
                if (co.getTime() < monthStartMs || ci.getTime() > monthEndMs) return null;
                const startDay = ci.getFullYear() < year || (ci.getFullYear() === year && ci.getMonth() < month) ? 1 : ci.getDate();
                const endDay = co.getFullYear() > year || (co.getFullYear() === year && co.getMonth() > month) ? daysInMonth + 1 : Math.max(startDay + 1, co.getDate());
                const clampedStart = Math.max(1, Math.min(daysInMonth, startDay));
                const clampedEnd = Math.max(clampedStart + 1, Math.min(daysInMonth + 1, endDay));
                return { booking: b, startCol: clampedStart, spanCols: clampedEnd - clampedStart };
              }).filter((x): x is NonNullable<typeof x> => x !== null);

              return (
                <div key={row.unitId} className="relative grid border-b border-slate-100 hover:bg-slate-50/50 transition-colors" style={{ gridTemplateColumns: `var(--unit-col) repeat(${daysInMonth}, minmax(var(--day-col), 1fr))`, minHeight: "56px", height: "56px" }}>
                  <div style={{ gridRow: "1", gridColumn: "1" }} className="py-2.5 px-2 sm:px-3.5 min-w-0 border-r border-slate-100 sticky left-0 bg-white z-20 flex flex-col justify-center">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[12px] sm:text-[13px] font-bold text-slate-900 truncate">{row.unitNumber}</span>
                      {/* Pe telefon starea camerei e un punct colorat; eticheta întreagă nu încape. */}
                      <span aria-hidden="true" className={`sm:hidden w-2 h-2 shrink-0 rounded-full ${row.unitStatus === "cleaning" ? "bg-amber-500" : row.unitStatus === "maintenance" ? "bg-rose-500" : "bg-emerald-500"}`} />
                      <span className="hidden sm:inline-flex">
                      <Badge tone={row.unitStatus === "cleaning" ? "gold" : row.unitStatus === "maintenance" ? "red" : "green"}>{row.unitStatus === "cleaning" ? "Curățenie" : row.unitStatus === "maintenance" ? "Mentenanță" : "Activă"}</Badge>
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-slate-500 truncate">{row.roomTitle}</span>
                  </div>
                  {dayColumns.map((col) => <div key={col.dayNum} style={{ gridRow: "1", gridColumn: `${col.dayNum + 1}` }} className={`border-r border-slate-100/80 ${col.isToday ? "bg-indigo-50/35" : col.isWeekend ? "bg-slate-50/40" : ""}`} />)}
                  {monthBookings.map(({ booking, startCol, spanCols }) => {
                    const guest = getGuestDisplay(booking); const ch = detectTapeChannel(booking);
                    return (
                      <button key={String(booking.id)} type="button" onClick={() => setSelectedBooking({ booking, roomTitle: row.roomTitle, unitNumber: row.unitNumber })} style={{ gridRow: "1", gridColumnStart: startCol + 1, gridColumnEnd: startCol + 1 + spanCols, zIndex: 15 }} title={`${guest} (${booking.booking_code || `#${booking.id}`}) • ${dateFmt(booking.check_in)} → ${dateFmt(booking.check_out)}`} className={`self-center my-auto h-9 mx-0.5 sm:mx-1 min-w-0 rounded-full border ${spanCols === 1 ? "px-1 sm:px-1.5 justify-center" : "px-2 sm:px-3 justify-between gap-1.5"} flex items-center text-[11px] font-extrabold transition-all cursor-pointer overflow-hidden ${getSoftBarStyle(booking)}`}>
                        <span className="truncate flex items-center gap-1.5 min-w-0">
                          {spanCols === 1 ? <span className="truncate font-mono text-[10px]">{booking.booking_code ? booking.booking_code.replace("BK-", "#") : guest.split(" ")[0]}</span> : <>{ch !== "direct" && <OtaChannelLogo channel={ch} size={16} />}<span className="truncate">{guest}</span></>}
                        </span>
                        {booking.booking_code && spanCols >= 2 && <span className="text-[10px] font-mono font-bold opacity-75 shrink-0 hidden sm:inline">#{booking.booking_code}</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}

            <div className="grid bg-white border-t border-slate-200/80" style={{ gridTemplateColumns: `var(--unit-col) repeat(${daysInMonth}, minmax(var(--day-col), 1fr))` }}>
              <div className="py-3 px-2 sm:px-3.5 text-[9.5px] sm:text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 border-r border-slate-100 sticky left-0 bg-white z-10">Camere ocupate / zi</div>
              {stats.dailyBooked.map((count, idx) => <div key={idx} className={`py-2.5 text-center text-xs border-r border-slate-100 tabular-nums ${count > 0 ? "text-emerald-700 font-extrabold bg-emerald-50/60" : "text-slate-400 font-medium"}`}>{count}</div>)}
            </div>
          </div>
        </div>
      </Card>

      <TapeBookingDetailsModal selectedBooking={selectedBooking} onClose={() => setSelectedBooking(null)} downloadingPdf={downloadingPdf} onDownloadPdf={async () => {
        if (!selectedBooking) return;
        const ref = String(selectedBooking.booking.booking_code || selectedBooking.booking.id);
        setDownloadingPdf(true);
        try { await downloadBookingInvoicePdf(ref, selectedBooking.booking.booking_code || undefined); toast(`Factura PDF pentru ${ref} a fost descărcată!`, "success"); }
        catch (e: any) { toast(e?.message || "Eroare la descărcarea facturii PDF.", "error"); }
        finally { setDownloadingPdf(false); }
      }} />
    </div>
  );
}
