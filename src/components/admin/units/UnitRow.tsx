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
      className={`relative rounded-2xl border bg-white transition-all duration-200 ${
        expanded
          ? "border-indigo-300/90 shadow-[0_12px_32px_rgba(13,44,92,0.09)]"
          : "border-slate-200/80 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(13,44,92,0.06)]"
      }`}
    >
      <span className={`absolute left-0 top-3.5 bottom-3.5 w-1 rounded-r-full ${st.bar}`} />

      <div onClick={onToggle} className="flex cursor-pointer flex-wrap items-center justify-between gap-3 py-4 pl-5 pr-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`flex h-11 min-w-11 px-2.5 items-center justify-center rounded-xl font-mono text-[15px] font-extrabold ${st.avatar}`}>
            {unitLabel(unit, index)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900">
                Camera {unitLabel(unit, index)}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${st.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                {st.label}
              </span>
              {current ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[10.5px] font-bold text-indigo-700">
                  <UserCheck size={10} /> Ocupată acum
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-600">
                  <CheckCircle2 size={10} className="text-emerald-600" /> Liberă acum
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[12px] text-slate-500 truncate">
              {current ? (
                <>
                  <UserCheck size={12} className="text-indigo-600 shrink-0" />
                  <span className="font-bold text-slate-800">{guestOf(current)}</span> · până {dateFmt(current.check_out)}
                </>
              ) : next ? (
                <>
                  <CalendarClock size={12} className="text-sky-600 shrink-0" />
                  Următoarea sosire {dateFmt(next.check_in)} — <span className="font-bold text-slate-800">{guestOf(next)}</span>
                </>
              ) : (
                <span className="text-slate-400">Fără rezervări viitoare</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <div className="hidden md:inline-flex rounded-xl border border-slate-200/70 bg-slate-100/90 p-1 gap-1">
            {STATUSES.map((s) => {
              const active = (unit.status || "active") === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => !active && onStatus(s.value)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    active ? s.btnActive : "text-slate-500 hover:text-slate-800 hover:bg-white/70"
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
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11.5px] font-extrabold transition cursor-pointer ${
              expanded
                ? "border-[#0d2c5c] bg-[#0d2c5c] text-white shadow-xs"
                : "border-indigo-200/80 bg-indigo-50/70 text-[#0d2c5c] hover:bg-indigo-100/70"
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
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center justify-center transition cursor-pointer"
            >
              <MoreVertical size={14} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-10 z-30 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_20px_50px_rgba(13,44,92,0.16)]">
                <button
                  type="button"
                  onClick={() => { setMenuOpen(false); onEdit(); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Pencil size={13} className="text-indigo-600" /> Editează / redenumește
                </button>
                <div className="md:hidden">
                  <p className="px-2.5 pt-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Status</p>
                  {STATUSES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => { setMenuOpen(false); onStatus(s.value); }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <span className={`h-2 w-2 rounded-full ${s.dot}`} /> {s.label}
                    </button>
                  ))}
                </div>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => { setMenuOpen(false); onDelete(); }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-bold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 size={13} /> Șterge unitatea
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {expanded && children && (
        <div className="border-t border-slate-100 bg-slate-50/75 px-5 py-5 rounded-b-2xl">{children}</div>
      )}
    </div>
  );
}
