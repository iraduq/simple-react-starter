import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarDays, ChevronDown, MoreVertical, Pencil, Trash2, UserCheck, CalendarClock, CheckCircle2 } from "lucide-react";
import { dateFmt, type RoomBooking, type RoomUnit } from "../../../lib/admin";
import { STATUSES, guestOf, isOngoing, isUpcoming, statusMeta, unitLabel } from "./unitsHelpers";

export default function UnitRow({
  unit,
  index,
  bookings,
  expanded,
  onToggle,
  onStatus,
  onEdit,
  onDelete,
  children,
}: {
  unit: RoomUnit;
  index: number;
  bookings: RoomBooking[];
  expanded: boolean;
  onToggle: () => void;
  onStatus: (status: string) => void;
  onEdit: () => void;
  onDelete: () => void;
  children?: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const st = statusMeta(unit.status);
  const current = bookings.find(isOngoing);
  const next = bookings.find(isUpcoming);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [menuOpen]);

  return (
    <div
      className={`relative rounded-2xl border bg-white transition-all ${
        expanded
          ? "border-[#0d2c5c]/30 shadow-[0_12px_32px_rgba(13,44,92,0.10)]"
          : "border-[#e1e8f0] hover:border-[#0d2c5c]/25 hover:shadow-[0_6px_20px_rgba(13,44,92,0.06)]"
      }`}
    >
      <span className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${st.bar}`} />

      <div onClick={onToggle} className="flex cursor-pointer flex-wrap items-center justify-between gap-3 py-3.5 pl-5 pr-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`flex h-11 min-w-11 px-2 items-center justify-center rounded-xl border font-mono text-[15px] font-bold ${st.pill}`}>
            {unitLabel(unit, index)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-['Outfit',sans-serif] text-[15px] font-bold text-[#0d2c5c]">
                Camera {unitLabel(unit, index)}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${st.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                {st.label}
              </span>
              {current ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#003580]">
                  <UserCheck size={10} /> Ocupată acum
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#1f6b45]/20 bg-[#e6f2ea] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#1f6b45]">
                  <CheckCircle2 size={10} /> Liberă acum
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[12px] text-[#4f6280] truncate">
              {current ? (
                <>
                  <UserCheck size={12} className="text-[#003580] shrink-0" />
                  <span className="font-semibold text-[#0d2c5c]">{guestOf(current)}</span> · până {dateFmt(current.check_out)}
                </>
              ) : next ? (
                <>
                  <CalendarClock size={12} className="text-[#c69a3f] shrink-0" />
                  Următoarea sosire {dateFmt(next.check_in)} — <span className="font-semibold text-[#0d2c5c]">{guestOf(next)}</span>
                </>
              ) : (
                <span className="text-[#6b7c99]">Fără rezervări viitoare</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <div className="hidden md:inline-flex rounded-xl border border-[#e1e8f0] bg-[#f8fafd] p-0.5 gap-0.5">
            {STATUSES.map((s) => {
              const active = (unit.status || "active") === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => !active && onStatus(s.value)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition cursor-pointer ${
                    active ? `${s.btnActive} shadow-sm` : "text-[#6b7c99] hover:text-[#0d2c5c] hover:bg-white"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggle}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              expanded
                ? "border-[#0d2c5c] bg-[#0d2c5c] text-white"
                : "border-[#e1e8f0] bg-white text-[#0d2c5c] hover:border-[#0d2c5c]"
            }`}
          >
            <CalendarDays size={13} />
            <span>Ocupare ({bookings.length})</span>
            <ChevronDown size={13} className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              title="Mai multe acțiuni"
              className="w-8 h-8 rounded-xl border border-[#e1e8f0] bg-white text-[#6b7c99] hover:text-[#0d2c5c] hover:border-[#0d2c5c] inline-flex items-center justify-center transition cursor-pointer"
            >
              <MoreVertical size={14} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-10 z-30 w-52 overflow-hidden rounded-2xl border border-[#e1e8f0] bg-white p-1.5 shadow-[0_20px_50px_rgba(13,44,92,0.18)]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-[#0d2c5c] hover:bg-[#f8fafd] cursor-pointer"
                >
                  <Pencil size={13} /> Editează / redenumește
                </button>
                <div className="md:hidden">
                  <p className="px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b7c99]">Status</p>
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onStatus(s.value);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] font-semibold text-[#2a3b52] hover:bg-[#f8fafd] cursor-pointer"
                    >
                      <span className={`h-2 w-2 rounded-full ${s.dot}`} /> {s.label}
                    </button>
                  ))}
                </div>
                <div className="my-1 border-t border-[#eef2f7]" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 size={13} /> Șterge unitatea
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {expanded && children && (
        <div className="border-t border-[#eef2f7] bg-[#f8fafd]/70 px-5 py-5 rounded-b-2xl">{children}</div>
      )}
    </div>
  );
}
