import { Minus, Plus } from "lucide-react";
import DatePicker from "../../../components/DatePicker";
import { nightsBetween } from "../../../lib/format";
import type { RoomDetail as RoomDetailType } from "../../../types/rooms";

interface BookingDateGuestsPickerProps {
  room: RoomDetailType;
  today: string;
  checkIn: string;
  setCheckIn: (d: string) => void;
  checkOut: string;
  setCheckOut: (d: string) => void;
  blocked: Set<string>;
  adults: number;
  setAdults: (n: number) => void;
  children: number;
  setChildren: (n: number) => void;
  onConflictToast: () => void;
}

export default function BookingDateGuestsPicker({
  room,
  today,
  checkIn,
  setCheckIn,
  checkOut,
  setCheckOut,
  blocked,
  adults,
  setAdults,
  children,
  setChildren,
  onConflictToast,
}: BookingDateGuestsPickerProps) {
  const maxAdults = Math.max(1, room.max_guests_adults || 6);
  const maxChildren = Math.max(0, room.max_guests_children || 0);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <DatePicker
          variant="field"
          label="Check-in"
          value={checkIn}
          minDate={today}
          disabledDates={blocked}
          onChange={(v) => {
            setCheckIn(v);
            if (checkOut && checkOut <= v) setCheckOut("");
          }}
        />
        <DatePicker
          variant="field"
          label="Check-out"
          value={checkOut}
          minDate={checkIn || today}
          disabledDates={blocked}
          onChange={(v) => {
            const conflicts = nightsBetween(checkIn, v).filter((d) =>
              blocked.has(d),
            );
            if (conflicts.length > 0) {
              onConflictToast();
              return;
            }
            setCheckOut(v);
          }}
        />
      </div>

      {/* Custom Coastal Guest Steppers */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Adulți
          </span>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={adults <= 1}
              onClick={() => setAdults(Math.max(1, adults - 1))}
              aria-label="Scade adulți"
              className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:text-[#0284c7] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <Minus size={12.5} />
            </button>
            <span className="text-[14px] font-extrabold text-[#0f2950] tabular-nums">
              {adults}
            </span>
            <button
              type="button"
              disabled={adults >= maxAdults}
              onClick={() => setAdults(Math.min(maxAdults, adults + 1))}
              aria-label="Crește adulți"
              className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:text-[#0284c7] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <Plus size={12.5} />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Copii {maxChildren === 0 ? "(indisp.)" : ""}
          </span>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={children <= 0}
              onClick={() => setChildren(Math.max(0, children - 1))}
              aria-label="Scade copii"
              className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:text-[#0284c7] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <Minus size={12.5} />
            </button>
            <span className="text-[14px] font-extrabold text-[#0f2950] tabular-nums">
              {children}
            </span>
            <button
              type="button"
              disabled={children >= maxChildren}
              onClick={() => setChildren(Math.min(maxChildren, children + 1))}
              aria-label="Crește copii"
              className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-[#0f2950] hover:border-[#0284c7] hover:text-[#0284c7] disabled:opacity-35 transition-colors cursor-pointer"
            >
              <Plus size={12.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
