import { useEffect, useRef, useState } from "react";
import { MoreVertical, Unlink, X, XCircle } from "lucide-react";
import { dateFmt, nights, type AdminUser, type RoomBooking, type RoomUnit } from "../../../lib/admin";
import { Card, TableSkeleton } from "../ui";
import BookingRow from "./BookingRow";
import UnitCalendar from "./UnitCalendar";
import { guestOf, isOngoing, isUpcoming, statusMeta, unitLabel } from "./unitsHelpers";

function BookingMenu({
  booking,
  onUnassign,
  onCancel,
}: {
  booking: RoomBooking;
  onUnassign: () => void;
  onCancel: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);
  const closed = booking.status === "completed" || booking.status === "cancelled";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-xl border border-[#e1e8f0] bg-white text-[#6b7c99] hover:text-[#0d2c5c] hover:bg-[#f8fafd] inline-flex items-center justify-center cursor-pointer"
      >
        <MoreVertical size={14} />
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-50 w-52 overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white p-1.5 shadow-[0_20px_50px_rgba(13,44,92,0.18)]">
          <button
            type="button"
            onClick={() => {
              onUnassign();
              setOpen(false);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-[#2a3b52] hover:bg-[#f8fafd] cursor-pointer"
          >
            <Unlink size={13} /> Dez-atribuie unitatea
          </button>
          <div className="my-1 border-t border-[#eef2f7]" />
          {closed ? (
            <p className="px-2.5 py-1.5 text-[11px] text-[#6b7c99]">
              {booking.status === "completed" ? "Finalizată — nu mai poate fi anulată." : "Deja anulată."}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                onCancel();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
            >
              <XCircle size={13} /> Anulează rezervarea
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function UnitDetail({
  unit,
  index,
  bookings,
  users,
  loading,
  onCopy,
  onUnassign,
  onCancelBooking,
  onClose,
  embedded = false,
}: {
  embedded?: boolean;
  unit: RoomUnit;
  index: number;
  bookings: RoomBooking[];
  users: AdminUser[];
  loading: boolean;
  onCopy: (text: string, label: string) => void;
  onUnassign: (bookingId: string) => void;
  onCancelBooking: (bookingId: string) => void;
  onClose: () => void;
}) {
  const st = statusMeta(unit.status);
  const current = bookings.find(isOngoing);
  const next = bookings.find(isUpcoming);
  const totalNights = bookings.reduce((s, b) => s + nights(b.check_in, b.check_out), 0);

  const facts = [
    { l: "Status", v: st.label, cls: st.pill.split(" ").find((c) => c.startsWith("text-")) || "text-[#0d2c5c]" },
    { l: "Rezervări active", v: String(bookings.length), cls: "text-[#0d2c5c]" },
    { l: "Nopți rezervate", v: String(totalNights), cls: "text-[#c69a3f]" },
    { l: "ID unitate", v: String(unit.id).slice(0, 8), cls: "text-[#6b7c99] font-mono" },
  ];

  const body = (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4 min-w-0">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {facts.map((f) => (
            <div key={f.l} className="rounded-xl border border-[#e1e8f0] bg-white px-3.5 py-3">
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">{f.l}</span>
              <span className={`mt-0.5 block font-['Outfit',sans-serif] text-[17px] font-bold tabular-nums ${f.cls}`}>{f.v}</span>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">
            Rezervări pe această unitate ({bookings.length})
          </p>
          {loading ? (
            <TableSkeleton />
          ) : bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#e1e8f0] bg-white px-4 py-8 text-center text-[12.5px] text-[#6b7c99]">
              Nicio rezervare atribuită acestei unități.
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {bookings.map((b) => (
                <BookingRow
                  key={b.id}
                  booking={b}
                  users={users}
                  onCopy={onCopy}
                  actions={
                    <BookingMenu
                      booking={b}
                      onUnassign={() => onUnassign(String(b.id))}
                      onCancel={() => onCancelBooking(String(b.id))}
                    />
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <UnitCalendar bookings={bookings} />
    </div>
  );

  if (embedded) return body;

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className={`flex h-12 min-w-12 px-2 items-center justify-center rounded-xl border font-mono text-[17px] font-bold ${st.pill}`}>
            {unitLabel(unit, index)}
          </div>
          <div>
            <h3 className="font-['Outfit',sans-serif] text-[18px] font-bold text-[#0d2c5c]">
              Unitatea {unitLabel(unit, index)} · ocupare și rezervări
            </h3>
            <p className="text-[12px] text-[#6b7c99]">
              {current
                ? `Cazat acum: ${guestOf(current)} (până ${dateFmt(current.check_out)})`
                : next
                  ? `Următoarea sosire: ${dateFmt(next.check_in)} — ${guestOf(next)}`
                  : "Nicio rezervare viitoare"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Închide detaliile"
          className="w-8 h-8 rounded-xl border border-[#e1e8f0] bg-white text-[#6b7c99] hover:text-[#0d2c5c] hover:bg-[#f8fafd] inline-flex items-center justify-center cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>
      {body}
    </Card>
  );
}
