import React from "react";
import { CalendarCheck2, Clock3, CreditCard, Globe2, XCircle } from "lucide-react";
import { OtaChannelLogo } from "../channel-manager/OtaBrandLogos";
import { detectBookingChannel, type BookingItem } from "./bookingTypes";

const STATUS_PILLS = [
  { key: "all", label: "Toate", dot: "bg-blue-500", activeCls: "bg-blue-600 text-white border-blue-600 shadow-sm", idleCls: "bg-white text-slate-700 border-slate-200 hover:bg-blue-50/60 hover:border-blue-200" },
  { key: "confirmed", label: "Confirmate", dot: "bg-emerald-500", activeCls: "bg-emerald-600 text-white border-emerald-600 shadow-sm", idleCls: "bg-emerald-50/60 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/70" },
  { key: "pending", label: "În așteptare", dot: "bg-amber-500", activeCls: "bg-amber-500 text-white border-amber-500 shadow-sm", idleCls: "bg-amber-50/70 text-amber-800 border-amber-200/80 hover:bg-amber-100/70" },
  { key: "completed", label: "Finalizate", dot: "bg-indigo-500", activeCls: "bg-indigo-600 text-white border-indigo-600 shadow-sm", idleCls: "bg-indigo-50/60 text-indigo-800 border-indigo-200/80 hover:bg-indigo-100/70" },
  { key: "cancelled", label: "Anulate", dot: "bg-rose-500", activeCls: "bg-rose-600 text-white border-rose-600 shadow-sm", idleCls: "bg-rose-50/60 text-rose-800 border-rose-200/80 hover:bg-rose-100/70" },
] as const;

export default function BookingsStatsCards({
  bookings,
  activeStatus,
  onSelectStatus,
}: {
  bookings: BookingItem[];
  activeStatus: string;
  onSelectStatus: (st: string) => void;
}) {
  const counts = {
    all: bookings.length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    pending: bookings.filter((b) => b.status === "pending").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const totalRevenue = activeBookings.reduce((acc, b) => acc + Number(b.total_price || 0), 0);
  const paidRevenue = activeBookings
    .filter((b) => b.payment_status === "paid")
    .reduce((acc, b) => acc + Number(b.total_price || 0), 0);

  let otaCount = 0;
  bookings.forEach((b) => {
    if (detectBookingChannel(b).key !== "direct") otaCount++;
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => onSelectStatus("confirmed")}
          className="rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/50 p-4 shadow-2xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Confirmate & Active
            </span>
            <p className="mt-2 text-2xl font-extrabold text-emerald-950 tabular-nums">{counts.confirmed}</p>
            <p className="text-xs font-medium text-emerald-700/80 mt-0.5">Sejururi garantate în PMS</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(16,185,129,0.45)] shrink-0">
            <CalendarCheck2 size={22} />
          </div>
        </div>

        <div
          onClick={() => onSelectStatus("pending")}
          className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/50 p-4 shadow-2xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              În așteptare
            </span>
            <p className="mt-2 text-2xl font-extrabold text-amber-950 tabular-nums">{counts.pending}</p>
            <p className="text-xs font-medium text-amber-700/80 mt-0.5">Necesită confirmare / plată</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(245,158,11,0.45)] shrink-0">
            <Clock3 size={22} />
          </div>
        </div>

        <div
          onClick={() => onSelectStatus("completed")}
          className="rounded-2xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/50 p-4 shadow-2xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-800">
              <Globe2 size={11} className="text-indigo-600" />
              Venit Active & OTA ({otaCount} OTA)
            </span>
            <p className="mt-2 text-2xl font-extrabold text-indigo-950 tabular-nums">
              {totalRevenue.toLocaleString("ro-RO")} <span className="text-sm font-bold text-indigo-600">RON</span>
            </p>
            <p className="text-xs font-medium text-indigo-700/80 mt-0.5">
              Stripe: <strong>{paidRevenue.toLocaleString("ro-RO")} RON</strong> · {counts.completed} finalizate
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(79,70,229,0.45)] shrink-0">
            <CreditCard size={22} />
          </div>
        </div>

        <div
          onClick={() => onSelectStatus("cancelled")}
          className="rounded-2xl border border-rose-200/90 bg-gradient-to-br from-rose-50/90 via-white to-pink-50/40 p-4 shadow-2xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-800">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
              Anulate / Refund
            </span>
            <p className="mt-2 text-2xl font-extrabold text-rose-950 tabular-nums">{counts.cancelled}</p>
            <p className="text-xs font-medium text-rose-700/80 mt-0.5">Din totalul de {counts.all} rezervări</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-500 text-white flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(244,63,94,0.45)] shrink-0">
            <XCircle size={22} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_PILLS.map((pill) => {
            const isAct = activeStatus === pill.key;
            const count = counts[pill.key as keyof typeof counts] ?? 0;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => onSelectStatus(pill.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  isAct ? pill.activeCls : pill.idleCls
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isAct ? "bg-white" : pill.dot}`} />
                <span>{pill.label}</span>
                <span className={`rounded-full px-1.5 py-0.2 text-[10.5px] tabular-nums ${isAct ? "bg-white/20 text-white" : "bg-white/80 text-slate-700"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-1 text-[11px] font-bold text-slate-600 shadow-2xs">
          <div className="flex items-center -space-x-1">
            <OtaChannelLogo channel="booking.com" size={18} />
            <OtaChannelLogo channel="airbnb" size={18} />
            <OtaChannelLogo channel="expedia" size={18} />
          </div>
          <span>Sincronizat cu Channel Manager</span>
        </div>
      </div>
    </div>
  );
}
