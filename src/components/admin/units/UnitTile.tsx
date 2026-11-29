import { CalendarClock, CalendarDays, Pencil, Trash2, UserCheck, CheckCircle2 } from "lucide-react";
import { dateFmt, type RoomBooking, type RoomUnit } from "../../../lib/admin";
import { STATUSES, guestOf, isOngoing, isUpcoming, statusMeta, unitLabel } from "./unitsHelpers";

export default function UnitTile({
  unit,
  index,
  bookings,
  selected,
  onSelect,
  onStatus,
  onEdit,
  onDelete,
}: {
  unit: RoomUnit;
  index: number;
  bookings: RoomBooking[];
  selected: boolean;
  onSelect: () => void;
  onStatus: (status: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const st = statusMeta(unit.status);
  const current = bookings.find(isOngoing);
  const next = bookings.find(isUpcoming);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border bg-white p-4 flex flex-col gap-3.5 transition-all ${
        selected
          ? "border-slate-900 shadow-[0_12px_32px_rgba(13,44,92,0.12)]"
          : "border-slate-200 hover:border-slate-300 shadow-[0_1px_2px_rgba(13,44,92,0.04)]"
      }`}
    >
      <span className={`absolute inset-x-0 top-0 h-1 ${st.bar}`} />

      <div className="flex items-start justify-between gap-2">
        <button type="button" onClick={onSelect} className="flex items-center gap-3 min-w-0 text-left cursor-pointer">
          <div className={`flex h-12 min-w-12 px-2 items-center justify-center rounded-xl border font-mono text-[17px] font-extrabold ${st.pill}`}>
            {unitLabel(unit, index)}
          </div>
          <div className="min-w-0">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${st.pill}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
              {st.label}
            </span>
            <p className="mt-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
              {bookings.length} rezervări
            </p>
          </div>
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            title="Editează"
            className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 inline-flex items-center justify-center cursor-pointer"
          >
            <Pencil size={12} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            title="Șterge unitatea"
            className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/70 inline-flex items-center justify-center cursor-pointer"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      <div
        className={`rounded-xl border px-3 py-2.5 text-[12px] ${
          current ? "border-[#003580]/20 bg-blue-50/60" : next ? "border-amber-200 bg-amber-50/50" : "border-[#1f6b45]/15 bg-[#e6f2ea]/50"
        }`}
      >
        {current ? (
          <>
            <p className="inline-flex items-center gap-1.5 font-bold text-[#003580]">
              <UserCheck size={13} /> Ocupată acum
            </p>
            <p className="mt-0.5 truncate text-slate-600">
              <span className="font-bold text-slate-900">{guestOf(current)}</span> · până {dateFmt(current.check_out)}
            </p>
          </>
        ) : next ? (
          <>
            <p className="inline-flex items-center gap-1.5 font-bold text-amber-800">
              <CalendarClock size={13} /> Liberă · sosire {dateFmt(next.check_in)}
            </p>
            <p className="mt-0.5 truncate text-slate-600">
              <span className="font-bold text-slate-900">{guestOf(next)}</span>
            </p>
          </>
        ) : (
          <>
            <p className="inline-flex items-center gap-1.5 font-bold text-[#1f6b45]">
              <CheckCircle2 size={13} /> Liberă
            </p>
            <p className="mt-0.5 text-slate-500">Fără rezervări viitoare</p>
          </>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {STATUSES.map((s) => {
          const active = (unit.status || "active") === s.value;
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => !active && onStatus(s.value)}
              className={`rounded-lg border py-1.5 text-[9.5px] font-bold uppercase tracking-wider transition cursor-pointer ${
                active ? `${s.btnActive} shadow-sm` : s.btnIdle
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onSelect}
        className={`mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold transition-colors cursor-pointer ${
          selected
            ? "border-slate-900 bg-slate-900 text-white"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        <CalendarDays size={13} />
        {selected ? "Detalii afișate mai jos" : "Calendar și rezervări"}
      </button>
    </div>
  );
}
