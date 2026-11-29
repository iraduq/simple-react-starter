import React from "react";
import { CalendarCheck2, Clock, Globe2, TrendingUp } from "lucide-react";
import { Card, Badge } from "../ui";
import { OtaChannelLogo } from "../channel-manager/OtaBrandLogos";
import { detectBookingChannel, type BookingItem } from "./bookingTypes";

export default function BookingsStatsCards({
  bookings,
}: {
  bookings: BookingItem[];
}) {
  const totalCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;

  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const totalRevenue = activeBookings.reduce(
    (acc, b) => acc + Number(b.total_price || 0),
    0,
  );
  const paidCount = activeBookings.filter((b) => b.payment_status === "paid").length;

  let directCount = 0;
  let bookingOtaCount = 0;
  let airbnbCount = 0;
  let expediaCount = 0;

  bookings.forEach((b) => {
    const ch = detectBookingChannel(b).key;
    if (ch === "booking.com") bookingOtaCount++;
    else if (ch === "airbnb") airbnbCount++;
    else if (ch === "expedia") expediaCount++;
    else directCount++;
  });

  const otaTotal = bookingOtaCount + airbnbCount + expediaCount;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/70 text-[#0d2c5c] flex items-center justify-center shrink-0">
                <CalendarCheck2 size={19} />
              </div>
              <div>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight">
                  Portofoliu Rezervări
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Statusuri PMS Live
                </span>
              </div>
            </div>
            <Badge tone="green">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1f6b45] animate-pulse inline-block mr-1" />
              {totalCount} total
            </Badge>
          </div>

          <div className="space-y-2.5 mt-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Confirmate (Active):</span>
              <span className="font-bold text-emerald-700 tabular-nums">{confirmedCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">În așteptare (Pending):</span>
              <span className="font-bold text-amber-600 tabular-nums">{pendingCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Sejururi finalizate:</span>
              <span className="font-bold text-slate-900 tabular-nums">{completedCount}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span>Grad confirmare</span>
          <span className="text-emerald-700">
            {totalCount > 0 ? Math.round(((confirmedCount + completedCount) / totalCount) * 100) : 100}%
          </span>
        </div>
      </Card>

      <Card className="p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200/70 text-[#003580] flex items-center justify-center shrink-0">
                <Globe2 size={19} />
              </div>
              <div>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight">
                  Distribuție Canale & OTA
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Direct vs. Extern
                </span>
              </div>
            </div>
            <div className="flex items-center -space-x-1.5">
              <OtaChannelLogo channel="booking.com" size={22} />
              <OtaChannelLogo channel="airbnb" size={22} />
              <OtaChannelLogo channel="expedia" size={22} />
            </div>
          </div>

          <div className="space-y-2.5 mt-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Rezervări directe (Site):</span>
              <span className="font-bold text-slate-900 tabular-nums">{directCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Canale externe (OTA):</span>
              <span className="font-bold text-[#003580] tabular-nums">{otaTotal}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Booking / Airbnb / Expedia:</span>
              <span className="font-bold text-slate-700 tabular-nums">
                {bookingOtaCount} / {airbnbCount} / {expediaCount}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span>Sincronizare Channel Manager</span>
          <span className="text-[#c69a3f]">Bidirecțional</span>
        </div>
      </Card>

      <Card className="p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/70 text-[#c69a3f] flex items-center justify-center shrink-0">
                <TrendingUp size={19} />
              </div>
              <div>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight">
                  Volum Financiar
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Rezervări Active
                </span>
              </div>
            </div>
            <Badge tone="gold">RON</Badge>
          </div>

          <div className="space-y-2.5 mt-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Venit brut cumulat:</span>
              <span className="font-extrabold text-[#c69a3f] tabular-nums">
                {totalRevenue.toLocaleString("ro-RO")} RON
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Achitate online (Stripe):</span>
              <span className="font-bold text-emerald-700 tabular-nums">{paidCount} sejururi</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Valoare medie / sejur:</span>
              <span className="font-bold text-slate-900 tabular-nums">
                {activeBookings.length > 0 ? Math.round(totalRevenue / activeBookings.length).toLocaleString("ro-RO") : 0} RON
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          <span className="inline-flex items-center gap-1"><Clock size={11} /> Actualizare live</span>
          <span className="text-slate-700">Facturare PDF activă</span>
        </div>
      </Card>
    </div>
  );
}
