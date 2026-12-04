import { BedDouble, ChevronRight, Search } from "lucide-react";
import type { Room } from "../../../lib/admin";
import { Card } from "../ui";
import { roomLabel } from "./unitsHelpers";

export default function RoomCategorySidebar({
  rooms,
  filteredRooms,
  selectedId,
  query,
  onQueryChange,
  onSelectRoom,
}: {
  rooms: Room[];
  filteredRooms: Room[];
  selectedId: string | number | null;
  query: string;
  onQueryChange: (q: string) => void;
  onSelectRoom: (id: string | number) => void;
}) {
  return (
    <Card className="overflow-hidden lg:sticky lg:top-24">
      <div className="border-b border-slate-100 bg-white px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[14px] font-extrabold text-slate-900">
            Tipuri de cameră
          </span>
          <span className="rounded-full bg-indigo-50 border border-indigo-200/80 px-2.5 py-0.5 text-[11px] font-extrabold text-indigo-700 tabular-nums">
            {rooms.length}
          </span>
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Caută tip de cameră..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-8 pr-3 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#0d2c5c] transition"
          />
        </div>
      </div>

      <div className="max-h-[560px] overflow-y-auto p-2.5 space-y-1">
        {filteredRooms.length === 0 && (
          <p className="px-3 py-6 text-center text-[12px] text-slate-400">Nicio cameră găsită.</p>
        )}
        {filteredRooms.map((r) => {
          const active = String(r.id) === String(selectedId);
          const count = Array.isArray((r as any).units) ? (r as any).units.length : null;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRoom(r.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left border transition cursor-pointer ${
                active
                  ? "bg-indigo-50/90 border-indigo-200/90 text-[#0d2c5c] shadow-xs"
                  : "border-transparent text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                  active
                    ? "bg-[#0d2c5c] text-white shadow-xs"
                    : "bg-slate-100 border border-slate-200/70 text-[#0d2c5c] group-hover:bg-white"
                }`}
              >
                <BedDouble size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold">{roomLabel(r)}</span>
                {count !== null && (
                  <span className={`block text-[11px] font-semibold ${active ? "text-indigo-700" : "text-slate-400"}`}>
                    {count} {count === 1 ? "unitate" : "unități"}
                  </span>
                )}
              </span>
              <ChevronRight
                size={14}
                className={active ? "text-indigo-600" : "text-slate-300 opacity-0 group-hover:opacity-100 transition"}
              />
            </button>
          );
        })}
      </div>
    </Card>
  );
}
