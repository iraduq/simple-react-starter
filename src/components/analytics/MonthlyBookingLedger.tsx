import { useState, useMemo } from "react";
import {
  Download,
  Printer,
  Search,
  CalendarDays,
  BedDouble,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { formatRon, formatNum, MONTHS } from "./shared";

export interface LedgerBooking {
  id: string | number;
  booking_code?: string;
  guest_name?: string;
  user_name?: string;
  guest_email?: string;
  user_email?: string;
  room_name?: string;
  room_title?: string;
  check_in?: string;
  check_out?: string;
  total_price?: number;
  guests_adults?: number;
  guests_children?: number;
  status?: string;
}

type StatusFilter = "all" | "confirmed" | "completed" | "pending" | "cancelled";

function formatShortRoDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short" });
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "OA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function computeNights(checkIn?: string, checkOut?: string): number {
  if (!checkIn || !checkOut) return 1;
  return Math.max(1, Math.round((+new Date(checkOut) - +new Date(checkIn)) / 864e5));
}

export default function MonthlyBookingLedger({
  year,
  month,
  bookings,
  loading,
}: {
  year: number;
  month: number;
  bookings: LedgerBooking[];
  loading: boolean;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const monthLabel = `${MONTHS[month - 1]} ${year}`;

  const monthBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (!b.check_in) return false;
      const d = new Date(b.check_in);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
  }, [bookings, year, month]);

  const statusCounts = useMemo(() => {
    const counts = { all: monthBookings.length, confirmed: 0, completed: 0, pending: 0, cancelled: 0 };
    for (const b of monthBookings) {
      if (b.status === "confirmed") counts.confirmed += 1;
      else if (b.status === "completed") counts.completed += 1;
      else if (b.status === "pending") counts.pending += 1;
      else if (b.status === "cancelled") counts.cancelled += 1;
    }
    return counts;
  }, [monthBookings]);

  const filtered = useMemo(() => {
    return monthBookings.filter((b) => {
      if (statusFilter !== "all" && (b.status || "confirmed") !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      const code = (b.booking_code || "").toLowerCase();
      const guest = (b.guest_name || b.user_name || "").toLowerCase();
      const email = (b.guest_email || b.user_email || "").toLowerCase();
      const room = (b.room_name || b.room_title || "").toLowerCase();
      return code.includes(q) || guest.includes(q) || email.includes(q) || room.includes(q);
    });
  }, [monthBookings, search, statusFilter]);

  const activeBookings = useMemo(
    () => monthBookings.filter((b) => b.status !== "cancelled"),
    [monthBookings],
  );

  const totalRevenue = useMemo(
    () => activeBookings.reduce((sum, b) => sum + (Number(b.total_price) || 0), 0),
    [activeBookings],
  );

  const totalNights = useMemo(
    () => activeBookings.reduce((sum, b) => sum + computeNights(b.check_in, b.check_out), 0),
    [activeBookings],
  );

  const avgStayNights = activeBookings.length > 0 ? totalNights / activeBookings.length : 0;
  const avgNightlyRate = totalNights > 0 ? totalRevenue / totalNights : 0;

  const filteredTotals = useMemo(() => {
    let nights = 0;
    let revenue = 0;
    for (const b of filtered) {
      nights += computeNights(b.check_in, b.check_out);
      if (b.status !== "cancelled") {
        revenue += Number(b.total_price) || 0;
      }
    }
    return { nights, revenue };
  }, [filtered]);

  const handleExportCsv = () => {
    if (monthBookings.length === 0) return;
    const headers = [
      "Cod rezervare",
      "Nume oaspete",
      "Email",
      "Camera",
      "Check-in",
      "Check-out",
      "Nopti",
      "Adulti",
      "Copii",
      "Total RON",
      "Status",
    ];

    const rows = monthBookings.map((b) => {
      const nights = computeNights(b.check_in, b.check_out);
      return [
        `"${b.booking_code || `BK-${b.id}`}"`,
        `"${b.guest_name || b.user_name || "Oaspete anonim"}"`,
        `"${b.guest_email || b.user_email || ""}"`,
        `"${b.room_name || b.room_title || "Cameră standard"}"`,
        `"${b.check_in ? b.check_in.slice(0, 10) : ""}"`,
        `"${b.check_out ? b.check_out.slice(0, 10) : ""}"`,
        nights,
        b.guests_adults || 1,
        b.guests_children || 0,
        Number(b.total_price || 0).toFixed(2),
        `"${b.status || "confirmed"}"`,
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Raport_Sejururi_Hotel_Radu_${year}_${String(month).padStart(2, "0")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const filterChips: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "Toate", count: statusCounts.all },
    { id: "confirmed", label: "Confirmate", count: statusCounts.confirmed },
    ...(statusCounts.completed > 0
      ? [{ id: "completed" as const, label: "Finalizate", count: statusCounts.completed }]
      : []),
    ...(statusCounts.pending > 0
      ? [{ id: "pending" as const, label: "În așteptare", count: statusCounts.pending }]
      : []),
    ...(statusCounts.cancelled > 0
      ? [{ id: "cancelled" as const, label: "Anulate", count: statusCounts.cancelled }]
      : []),
  ];

  return (
    <div className="rounded-2xl border border-[#dce6f2] bg-white p-5 sm:p-6 shadow-[0_12px_30px_-22px_rgba(15,41,80,0.2)] space-y-5">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#eef3f9]">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284c7]">
            Evidență financiară · {monthLabel}
          </span>
          <h3 className="m-0 mt-1 text-[20px] font-extrabold text-[#133466] leading-tight">
            Sejururi și încasări
          </h3>
          <p className="m-0 mt-1 text-[12.5px] text-slate-500">
            Toate sejururile înregistrate pentru <strong className="text-[#133466]">{monthLabel}</strong> cu calculul încasărilor aferente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={monthBookings.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border-none bg-[#0f2950] px-4 py-2.5 text-[12px] font-bold text-white shadow-xs transition hover:bg-[#0284c7] disabled:opacity-50 cursor-pointer"
            title="Descarcă fișier CSV pentru evidență contabilă"
          >
            <Download size={14} className="text-sky-200" />
            <span>Exportă CSV contabilitate</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 py-2.5 text-[12px] font-bold text-[#133466] transition hover:border-[#0284c7] hover:bg-[#f4f8fd] cursor-pointer"
            title="Tipărește raportul sau salvează ca PDF"
          >
            <Printer size={14} className="text-[#0284c7]" />
            <span>Tipărește raport</span>
          </button>
        </div>
      </div>

      {/* Monthly KPI Summary — Hotel Radu Coastal Palette */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Sejururi lunare
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]">
              <CalendarDays size={17} />
            </span>
          </div>
          <div className="mt-2 text-[24px] font-extrabold text-[#133466] leading-tight tabular-nums">
            {formatNum(monthBookings.length)} rezervări
          </div>
          <p className="mt-1 mb-0 text-[12px] text-slate-500">
            {statusCounts.cancelled > 0
              ? `${activeBookings.length} active · ${statusCounts.cancelled} anulate`
              : `${activeBookings.length} sejururi active în lună`}
          </p>
        </div>

        <div className="rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Nopți cazare realizate
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce6f2] bg-white text-[#133466]">
              <BedDouble size={17} />
            </span>
          </div>
          <div className="mt-2 text-[24px] font-extrabold text-[#133466] leading-tight tabular-nums">
            {formatNum(totalNights)} nopți
          </div>
          <p className="mt-1 mb-0 text-[12px] text-slate-500 tabular-nums">
            {avgStayNights > 0
              ? `Medie ${avgStayNights.toFixed(1)} nopți / sejur`
              : "Fără nopți înregistrate"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#cce3f9] bg-gradient-to-br from-[#f2f8ff] via-white to-[#eef6ff]/70 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0369a1]">
              Total încasări sejururi
            </span>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-white shadow-xs">
              <Wallet size={17} className="text-sky-200" />
            </span>
          </div>
          <div className="mt-2 text-[24px] font-extrabold text-[#0284c7] leading-tight tabular-nums">
            {formatRon(totalRevenue)}
          </div>
          <p className="mt-1 mb-0 text-[12px] text-slate-500 tabular-nums">
            {avgNightlyRate > 0
              ? `Tarif mediu ${formatRon(avgNightlyRate)} / noapte`
              : "Încasări nete pe luna selectată"}
          </p>
        </div>
      </div>

      {/* Unified Toolbar + Table Frame */}
      <div className="overflow-hidden rounded-2xl border border-[#dce6f2] bg-white">
        {/* Integrated Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#eef3f9] bg-[#f8fbff] px-4 py-3.5 sm:px-5">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Caută după oaspete, email, cameră sau cod..."
              className="w-full rounded-xl border border-[#dce6f2] bg-white pl-10 pr-9 py-2 text-[13px] font-medium text-[#133466] placeholder:text-slate-400 outline-none transition focus:border-[#0284c7] focus:ring-3 focus:ring-[#0284c7]/10"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Șterge căutarea"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#133466] cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filterChips.length > 1 && (
              <div className="inline-flex items-center gap-1 rounded-xl border border-[#e3ecf7] bg-white p-1">
                {filterChips.map((chip) => {
                  const active = statusFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setStatusFilter(chip.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition border-none cursor-pointer ${
                        active
                          ? "bg-[#0f2950] text-white shadow-xs"
                          : "bg-transparent text-slate-500 hover:bg-[#f4f8fd] hover:text-[#133466]"
                      }`}
                    >
                      <span>{chip.label}</span>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tabular-nums leading-none ${
                          active ? "bg-white/15 text-sky-100" : "bg-[#f4f8fd] text-slate-500"
                        }`}
                      >
                        {chip.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            <span className="text-[11.5px] font-semibold text-slate-400 tabular-nums px-1">
              {filtered.length} din {monthBookings.length}
            </span>
          </div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div className="space-y-2.5 p-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-[#f4f8fd] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 px-6 text-center text-slate-500 text-[13px] bg-[#fafcff]">
            {monthBookings.length === 0
              ? `Nu există nicio rezervare înregistrată pentru ${monthLabel}.`
              : "Nicio rezervare nu corespunde filtrului sau căutării tale."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[13px] border-collapse">
              <thead className="bg-[#fafcff] text-slate-400 font-bold uppercase tracking-[0.12em] text-[10.5px] border-b border-[#eef3f9]">
                <tr>
                  <th className="py-3.5 pl-5 pr-3">Cod sejur</th>
                  <th className="py-3.5 px-3">Oaspete</th>
                  <th className="py-3.5 px-3">Cameră</th>
                  <th className="py-3.5 px-3">Perioadă cazare</th>
                  <th className="py-3.5 px-3 text-center">Nopți</th>
                  <th className="py-3.5 px-3 text-center">Oaspeți</th>
                  <th className="py-3.5 px-3 text-right">Valoare încasată</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3f9] text-slate-700">
                {filtered.map((b) => {
                  const nightsCount = computeNights(b.check_in, b.check_out);
                  const guestName = (b.guest_name || b.user_name || "").trim() || "Oaspete anonim";
                  const guestEmail = (b.guest_email || b.user_email || "").trim();
                  const roomTitle = b.room_name || b.room_title || "Cameră standard";
                  const code = b.booking_code || `BK-${b.id}`;
                  const totalPrice = Number(b.total_price) || 0;
                  const perNight = nightsCount > 0 ? totalPrice / nightsCount : totalPrice;
                  const guestsTotal = (b.guests_adults || 1) + (b.guests_children || 0);

                  const statusConfig =
                    b.status === "confirmed"
                      ? {
                          pill: "bg-emerald-50 border-emerald-200/80 text-emerald-700",
                          dot: "bg-emerald-500",
                          text: "Confirmată",
                        }
                      : b.status === "completed"
                        ? {
                            pill: "bg-[#eef6ff] border-[#cce3f9] text-[#0369a1]",
                            dot: "bg-[#0284c7]",
                            text: "Finalizată",
                          }
                        : b.status === "pending"
                          ? {
                              pill: "bg-sky-50 border-sky-200 text-[#0284c7]",
                              dot: "bg-sky-400",
                              text: "În așteptare",
                            }
                          : {
                              pill: "bg-rose-50 border-rose-200/80 text-rose-700",
                              dot: "bg-rose-500",
                              text: "Anulată",
                            };

                  return (
                    <tr key={b.id} className="bg-white hover:bg-[#f7fbff] transition-colors">
                      <td className="py-3.5 pl-5 pr-3 align-middle whitespace-nowrap">
                        <span className="inline-flex items-center rounded-lg border border-[#dce6f2] bg-[#f4f8fd] px-2.5 py-1 font-mono text-[12px] font-bold text-[#133466]">
                          {code}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-middle">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#cce3f9] bg-[#eef6ff] text-[11px] font-extrabold text-[#0369a1]">
                            {getInitials(guestName)}
                          </span>
                          <div className="min-w-0">
                            <div className="font-bold text-[#133466] leading-snug truncate max-w-[180px]">
                              {guestName}
                            </div>
                            {guestEmail && (
                              <div className="text-[11.5px] text-slate-400 truncate max-w-[180px]">
                                {guestEmail}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-1 text-[11.5px] font-semibold text-[#0369a1]">
                          <BedDouble size={13} className="text-[#0284c7] shrink-0" />
                          {roomTitle}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 font-semibold text-[#133466] tabular-nums text-[12.5px]">
                          <CalendarDays size={13} className="text-[#0284c7] shrink-0" />
                          <span>
                            {formatShortRoDate(b.check_in)} – {formatShortRoDate(b.check_out)}
                          </span>
                          <span className="text-slate-400 font-medium">{year}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-middle text-center whitespace-nowrap">
                        <span className="inline-flex min-w-[28px] items-center justify-center rounded-lg bg-[#f4f8fd] px-2 py-0.5 text-[12.5px] font-bold text-[#133466] tabular-nums">
                          {nightsCount}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-middle text-center whitespace-nowrap text-slate-600">
                        <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold tabular-nums">
                          <Users size={13} className="text-[#0284c7]" />
                          {guestsTotal}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-middle text-right whitespace-nowrap">
                        <div className="font-extrabold text-[13.5px] text-[#133466] tabular-nums leading-tight">
                          {formatRon(totalPrice)}
                        </div>
                        <div className="text-[11px] font-medium text-slate-400 tabular-nums mt-0.5">
                          {formatRon(perNight)} / noapte
                        </div>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusConfig.pill}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot}`} />
                          {statusConfig.text}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#dce6f2] bg-[#f8fbff] text-[12px]">
                  <td colSpan={4} className="py-3 pl-5 pr-3 font-semibold text-slate-500">
                    Total afișat ({filtered.length} {filtered.length === 1 ? "sejur" : "sejururi"})
                  </td>
                  <td className="py-3 px-3 text-center font-bold text-[#133466] tabular-nums">
                    {formatNum(filteredTotals.nights)}
                  </td>
                  <td className="py-3 px-3" />
                  <td className="py-3 px-3 text-right font-extrabold text-[#0284c7] tabular-nums text-[13.5px]">
                    {formatRon(filteredTotals.revenue)}
                  </td>
                  <td className="py-3 pl-3 pr-5" />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
