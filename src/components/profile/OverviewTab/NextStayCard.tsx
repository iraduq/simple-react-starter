import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BedDouble,
  Check,
  Copy,
  Download,
  KeyRound,
  MapPin,
  SlidersHorizontal,
  Star,
  Wrench,
} from "lucide-react";
import type { Booking, TabKey } from "../../../types/profile";
import { downloadBookingInvoicePdf } from "../../../lib/admin";
import { useToast } from "../../Toast";

interface NextStayCardProps {
  next: Booking | null;
  stayDays: Date[];
  goToTab: (t: TabKey) => void;
  onOpenFeedback: () => void;
  onOpenMaintenance: () => void;
}

export default function NextStayCard({
  next,
  stayDays,
  goToTab,
  onOpenFeedback,
  onOpenMaintenance,
}: NextStayCardProps) {
  const { toast } = useToast();
  const [copiedPin, setCopiedPin] = useState(false);

  const fmtDay = (d: Date) =>
    d.toLocaleDateString("ro-RO", { weekday: "short" }).replace(".", "");
  const fmtDate = (d: Date) =>
    d
      .toLocaleDateString("ro-RO", { day: "numeric", month: "short" })
      .replace(".", "");

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).catch(() => {});
    setCopiedPin(true);
    toast(`Cod PIN copiat: ${pin}`, "success");
    setTimeout(() => setCopiedPin(false), 2200);
  };

  if (!next) {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-[28px] border border-[#c7dbf0] bg-white p-6 shadow-[0_18px_42px_-24px_rgba(8,28,59,0.14)] sm:flex-row sm:items-center sm:p-7">
        <div>
          <p className="m-0 text-xs font-bold text-[#0369a1]">
            Sejur curent și viitor
          </p>
          <h2 className="m-0 mt-1 text-[21px] font-bold tracking-[-0.02em] text-[#081c3b]">
            Nu ai încă un sejur activ programat
          </h2>
          <p className="m-0 mt-1 text-[14px] text-slate-600">
            Când rezervi un sejur la Hotel Radu, cheia digitală Smart Lock și
            calendarul vor apărea automat aici.
          </p>
        </div>

        <button
          type="button"
          onClick={() => goToTab("reservations")}
          className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#bfd6ee] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
        >
          Vezi istoricul sejururilor
        </button>
      </div>
    );
  }

  const nightsCount = Math.max(1, stayDays.length - 1);

  return (
    <div className="overflow-hidden rounded-[28px] border border-[#c7dbf0] bg-white shadow-[0_18px_42px_-24px_rgba(8,28,59,0.16)]">
      <div className="space-y-6 p-6 sm:p-7">
        {/* Clean horizontal editorial header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#e2ebf5] pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369a1]">
                <BedDouble className="h-3.5 w-3.5 text-[#0284c7]" />
                Următorul sejur
              </span>
              {next.booking_code && (
                <span className="rounded-md border border-[#bfd6ee] bg-[#eef6ff] px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-[#081c3b]">
                  #{next.booking_code}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${
                  next.payment_status === "paid"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                <Check className="h-3 w-3" />
                {next.payment_status === "paid" ? "Achitat" : "Plată la sosire"}
              </span>
            </div>

            <h2 className="m-0 mt-2 text-[23px] font-bold tracking-[-0.02em] text-[#081c3b] sm:text-[26px]">
              {next.room?.title || "Cameră Hotel Radu"}
            </h2>
            <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-[14px] font-medium text-slate-600">
              <MapPin className="h-4 w-4 text-[#0284c7]" />
              <span>
                Eforie Nord · {nightsCount}{" "}
                {nightsCount === 1 ? "noapte" : "nopți"}
                {next.unit_number ? ` · Camera ${next.unit_number}` : ""}
              </span>
            </p>
          </div>

          {next.access_pin ? (
            <div className="inline-flex items-center gap-3 self-start rounded-2xl bg-[#081c3b] px-4 py-2.5 text-white sm:self-auto">
              <KeyRound className="h-4 w-4 shrink-0 text-sky-300" />
              <div className="leading-tight">
                <span className="block text-[10.5px] font-medium text-sky-200/80">
                  PIN Smart Lock
                </span>
                <span className="font-mono text-[15px] font-bold tracking-[0.18em]">
                  {next.access_pin}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyPin(next.access_pin!)}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border-none bg-white/12 px-2.5 text-[11.5px] font-semibold text-white transition hover:bg-white hover:text-[#081c3b]"
              >
                {copiedPin ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedPin ? "Copiat" : "Copiază"}</span>
              </button>
            </div>
          ) : next.booking_code ? (
            <Link
              to={`/checkin/${next.booking_code}`}
              className="inline-flex h-10 items-center gap-2 self-start rounded-xl bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7] no-underline sm:self-auto"
            >
              <KeyRound className="h-4 w-4 text-sky-300" />
              <span>Check-in online și PIN</span>
            </Link>
          ) : null}
        </div>

        {/* Clean stay calendar strip */}
        {stayDays.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {stayDays.map((d, i, arr) => {
              const isFirst = i === 0;
              const isLast = i === arr.length - 1 && arr.length > 1;
              return (
                <div
                  key={i}
                  className={`rounded-2xl border p-3 text-center ${
                    isFirst
                      ? "border-[#0284c7] bg-[#0284c7] text-white"
                      : isLast
                        ? "border-[#081c3b] bg-[#081c3b] text-white"
                        : "border-[#e2ebf5] bg-[#f8fbff] text-[#081c3b]"
                  }`}
                >
                  <p
                    className={`m-0 text-[11px] font-medium capitalize ${
                      isFirst || isLast ? "text-sky-100" : "text-slate-400"
                    }`}
                  >
                    {fmtDay(d)}
                  </p>
                  <p
                    className={`m-0 mt-0.5 text-[15px] font-bold tabular-nums ${
                      isFirst || isLast ? "text-white" : "text-[#081c3b]"
                    }`}
                  >
                    {fmtDate(d)}
                  </p>
                  <span
                    className={`mt-1 inline-block text-[10.5px] font-semibold ${
                      isFirst || isLast ? "text-sky-100/90" : "text-slate-500"
                    }`}
                  >
                    {isFirst ? "Check-in" : isLast ? "Check-out" : "Sejur"}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Strictly uniform h-10 action row */}
        <div className="flex flex-wrap items-center gap-2.5 border-t border-[#eef3f9] pt-4">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]/45 hover:bg-[#f5f8fc]"
          >
            <Star className="h-4 w-4 text-[#0284c7]" />
            <span>Evaluează</span>
          </button>
          <button
            type="button"
            onClick={onOpenMaintenance}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]/45 hover:bg-[#f5f8fc]"
          >
            <Wrench className="h-4 w-4 text-[#0284c7]" />
            <span>Problemă tehnică</span>
          </button>
          <button
            type="button"
            onClick={() => {
              downloadBookingInvoicePdf(
                String(next.booking_code || next.id),
                next.booking_code || String(next.id),
              ).catch((e: unknown) =>
                toast(
                  e instanceof Error ? e.message : "Factura nu a putut fi descărcată.",
                  "error",
                ),
              );
            }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7]/45 hover:bg-[#f5f8fc]"
          >
            <Download className="h-4 w-4 text-[#0284c7]" />
            <span>Factură PDF</span>
          </button>
          <button
            type="button"
            onClick={() => goToTab("reservations")}
            className="ml-auto inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7]"
          >
            <SlidersHorizontal className="h-4 w-4 text-sky-300" />
            <span>Toate rezervările</span>
          </button>
        </div>
      </div>
    </div>
  );
}
