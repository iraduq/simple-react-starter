import React from "react";
import { Pencil, Radio, ShieldCheck, Trash2 } from "lucide-react";
import { Badge, Card } from "../ui";
import { getBroadcastTypeMeta, type BroadcastItem } from "./broadcastTypes";

export default function BroadcastLogsTable(props: {
  broadcasts: BroadcastItem[];
  onToggle: (id: number) => void;
  onStartEdit: (b: BroadcastItem) => void;
  onDelete: (id: number) => void;
}) {
  const { broadcasts, onToggle, onStartEdit, onDelete } = props;

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_8px_18px_-4px_rgba(16,185,129,0.45)] flex items-center justify-center shrink-0">
            <Radio size={18} />
          </div>
          <div>
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
              Jurnal de notificări și alerte ({broadcasts.length})
            </h3>
            <p className="text-xs text-slate-500">Istoric alerte transmise în timp real pe site</p>
          </div>
        </div>
        <Badge tone="green">
          <ShieldCheck size={13} className="text-[#1f6b45] inline-block mr-1" />
          <span>Transmisie WebSocket Live</span>
        </Badge>
      </div>

      {broadcasts.length === 0 ? (
        <div className="py-12 text-center text-slate-500">
          <Radio size={32} className="mx-auto text-slate-400 mb-3" />
          <p className="font-bold text-sm text-slate-900">Nu există notificări transmise încă.</p>
          <p className="text-xs mt-1 text-slate-500">
            Folosește formularul de mai sus pentru a trimite primul anunț live către oaspeți.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3.5">Titlu și mesaj</th>
                <th className="py-3 px-3.5 text-slate-900">Status live</th>
                <th className="py-3 px-3.5 text-[#003580]">Categorie / Tip</th>
                <th className="py-3 px-3.5 text-[#FF385C]">Audiență &amp; CTA</th>
                <th className="py-3 px-3.5 text-[#0A1931]">Data emiterii</th>
                <th className="py-3 px-3.5 text-right text-emerald-700">Acțiuni</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {broadcasts.map((b) => {
                const meta = getBroadcastTypeMeta(b.type);
                const Icon = meta.icon;
                const audienceLabel =
                  b.target_audience === "checked_in"
                    ? "Doar oaspeți cazați"
                    : b.target_audience === "vip"
                      ? "Membri VIP"
                      : "Toți vizitatorii";

                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-3.5 max-w-md">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.solidTileCls}`}>
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate">{b.title}</p>
                          <span className="text-[11.5px] text-slate-500 line-clamp-1 mt-0.5 block">
                            {b.message}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <button
                        type="button"
                        onClick={() => onToggle(b.id)}
                        className="cursor-pointer"
                        title="Apasă pentru comutare status"
                      >
                        <Badge tone={b.is_active ? "green" : "muted"}>
                          {b.is_active ? "● Activ" : "Inactiv"}
                        </Badge>
                      </button>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider ${meta.pillCls}`}>
                        <Icon size={12} />
                        <span>{meta.shortLabel}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-3.5">
                      <p className="font-bold text-slate-900">{audienceLabel}</p>
                      {b.cta_text && (
                        <span className="text-[11px] font-bold text-[#003580] mt-0.5 block">
                          {b.cta_text} <span className="text-slate-400">({b.cta_link})</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3.5 font-bold text-[#0A1931] whitespace-nowrap tabular-nums">
                      {b.created_at
                        ? new Date(b.created_at).toLocaleString("ro-RO", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                    <td className="py-3.5 px-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onToggle(b.id)}
                          className={`rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                            b.is_active
                              ? "bg-[#e6f2ea] text-[#1f6b45] hover:bg-[#d5eadc]"
                              : "bg-blue-50 text-[#003580] hover:bg-blue-100"
                          }`}
                        >
                          {b.is_active ? "Oprește" : "Pornește"}
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartEdit(b)}
                          className="w-8 h-8 rounded-xl border border-blue-200/80 bg-blue-50/60 hover:bg-blue-100 text-[#003580] flex items-center justify-center transition cursor-pointer"
                          title="Editează notificarea"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(b.id)}
                          className="w-8 h-8 rounded-xl border border-rose-200/80 bg-rose-50/60 hover:bg-rose-100 text-[#FF385C] flex items-center justify-center transition cursor-pointer"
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
      )}
    </Card>
  );
}
