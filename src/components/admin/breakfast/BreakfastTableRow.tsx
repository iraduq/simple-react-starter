import React from "react";
import { AlertCircle, CheckCircle2, Clock, FileText, MessageSquarePlus } from "lucide-react";
import type { BreakfastItem } from "./breakfastTypes";
import {
  BreakfastStatusBadge,
  GuestVipPill,
  ServiceModeBadge,
  SourceBadge,
} from "./BreakfastBadges";

export default function BreakfastTableRow({
  item,
  isBusy,
  onStatusUpdate,
  onOpenNotes,
}: {
  item: BreakfastItem;
  isBusy: boolean;
  onStatusUpdate: (item: BreakfastItem, next: "pending" | "preparing" | "served") => void;
  onOpenNotes: (item: BreakfastItem) => void;
}) {
  return (
    <tr className={`hover:bg-slate-50/70 transition-colors ${item.status === "served" ? "opacity-75" : ""}`}>
      <td className="py-4 px-3.5 align-top">
        <div className="font-bold text-slate-900">{item.room_label}</div>
        {item.unit_number && <div className="text-[11.5px] text-slate-500">{item.room_title}</div>}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {item.booking_code && (
            <span className="inline-flex items-center rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#0d2c5c]">
              #{item.booking_code}
            </span>
          )}
          <span
            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
              item.is_paid
                ? "border-[#1f6b45]/20 bg-[#e6f2ea] text-[#1f6b45]"
                : "border-amber-200/80 bg-amber-50 text-amber-800"
            }`}
          >
            {item.is_paid ? "Achitat" : "Pe folio"}
          </span>
        </div>
      </td>

      <td className="py-4 px-3.5 align-top">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-900">{item.guest_name}</span>
          <GuestVipPill tier={item.vip_tier} />
        </div>
        {item.guest_phone && <div className="mt-0.5 text-[11.5px] text-slate-500">{item.guest_phone}</div>}
        {item.guest_email && (
          <div className="text-[11px] text-slate-400 truncate max-w-[180px]">{item.guest_email}</div>
        )}
      </td>

      <td className="py-4 px-3.5 align-top">
        <div className="font-bold text-slate-900">{item.package_title}</div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <SourceBadge item={item} />
          <ServiceModeBadge item={item} />
        </div>
      </td>

      <td className="py-4 px-3.5 align-top whitespace-nowrap">
        <div className="inline-flex items-baseline gap-1">
          <span className="text-[16px] font-extrabold text-[#c69a3f] tabular-nums">{item.portions}</span>
          <span className="text-[11px] font-semibold text-slate-400">
            {item.portions === 1 ? "porție" : "porții"}
          </span>
        </div>
        <div className="mt-0.5 text-[11px] text-slate-500">
          {item.adults} ad.{item.children > 0 ? ` + ${item.children} cop.` : ""}
        </div>
      </td>

      <td className="py-4 px-3.5 align-top max-w-[250px]">
        {item.notes ? (
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11.5px] text-amber-900 flex items-start gap-1.5">
            <AlertCircle size={13} className="shrink-0 mt-0.5 text-[#c69a3f]" />
            <span>{item.notes}</span>
          </div>
        ) : (
          <span className="text-[11.5px] text-slate-400">Fără mențiuni</span>
        )}
        {item.kitchen_notes && (
          <div className="mt-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-[11.5px] text-slate-700 flex items-start gap-1.5">
            <FileText size={12} className="shrink-0 mt-0.5 text-[#003580]" />
            <span>{item.kitchen_notes}</span>
          </div>
        )}
      </td>

      <td className="py-4 px-3.5 align-top whitespace-nowrap">
        <BreakfastStatusBadge item={item} />
      </td>

      <td className="py-4 px-3.5 align-top text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1.5">
          {item.status === "pending" && (
            <>
              <button type="button" disabled={isBusy} onClick={() => onStatusUpdate(item, "preparing")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/70 text-[11px] font-extrabold text-amber-800 transition cursor-pointer disabled:opacity-50">
                <Clock size={12} /> Pregătește
              </button>
              <button type="button" disabled={isBusy} onClick={() => onStatusUpdate(item, "served")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1f6b45]/25 bg-[#e6f2ea] hover:bg-[#d7ebde] text-[11px] font-extrabold text-[#1f6b45] transition cursor-pointer disabled:opacity-50">
                <CheckCircle2 size={12} /> Servit
              </button>
            </>
          )}
          {item.status === "preparing" && (
            <button type="button" disabled={isBusy} onClick={() => onStatusUpdate(item, "served")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1f6b45]/25 bg-[#e6f2ea] hover:bg-[#d7ebde] text-[11px] font-extrabold text-[#1f6b45] transition cursor-pointer disabled:opacity-50">
              <CheckCircle2 size={12} /> Marchează servit
            </button>
          )}
          {item.status === "served" && (
            <button type="button" disabled={isBusy} onClick={() => onStatusUpdate(item, "pending")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-extrabold text-slate-700 transition cursor-pointer disabled:opacity-50">
              Reia
            </button>
          )}
          <button type="button" title="Adaugă notă bucătărie / oră" onClick={() => onOpenNotes(item)} className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-[#0d2c5c] transition cursor-pointer">
            <MessageSquarePlus size={13} />
          </button>
        </div>
      </td>
    </tr>
  );
}
