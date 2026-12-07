import { Link } from "react-router-dom";
import { CalendarCheck, KeyRound, Check, Copy, Download, RefreshCcw } from "lucide-react";
import type { Booking } from "../../types/profile";
import { downloadBookingInvoicePdf } from "../../lib/admin";
import { useToast } from "../Toast";

interface BookingCardItemProps {
  booking: Booking;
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
  const isPaid = r.payment_status === "paid";
  const plan = (r as any).rate_plan_code || "flexible";
  const createdRaw = (r as any).created_at || (r as any).booking_date;
  const createdMs = createdRaw ? new Date(createdRaw).getTime() : now;
  const daysElapsed = Math.max(0, Math.floor((now - createdMs) / 864e5));
  const canRefund =
    r.status === "confirmed" &&
    plan !== "non_refundable" &&
    new Date(r.check_in).getTime() >= now &&
    daysElapsed <= 30;

  const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString("ro-RO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const calcNights = (a: string, b: string) =>
    Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 864e5));

  return (
    <article className="p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-white hover:border-[#c69a3f]/50 hover:shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-5">
      <div className="space-y-2.5 min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {r.booking_code && (
            <span className="text-[11px] font-bold tracking-wider text-[#9c7624] bg-[#f8f6f1] border border-[#e7dfd0] px-2.5 py-0.5 rounded-lg">
              #{r.booking_code}
            </span>
          )}
          <span
            className={`text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              r.status === "confirmed"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                : r.status === "pending"
                  ? "bg-amber-50 text-amber-800 border border-amber-200/80"
                  : "bg-slate-100 text-slate-600"
            }`}
          >
            {r.status === "confirmed" ? "Confirmat" : r.status === "pending" ? "În așteptare" : r.status}
          </span>
          {isPaid && (
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
              Achitat
            </span>
          )}
          {r.unit_number && (
            <span className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-0.5 rounded-lg">
              Camera {r.unit_number}
            </span>
          )}
        </div>

        <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.02em] text-[24px] font-semibold text-[#0d2c5c] leading-snug m-0">
          {r.room?.title || "Cameră Hotel Radu"}
        </h3>

        <div className="flex items-center gap-2 text-[13px] text-slate-500 flex-wrap">
          <CalendarCheck size={14} className="text-[#c69a3f]" />
          <span>
            {fmtDate(r.check_in)} → {fmtDate(r.check_out)}
          </span>
          <span>·</span>
          <span>{calcNights(r.check_in, r.check_out)} nopți</span>
        </div>

        {/* SMART LOCK PIN & CHECK-IN */}
        {r.access_pin ? (
          <div className="mt-3 flex flex-wrap items-center gap-2.5 rounded-xl bg-[#091f42] p-3 text-white">
            <div className="flex items-center gap-1.5">
              <KeyRound size={14} className="text-[#e2be70]" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#e2be70]">
                PIN Smart Lock:
              </span>
              <span className="font-mono text-[14px] font-bold tracking-widest text-white px-2 py-0.5 rounded-md bg-white/12">
                {r.access_pin}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onCopyPin(r.access_pin!)}
              className="inline-flex items-center gap-1 rounded-lg bg-white/12 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20 transition-colors cursor-pointer"
            >
              {copiedPin === r.access_pin ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              {copiedPin === r.access_pin ? "Copiat" : "Copiază"}
            </button>
            {r.booking_code && (
              <Link
                to={`/checkin/${r.booking_code}`}
                className="ml-auto text-[11.5px] font-bold text-[#e2be70] hover:underline no-underline"
              >
                Permis digital →
              </Link>
            )}
          </div>
        ) : r.booking_code && r.status === "confirmed" ? (
          <div className="pt-1">
            <Link
              to={`/checkin/${r.booking_code}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-3.5 py-2 text-[12px] font-bold text-white hover:bg-[#143c7a] transition-colors no-underline"
            >
              <KeyRound size={13} className="text-[#e2be70]" />
              Check-in online și cheie digitală
            </Link>
          </div>
        ) : null}
      </div>

      <div className="flex md:flex-col items-center md:items-end justify-between pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0 gap-2">
        {r.total_price != null && (
          <div className="text-left md:text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block md:hidden">
              Total
            </span>
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-[#0d2c5c] tabular-nums">
              {r.total_price.toLocaleString("ro-RO")} RON
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              void downloadBookingInvoicePdf(
                String(r.booking_code || r.id),
                r.booking_code || String(r.id)
              ).catch((e: any) =>
                toast(e?.message || "Factura nu a putut fi descărcată.", "error")
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0d2c5c] hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <Download size={13} className="text-[#c69a3f]" />
            <span>Factură</span>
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
