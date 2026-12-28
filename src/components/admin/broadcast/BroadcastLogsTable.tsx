import React, { useMemo, useState } from "react";
import { Pencil, Radio, ShieldCheck, Trash2 } from "lucide-react";
import { getBroadcastTypeMeta, type BroadcastItem } from "./broadcastTypes";
import { Pagination, usePaged } from "../ui";

const audienceName = (target: string) =>
  target === "checked_in" ? "Doar oaspeți cazați" : target === "vip" ? "Membri VIP" : "Toți vizitatorii";

const emittedAt = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("ro-RO", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
    : "—";

export default function BroadcastLogsTable(props: {
  broadcasts: BroadcastItem[];
  onToggle: (id: number) => void;
  onStartEdit: (b: BroadcastItem) => void;
  onDelete: (id: number) => void;
}) {
  const { broadcasts, onToggle, onStartEdit, onDelete } = props;
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");

  const activeCount = useMemo(
    () => broadcasts.filter((b) => b.is_active).length,
    [broadcasts],
  );
  const inactiveCount = broadcasts.length - activeCount;

  const filtered = useMemo(() => {
    if (filter === "active") return broadcasts.filter((b) => b.is_active);
    if (filter === "inactive") return broadcasts.filter((b) => !b.is_active);
    return broadcasts;
  }, [broadcasts, filter]);

  const paged = usePaged(filtered, 6);

  return (
    <div className="overflow-hidden rounded-[28px] bg-white border border-slate-200/85 shadow-[0_22px_58px_-26px_rgba(19,52,102,0.16)]">
      {/* Header Bar */}
      <div className="p-4 sm:p-7 sm:pb-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 mb-1.5">
            <span className="h-[2px] w-4 rounded-full bg-[#0284c7]" />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#0369a1]">
              Jurnal transmisii
            </span>
          </div>
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-[#0f2950] m-0">
            Notificări și alerte emise ({broadcasts.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter Pills */}
          <div className="grid grid-cols-3 w-full sm:inline-flex sm:w-auto p-1 rounded-xl bg-sky-50/85 border border-sky-200/75">
            {[
              { k: "all" as const, label: `Toate (${broadcasts.length})` },
              { k: "active" as const, label: `Active (${activeCount})` },
              { k: "inactive" as const, label: `Inactive (${inactiveCount})` },
            ].map((item) => (
              <button
                key={item.k}
                type="button"
                onClick={() => setFilter(item.k)}
                className={`px-1.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-[11.5px] font-bold transition-all cursor-pointer border-none ${
                  filter === item.k
                    ? "bg-gradient-to-r from-[#0f2950] to-[#0284c7] text-white shadow-xs"
                    : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
            <ShieldCheck size={13.5} className="text-emerald-600" />
            <span>WebSocket Live</span>
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 border border-sky-200/80 text-[#0284c7] mb-3.5">
            <Radio size={22} />
          </div>
          <p className="!font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[15px] text-[#0f2950] m-0">
            {broadcasts.length === 0
              ? "Nu există notificări transmise încă."
              : "Nicio notificare în filtrul selectat."}
          </p>
          <p className="text-[12.5px] mt-1 text-slate-500 m-0">
            {broadcasts.length === 0
              ? "Folosește formularul de mai sus pentru a trimite primul anunț live către oaspeți."
              : "Comută filtrul de sus pentru a vizualiza celelalte alerte."}
          </p>
        </div>
      ) : (
        <>
        {/* Pe telefon tabelul nu încape, așa că fiecare notificare devine un card. */}
        <ul className="md:hidden p-3 space-y-3 m-0 list-none">
          {paged.slice.map((b) => {
            const meta = getBroadcastTypeMeta(b.type);
            const Icon = meta.icon;
            return (
              <li key={b.id} className="rounded-2xl border border-slate-200/85 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.pillCls}`}>
                    <Icon size={12.5} />
                    <span>{meta.shortLabel}</span>
                  </span>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${b.is_active ? "bg-emerald-50 border-emerald-200/90 text-emerald-700" : "bg-slate-100 border-slate-200 text-slate-500"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${b.is_active ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
                    {b.is_active ? "Activ" : "Inactiv"}
                  </span>
                </div>
                <p className="mt-2.5 font-bold text-[14px] text-[#0f2950] break-words m-0">{b.title}</p>
                <p className="mt-1 text-[12.5px] text-slate-500 leading-relaxed line-clamp-3 break-words m-0">{b.message}</p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px]">
                  <span className="font-bold text-[#0f2950]">{audienceName(b.target_audience)}</span>
                  <span className="font-semibold text-slate-500 tabular-nums">{emittedAt(b.created_at)}</span>
                </div>
                {b.cta_text && (
                  <span className="mt-1 block text-[11.5px] font-semibold text-[#0284c7] break-words">
                    {b.cta_text}{" "}
                    {b.cta_link && <span className="text-slate-400 font-normal">({b.cta_link})</span>}
                  </span>
                )}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggle(b.id)}
                    className={`flex-1 h-10 rounded-xl border text-[12.5px] font-bold cursor-pointer ${b.is_active ? "border-emerald-200/90 bg-emerald-50 text-emerald-700" : "border-sky-200 bg-sky-50/75 text-[#0369a1]"}`}
                  >
                    {b.is_active ? "Oprește" : "Pornește"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartEdit(b)}
                    className="w-10 h-10 shrink-0 rounded-xl border border-sky-200/80 bg-sky-50/70 text-[#0284c7] flex items-center justify-center cursor-pointer"
                    title="Editează notificarea"
                    aria-label="Editează notificarea"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(b.id)}
                    className="w-10 h-10 shrink-0 rounded-xl border border-slate-200 bg-white text-slate-400 flex items-center justify-center cursor-pointer"
                    title="Șterge definitiv"
                    aria-label="Șterge definitiv"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="bg-sky-50/55 border-b border-sky-100 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0369a1]">
                <th className="py-3.5 px-6">Titlu și mesaj</th>
                <th className="py-3.5 px-4">Status live</th>
                <th className="py-3.5 px-4">Categorie</th>
                <th className="py-3.5 px-4">Audiență și CTA</th>
                <th className="py-3.5 px-4">Data emiterii</th>
                <th className="py-3.5 px-6 text-right">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {paged.slice.map((b) => {
                const meta = getBroadcastTypeMeta(b.type);
                const Icon = meta.icon;
                return (
                  <tr
                    key={b.id}
                    className="hover:bg-sky-50/35 transition-colors"
                  >
                    <td className="py-4 px-6 max-w-md">
                      <p className="font-bold text-[#0f2950] truncate m-0">
                        {b.title}
                      </p>
                      <span className="text-[12px] text-slate-500 line-clamp-1 mt-0.5 block">
                        {b.message}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => onToggle(b.id)}
                        className="cursor-pointer bg-transparent border-none p-0"
                        title="Apasă pentru comutare status"
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                            b.is_active
                              ? "bg-emerald-50 border-emerald-200/90 text-emerald-700"
                              : "bg-slate-100 border-slate-200 text-slate-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              b.is_active
                                ? "bg-emerald-500 animate-pulse"
                                : "bg-slate-400"
                            }`}
                          />
                          <span>{b.is_active ? "Activ" : "Inactiv"}</span>
                        </span>
                      </button>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${meta.pillCls}`}
                      >
                        <Icon size={12.5} />
                        <span>{meta.shortLabel}</span>
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-[#0f2950] m-0">
                        {audienceName(b.target_audience)}
                      </p>
                      {b.cta_text && (
                        <span className="text-[11.5px] font-semibold text-[#0284c7] mt-0.5 block">
                          {b.cta_text}{" "}
                          {b.cta_link && (
                            <span className="text-slate-400 font-normal">
                              ({b.cta_link})
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-600 whitespace-nowrap tabular-nums">
                      {emittedAt(b.created_at)}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onToggle(b.id)}
                          className={`rounded-xl border px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
                            b.is_active
                              ? "border-emerald-200/90 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border-sky-200 bg-sky-50/75 text-[#0369a1] hover:bg-sky-100"
                          }`}
                        >
                          {b.is_active ? "Oprește" : "Pornește"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartEdit(b)}
                          className="w-8 h-8 rounded-xl border border-sky-200/80 bg-sky-50/70 hover:bg-[#0284c7] text-[#0284c7] hover:text-white flex items-center justify-center transition cursor-pointer"
                          title="Editează notificarea"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(b.id)}
                          className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center transition cursor-pointer"
                          title="Șterge definitiv"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pagination
          page={paged.page}
          pages={paged.pages}
          total={paged.total}
          perPage={paged.perPage}
          onPage={paged.setPage}
          onPerPageChange={paged.setPerPage}
          perPageOptions={[6, 12, 24]}
        />
        </>
      )}
    </div>
  );
}
