import React, { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, CheckCircle2, ConciergeBell, Copy, FileText, MoreHorizontal, Pencil, Phone, Receipt, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { Badge, Card, EmptyState, statusTone, TableSkeleton } from "../ui";
import { OtaChannelLogo } from "../channel-manager/OtaBrandLogos";
import { dateFmt, money, nights, type AdminUser, type Room } from "../../../lib/admin";
import { detectBookingChannel, type BookingBalanceSummary, type BookingItem, type SortKey } from "./bookingTypes";

const COLS = [
  { key: "client", label: "Oaspete / Client" },
  { key: "room", label: "Cameră / Suită" },
  { key: "stay", label: "Perioadă Sejur" },
  { key: "status", label: "Status" },
  { key: "total", label: "Tarif Total" },
] as const;

function ChannelText({ b }: { b: BookingItem }) {
  const ch = detectBookingChannel(b);
  if (ch.key === "booking.com") {
    return (
      <span className="inline-flex items-center gap-1.5 font-bold text-[#003580]">
        <OtaChannelLogo channel="booking.com" size={18} />
        <span>Booking</span>
      </span>
    );
  }
  if (ch.key === "airbnb") {
    return (
      <span className="inline-flex items-center gap-1.5 font-bold text-[#FF385C]">
        <OtaChannelLogo channel="airbnb" size={18} />
        <span>Airbnb</span>
      </span>
    );
  }
  if (ch.key === "expedia") {
    return (
      <span className="inline-flex items-center gap-1.5 font-bold text-[#0A1931]">
        <OtaChannelLogo channel="expedia" size={18} />
        <span>Expedia</span>
      </span>
    );
  }
  if (ch.key === "walkin") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[11.5px] font-bold text-[#0f2950]">
        <ConciergeBell size={12} className="text-[#0284c7]" />
        <span>Recepție · Walk-in</span>
      </span>
    );
  }
  if (ch.key === "phone") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11.5px] font-bold text-[#0369a1]">
        <Phone size={12} className="text-[#0284c7]" />
        <span>Recepție · Telefon</span>
      </span>
    );
  }
  if (ch.key === "ai_chat") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11.5px] font-bold text-[#0369a1]">
        <Sparkles size={12} className="text-[#0284c7]" />
        <span>AI Chat</span>
      </span>
    );
  }
  return <span className="font-bold text-slate-900">Direct (Hotel Radu)</span>;
}

export default function BookingsTableCard(props: {
  loading: boolean; bookings: BookingItem[]; balances?: Record<string, BookingBalanceSummary>; totalFiltered: number; rooms: Room[]; users: AdminUser[];
  sortKey: SortKey; sortDir: "asc" | "desc"; onToggleSort: (k: Exclude<SortKey, null>) => void;
  page: number; totalPages: number; pageSize: number; onPageChange: (p: number) => void; onPageSizeChange: (sz: number) => void;
  onCopy: (text: string, label: string) => void; onRunAction: (b: BookingItem, kind: "confirm" | "complete") => void;
  onOpenFolio: (b: BookingItem) => void; onOpenEdit: (b: BookingItem) => void; onOpenCancel: (b: BookingItem) => void; onDownloadPdf: (b: BookingItem) => void;
}) {
  const {
    loading, bookings, balances = {}, totalFiltered, rooms, users, sortKey, sortDir, onToggleSort,
    page, totalPages, pageSize, onPageChange, onPageSizeChange, onCopy, onRunAction, onOpenFolio, onOpenEdit, onOpenCancel, onDownloadPdf,
  } = props;
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuItemCls = "flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer";

  return (
    <Card className="p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
          Registru centralizat rezervări (Direct vs. OTA)
        </h3>
        <Badge tone="green">
          <ShieldCheck size={13} className="text-[#1f6b45] inline-block mr-1" />
          <span>Garanția sincronizării PMS</span>
        </Badge>
      </div>

      {loading ? <TableSkeleton rows={6} /> : totalFiltered === 0 ? <EmptyState title="Nicio rezervare găsită" hint="Ajustează filtrele de mai sus pentru a vedea rezultate." /> : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3.5">Cameră / Suită</th>
                  <th className="py-3 px-3.5 text-slate-900">
                    <button type="button" onClick={() => onToggleSort("client")} className="inline-flex items-center gap-1.5 uppercase tracking-wider cursor-pointer hover:text-slate-900">
                      <span>Oaspete titular</span>
                      {sortKey === "client" ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={11} className="opacity-45" />}
                    </button>
                  </th>
                  <th className="py-3 px-3.5 text-[#003580]">Canal distribuție</th>
                  {COLS.slice(2).map((col) => {
                    const active = sortKey === col.key;
                    return (
                      <th key={col.key} className={`py-3 px-3.5 ${col.key === "total" ? "text-emerald-700" : ""}`}>
                        <button type="button" onClick={() => onToggleSort(col.key)} className={`inline-flex items-center gap-1.5 uppercase tracking-wider transition cursor-pointer ${active ? "text-slate-900" : "hover:text-slate-900"}`}>
                          <span>{col.label}</span>
                          {active ? (sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />) : <ArrowUpDown size={11} className="opacity-45" />}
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
                  const nCount = nights(b.check_in, b.check_out);

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-3.5">
                        <p className="font-bold text-slate-900">{displayRoomName}</p>
                        <span className="text-[11px] text-slate-500">
                          {unitNum ? `Camera ${unitNum}` : "Alocare automată"} · {totalGuests} pers.
                        </span>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button type="button" onClick={() => onCopy(displayName, "Nume oaspete")} className="group flex items-center gap-1.5 font-bold text-slate-900 hover:text-[#003580] cursor-pointer text-left">
                            <span>{displayName}</span><Copy size={11} className="opacity-0 group-hover:opacity-100 text-slate-400" />
                          </button>
                          {b.is_walk_in && (
                            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-slate-600">
                              Fără cont
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <button type="button" onClick={() => onCopy(String(shortCode), "Cod rezervare")} className="font-semibold text-slate-500 hover:text-slate-900 cursor-pointer tabular-nums">#{shortCode}</button>
                          {rawEmail ? (
                            <button type="button" onClick={() => onCopy(rawEmail, "Email")} className="truncate max-w-[165px] hover:text-slate-800 cursor-pointer">· {rawEmail}</button>
                          ) : b.guest_phone ? (
                            <button type="button" onClick={() => onCopy(b.guest_phone || "", "Telefon")} className="truncate max-w-[140px] hover:text-slate-800 cursor-pointer">· {b.guest_phone}</button>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <ChannelText b={b} />
                      </td>
                      <td className="py-3.5 px-3.5">
                        <p className="font-bold text-slate-900 tabular-nums">{dateFmt(b.check_in)} → {dateFmt(b.check_out)}</p>
                        <span className="text-[11px] text-slate-500">{nCount} {nCount === 1 ? "noapte" : "nopți"}</span>
                      </td>
                      <td className="py-3.5 px-3.5"><Badge tone={statusTone(b.status)}>{b.status}</Badge></td>
                      <td className="py-3.5 px-3.5">
                        {(() => {
                          const bal = balances[String(b.id)];
                          const grand = bal ? bal.grand_total : Number(b.total_price || 0);
                          const due =
                            b.status === "cancelled"
                              ? 0
                              : bal
                                ? bal.balance_due
                                : b.payment_status === "paid"
                                  ? 0
                                  : Number(b.total_price || 0);
                          return (
                            <div className="space-y-1">
                              <span className="block font-extrabold text-slate-900 tabular-nums">
                                {money(grand)}
                              </span>
                              {b.status === "cancelled" ? (
                                <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-500">
                                  Anulată
                                </span>
                              ) : due > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => onOpenFolio(b)}
                                  className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer tabular-nums"
                                >
                                  De plată: {money(due)}
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
                                  Achitat integral
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-3.5 text-right relative">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenFolio(b)}
                            title="Deschide fișa sejurului (PIN, Room Service, decontare)"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff] hover:bg-[#081c3b] hover:border-[#081c3b] hover:text-white px-2.5 py-1.5 text-[11.5px] font-bold text-[#0f2950] transition cursor-pointer whitespace-nowrap"
                          >
                            <Receipt size={13} />
                            <span>Fișă sejur</span>
                          </button>
                          <button type="button" onClick={() => setActiveMenu(activeMenu === String(b.id) ? null : String(b.id))} className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-600 transition cursor-pointer"><MoreHorizontal size={16} /></button>
                        </div>
                        {activeMenu === String(b.id) && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setActiveMenu(null)} />
                            <div className="absolute right-4 top-11 z-50 w-52 rounded-2xl bg-white shadow-[0_20px_48px_-12px_rgba(15,23,42,0.18)] border border-slate-200/90 p-1.5 flex flex-col items-start">
                              <button type="button" onClick={() => { onOpenFolio(b); setActiveMenu(null); }} className={menuItemCls}><Receipt size={14} className="text-[#0284c7]" /> Fișă sejur și Room Service</button>
                              {b.status === "pending" && <button type="button" onClick={() => { onRunAction(b, "confirm"); setActiveMenu(null); }} className={menuItemCls}><Check size={14} className="text-emerald-600" /> Confirmă rezervarea</button>}
                              {(b.status === "confirmed" || b.status === "checked_in") && <button type="button" onClick={() => { onRunAction(b, "complete"); setActiveMenu(null); }} className={menuItemCls}><CheckCircle2 size={14} className="text-indigo-600" /> Finalizează sejurul</button>}
                              <button type="button" onClick={() => { onOpenEdit(b); setActiveMenu(null); }} className={menuItemCls}><Pencil size={14} className="text-slate-500" /> Editează / Mută</button>
                              <button type="button" onClick={() => { setActiveMenu(null); onDownloadPdf(b); }} className={menuItemCls}><FileText size={14} className="text-sky-600" /> Descarcă Factură PDF</button>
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>Pagina <strong className="text-slate-900">{page}</strong> din <strong className="text-slate-900">{totalPages}</strong> ({totalFiltered} rezervări)</span>
              <div className="flex items-center gap-1.5">
                {[10, 20, 50].map((sz) => <button key={sz} type="button" onClick={() => onPageSizeChange(sz)} className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition cursor-pointer ${pageSize === sz ? "bg-[#0d2c5c] border-[#0d2c5c] text-white" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{sz} / pag.</button>)}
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
