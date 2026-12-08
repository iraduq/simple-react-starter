import React from "react";
import { ArrowDownRight, ArrowUpRight, BedDouble, ChevronDown, ChevronUp, UtensilsCrossed } from "lucide-react";
import { GhostButton, Modal } from "../ui";
import { TierPill, type AdminAccountDetails, type AdminLoyaltyAccount } from "./loyaltyTypes";

function fmtShortDate(iso?: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric" });
}

function formatPlan(code?: string | null) {
  const c = (code || "flexible").toLowerCase();
  if (c === "breakfast") return "Mic dejun inclus";
  if (c === "non_refundable") return "Nerambursabil";
  if (c === "half_board") return "Demipensiune";
  return "Flexibil";
}

function formatStatus(st?: string | null) {
  const s = (st || "").toLowerCase();
  if (s === "cancelled") return { label: "Anulată", cls: "bg-rose-50 text-rose-700 border-rose-200" };
  if (s === "confirmed") return { label: "Confirmată", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  if (s === "checked_in") return { label: "Check-in", cls: "bg-sky-50 text-[#0369a1] border-sky-200" };
  return { label: st || "Finalizată", cls: "bg-slate-100 text-[#0f2950] border-slate-200" };
}

export default function LoyaltyHistoryModal(props: {
  detailsTarget: AdminLoyaltyAccount | null;
  detailsData: AdminAccountDetails | null;
  loadingDetails: boolean;
  selectedTxId: number | null;
  setSelectedTxId: (id: number | null) => void;
  onClose: () => void;
}) {
  const { detailsTarget, detailsData, loadingDetails, selectedTxId, setSelectedTxId, onClose } = props;

  return (
    <Modal
      open={Boolean(detailsTarget)}
      onClose={onClose}
      width="max-w-3xl"
      title={detailsTarget ? `Istoric VIP · ${detailsTarget.user_name}` : "Istoric VIP"}
      subtitle={detailsTarget?.user_email}
      footer={<GhostButton onClick={onClose}>Închide</GhostButton>}
    >
      {loadingDetails ? (
        <p className="text-sm text-[#6b7c99] py-8 text-center">Se încarcă detaliile VIP...</p>
      ) : detailsData ? (
        <div className="space-y-5">
          {detailsTarget && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-sky-200/80 bg-sky-50/55 px-4 py-3.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0369a1]">Nivel VIP</span>
                <div className="mt-1.5"><TierPill tier={detailsTarget.tier} /></div>
              </div>
              <div className="rounded-2xl border border-slate-200/85 bg-white px-4 py-3.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Sold curent</span>
                <span className="mt-1 inline-block text-[17px] font-extrabold text-emerald-700 tabular-nums">{detailsTarget.points_balance} pct</span>
              </div>
              <div className="rounded-2xl border border-slate-200/85 bg-white px-4 py-3.5">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Acumulat / Cheltuit</span>
                <span className="mt-1 inline-block text-[17px] font-extrabold text-[#0f2950] tabular-nums">{detailsTarget.total_points_earned} / {detailsTarget.total_points_spent} pct</span>
              </div>
            </div>
          )}

          {(detailsData.vouchers.coupons.length > 0 || detailsData.vouchers.perks.length > 0) && (
            <div className="space-y-2">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">Vouchere folosite</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {detailsData.vouchers.coupons.map((c) => (
                  <div key={c.code} className="rounded-xl border border-slate-200/85 bg-white p-3 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#0f2950]">
                      <span className="font-mono">{c.code}</span>
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 uppercase text-[10px] font-bold text-[#0369a1]">{c.status}</span>
                    </div>
                    <p className="text-slate-500 mt-1 truncate">{c.title}</p>
                  </div>
                ))}
                {detailsData.vouchers.perks.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200/85 bg-white p-3 text-xs">
                    <p className="font-bold text-[#0f2950] truncate">{p.title}</p>
                    <p className="text-slate-500 mt-0.5">{p.booking_code ? `Sejur #${p.booking_code}` : "Fără rezervare asociată"}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6b7c99]">Ultimele Tranzacții ({detailsData.transactions.length})</p>
              <span className="text-[11px] text-[#6b7c99]">Click pe o tranzacție pentru detalii</span>
            </div>
            <div className="max-h-[420px] overflow-y-auto pr-1 space-y-2.5">
              {detailsData.transactions.length === 0 ? (
                <p className="text-xs text-[#6b7c99] p-6 text-center rounded-2xl border border-[#e1e8f0] bg-[#f8fafd]">Nicio tranzacție înregistrată.</p>
              ) : (
                detailsData.transactions.map((tx) => {
                  const pos = tx.points > 0;
                  const isOpen = selectedTxId === tx.id;
                  const orderMatch = tx.description.match(/ORD-\d+/i)?.[0]?.toUpperCase();
                  const bookingMatch = tx.description.match(/#([A-Z0-9-]{4,16})/i)?.[1]?.toUpperCase();
                  const matchedOrder = orderMatch ? detailsData.orders?.find((o) => o.order_code.toUpperCase() === orderMatch) : undefined;
                  const matchedBooking = bookingMatch && !bookingMatch.startsWith("ORD-") ? detailsData.bookings?.find((b) => b.booking_code.toUpperCase() === bookingMatch) : undefined;
                  const relatedOrders = matchedBooking ? (detailsData.orders || []).filter((o) => (o.booking_code || "").toUpperCase() === matchedBooking.booking_code.toUpperCase()) : [];

                  return (
                    <div key={tx.id} className={`rounded-2xl border transition overflow-hidden bg-white ${isOpen ? "border-[#0284c7] shadow-sm" : "border-slate-200/85 hover:border-sky-300"}`}>
                      <button type="button" onClick={() => setSelectedTxId(isOpen ? null : tx.id)} className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-4 cursor-pointer bg-transparent border-none">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${pos ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
                            {pos ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-bold text-[#0f2950] leading-snug m-0">{tx.description}</p>
                            <p className="text-[11px] text-slate-500 mt-1 m-0">{tx.created_at ? new Date(tx.created_at).toLocaleDateString("ro-RO", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Recent"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border tabular-nums ${pos ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"}`}>
                            {pos ? `+${tx.points}` : tx.points} pct
                          </span>
                          {isOpen ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-3 bg-slate-50/75 border-t border-slate-100 space-y-3 text-xs">
                          {matchedBooking && (
                            <div className="rounded-xl border border-slate-200/85 bg-white p-4 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0f2950]">
                                  <BedDouble size={14} className="text-[#0284c7]" /> Sejur #{matchedBooking.booking_code} · {matchedBooking.room_title}
                                </span>
                                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${formatStatus(matchedBooking.status).cls}`}>{formatStatus(matchedBooking.status).label}</span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                                <div><span className="block text-[10px] font-bold uppercase text-slate-400">Perioadă</span><span className="font-bold text-[#0f2950]">{fmtShortDate(matchedBooking.check_in)} → {fmtShortDate(matchedBooking.check_out)}</span></div>
                                <div><span className="block text-[10px] font-bold uppercase text-slate-400">Oaspeți</span><span className="font-bold text-[#0f2950]">{matchedBooking.guests_adults} adulți</span></div>
                                <div><span className="block text-[10px] font-bold uppercase text-slate-400">Total plătit</span><span className="font-bold text-emerald-700">{matchedBooking.total_price} RON</span></div>
                                <div><span className="block text-[10px] font-bold uppercase text-slate-400">Plan tarifar</span><span className="font-bold text-[#0f2950]">{formatPlan(matchedBooking.rate_plan_code)}</span></div>
                              </div>
                            </div>
                          )}
                          {(matchedOrder ? [matchedOrder] : relatedOrders).map((ord) => (
                            <div key={ord.id} className="rounded-xl border border-slate-200/85 bg-white p-3.5 space-y-2">
                              <div className="flex items-center justify-between"><span className="inline-flex items-center gap-1.5 font-bold text-[#0f2950]"><UtensilsCrossed size={14} className="text-[#0284c7]" /> Comandă {ord.order_code} · {ord.location_label}</span><span className="font-bold text-emerald-700">{ord.total_amount} RON</span></div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
