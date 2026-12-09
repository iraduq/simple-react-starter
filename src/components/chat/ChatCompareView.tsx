import { ArrowLeft, ArrowUpRight, Check, Minus, Scale, Trash2 } from "lucide-react";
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
  onClear,
  onClose,
}: {
  rooms: ChatRoomCard[];
  currency: CurrencyCode;
  onSelectRoom: (room: ChatRoomCard) => void;
  onClear?: () => void;
  onClose: () => void;
}) {
  if (rooms.length < 2) return null;

  const list = rooms.slice(0, 3);
  const allFacilities = Array.from(
    new Set(list.flatMap((r) => r.facilities || [])),
  );
  const diffFacilities = allFacilities
    .filter((fac) => {
      const flags = list.map((r) => (r.facilities || []).includes(fac));
      return new Set(flags).size > 1;
    })
    .slice(0, 6);
  const commonFacilities = allFacilities
    .filter((fac) => list.every((r) => (r.facilities || []).includes(fac)))
    .slice(0, 5);

  const minNight = Math.min(
    ...list.map((r) => r.price_per_night ?? r.base_price ?? Infinity),
  );
  const maxCap = Math.max(...list.map((r) => r.capacity ?? r.max_guests ?? 0));

  return (
    <motion.div
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 18 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex h-full w-full flex-col overflow-hidden bg-white"
    >
      <div className="flex items-center justify-between gap-2 border-b border-sky-100 bg-sky-50/80 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#0f2950] shadow-xs ring-1 ring-sky-200/80 hover:bg-sky-50 cursor-pointer"
        >
          <ArrowLeft size={13} />
          Înapoi la chat
        </button>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#0f2950]">
          <Scale size={13} className="text-[#0284c7]" />
          Comparator ({list.length})
        </span>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            title="Golește lista de comparare"
            aria-label="Golește lista de comparare"
            className="grid h-7 w-7 place-items-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer border-none bg-transparent"
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-auto p-3.5">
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

            {diffFacilities.map((fac) => {
              const flags = list.map((r) => (r.facilities || []).includes(fac));
              return (
                <tr key={fac} className="bg-sky-50/45">
                  <td className="py-2 pr-2 font-medium text-[#0f2950]">
                    {fac}
                  </td>
                  {flags.map((has, i) => (
                    <td key={i} className="py-2 px-1.5">
                      {has ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-[#0284c7]">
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

        {commonFacilities.length > 0 && (
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
            <span className="font-semibold text-slate-700">Incluse în toate: </span>
            {commonFacilities.join(" · ")}
          </p>
        )}

        <div
          className={`mt-4 grid gap-2 ${
            list.length === 2 ? "grid-cols-2" : "grid-cols-3"
          }`}
        >
          {list.map((r, i) => (
            <button
              key={r.room_id ?? i}
              type="button"
              onClick={() => onSelectRoom(r)}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#0b2247] to-[#0284c7] px-2.5 py-2.5 text-[11.5px] font-bold text-white shadow-xs hover:brightness-110 cursor-pointer border-none truncate"
            >
              <span className="truncate">
                Vezi {r.title?.split(" ")[0] || "camera"}
              </span>
              <ArrowUpRight size={12} className="shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
