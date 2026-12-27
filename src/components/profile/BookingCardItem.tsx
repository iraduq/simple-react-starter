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
    <article className="p-5 sm:p-6 rounded-[24px] border border-white/90 bg-white shadow-[0_24px_56px_-22px_rgba(2,8,20,0.7)] hover:-translate-y-0.5 hover:shadow-[0_30px_68px_-20px_rgba(56,189,248,0.28)] transition-all flex flex-col md:flex-row md:items-center justify-between gap-5">
      <div className="space-y-2.5 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {r.booking_code && (
            <span className="text-[11.5px] font-mono font-bold tracking-wider text-[#081c3b] bg-[#eef6ff] border border-[#bfd6ee] px-2.5 py-0.5 rounded-lg">
              #{r.booking_code}
            </span>
          )}
          <span
            className={`text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full border ${
              r.status === "confirmed" || r.status === "checked_in"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : r.status === "pending"
                  ? "bg-sky-50 text-[#0369a1] border-sky-200"
                  : "bg-slate-100 text-slate-700 border-slate-200"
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
              <span className="text-[11.5px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Achitat · 0 RON de plată
              </span>
            ) : unpaidAmount > 0 ? (
              <span className="text-[11.5px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full tabular-nums">
                De achitat: {unpaidAmount.toLocaleString("ro-RO")} RON
              </span>
            ) : null)}
          {r.unit_number && (
            <span className="text-[11.5px] font-semibold text-[#0f2950] bg-[#f5f8fc] border border-[#dce6f2] px-2.5 py-0.5 rounded-lg">
              Camera {r.unit_number}
            </span>
          )}
        </div>

        <h3 className="tracking-[-0.02em] text-[20px] font-bold text-[#081c3b] leading-snug m-0">
          {r.room?.title || "Cameră Hotel Radu"}
        </h3>

        <div className="flex items-center gap-2 text-[13.5px] text-slate-600 flex-wrap">
          <CalendarCheck size={14} className="text-[#0284c7]" />
          <span>
            {fmtDate(r.check_in)} → {fmtDate(r.check_out)}
          </span>
          <span>·</span>
          <span>{calcNights(r.check_in, r.check_out)} nopți</span>
        </div>

        {/* SMART LOCK PIN & CHECK-IN */}
        {isPinActiveNow ? (
          <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-2xl bg-[#081c3b] p-3.5 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-400/20 text-sky-200">
                <KeyRound size={14} />
              </span>
              <span className="text-[11.5px] font-medium text-sky-200">
                PIN Smart Lock:
              </span>
              <span className="font-mono text-[15px] font-bold tracking-[0.16em] text-white px-2.5 py-0.5 rounded-lg bg-white/12">
                {r.access_pin}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopyPin(r.access_pin!)}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-white/15 hover:bg-white text-white hover:text-[#081c3b] px-3 text-[11.5px] font-semibold transition-colors cursor-pointer border-none"
            >
              {copiedPin === r.access_pin ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copiedPin === r.access_pin ? "Copiat" : "Copiază"}
            </button>
          </div>
        ) : r.booking_code && r.status === "confirmed" ? (
          <div className="pt-1">
            <Link
              to={`/checkin/${r.booking_code}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#081c3b] hover:bg-[#0284c7] px-4 text-[13px] font-semibold text-white transition-colors no-underline"
            >
              <KeyRound size={14} className="text-sky-300" />
              Check-in online și PIN
            </Link>
          </div>
        ) : null}
      </div>

      <div className="flex md:flex-col items-center md:items-end justify-between pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0 gap-2.5">
        {r.total_price != null && (
          <div className="text-left md:text-right">
            <span className="text-[11px] font-medium text-slate-400 block md:hidden">
              Total
            </span>
            <span className="text-[22px] font-bold text-[#081c3b] tabular-nums">
              {r.total_price.toLocaleString("ro-RO")} RON
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {r.booking_code && r.status !== "cancelled" && (
            <Link
              to={`/sejur/${encodeURIComponent(r.booking_code)}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#bfd6ee] bg-[#eef6ff] px-4 text-[13px] font-semibold text-[#081c3b] hover:border-[#0284c7] hover:bg-sky-100 transition-colors no-underline"
            >
              <Smartphone size={14} className="text-[#0284c7]" />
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
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] hover:bg-[#f5f8fc] hover:border-[#0284c7]/45 transition-colors cursor-pointer disabled:opacity-55"
          >
            {pdfBusy ? <Loader2 size={14} className="animate-spin text-[#0284c7]" /> : <Download size={14} className="text-[#0284c7]" />}
            <span>{pdfBusy ? "Se generează..." : "Factură PDF"}</span>
          </button>

          {canRefund && confirmCancelId === r.id ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={cancellingId === r.id}
                onClick={() => onConfirmCancel(r.id)}
                className="inline-flex h-10 items-center gap-1 rounded-xl bg-rose-600 px-4 text-[13px] font-semibold text-white hover:bg-rose-700 transition-colors disabled:opacity-60 cursor-pointer border-none"
              >
                <RefreshCcw size={13} className={cancellingId === r.id ? "animate-spin" : ""} />
                <span>{cancellingId === r.id ? "Procesare..." : "Confirmă"}</span>
              </button>
              <button
                type="button"
                disabled={cancellingId === r.id}
                onClick={onCancelDismiss}
                className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Nu
              </button>
            </div>
          ) : canRefund ? (
            <button
              type="button"
              onClick={() => onCancelClick(r.id)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-4 text-[13px] font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <span>Anulare</span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
