import type { ReactNode } from "react";
import { Copy, CalendarDays, Moon } from "lucide-react";
import { dateFmt, money, nights, type AdminUser, type RoomBooking } from "../../../lib/admin";
import { bookingStatusMeta, initialsOf, isOngoing, resolveGuest } from "./unitsHelpers";

export default function BookingRow({
  booking: b,
  users,
  onCopy,
  actions,
  accent = "slate",
}: {
  booking: RoomBooking;
  users: AdminUser[];
  onCopy: (text: string, label: string) => void;
  actions?: ReactNode;
  accent?: "slate" | "amber";
}) {
  const { name, email } = resolveGuest(b, users);
  const st = bookingStatusMeta(b.status);
  const live = isOngoing(b);
  const shortId = String(b.id).length > 8 ? String(b.id).slice(0, 8) : String(b.id);

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border bg-white px-4 py-3 transition-colors ${
        live ? "border-[#003580]/30 bg-blue-50/30" : accent === "amber" ? "border-amber-200" : "border-[#e1e8f0] hover:border-[#0d2c5c]"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 text-[12px] font-bold ${
            live ? "bg-[#003580] border-[#003580] text-white" : "bg-[#f8fafd] border-[#e1e8f0] text-[#2a3b52]"
          }`}
        >
          {initialsOf(name)}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onCopy(String(b.user_id || ""), "ID client")}
              title="Copiază ID-ul clientului"
              className="group inline-flex items-center gap-1 text-[13px] font-bold text-[#0d2c5c] hover:text-[#003580] cursor-pointer"
            >
              {name}
              {b.user_id && <Copy size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
            </button>
            <button
              type="button"
              onClick={() => onCopy(String(b.id), "ID rezervare")}
              title="Copiază ID-ul rezervării"
              className="group inline-flex items-center gap-1 rounded-md bg-[#eef2f7] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#6b7c99] hover:text-[#0d2c5c] cursor-pointer"
            >
              #{b.booking_code || shortId}
              <Copy size={9} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </div>
          {email && <p className="text-[11.5px] text-[#6b7c99] truncate">{email}</p>}
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11.5px] text-[#6b7c99]">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={11} className="text-[#6b7c99]" />
              {dateFmt(b.check_in)} → {dateFmt(b.check_out)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Moon size={11} className="text-[#6b7c99]" />
              {nights(b.check_in, b.check_out)} nopți
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {b.total_price != null && (
          <span className="text-[13px] font-bold text-[#c69a3f] tabular-nums mr-1">{money(b.total_price)}</span>
        )}
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] ${st.cls}`}>
          {st.label}
        </span>
        {live && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#003580] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Cazat
          </span>
        )}
        {actions}
      </div>
    </div>
  );
}
