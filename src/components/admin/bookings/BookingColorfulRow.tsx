import React from "react";
import { BedDouble, Calendar, Check, CheckCircle2, Copy, CreditCard, FileText, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react";
import { dateFmt, money, nights } from "../../../lib/admin";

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
  if (!cfg) {
    return <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-700">{status || "—"}</span>;
  }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-2xs ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function BookingColorfulRow({
  b, displayRoomName, shortBookingId, displayName, rawEmail, displayEmail, totalGuests,
  activeMenu, setActiveMenu, copyToClipboard, onRunAction, onOpenEdit, onDownloadPdf, onOpenCancel,
}: {
  b: any;
  displayRoomName: string;
  shortBookingId: string;
  displayName: string;
  rawEmail: string;
  displayEmail: string;
  totalGuests: number;
  activeMenu: string | null;
  setActiveMenu: (id: string | null) => void;
  copyToClipboard: (text: string, label: string) => void;
  onRunAction: (kind: "confirm" | "complete") => void;
  onOpenEdit: () => void;
  onDownloadPdf: () => void;
  onOpenCancel: () => void;
}) {
  const avatarGrad = getAvatarGradient(displayName);
  const roomStyle = getRoomBadgeStyle(displayRoomName);
  const unitNum = b.room_unit?.unit_number || b.room_unit_number;
  const isPaid = b.payment_status === "paid";
  const channel = String(b.source || b.channel || "").toLowerCase();

  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-blue-50/35 transition-colors bg-white group/row">
      <td className="px-5 py-4">
        <button
          onClick={() => copyToClipboard(String(b.booking_code || String(b.id).substring(0, 8)), "ID Rezervare")}
          className="group inline-flex items-center gap-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200/70 px-2.5 py-1 text-left transition-all hover:bg-indigo-100 cursor-pointer"
          title="Click pentru a copia ID-ul rezervării"
        >
          <span className="font-mono text-xs font-extrabold text-indigo-800">#{shortBookingId}</span>
          <Copy size={11} className="text-indigo-500 opacity-60 group-hover:opacity-100" />
        </button>
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatarGrad} text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-md`}>
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="flex flex-col items-start min-w-0">
            <button onClick={() => copyToClipboard(displayName, "Nume Client")} className="group flex items-center gap-1.5 text-left hover:text-blue-700 cursor-pointer">
              <span className="text-sm font-extrabold text-slate-900 truncate">{displayName}</span>
              <Copy size={11} className="text-slate-400 opacity-0 group-hover:opacity-100" />
            </button>
            <button onClick={() => rawEmail && copyToClipboard(rawEmail, "Email Client")} className="text-xs text-slate-500 hover:text-slate-800 truncate cursor-pointer">
              {displayEmail}
            </button>
            {channel.includes("booking") && <span className="mt-1 inline-flex items-center rounded-md bg-[#003580] px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white">Booking.com</span>}
            {channel.includes("airbnb") && <span className="mt-1 inline-flex items-center rounded-md bg-[#FF385C] px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white">Airbnb</span>}
            {channel.includes("expedia") && <span className="mt-1 inline-flex items-center rounded-md bg-[#0A1931] px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#FFC72C]">Expedia</span>}
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-col items-start gap-1.5">
          <span className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold ${roomStyle}`}>
            <BedDouble size={13} className="shrink-0 opacity-80" />
            {displayRoomName}
          </span>
          {unitNum && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 border border-teal-200/80 px-2 py-0.5 text-[10.5px] font-extrabold text-teal-800">
              Cam. {unitNum}
            </span>
          )}
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-col gap-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Calendar size={13} className="text-blue-600 shrink-0" />
            <span>{dateFmt(b.check_in)}</span>
            <span className="text-blue-400 font-extrabold">→</span>
            <span>{dateFmt(b.check_out)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center rounded-lg bg-blue-50 border border-blue-200/70 px-2 py-0.5 text-[10.5px] font-extrabold text-blue-700">
              {nights(b.check_in, b.check_out)} nopți
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 border border-violet-200/70 px-2 py-0.5 text-[10.5px] font-extrabold text-violet-700">
              <Users size={10} />
              {totalGuests} {totalGuests === 1 ? "oaspete" : "oaspeți"}
            </span>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <StatusPill status={b.status} />
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-col items-start gap-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/90 font-extrabold text-emerald-900 text-xs tabular-nums shadow-2xs">
            {money(b.total_price)}
          </span>
          <span className={`inline-flex items-center gap-1 text-[10px] font-bold ${isPaid ? "text-emerald-600" : "text-amber-600"}`}>
            <CreditCard size={10} />
            {isPaid ? "Plătit Stripe" : "La recepție"}
          </span>
        </div>
      </td>

      <td className="px-5 py-4 text-right relative">
        <button
          onClick={() => setActiveMenu(activeMenu === String(b.id) ? null : String(b.id))}
          className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200/80 bg-slate-50 hover:border-blue-300 hover:bg-blue-50 transition-all text-slate-600 hover:text-blue-700 cursor-pointer"
          title="Acțiuni"
        >
          <MoreHorizontal size={17} />
        </button>

        {activeMenu === String(b.id) && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setActiveMenu(null)} />
            <div className="absolute right-6 top-11 z-50 mt-1 w-48 origin-top-right rounded-2xl bg-white shadow-[0_16px_36px_rgba(15,23,42,0.14)] border border-slate-200/90 p-1.5 flex flex-col items-start">
              {b.status === "pending" && (
                <button onClick={() => { onRunAction("confirm"); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer">
                  <Check size={14} className="text-emerald-600" /> Confirmă
                </button>
              )}
              {b.status === "confirmed" && (
                <button onClick={() => { onRunAction("complete"); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer">
                  <CheckCircle2 size={14} className="text-indigo-600" /> Finalizează
                </button>
              )}
              <button onClick={() => { onOpenEdit(); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer">
                <Pencil size={14} className="text-blue-600" /> Editează sejurul
              </button>
              <button onClick={() => { setActiveMenu(null); onDownloadPdf(); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-amber-800 hover:bg-amber-50 transition-colors cursor-pointer">
                <FileText size={14} className="text-amber-600" /> Factură PDF
              </button>
              {b.status !== "cancelled" && (
                <button onClick={() => { onOpenCancel(); setActiveMenu(null); }} className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors mt-1 border-t border-slate-100 pt-2 cursor-pointer">
                  <Trash2 size={14} /> Anulează
                </button>
              )}
            </div>
          </>
        )}
      </td>
    </tr>
  );
}
