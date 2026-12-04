import React from "react";
import { BedDouble, Crown, Utensils } from "lucide-react";
import { formatShortTime, type BreakfastItem } from "./breakfastTypes";

export function SourceBadge({ item }: { item: BreakfastItem }) {
  const cls =
    item.source === "loyalty_vip"
      ? "border-indigo-200/80 bg-indigo-50 text-indigo-700"
      : item.source === "upsell_addon"
        ? "border-[#1f6b45]/20 bg-[#e6f2ea] text-[#1f6b45]"
        : item.source === "room_service"
          ? "border-blue-200/80 bg-blue-50 text-[#003580]"
          : "border-slate-200/80 bg-slate-100 text-slate-600";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${cls}`}>
      {item.source_label}
    </span>
  );
}

export function ServiceModeBadge({ item }: { item: BreakfastItem }) {
  const isInRoom = item.service_mode === "in_room";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
        isInRoom
          ? "border-amber-200/80 bg-amber-50 text-amber-800"
          : "border-slate-200/80 bg-white text-slate-600"
      }`}
    >
      {isInRoom ? <BedDouble size={11} /> : <Utensils size={11} />}
      {item.service_mode_label}
    </span>
  );
}

export function BreakfastStatusBadge({ item }: { item: BreakfastItem }) {
  if (item.status === "served") {
    const timeStr = formatShortTime(item.served_at);
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1f6b45]/20 bg-[#e6f2ea] px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#1f6b45]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45]" />
        Servit{timeStr ? ` · ${timeStr}` : ""}
      </span>
    );
  }
  if (item.status === "preparing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-amber-800">
        <span className="w-1.5 h-1.5 rounded-full bg-[#c69a3f] animate-pulse" />
        În pregătire
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#003580]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#003580]" />
      De pregătit
    </span>
  );
}

export function GuestVipPill({ tier }: { tier?: string | null }) {
  if (!tier || tier === "Bronze") return null;
  const cls =
    tier === "Platinum"
      ? "border-indigo-200/80 bg-indigo-50 text-indigo-700"
      : tier === "Silver"
        ? "border-blue-200/80 bg-blue-50 text-[#003580]"
        : "border-amber-200/80 bg-amber-50 text-amber-800";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${cls}`}>
      <Crown size={10} />
      VIP {tier}
    </span>
  );
}
