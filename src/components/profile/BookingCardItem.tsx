import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, KeyRound, Check, Copy, Download, Loader2, RefreshCcw, Smartphone } from "lucide-react";
import type { Booking } from "../../types/profile";
import { downloadBookingInvoicePdf } from "../../lib/admin";
import { humanizeError } from "../../lib/errorMessages";
import { useToast } from "../Toast";

interface BookingCardItemProps {
  booking: Booking;
  balanceDue?: number;
  now: number;
  copiedPin: string | null;
  onCopyPin: (pin: string) => void;
  confirmCancelId: string | null;
  cancellingId: string | null;
  onConfirmCancel: (id: string) => void;
  onCancelClick: (id: string) => void;
  onCancelDismiss: () => void;
}

export default function BookingCardItem({
  booking: r,
  balanceDue,
  now,
  copiedPin,
  onCopyPin,
  confirmCancelId,
  cancellingId,
  onConfirmCancel,
  onCancelClick,
  onCancelDismiss,
}: BookingCardItemProps) {
  const { toast } = useToast();
  const [pdfBusy, setPdfBusy] = useState(false);
  const hasKnownBalance = typeof balanceDue === "number";
  const isPaid = hasKnownBalance ? balanceDue <= 0 : r.payment_status === "paid";
  const unpaidAmount = hasKnownBalance
    ? Math.max(0, balanceDue)
    : r.payment_status === "paid" || r.status === "cancelled"
      ? 0
      : Number(r.total_price || 0);
  const plan = (r as any).rate_plan_code || "flexible";
  const createdRaw = (r as any).created_at || (r as any).booking_date;
  const createdMs = createdRaw ? new Date(createdRaw).getTime() : now;
  const daysElapsed = Math.max(0, Math.floor((now - createdMs) / 864e5));
  const canRefund =
    r.status === "confirmed" &&
    plan !== "non_refundable" &&
    new Date(r.check_in).getTime() >= now &&
    daysElapsed <= 30;

  const checkInDayStart = new Date(r.check_in);
  checkInDayStart.setHours(0, 0, 0, 0);
  const isPinActiveNow =
    Boolean(r.access_pin) &&
    Boolean(r.self_checkin_completed_at) &&
    r.status !== "cancelled" &&
    r.status !== "completed" &&
    now >= checkInDayStart.getTime() &&
    now <= new Date(r.check_out).getTime();

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("ro-RO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const calcNights = (a: string, b: string) =>
    Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 864e5));

  return (
    <article className="p-5 sm:p-6 rounded-2xl border border-[#dce6f2] bg-[#fcfdff] hover:border-[#0284c7]/45 hover:bg-white hover:shadow-[0_18px_40px_-26px_rgba(8,28,59,0.2)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-5">
      <div className="space-y-2.5 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {r.booking_code && (
            <span className="text-[11.5px] font-mono font-bold tracking-wider text-[#0f2950] bg-[#eef6ff] border border-[#cce3f9] px-2.5 py-0.5 rounded-lg">
              #{r.booking_code}
            </span>
          )}
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              r.status === "confirmed" || r.status === "checked_in"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                : r.status === "pending"
                  ? "bg-amber-50 text-amber-800 border-amber-200/80"
                  : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {r.status === "confirmed"
              ? "Confirmată"
              : r.status === "checked_in"
                ? "Cazat"
                : r.status === "completed"
                  ? "Finalizată"
                  : r.status === "cancelled"
                    ? "Anulată"
                    : r.status === "pending"
                      ? "În așteptare"
                      : r.status}
          </span>
          {r.status !== "cancelled" &&
            (isPaid ? (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                Achitat · 0 RON de plată
              </span>
            ) : unpaidAmount > 0 ? (
              <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full tabular-nums">
                De achitat: {unpaidAmount.toLocaleString("ro-RO")} RON
              </span>
            ) : null)}
          {r.unit_number && (
            <span className="text-[11px] font-semibold text-[#0f2950] bg-[#f5f8fc] border border-[#dce6f2] px-2.5 py-0.5 rounded-lg">
              Camera {r.unit_number}
            </span>
          )}
        </div>

        <h3 className="tracking-[-0.02em] text-[20px] font-bold text-[#081c3b] leading-snug m-0">
          {r.room?.title || "Cameră Hotel Radu"}
        </h3>

        <div className="flex items-center gap-2 text-[13px] text-slate-500 flex-wrap">
          <CalendarCheck size={14} className="text-[#0284c7]" />
          <span>
            {fmtDate(r.check_in)} → {fmtDate(r.check_out)}
          </span>
          <span>·</span>
          <span>{calcNights(r.check_in, r.check_out)} nopți</span>
        </div>

        {/* SMART LOCK PIN & CHECK-IN */}
        {isPinActiveNow ? (
          <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0c4a6e] p-3.5 text-white shadow-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-400/20 text-sky-200">
                <KeyRound size={14} />
              </span>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-sky-200">
                PIN Smart Lock:
              </span>
              <span className="font-mono text-[14.5px] font-extrabold tracking-[0.16em] text-white px-2.5 py-0.5 rounded-lg bg-white/12">
                {r.access_pin}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopyPin(r.access_pin!)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white text-white hover:text-[#0f2950] px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer border-none"
            >
              {copiedPin === r.access_pin ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copiedPin === r.access_pin ? "Copiat" : "Copiază"}
            </button>
            {r.booking_code && (
              <Link
                to={`/checkin/${r.booking_code}`}
                className="ml-auto text-[11.5px] font-bold text-sky-200 hover:text-white hover:underline no-underline"
              >
                Permis digital →
              </Link>
            )}
          </div>
        ) : r.booking_code && r.status === "confirmed" ? (
          <div className="pt-1">
            <Link
              to={`/checkin/${r.booking_code}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0f2950] to-[#0284c7] hover:from-[#133466] hover:to-[#0ea5e9] px-3.5 py-2 text-[12px] font-bold text-white transition-all no-underline"
            >
              <KeyRound size={13} className="text-sky-200" />
              Check-in online și cheie digitală
            </Link>
          </div>
        ) : null}
      </div>

      <div className="flex md:flex-col items-center md:items-end justify-between pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0 gap-2.5">
        {r.total_price != null && (
          <div className="text-left md:text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block md:hidden">
              Total
            </span>
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[21px] font-extrabold text-[#0f2950] tabular-nums">
              {r.total_price.toLocaleString("ro-RO")} RON
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {r.booking_code && r.status !== "cancelled" && (
            <Link
              to={`/sejur/${encodeURIComponent(r.booking_code)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff] px-3.5 py-2 text-[12px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-100 transition-colors no-underline"
            >
              <Smartphone size={13} className="text-[#0284c7]" />
              <span>Portal Sejur</span>
            </Link>
          )}

          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => {
              setPdfBusy(true);
              void downloadBookingInvoicePdf(
                String(r.booking_code || r.id),
                r.booking_code || String(r.id)
              )
                .then(() => toast("Voucherul și factura PDF cu cod QR au fost descărcate.", "success"))
                .catch((e: unknown) => toast(humanizeError(e, "payment").message, "error"))
                .finally(() => setPdfBusy(false));
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0f2950] hover:bg-[#f5f8fc] hover:border-[#0284c7]/40 transition-colors cursor-pointer disabled:opacity-55"
          >
            {pdfBusy ? <Loader2 size={13} className="animate-spin text-[#0284c7]" /> : <Download size={13} className="text-[#0284c7]" />}
            <span>{pdfBusy ? "Se generează..." : "Factură PDF"}</span>
          </button>

          {canRefund && confirmCancelId === r.id ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={cancellingId === r.id}
                onClick={() => onConfirmCancel(r.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-[11.5px] font-bold text-white hover:bg-rose-700 transition-colors disabled:opacity-60 cursor-pointer"
              >
                <RefreshCcw size={12} className={cancellingId === r.id ? "animate-spin" : ""} />
                <span>{cancellingId === r.id ? "Procesare..." : "Confirmă"}</span>
              </button>
              <button
                type="button"
                disabled={cancellingId === r.id}
                onClick={onCancelDismiss}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Nu
              </button>
            </div>
          ) : canRefund ? (
            <button
              type="button"
              onClick={() => onCancelClick(r.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-[12px] font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <span>Anulare</span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
