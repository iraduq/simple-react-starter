import { Check, Minus, Scale, Sparkles, X } from "lucide-react";
import { motion } from "framer-motion";
import {
  type ChatRoomCard,
  type CurrencyCode,
  formatChatMoney,
} from "./chatTypes";

export default function ChatCompareView({
  rooms,
  currency,
  onSelectRoom,
  onClose,
}: {
  rooms: ChatRoomCard[];
  currency: CurrencyCode;
  onSelectRoom: (room: ChatRoomCard) => void;
  onClose: () => void;
}) {
  if (rooms.length < 2) return null;

  const list = rooms.slice(0, 3);
  const allFacilities = Array.from(
    new Set(list.flatMap((r) => r.facilities || [])),
  ).slice(0, 6);

  const minNight = Math.min(
    ...list.map((r) => r.price_per_night ?? r.base_price ?? Infinity),
  );
  const maxCap = Math.max(...list.map((r) => r.capacity ?? r.max_guests ?? 0));

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="mt-3 w-full overflow-hidden rounded-[22px] border border-sky-200/90 bg-white/95 backdrop-blur-md shadow-[0_18px_38px_-16px_rgba(8,28,59,0.25)]"
    >
      <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-[#081c3b] to-[#123d7a] px-3.5 py-2.5 text-white">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold">
          <Scale size={13} className="text-sky-300" />
          Comparator camere ({list.length})
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Închide comparatorul"
          className="grid h-6 w-6 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer border-none"
        >
          <X size={13} />
        </button>
      </div>

      <div className="overflow-x-auto p-3">
        <table className="w-full border-collapse text-left text-[11.5px]">
          <thead>
            <tr>
              <th className="pb-2 pr-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Criteriu
              </th>
              {list.map((r, i) => (
                <th
                  key={r.room_id ?? i}
                  className="pb-2 px-1.5 font-extrabold text-[#0f2950] leading-tight"
                >
                  {r.title || r.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr className="bg-sky-50/45">
              <td className="py-2 pr-2 font-semibold text-slate-500">
                Preț / noapte
              </td>
              {list.map((r, i) => {
                const p = r.price_per_night ?? r.base_price ?? 0;
                const isBest = p === minNight;
                return (
                  <td key={r.room_id ?? i} className="py-2 px-1.5 tabular-nums">
                    <span
                      className={`font-extrabold ${
                        isBest ? "text-emerald-700" : "text-[#0f2950]"
                      }`}
                    >
                      {formatChatMoney(p, currency)}
                    </span>
                    {isBest && (
                      <span className="mt-0.5 block text-[9.5px] font-bold text-emerald-600">
                        Cel mai mic
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>

            <tr>
              <td className="py-2 pr-2 font-semibold text-slate-500">
                Capacitate
              </td>
              {list.map((r, i) => {
                const cap = r.capacity ?? r.max_guests ?? 2;
                const differs =
                  new Set(list.map((x) => x.capacity ?? x.max_guests ?? 2)).size > 1;
                return (
                  <td
                    key={r.room_id ?? i}
                    className={`py-2 px-1.5 font-bold ${
                      differs && cap === maxCap
                        ? "text-[#0284c7]"
                        : "text-slate-700"
                    }`}
                  >
                    {cap} oaspeți
                  </td>
                );
              })}
            </tr>

            {allFacilities.map((fac) => {
              const flags = list.map((r) => (r.facilities || []).includes(fac));
              const isDiff = new Set(flags).size > 1;
              return (
                <tr
                  key={fac}
                  className={isDiff ? "bg-amber-50/55" : undefined}
                >
                  <td className="py-1.5 pr-2 text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      {isDiff && (
                        <Sparkles size={10} className="text-amber-600 shrink-0" />
                      )}
                      {fac}
                    </span>
                  </td>
                  {flags.map((has, i) => (
                    <td key={i} className="py-1.5 px-1.5">
                      {has ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      ) : (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                          <Minus size={11} />
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {list.map((r, i) => (
            <button
              key={r.room_id ?? i}
              type="button"
              onClick={() => onSelectRoom(r)}
              className="rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] px-2.5 py-2 text-[11px] font-bold text-white shadow-xs hover:brightness-110 cursor-pointer border-none truncate"
            >
              Alege {r.title?.split(" ")[0] || "camera"}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
