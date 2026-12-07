import { useState, useMemo } from "react";
import { Download, Printer, Search, Calendar, BedDouble, Users, CheckCircle2 } from "lucide-react";
import { Card } from "../admin/ui";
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

  const monthLabel = `${MONTHS[month - 1]} ${year}`;

  const monthBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (!b.check_in) return false;
      const d = new Date(b.check_in);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
  }, [bookings, year, month]);

  const filtered = useMemo(() => {
    if (!search.trim()) return monthBookings;
    const q = search.toLowerCase();
    return monthBookings.filter((b) => {
      const code = (b.booking_code || "").toLowerCase();
      const guest = (b.guest_name || b.user_name || "").toLowerCase();
      const email = (b.guest_email || b.user_email || "").toLowerCase();
      const room = (b.room_name || b.room_title || "").toLowerCase();
      return code.includes(q) || guest.includes(q) || email.includes(q) || room.includes(q);
    });
  }, [monthBookings, search]);

  const totalRevenue = useMemo(() => {
    return monthBookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + (Number(b.total_price) || 0), 0);
  }, [monthBookings]);

  const totalNights = useMemo(() => {
    return monthBookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => {
        if (!b.check_in || !b.check_out) return sum + 1;
        const diff = Math.max(1, Math.round((+new Date(b.check_out) - +new Date(b.check_in)) / 864e5));
        return sum + diff;
      }, 0);
  }, [monthBookings]);

  const handleExportCsv = () => {
    if (monthBookings.length === 0) return;
    const headers = [
      "Cod Rezervare",
      "Nume Oaspete",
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
      const nights =
        b.check_in && b.check_out
          ? Math.max(1, Math.round((+new Date(b.check_out) - +new Date(b.check_in)) / 864e5))
          : 1;
      return [
        `"${b.booking_code || `BK-${b.id}`}"`,
        `"${b.guest_name || b.user_name || "Oaspete Anonim"}"`,
        `"${b.guest_email || b.user_email || ""}"`,
        `"${b.room_name || b.room_title || "Camera Standard"}"`,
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

  return (
    <Card className="p-6 border-slate-200/80 shadow-xs space-y-5">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-slate-900">
            Sejururi și încasări
          </h3>
          <p className="text-[12.5px] text-slate-500 mt-0.5">
            Toate sejururile înregistrate pentru <strong className="text-slate-800">{monthLabel}</strong> cu calculul încasărilor aferente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={monthBookings.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-50 cursor-pointer"
            title="Descarcă fișier CSV pentru evidență contabilă"
          >
            <Download size={14} className="text-sky-300" />
            Exportă CSV Contabilitate
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-bold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
            title="Tipărește raportul sau salvează ca PDF"
          >
            <Printer size={14} className="text-slate-500" />
            Tipărește Raport
          </button>
        </div>
      </div>

      {/* Monthly Mini Ledger Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <Calendar size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sejururi Lunare</div>
            <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-indigo-700 tabular-nums">
              {formatNum(monthBookings.length)} rezervări
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-200/80 bg-sky-50 text-sky-600">
            <BedDouble size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Nopți Cazare Realizate</div>
            <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-sky-700 tabular-nums">
              {formatNum(totalNights)} nopți
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Încasări Sejururi</div>
            <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-emerald-700 tabular-nums">
              {formatRon(totalRevenue)}
            </div>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Caută după oaspete, email, cameră sau #BK..."
          className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200/90 text-[13px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 shadow-xs"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2 py-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-slate-500 text-[13px] border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
          {monthBookings.length === 0
            ? `Nu există nicio rezervare înregistrată pentru ${monthLabel}.`
            : "Nicio rezervare nu corespunde căutării tale."}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-slate-50/90 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200/80">
              <tr>
                <th className="py-3.5 px-4">Cod Sejur</th>
                <th className="py-3.5 px-4">Oaspete</th>
                <th className="py-3.5 px-4">Cameră Solicitată</th>
                <th className="py-3.5 px-4">Perioadă Cazare</th>
                <th className="py-3.5 px-4 text-center">Nopți</th>
                <th className="py-3.5 px-4 text-center">Oaspeți</th>
                <th className="py-3.5 px-4 text-right">Valoare Încasată</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((b) => {
                const nightsCount =
                  b.check_in && b.check_out
                    ? Math.max(1, Math.round((+new Date(b.check_out) - +new Date(b.check_in)) / 864e5))
                    : 1;
                const guestName = b.guest_name || b.user_name || "Oaspete Anonim";
                const guestEmail = b.guest_email || b.user_email || "—";
                const roomTitle = b.room_name || b.room_title || "Cameră Standard";
                const code = b.booking_code || `BK-${b.id}`;

                const statusPill =
                  b.status === "confirmed"
                    ? "bg-emerald-50 border-emerald-200/80 text-emerald-700"
                    : b.status === "completed"
                      ? "bg-indigo-50 border-indigo-200/80 text-indigo-700"
                      : b.status === "pending"
                        ? "bg-orange-50 border-orange-200/80 text-orange-700"
                        : "bg-rose-50 border-rose-200/80 text-rose-700";

                const statusText =
                  b.status === "confirmed"
                    ? "Confirmată"
                    : b.status === "completed"
                      ? "Finalizată"
                      : b.status === "pending"
                        ? "În așteptare"
                        : "Anulată";

                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#0d2c5c] text-[12.5px]">
                      {code}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{guestName}</div>
                      <div className="text-[11.5px] text-slate-500">{guestEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/70 bg-sky-50/80 px-2.5 py-1 font-semibold text-sky-800 text-[11.5px]">
                        <BedDouble size={13} className="text-sky-600" />
                        {roomTitle}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 tabular-nums">
                        {b.check_in?.slice(0, 10)} → {b.check_out?.slice(0, 10)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-900 tabular-nums">
                      {nightsCount}
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-600">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Users size={13} className="text-slate-400" />
                        {(b.guests_adults || 1) + (b.guests_children || 0)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right !font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[13.5px] text-slate-900 tabular-nums">
                      {formatRon(b.total_price)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusPill}`}>
                        {statusText}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
