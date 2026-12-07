import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  const [coords, setCoords] = useState<{ top: number; left: number; openUp: boolean }>({
    top: 0,
    left: 0,
    openUp: false,
  });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleOpen = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const menuWidth = 216;
      const estHeight = 115;
      const openUp = window.innerHeight - rect.bottom < estHeight + 16 && rect.top > estHeight + 16;
      const left = Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));
      setCoords({
        top: openUp ? rect.top - 8 : rect.bottom + 8,
        left,
        openUp,
      });
    }
    setOpen((v) => !v);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onClose = () => setOpen(false);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onClose, true);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onClose, true);
      window.removeEventListener("resize", onClose);
    };
  }, [open]);

  const closed = booking.status === "completed" || booking.status === "cancelled";

  return (
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className={`w-8 h-8 rounded-xl border inline-flex items-center justify-center transition cursor-pointer ${
          open
            ? "border-[#0d2c5c] bg-[#0d2c5c] text-white"
            : "border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50"
        }`}
      >
        <MoreVertical size={14} />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              transform: coords.openUp ? "translateY(-100%)" : undefined,
              zIndex: 9999,
            }}
            className="w-[216px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_20px_50px_rgba(13,44,92,0.18)]"
          >
            <button
              type="button"
              onClick={() => {
                onUnassign();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] font-bold text-slate-700 hover:bg-indigo-50/70 hover:text-[#0d2c5c] cursor-pointer transition-colors"
            >
              <Unlink size={13} className="text-indigo-600" /> Dez-atribuie unitatea
            </button>
            <div className="my-1 border-t border-slate-100" />
            {closed ? (
              <p className="px-3 py-1.5 text-[11px] text-slate-400">
                {booking.status === "completed" ? "Finalizată — nu mai poate fi anulată." : "Deja anulată."}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onCancel();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
              >
                <XCircle size={13} /> Anulează rezervarea
              </button>
            )}
          </div>,
          document.body,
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
    { l: "Status", v: st.label, cls: st.textCls },
    { l: "Rezervări active", v: String(bookings.length), cls: "text-[#0d2c5c]" },
    { l: "Nopți rezervate", v: String(totalNights), cls: "text-indigo-700" },
    { l: "ID unitate", v: String(unit.id).slice(0, 8), cls: "text-slate-500 font-mono" },
  ];

  const body = (
    <div className="grid gap-5 lg:grid-cols-[1fr_330px]">
      <div className="space-y-4 min-w-0">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {facts.map((f) => (
            <div key={f.l} className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-3">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">{f.l}</span>
              <span className={`mt-1 block !font-['Plus_Jakarta_Sans',sans-serif] text-[17px] font-extrabold tabular-nums ${f.cls}`}>{f.v}</span>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Rezervări pe această unitate ({bookings.length})
          </p>
          {loading ? (
            <TableSkeleton />
          ) : bookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-[12.5px] text-slate-400">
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
          <div className={`flex h-12 min-w-12 px-2 items-center justify-center rounded-xl font-mono text-[16px] font-extrabold ${st.avatar}`}>
            {unitLabel(unit, index)}
          </div>
          <div>
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
              Unitatea {unitLabel(unit, index)} · ocupare și rezervări
            </h3>
            <p className="text-[12px] text-slate-500">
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
          className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>
      {body}
    </Card>
  );
}
