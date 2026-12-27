import { useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarCheck,
  KeyRound,
  Check,
  Copy,
  Download,
  Loader2,
  RefreshCcw,
  Smartphone,
} from "lucide-react";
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

  const plan = r.rate_plan_code || "flexible";
  const createdRaw = r.created_at || r.booking_date;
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
    Math.max(
      1,
      Math.round((new Date(b).getTime() - new Date(a).getTime()) / 864e5),
    );

  const statusAccentBar =
    r.status === "confirmed" || r.status === "checked_in"
      ? "bg-gradient-to-b from-emerald-400 to-emerald-600"
      : r.status === "pending"
        ? "bg-gradient-to-b from-[#38bdf8] to-[#0284c7]"
        : "bg-slate-300";

  const nights = calcNights(r.check_in, r.check_out);
  const pinDigits = r.access_pin ? String(r.access_pin).trim().split("") : [];

  return (
    <article className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-[24px] border border-[#cfe2f5] bg-gradient-to-br from-[#f8fbff] via-white to-[#f4f9ff] p-5 pl-6 transition-all hover:border-[#0284c7]/55 hover:shadow-[0_18px_40px_-22px_rgba(8,28,59,0.22)] sm:p-6 sm:pl-7 md:flex-row md:items-center">
      {/* Left Vertical Status Accent Rail */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-4 left-0 w-1.5 rounded-r-full ${statusAccentBar}`}
      />

      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {r.booking_code && (
            <span className="rounded-lg border border-[#bfd6ee] bg-[#eef6ff] px-2.5 py-0.5 font-mono text-[11.5px] font-bold tracking-wider text-[#081c3b]">
              #{r.booking_code}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${
              r.status === "confirmed" || r.status === "checked_in"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : r.status === "pending"
                  ? "border-[#bfd7f0] bg-[#eef6ff] text-[#0369a1]"
                  : "border-slate-200 bg-slate-100 text-slate-700"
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
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-800">
                Achitat · 0 RON de plată
              </span>
            ) : unpaidAmount > 0 ? (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-rose-700 tabular-nums">
                De achitat: {unpaidAmount.toLocaleString("ro-RO")} RON
              </span>
            ) : null)}
          {r.unit_number && (
            <span className="rounded-lg border border-[#d6e6f6] bg-white px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0f2950]">
              Camera {r.unit_number}
            </span>
          )}
        </div>

        <h3 className="m-0 text-[20px] font-bold leading-snug tracking-[-0.02em] text-[#081c3b]">
          {r.room?.title || "Cameră Hotel Radu"}
        </h3>

        <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-[#dce9f7] bg-white px-3 py-1.5 text-[13px] font-medium text-slate-600">
          <CalendarCheck size={14} className="text-[#0284c7]" />
          <span className="font-semibold text-[#081c3b]">
            {fmtDate(r.check_in)}
          </span>
          <span className="text-[#0284c7]">→</span>
          <span className="font-semibold text-[#081c3b]">
            {fmtDate(r.check_out)}
          </span>
          <span className="text-slate-300">·</span>
          <span className="font-semibold text-[#0369a1]">
            {nights} {nights === 1 ? "noapte" : "nopți"}
          </span>
        </div>

        {/* Backlit Smart Lock PIN or Check-in CTA */}
        {isPinActiveNow && pinDigits.length > 0 ? (
          <div className="mt-2 inline-flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#173d75] bg-gradient-to-r from-[#06162f] to-[#0c2854] px-3.5 py-2.5 text-white">
            <div className="flex items-center gap-1.5">
              <KeyRound size={14} className="text-sky-300" />
              <span className="text-[11.5px] font-semibold text-sky-200">
                PIN ușă:
              </span>
            </div>
            <div className="flex items-center gap-1">
              {pinDigits.map((digit, idx) => (
                <span
                  key={idx}
                  className="flex h-7 w-6 items-center justify-center rounded-md border border-sky-300/25 bg-white/12 font-mono text-[13.5px] font-bold text-white"
                >
                  {digit}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onCopyPin(r.access_pin!)}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border-none bg-white/15 px-2.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-white hover:text-[#081c3b]"
            >
              {copiedPin === r.access_pin ? (
                <Check size={12} className="text-emerald-400" />
              ) : (
                <Copy size={12} />
              )}
              <span>{copiedPin === r.access_pin ? "Copiat" : "Copiază"}</span>
            </button>
          </div>
        ) : r.booking_code && r.status === "confirmed" ? (
          <div className="pt-1">
            <Link
              to={`/checkin/${r.booking_code}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#0284c7] no-underline"
            >
              <KeyRound size={14} className="text-sky-300" />
              <span>Check-in online și PIN</span>
            </Link>
          </div>
        ) : null}
      </div>

      {/* Perforated Boarding-Pass Right Stub */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-dashed border-[#c7dcf2] pt-4 md:flex-col md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-6">
        {r.total_price != null && (
          <div className="text-left md:text-right">
            <span className="block text-[11px] font-semibold text-slate-400">
              Valoare sejur
            </span>
            <span className="text-[23px] font-bold tracking-[-0.02em] text-[#081c3b] tabular-nums">
              {r.total_price.toLocaleString("ro-RO")} RON
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {r.booking_code && r.status !== "cancelled" && (
            <Link
              to={`/sejur/${encodeURIComponent(r.booking_code)}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#bfd6ee] bg-[#eef6ff] px-4 text-[13px] font-semibold text-[#081c3b] transition-colors hover:border-[#0284c7] hover:bg-sky-100 no-underline"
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
                r.booking_code || String(r.id),
              )
                .then(() =>
                  toast(
                    "Voucherul și factura PDF cu cod QR au fost descărcate.",
                    "success",
                  ),
                )
                .catch((e: unknown) =>
                  toast(humanizeError(e, "payment").message, "error"),
                )
                .finally(() => setPdfBusy(false));
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition-colors hover:border-[#0284c7] hover:bg-[#f5f9ff] disabled:opacity-55"
          >
            {pdfBusy ? (
              <Loader2 size={14} className="animate-spin text-[#0284c7]" />
            ) : (
              <Download size={14} className="text-[#0284c7]" />
            )}
            <span>{pdfBusy ? "Se generează…" : "Factură PDF"}</span>
          </button>

          {canRefund && confirmCancelId === r.id ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={cancellingId === r.id}
                onClick={() => onConfirmCancel(r.id)}
                className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-xl border-none bg-rose-600 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
              >
                <RefreshCcw
                  size={13}
                  className={cancellingId === r.id ? "animate-spin" : ""}
                />
                <span>{cancellingId === r.id ? "Procesare…" : "Confirmă"}</span>
              </button>
              <button
                type="button"
                disabled={cancellingId === r.id}
                onClick={onCancelDismiss}
                className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                Nu
              </button>
            </div>
          ) : canRefund ? (
            <button
              type="button"
              onClick={() => onCancelClick(r.id)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-4 text-[13px] font-semibold text-rose-700 transition-colors hover:bg-rose-100"
            >
              <span>Anulare</span>
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
