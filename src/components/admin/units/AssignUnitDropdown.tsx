import { useEffect, useMemo, useRef, useState } from "react";
import { Check, DoorOpen, Search, XCircle } from "lucide-react";
import type { RoomBooking, RoomUnit } from "../../../lib/admin";
import { rangesOverlap, unitLabel } from "./unitsHelpers";

export default function AssignUnitDropdown({
  booking,
  units,
  bookingsByUnit,
  onAssign,
  onCancelBooking,
}: {
  booking: RoomBooking;
  units: RoomUnit[];
  bookingsByUnit: Map<string, RoomBooking[]>;
  onAssign: (unitId: string) => void;
  onCancelBooking: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = units.map((u, idx) => {
      const conflict = (bookingsByUnit.get(String(u.id)) || []).some(
        (b) =>
          String(b.id) !== String(booking.id) &&
          b.status !== "cancelled" &&
          b.status !== "completed" &&
          rangesOverlap(booking.check_in, booking.check_out, b.check_in, b.check_out),
      );
      return { unit: u, label: unitLabel(u, idx), available: !conflict && (!u.status || u.status === "active") };
    });
    return (q ? items.filter((x) => x.label.toLowerCase().includes(q)) : items).sort((a, b) =>
      a.available !== b.available ? (a.available ? -1 : 1) : a.label.localeCompare(b.label),
    );
  }, [units, bookingsByUnit, booking, query]);

  const closed = booking.status === "completed" || booking.status === "cancelled";

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/70 text-[11px] font-bold text-amber-800 transition-colors cursor-pointer"
      >
        <DoorOpen size={13} />
        Atribuie
      </button>

      {open && (
        <div className="absolute right-0 top-10 z-50 w-64 overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white shadow-[0_20px_50px_rgba(13,44,92,0.18)]">
          <div className="border-b border-[#eef2f7] p-2.5">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6b7c99]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Caută unitate…"
                className="w-full rounded-xl border border-[#e1e8f0] bg-[#f8fafd] py-1.5 pl-7 pr-2 text-[12px] text-[#0d2c5c] outline-none focus:bg-white focus:border-[#0d2c5c]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
            {ranked.length === 0 ? (
              <p className="px-3 py-2 text-[12px] text-[#6b7c99]">Nicio unitate găsită.</p>
            ) : (
              ranked.map(({ unit, label, available }) => (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => {
                    onAssign(String(unit.id));
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-bold text-[#0d2c5c] hover:bg-[#f8fafd] cursor-pointer"
                >
                  <span className="font-mono truncate">{label}</span>
                  {available ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#1f6b45]/20 bg-[#e6f2ea] px-2 py-0.5 text-[10px] font-bold text-[#1f6b45]">
                      <Check size={10} /> liberă
                    </span>
                  ) : (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                      ocupată
                    </span>
                  )}
                </button>
              ))
            )}
          </div>

          <div className="border-t border-[#eef2f7] p-1.5">
            {closed ? (
              <p className="px-2.5 py-1.5 text-[11px] text-[#6b7c99]">
                {booking.status === "completed" ? "Rezervare finalizată — nu mai poate fi anulată." : "Rezervare deja anulată."}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onCancelBooking();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <XCircle size={13} /> Anulează rezervarea
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
