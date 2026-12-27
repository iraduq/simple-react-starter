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
import ProfileSpotlightCard from "../ProfileSpotlightCard";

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
  const fmtFullDate = (iso: string) =>
    new Date(iso).toLocaleDateString("ro-RO", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleCopyPin = (pin: string) => {
    navigator.clipboard.writeText(pin).catch(() => {});
    setCopiedPin(true);
    toast(`Cod PIN copiat: ${pin}`, "success");
    setTimeout(() => setCopiedPin(false), 2200);
  };

  if (!next) {
    return (
      <ProfileSpotlightCard>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                03 //
              </span>
              <span className="text-xs font-bold text-[#0369a1]">
                Permis de sejur și cheie digitală
              </span>
            </div>
            <h2 className="m-0 mt-1.5 text-[22px] font-bold tracking-[-0.02em] text-[#081c3b]">
              Nu ai încă un sejur activ programat
            </h2>
            <p className="m-0 mt-1 text-[14px] text-slate-600">
              Când rezervi un sejur la Hotel Radu, permisul de cazare, cheia
              digitală Smart Lock și calendarul vor apărea automat aici.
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
      </ProfileSpotlightCard>
    );
  }

  const nightsCount = Math.max(1, stayDays.length - 1);
  const pinDigits = next.access_pin ? String(next.access_pin).trim().split("") : [];

  return (
    <ProfileSpotlightCard noPadding>
      <div className="p-6 sm:p-7">
        {/* Top Boarding Pass Header */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                03 //
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369a1]">
                <BedDouble className="h-3.5 w-3.5 text-[#0284c7]" />
                Permisul următorului sejur
              </span>
              {next.booking_code && (
                <span className="rounded-lg border border-[#bfd6ee] bg-[#eef6ff] px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-[#081c3b]">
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

            <h2 className="m-0 mt-2 text-[24px] font-bold tracking-[-0.025em] text-[#081c3b] sm:text-[28px]">
              {next.room?.title || "Cameră Hotel Radu"}
            </h2>
            <p className="m-0 mt-1 flex flex-wrap items-center gap-2 text-[14px] font-medium text-slate-600">
              <MapPin className="h-4 w-4 text-[#0284c7]" />
              <span>
                Hotel Radu Eforie Nord · {nightsCount}{" "}
                {nightsCount === 1 ? "noapte" : "nopți"}
                {next.unit_number ? ` · Camera ${next.unit_number}` : ""}
              </span>
            </p>
          </div>

          {/* Backlit Tactile Smart Lock PIN Keypad or Check-in CTA */}
          {pinDigits.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3 self-start rounded-2xl border border-[#173d75] bg-gradient-to-br from-[#06162f] via-[#081c3b] to-[#0f2e5e] px-4 py-3 text-white shadow-[0_16px_34px_-14px_rgba(8,28,59,0.65)] lg:self-auto">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-sky-300/25 bg-sky-400/15 text-sky-300">
                  <KeyRound className="h-4 w-4" />
                </span>
                <div>
                  <span className="block text-[10.5px] font-semibold text-sky-200/85">
                    Cheie Smart Lock
                  </span>
                  <span className="block text-[10px] text-sky-200/60">
                    Acces direct ușă
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1" aria-label={`PIN ${next.access_pin}`}>
                {pinDigits.map((digit, idx) => (
                  <span
                    key={idx}
                    className="flex h-9 w-7 items-center justify-center rounded-lg border border-sky-300/25 bg-white/10 font-mono text-[15px] font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                  >
                    {digit}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleCopyPin(next.access_pin!)}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-white/15 bg-white/12 px-3 text-[12px] font-semibold text-white transition hover:bg-white hover:text-[#081c3b]"
              >
                {copiedPin ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedPin ? "Copiat" : "Copiază"}</span>
              </button>
            </div>
          ) : next.booking_code ? (
            <Link
              to={`/checkin/${next.booking_code}`}
              className="inline-flex h-10 items-center gap-2 self-start rounded-xl bg-[#081c3b] px-4 text-[13px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(8,28,59,0.55)] transition hover:bg-[#0284c7] no-underline lg:self-auto"
            >
              <KeyRound className="h-4 w-4 text-sky-300" />
              <span>Check-in online și PIN</span>
            </Link>
          ) : null}
        </div>

        {/* Architectural Flight-Style Check-in → Duration → Check-out Route Bar */}
        <div className="mt-6 grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#d6e6f6] bg-gradient-to-r from-[#f3f9ff] via-white to-[#f3f9ff] px-5 py-4 md:grid-cols-11">
          <div className="md:col-span-4">
            <span className="text-[11px] font-semibold text-[#0284c7]">
              Sosire · Check-in după 15:00
            </span>
            <p className="m-0 mt-0.5 text-[16px] font-bold capitalize text-[#081c3b]">
              {fmtFullDate(next.check_in)}
            </p>
          </div>

          <div className="flex items-center gap-2 md:col-span-3 md:justify-center">
            <span className="h-2 w-2 rounded-full bg-[#0284c7]" />
            <span className="h-[1.5px] flex-1 border-t border-dashed border-[#93c0ea]" />
            <span className="rounded-full border border-[#c3daf2] bg-[#eef6ff] px-3 py-0.5 text-[11.5px] font-bold text-[#081c3b] whitespace-nowrap">
              {nightsCount} {nightsCount === 1 ? "noapte" : "nopți"}
            </span>
            <span className="h-[1.5px] flex-1 border-t border-dashed border-[#93c0ea]" />
            <span className="h-2 w-2 rounded-full bg-[#081c3b]" />
          </div>

          <div className="md:col-span-4 md:text-right">
            <span className="text-[11px] font-semibold text-slate-500">
              Plecare · Check-out până la 11:00
            </span>
            <p className="m-0 mt-0.5 text-[16px] font-bold capitalize text-[#081c3b]">
              {fmtFullDate(next.check_out)}
            </p>
          </div>
        </div>

        {/* 6-Day Visual Stay Calendar Strip */}
        {stayDays.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {stayDays.map((d, i, arr) => {
              const isFirst = i === 0;
              const isLast = i === arr.length - 1 && arr.length > 1;
              return (
                <div
                  key={i}
                  className={`rounded-2xl border p-3 text-center transition-transform hover:-translate-y-0.5 ${
                    isFirst
                      ? "border-[#0284c7] bg-gradient-to-b from-[#0ea5e9] to-[#0284c7] text-white shadow-[0_12px_24px_-12px_rgba(2,132,199,0.65)]"
                      : isLast
                        ? "border-[#081c3b] bg-gradient-to-b from-[#0f2c5c] to-[#081c3b] text-white shadow-[0_12px_24px_-12px_rgba(8,28,59,0.6)]"
                        : "border-[#dbe8f6] bg-[#f8fbff] text-[#081c3b]"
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
                      isFirst || isLast ? "text-sky-100/95" : "text-[#0284c7]"
                    }`}
                  >
                    {isFirst ? "Check-in" : isLast ? "Check-out" : `Ziua ${i + 1}`}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Perforated Boarding-Pass Notch Seam */}
      <div className="relative flex items-center" aria-hidden="true">
        <span className="-ml-3 h-6 w-6 rounded-full border border-[#c4daf1] bg-[#f7faff]" />
        <div className="flex-1 border-t border-dashed border-[#c5dbf2]" />
        <span className="-mr-3 h-6 w-6 rounded-full border border-[#c4daf1] bg-[#f7faff]" />
      </div>

      {/* Strictly Uniform h-10 Action Bar */}
      <div className="flex flex-wrap items-center gap-2.5 bg-[#f7fbff]/80 px-6 py-4 sm:px-7">
        <button
          type="button"
          onClick={onOpenFeedback}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
        >
          <Star className="h-4 w-4 text-[#0284c7]" />
          <span>Evaluează</span>
        </button>
        <button
          type="button"
          onClick={onOpenMaintenance}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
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
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#c7dcf2] bg-white px-4 text-[13px] font-semibold text-[#081c3b] transition hover:border-[#0284c7] hover:bg-[#f0f7ff]"
        >
          <Download className="h-4 w-4 text-[#0284c7]" />
          <span>Factură PDF</span>
        </button>
        <button
          type="button"
          onClick={() => goToTab("reservations")}
          className="ml-auto inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.5)] transition hover:bg-[#0284c7]"
        >
          <SlidersHorizontal className="h-4 w-4 text-sky-300" />
          <span>Toate rezervările</span>
        </button>
      </div>
    </ProfileSpotlightCard>
  );
}
