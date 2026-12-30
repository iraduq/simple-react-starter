import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, KeyRound, Smartphone, XCircle, Loader as Loader2 } from "lucide-react";
import { type Booking, ratePlanLabel } from "../../types/bookings";
import { ron, dayLabel } from "../../lib/format";
import { downloadBookingInvoicePdf } from "../../lib/admin";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";

const STATUS: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-[#e8f0fb] text-[#0d2c5c] border-[#cfe0f7]",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

interface BookingListItemProps {
  booking: Booking;
  busy: string | null;
  onCancel: (b: Booking) => void;
}

export default function BookingListItem({ booking: b, busy, onCancel }: BookingListItemProps) {
  const { toast } = useToast();
  const [pdfBusy, setPdfBusy] = useState(false);
  const plan = b.rate_plan_code || b.plan_code || "flexible";
  const isNonRefundable = plan === "non_refundable";
  const isPaid = b.payment_status === "paid";
  const isRefunded = b.payment_status === "refunded";
  const isCancelled = b.status === "cancelled";
  const isCompleted = b.status === "completed";

  const today = new Date();
  const todayUtcDay = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const bookedAt = b.created_at ? new Date(b.created_at) : today;
  const bookedUtcDay = Date.UTC(bookedAt.getUTCFullYear(), bookedAt.getUTCMonth(), bookedAt.getUTCDate());
  const daysElapsed = Math.max(0, Math.floor((todayUtcDay - bookedUtcDay) / 86400000));
  const daysLeft = Math.max(0, 30 - daysElapsed);

  const checkInDate = b.check_in ? new Date(b.check_in) : null;
  const daysUntilCheckIn = checkInDate
    ? Math.floor(
        (Date.UTC(checkInDate.getUTCFullYear(), checkInDate.getUTCMonth(), checkInDate.getUTCDate()) -
          todayUtcDay) /
          86400000,
      )
    : 999;
  const hasCheckedInPassed = daysUntilCheckIn < 0;
  const tooCloseToCheckIn = daysUntilCheckIn >= 0 && daysUntilCheckIn < 2;

  const isEligibleForFreeCancel = !isNonRefundable && daysElapsed <= 30 && daysUntilCheckIn >= 2;
  const canCancel = !isCancelled && !isCompleted && !hasCheckedInPassed && (!isPaid || isEligibleForFreeCancel);

  const handleDownloadVoucher = async () => {
    const ref = b.booking_code || String(b.id);
    if (!ref || pdfBusy) return;
    setPdfBusy(true);
    try {
      await downloadBookingInvoicePdf(ref, b.booking_code || undefined);
      toast("Voucherul și factura PDF cu cod QR au fost descărcate.", "success");
    } catch (err: unknown) {
      toast(humanizeError(err, "payment").message, "error");
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <li className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e1e8f0] bg-white p-5 shadow-2xs">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[15px] font-semibold text-[#0d2c5c]">
            {b.room_name || `Cameră #${b.room_id}`}
          </p>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              STATUS[String(b.status)] ?? "bg-[#f4f7fb] text-[#3d4f6b] border-[#e1e8f0]"
            }`}
          >
            {b.status === "cancelled" ? "Anulată" : b.status === "confirmed" ? "Confirmată" : b.status}
          </span>
          {isPaid && !isRefunded && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              Achitat (Stripe)
            </span>
          )}
          {isRefunded && (
            <span className="rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-semibold text-purple-700">
              Rambursat Stripe
            </span>
          )}
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-700">
            Plan: {ratePlanLabel(plan)}
          </span>
        </div>

        <p className="mt-1 text-[13px] text-[#6b7c99]">
          {b.check_in ? dayLabel(b.check_in) : "—"} → {b.check_out ? dayLabel(b.check_out) : "—"}
        </p>

        {!isCancelled && !isCompleted && (
          <div className="mt-1 text-[11.5px]">
            {isNonRefundable ? (
              <span className="text-slate-500 font-medium">
                • Plan Nerambursabil (anularea sau restituirea nu sunt disponibile)
              </span>
            ) : hasCheckedInPassed ? (
              <span className="text-slate-500 font-medium">• Data de check-in a trecut</span>
            ) : tooCloseToCheckIn ? (
              <span className="text-slate-500 font-medium">
                • Mai sunt sub 48 de ore până la check-in (anularea automată nu mai este disponibilă)
              </span>
            ) : isPaid && isEligibleForFreeCancel ? (
              <span className="text-[#0284c7] font-medium">
                • Anulare cu rambursare 100% Stripe disponibilă ({daysLeft} zile rămase din termenul de 30 de zile · min. 48h înainte de check-in)
              </span>
            ) : isPaid && !isEligibleForFreeCancel ? (
              <span className="text-amber-700 font-medium">
                • Termenul de 30 de zile pentru rambursare automată a expirat ({daysElapsed} zile de la rezervare)
              </span>
            ) : null}
          </div>
        )}

        {b.booking_code && !isCancelled && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              to={`/checkin/${b.booking_code}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f2950] px-3 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#0284c7] transition-all no-underline"
            >
              <KeyRound size={12.5} />
              <span>{b.access_pin ? `PIN Smart Lock: ${b.access_pin}` : "Self Check-in Online"}</span>
            </Link>
            <Link
              to={`/sejur/${b.booking_code}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-3 py-1.5 text-[11.5px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-100 transition-all no-underline"
            >
              <Smartphone size={12.5} />
              <span>Portal Sejur</span>
            </Link>
            <button
              type="button"
              disabled={pdfBusy}
              onClick={() => void handleDownloadVoucher()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3 py-1.5 text-[11.5px] font-bold text-[#133466] hover:border-[#0284c7] hover:bg-[#f4f8fd] transition-all cursor-pointer disabled:opacity-55"
            >
              {pdfBusy ? <Loader2 size={12.5} className="animate-spin" /> : <Download size={12.5} className="text-[#0284c7]" />}
              <span>{pdfBusy ? "Se generează..." : "Voucher & Factură PDF"}</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
        <span className="text-[16px] font-bold tabular-nums text-[#0d2c5c]">
          {ron(b.total_price)}
        </span>

        {canCancel ? (
          <button
            onClick={() => onCancel(b)}
            disabled={busy === String(b.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-[12px] font-semibold text-red-600 transition-colors hover:bg-red-50 hover:border-red-300 disabled:opacity-60 cursor-pointer shadow-2xs"
            title={isPaid ? "Anulează cu rambursare 100% prin Stripe" : "Anulează rezervarea"}
          >
            {busy === String(b.id) ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
            <span>{isPaid ? "Anulează (Rambursare 100%)" : "Anulează"}</span>
          </button>
        ) : !isCancelled && !isCompleted && isNonRefundable ? (
          <span className="text-[11px] font-semibold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            Nerambursabil
          </span>
        ) : null}
      </div>
    </li>
  );
}
