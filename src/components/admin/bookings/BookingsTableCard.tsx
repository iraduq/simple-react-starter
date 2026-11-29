import React, { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, BedDouble, Calendar, Check, CheckCircle2, Copy, CreditCard, FileText, MoreHorizontal, Pencil, ShieldCheck, Trash2, Users } from "lucide-react";
import { Badge, Card, EmptyState, TableSkeleton } from "../ui";
import { OtaChannelLogo } from "../channel-manager/OtaBrandLogos";
import { dateFmt, money, nights, type AdminUser, type Room } from "../../../lib/admin";
import { detectBookingChannel, type BookingItem, type SortKey } from "./bookingTypes";

const AVATAR_GRADIENTS = [
  "from-blue-500 to-indigo-600 shadow-blue-500/25",
  "from-emerald-500 to-teal-600 shadow-emerald-500/25",
  "from-amber-500 to-orange-600 shadow-amber-500/25",
  "from-violet-500 to-purple-600 shadow-violet-500/25",
  "from-rose-500 to-pink-600 shadow-rose-500/25",
  "from-cyan-500 to-blue-600 shadow-cyan-500/25",
];

function getAvatarGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function getRoomBadgeStyle(roomName: string) {
  const low = roomName.toLowerCase();
  if (low.includes("suite") || low.includes("preziden") || low.includes("royal")) return "bg-purple-50 text-purple-800 border-purple-200/90";
  if (low.includes("deluxe") || low.includes("king") || low.includes("executive")) return "bg-amber-50 text-amber-900 border-amber-200/90";
  if (low.includes("family") || low.includes("apartament")) return "bg-emerald-50 text-emerald-800 border-emerald-200/90";
  return "bg-sky-50 text-sky-900 border-sky-200/90";
}

function StatusPill({ status }: { status?: string }) {
  const s = (status || "").toLowerCase();
  const map: Record<string, { cls: string; dot: string; label: string }> = {
    confirmed: { cls: "bg-emerald-50 border-emerald-200 text-emerald-700", dot: "bg-emerald-500", label: "Confirmată" },
    pending: { cls: "bg-amber-50 border-amber-200 text-amber-800", dot: "bg-amber-500 animate-pulse", label: "În așteptare" },
    completed: { cls: "bg-indigo-50 border-indigo-200 text-indigo-700", dot: "bg-indigo-500", label: "Finalizată" },
    cancelled: { cls: "bg-rose-50 border-rose-200 text-rose-700", dot: "bg-rose-500", label: "Anulată" },
  };
  const cfg = map[s];
  if (!cfg) return <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-700">{status || "—"}</span>;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-2xs ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

const COLS = [
  { key: "client", label: "Oaspete & Canal" },
  { key: "room", label: "Cameră & Unitate" },
  { key: "stay", label: "Perioadă Sejur" },
  { key: "status", label: "Status" },
  { key: "total", label: "Tarif Total" },
] as const;

export default function BookingsTableCard(props: {
  loading: boolean; bookings: BookingItem[]; totalFiltered: number; rooms: Room[]; users: AdminUser[];
  sortKey: SortKey; sortDir: "asc" | "desc"; onToggleSort: (k: Exclude<SortKey, null>) => void;
  page: number; totalPages: number; pageSize: number; onPageChange: (p: number) => void; onPageSizeChange: (sz: number) => void;
  onCopy: (text: string, label: string) => void; onRunAction: (b: BookingItem, kind: "confirm" | "complete") => void;
  onOpenEdit: (b: BookingItem) => void; onOpenCancel: (b: BookingItem) => void; onDownloadPdf: (b: BookingItem) => void;
}) {
  const {
    loading, bookings, totalFiltered, rooms, users, sortKey, sortDir, onToggleSort,
    page, totalPages, pageSize, onPageChange, onPageSizeChange, onCopy, onRunAction, onOpenEdit, onOpenCancel, onDownloadPdf,
  } = props;
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">Registru centralizat rezervări (Direct & OTA)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Click pe codul rezervării, nume sau email pentru copiere instantă în clipboard.</p>
        </div>
        <Badge tone="green"><ShieldCheck size={13} className="text-[#1f6b45] inline-block mr-1" /><span>Sincronizare PMS & Stripe</span></Badge>
      </div>

      {loading ? <TableSkeleton rows={6} /> : totalFiltered === 0 ? <EmptyState title="Nicio rezervare găsită" hint="Ajustează filtrele de mai sus pentru a vedea rezultate." /> : (
        <>
          <div className="overflow-x-auto pb-4">
            <table className="w-full min-w-[940px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3.5">Cod / Ref.</th>
                  {COLS.map((col) => {
                    const active = sortKey === col.key;
                    return (
                      <th key={col.key} className="py-3 px-3.5">
                        <button type="button" onClick={() => onToggleSort(col.key)} className={`inline-flex items-center gap-1.5 uppercase tracking-wider transition cursor-pointer ${active ? "text-slate-900" : "text-slate-500 hover:text-slate-900"}`}>
                          <span>{col.label}</span>
                          {active ? (sortDir === "asc" ? <ArrowUp size={12} className="text-blue-600" /> : <ArrowDown size={12} className="text-blue-600" />) : <ArrowUpDown size={11} className="opacity-45" />}
                        </button>
                      </th>
                    );
                  })}
                  <th className="py-3 px-3.5 text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {bookings.map((b) => {
                  const roomObj = rooms.find((r) => String(r.id) === String(b.room_id));
                  const displayRoomName = b.room_name || (roomObj as any)?.title || roomObj?.name || `#${b.room_id ?? "—"}`;
                  const unitNum = b.room_unit?.unit_number || b.room_unit_number;
                  const userObj = users.find((u) => String(u.id) === String(b.user_id));
                  const shortCode = b.booking_code || (String(b.id).length > 8 ? String(b.id).substring(0, 8) : String(b.id));
                  const rawEmail = b.user_email || b.guest_email || userObj?.email || "";
                  let displayName = b.guest_name || b.user_name || (userObj ? `${userObj.first_name || ""} ${userObj.last_name || ""}`.trim() : "");
                  if (!displayName && rawEmail) { const p = rawEmail.split("@")[0]; displayName = p.charAt(0).toUpperCase() + p.slice(1); } else if (!displayName) displayName = "Oaspete Hotel";
                  const totalGuests = (b.guests_adults || 0) + (b.guests_children || 0) || b.guests || 1;
                  const chInfo = detectBookingChannel(b);
                  const nCount = nights(b.check_in, b.check_out);
                  const isPaid = b.payment_status === "paid";

                  return (
                    <tr key={b.id} className="hover:bg-blue-50/35 transition-colors">
                      <td className="py-3.5 px-3.5">
                        <button type="button" onClick={() => onCopy(String(shortCode), "Cod rezervare")} className="group inline-flex items-center gap-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200/70 hover:bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-800 transition cursor-pointer tabular-nums">
                          <span>#{shortCode}</span><Copy size={11} className="text-indigo-500 opacity-60 group-hover:opacity-100" />
                        </button>
                        {b.external_reference && <span className="block text-[10.5px] font-semibold text-slate-400 mt-1 tabular-nums">Ref: {b.external_reference}</span>}
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-3">
                          {chInfo.key === "direct" ? (
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${getAvatarGradient(displayName)} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-md`}>{displayName.charAt(0).toUpperCase()}</div>
                          ) : <OtaChannelLogo channel={chInfo.key} size={38} />}
                          <div className="min-w-0">
                            <button type="button" onClick={() => onCopy(displayName, "Nume oaspete")} className="group flex items-center gap-1.5 font-extrabold text-slate-900 hover:text-blue-700 cursor-pointer text-left">
                              <span className="truncate">{displayName}</span><Copy size={11} className="opacity-0 group-hover:opacity-100 text-slate-400" />
                            </button>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                              <span className="font-bold text-slate-500">{chInfo.label}</span>
                              {rawEmail && <button type="button" onClick={() => onCopy(rawEmail, "Email oaspete")} className="hover:text-slate-800 truncate max-w-[175px] cursor-pointer">· {rawEmail}</button>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-bold ${getRoomBadgeStyle(displayRoomName)}`}><BedDouble size={13} className="shrink-0 opacity-80" />{displayRoomName}</span>
                          {unitNum && <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 border border-teal-200/80 px-2 py-0.5 text-[10.5px] font-extrabold text-teal-800">Cam. {unitNum}</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 tabular-nums"><Calendar size={13} className="text-blue-600 shrink-0" /><span>{dateFmt(b.check_in)}</span><span className="text-blue-400 font-extrabold">→</span><span>{dateFmt(b.check_out)}</span></div>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="inline-flex items-center rounded-lg bg-blue-50 border border-blue-200/70 px-2 py-0.5 text-[10.5px] font-extrabold text-blue-700">{nCount} {nCount === 1 ? "noapte" : "nopți"}</span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 border border-violet-200/70 px-2 py-0.5 text-[10.5px] font-extrabold text-violet-700"><Users size={10} />{totalGuests} {totalGuests === 1 ? "oaspete" : "oaspeți"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5"><StatusPill status={b.status} /></td>
                      <td className="py-3.5 px-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/90 font-extrabold text-emerald-900 text-xs tabular-nums shadow-2xs">{money(b.total_price)}</span>
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${isPaid ? "text-emerald-600" : "text-amber-600"}`}><CreditCard size={10} />{isPaid ? "Plătit Stripe" : "La recepție"}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5 text-right relative">
                        <button type="button" onClick={() => setActiveMenu(activeMenu === String(b.id) ? null : String(b.id))} className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200/80 bg-slate-50 hover:border-blue-300 hover:bg-blue-50 text-slate-600 hover:text-blue-700 transition cursor-pointer"><MoreHorizontal size={16} /></button>
                        {activeMenu === String(b.id) && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActiveMenu(null)} />
                            <div className="absolute right-4 top-11 z-50 w-48 rounded-2xl bg-white shadow-[0_20px_48px_-12px_rgba(15,23,42,0.18)] border border-slate-200/90 p-1.5 flex flex-col items-start">
                              {b.status === "pending" && <button type="button" onClick={() => { onRunAction(b, "confirm"); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer"><Check size={14} className="text-emerald-600" /> Confirmă rezervarea</button>}
                              {b.status === "confirmed" && <button type="button" onClick={() => { onRunAction(b, "complete"); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-indigo-700 hover:bg-indigo-50 cursor-pointer"><CheckCircle2 size={14} className="text-indigo-600" /> Finalizează sejurul</button>}
                              <button type="button" onClick={() => { onOpenEdit(b); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"><Pencil size={14} className="text-blue-600" /> Editează / Mută</button>
                              <button type="button" onClick={() => { setActiveMenu(null); onDownloadPdf(b); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-amber-800 hover:bg-amber-50 cursor-pointer"><FileText size={14} className="text-amber-600" /> Descarcă Factură PDF</button>
                              {b.status !== "cancelled" && <button type="button" onClick={() => { onOpenCancel(b); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 mt-1 border-t border-slate-100 pt-2 cursor-pointer"><Trash2 size={14} /> Anulează rezervarea</button>}
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-2">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>Pagina <strong className="text-slate-900">{page}</strong> din <strong className="text-slate-900">{totalPages}</strong> ({totalFiltered} rezervări)</span>
              <div className="flex items-center gap-1.5">
                {[10, 20, 50].map((sz) => <button key={sz} type="button" onClick={() => onPageSizeChange(sz)} className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition cursor-pointer ${pageSize === sz ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{sz} / pag.</button>)}
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">‹ Înapoi</button>
              <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer">Înainte ›</button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
