import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
      const menuWidth = 256;
      const estHeight = 310;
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
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onResize = () => setOpen(false);
    window.addEventListener("mousedown", close);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("resize", onResize);
    };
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
    <div className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={toggleOpen}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 hover:bg-indigo-100/80 text-[11.5px] font-bold text-[#0d2c5c] transition-colors cursor-pointer"
      >
        <DoorOpen size={13} className="text-indigo-600" />
        Atribuie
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
            className="w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_50px_rgba(13,44,92,0.18)]"
          >
            <div className="border-b border-slate-100 p-2.5">
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Caută unitate…"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 pl-7 pr-2 text-[12px] text-slate-900 outline-none focus:bg-white focus:border-indigo-400"
                />
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
              {ranked.length === 0 ? (
                <p className="px-3 py-2 text-[12px] text-slate-400">Nicio unitate găsită.</p>
              ) : (
                ranked.map(({ unit, label, available }) => (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => {
                      onAssign(String(unit.id));
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="font-mono truncate">{label}</span>
                    {available ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Check size={10} /> liberă
                      </span>
                    ) : (
                      <span className="rounded-full border border-rose-200/80 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        ocupată
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>

            <div className="border-t border-slate-100 p-1.5">
              {closed ? (
                <p className="px-2.5 py-1.5 text-[11px] text-slate-400">
                  {booking.status === "completed" ? "Rezervare finalizată — nu mai poate fi anulată." : "Rezervare deja anulată."}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCancelBooking();
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[12px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <XCircle size={13} /> Anulează rezervarea
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
