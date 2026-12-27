import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BedDouble,
  CalendarCheck,
  Check,
  Copy,
  Download,
  KeyRound,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Star,
  Waves,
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
      <div className="overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)]">
        <div className="p-6 sm:p-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-lg">
            <p className="m-0 text-xs font-semibold text-[#0284c7]">
              Sejururi Hotel Radu
            </p>
            <h2 className="m-0 mt-1 text-[22px] font-bold tracking-[-0.02em] text-[#081c3b] sm:text-[25px]">
              Nu ai încă un sejur activ programat
            </h2>
            <p className="m-0 mt-2 text-[13.5px] leading-relaxed text-slate-500">
              Descoperă camerele noastre din Eforie Nord și rezervă direct pentru
              acces Smart Lock PIN și puncte Privilège automate.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { icon: KeyRound, label: "Smart Lock PIN" },
                { icon: Waves, label: "150 m de plajă" },
                { icon: Sparkles, label: "100 pct / noapte" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6f2] bg-[#f5f8fc] px-3 py-1 text-[11.5px] font-medium text-[#0f2950]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#0284c7]" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>

          <Link
            to="/camere"
            className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0284c7] px-5 text-[13px] font-semibold text-white shadow-sm transition hover:brightness-110 no-underline"
          >
            <CalendarCheck className="h-4 w-4 text-sky-200" />
            <span>Explorează camerele</span>
            <ArrowRight className="h-4 w-4 text-sky-200 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    );
  }

  const nightsCount = Math.max(1, stayDays.length - 1);

  return (
    <div className="overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_20px_50px_-28px_rgba(8,28,59,0.14)]">
      {/* Subtle coastal top hairline */}
      <div className="h-1 w-full bg-gradient-to-r from-[#081c3b] via-[#0284c7] to-[#38bdf8]" />

      <div className="p-6 sm:p-7 space-y-6">
        {/* Clean editorial header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-0.5 text-[11.5px] font-semibold text-[#0f2950]">
                <BedDouble className="h-3.5 w-3.5 text-[#0284c7]" />
                Următorul sejur
              </span>
              {next.booking_code && (
                <span className="rounded-lg border border-[#dce6f2] bg-[#f5f8fc] px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-[#081c3b]">
                  #{next.booking_code}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${
                  next.payment_status === "paid"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-800"
                }`}
              >
                <Check className="h-3 w-3" />
                {next.payment_status === "paid" ? "Achitat" : "Plată la sosire"}
              </span>
            </div>

            <h2 className="m-0 mt-3 text-[23px] font-bold tracking-[-0.02em] text-[#081c3b] sm:text-[26px]">
              {next.room?.title || "Cameră Hotel Radu"}
            </h2>
            <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-[13px] text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#0284c7]" />
              <span>
                Eforie Nord · {nightsCount}{" "}
                {nightsCount === 1 ? "noapte" : "nopți"}
                {next.unit_number ? ` · Camera ${next.unit_number}` : ""}
              </span>
            </p>
          </div>

          {/* Smart Lock PIN Pill or Online Check-in CTA */}
          {next.access_pin ? (
            <div className="inline-flex items-center gap-2.5 self-start rounded-2xl bg-[#081c3b] px-4 py-2.5 text-white shadow-sm">
              <KeyRound className="h-4 w-4 text-sky-300 shrink-0" />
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
                className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-lg border-none bg-white/12 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-white hover:text-[#081c3b]"
              >
                {copiedPin ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedPin ? "Copiat" : "Copiază"}</span>
              </button>
            </div>
          ) : next.booking_code ? (
            <Link
              to={`/checkin/${next.booking_code}`}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-semibold text-white shadow-sm transition hover:brightness-110 no-underline"
            >
              <KeyRound className="h-4 w-4 text-sky-200" />
              <span>Check-in online și PIN</span>
            </Link>
          ) : null}
        </div>

        {/* Stay calendar timeline */}
        {stayDays.length > 0 && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="m-0 text-xs font-semibold text-[#0f2950]">
                Calendarul sejurului
              </p>
              <Link
                to="/facilitati"
                className="text-xs font-semibold text-[#0284c7] transition hover:text-[#081c3b] no-underline"
              >
                Facilități și spa →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {stayDays.map((d, i, arr) => {
                const isFirst = i === 0;
                const isLast = i === arr.length - 1 && arr.length > 1;
                return (
                  <div
                    key={i}
                    className={`rounded-2xl border p-3 text-center transition ${
                      isFirst
                        ? "border-[#0284c7] bg-[#0284c7] text-white shadow-xs"
                        : isLast
                          ? "border-[#081c3b] bg-[#081c3b] text-white"
                          : "border-[#dce6f2] bg-[#f5f8fc] text-[#081c3b]"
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
                      className={`m-0 mt-0.5 text-[16px] font-bold tabular-nums ${
                        isFirst || isLast ? "text-white" : "text-[#081c3b]"
                      }`}
                    >
                      {fmtDate(d)}
                    </p>
                    <span
                      className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        isFirst
                          ? "bg-white/20 text-white"
                          : isLast
                            ? "bg-white/15 text-sky-200"
                            : "border border-[#dce6f2] bg-white text-[#0f2950]"
                      }`}
                    >
                      {isFirst ? "Check-in" : isLast ? "Check-out" : "Sejur"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Action row */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 text-[12.5px] font-semibold text-[#0f2950] transition hover:border-[#0284c7]/40 hover:bg-[#f5f8fc]"
          >
            <Star className="h-3.5 w-3.5 text-[#0284c7]" />
            <span>Evaluează</span>
          </button>
          <button
            type="button"
            onClick={onOpenMaintenance}
            className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 text-[12.5px] font-semibold text-[#0f2950] transition hover:border-[#0284c7]/40 hover:bg-[#f5f8fc]"
          >
            <Wrench className="h-3.5 w-3.5 text-[#0284c7]" />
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
            className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-[#dce6f2] bg-white px-3.5 text-[12.5px] font-semibold text-[#0f2950] transition hover:border-[#0284c7]/40 hover:bg-[#f5f8fc]"
          >
            <Download className="h-3.5 w-3.5 text-[#0284c7]" />
            <span>Factură PDF</span>
          </button>
          <button
            type="button"
            onClick={() => goToTab("reservations")}
            className="ml-auto inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#0284c7]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" />
            <span>Detalii sejur</span>
          </button>
        </div>
      </div>
    </div>
  );
}
