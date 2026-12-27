import { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Loader2,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";
import ProfileSpotlightCard from "./ProfileSpotlightCard";

export interface UserUnpaidItem {
  kind: "accommodation" | "order" | "addon";
  label: string;
  amount: number;
}

export interface UserUnpaidStay {
  booking_id: string;
  booking_code: string;
  room_title: string;
  unit_number?: string | null;
  status: string;
  check_in?: string | null;
  check_out?: string | null;
  grand_total: number;
  total_paid: number;
  balance_due: number;
  unpaid_items: UserUnpaidItem[];
}

export interface UserBalanceSummary {
  total_balance_due: number;
  total_paid: number;
  total_billed: number;
  unpaid_stays_count: number;
  unpaid_stays: UserUnpaidStay[];
  by_booking: Record<
    string,
    {
      grand_total: number;
      total_paid: number;
      balance_due: number;
      accommodation_due: number;
      orders_due: number;
      addons_due: number;
      unpaid_items: UserUnpaidItem[];
    }
  >;
}

function fmtRon(amount: number): string {
  return `${Number(amount || 0).toLocaleString("ro-RO", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} RON`;
}

export default function AccountBalanceCard({
  summary,
}: {
  summary: UserBalanceSummary | null;
}) {
  const { toast } = useToast();
  const [payingId, setPayingId] = useState<string | null>(null);

  const hasDebt = Boolean(
    summary && summary.total_balance_due > 0 && summary.unpaid_stays.length > 0,
  );

  const handlePayStay = async (bookingId: string) => {
    setPayingId(bookingId);
    try {
      const res = await apiFetch<{ checkout_url: string }>(
        `/bookings/${encodeURIComponent(bookingId)}/folio/checkout`,
        { method: "POST" },
      );
      window.location.assign(res.checkout_url);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Nu am putut iniția plata online.";
      toast(msg, "error");
      setPayingId(null);
    }
  };

  if (!summary) {
    return (
      <div className="h-full min-h-[340px] animate-pulse rounded-[30px] border border-[#c7dbf0] bg-white p-7" />
    );
  }

  const billed = Math.max(0, Number(summary.total_billed || 0));
  const paid = Math.max(0, Number(summary.total_paid || 0));
  const settledPercent = !hasDebt
    ? 100
    : billed > 0
      ? Math.min(99, Math.max(4, Math.round((paid / billed) * 100)))
      : 0;

  const r = 27;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - settledPercent / 100);

  if (!hasDebt) {
    return (
      <ProfileSpotlightCard className="h-full">
        <div className="flex h-full flex-col justify-between gap-6">
          {/* Top micro-header */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                02 //
              </span>
              <span className="text-xs font-bold text-[#0369a1]">
                Registru financiar și decontări
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Achitat la zi
            </span>
          </div>

          {/* Architectural Zero-Balance Cockpit */}
          <div className="relative overflow-hidden rounded-[22px] border border-[#cfe2f5] bg-gradient-to-br from-[#f3f9ff] via-white to-[#ecf5ff] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-slate-500">
                  Sold curent de plată
                </span>
                <p className="m-0 mt-1.5 text-[40px] font-bold leading-none tracking-[-0.035em] text-[#081c3b] tabular-nums">
                  0 RON
                </p>
                <p className="m-0 mt-2.5 max-w-[330px] text-[13.5px] leading-relaxed text-slate-600">
                  Toate cazarea, comenzile Room Service și serviciile extra din
                  contul tău sunt achitate integral.
                </p>
              </div>

              {/* Radial 100% Settled Gauge */}
              <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
                <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={r}
                    fill="none"
                    stroke="#dce9f7"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={r}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={0}
                  />
                </svg>
                <span className="absolute font-mono text-xs font-bold text-emerald-700">
                  100%
                </span>
              </div>
            </div>
          </div>

          {/* Two telemetry footer tiles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#dbe8f6] bg-[#f7faff] px-4 py-3.5">
              <span className="block text-[11.5px] font-medium text-slate-500">
                Total achitat istoric
              </span>
              <strong className="mt-1 block text-[18px] font-bold text-[#081c3b] tabular-nums">
                {fmtRon(summary.total_paid)}
              </strong>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#dbe8f6] bg-[#f7faff] px-4 py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <span className="block text-[12.5px] font-bold text-[#081c3b]">
                  Fără restanțe active
                </span>
                <span className="block truncate text-[11.5px] text-slate-500">
                  Sincronizat cu recepția
                </span>
              </div>
            </div>
          </div>
        </div>
      </ProfileSpotlightCard>
    );
  }

  return (
    <ProfileSpotlightCard className="h-full" noPadding>
      <div className="flex h-full flex-col justify-between">
        {/* Top Cockpit Header */}
        <div className="border-b border-[#e3edf8] p-6 pb-5 sm:p-7 sm:pb-5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold text-[#0284c7]">
                02 //
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369a1]">
                <Receipt className="h-3.5 w-3.5 text-[#0284c7]" />
                Sold rămas de achitat
              </span>
            </div>

            <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-xs font-semibold text-rose-700">
              {summary.unpaid_stays_count}{" "}
              {summary.unpaid_stays_count === 1 ? "sejur restant" : "sejururi restante"}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="m-0 text-[36px] font-bold leading-none tracking-[-0.035em] text-[#081c3b] tabular-nums">
                {fmtRon(summary.total_balance_due)}
              </p>
              <p className="m-0 mt-1.5 text-[12.5px] font-medium text-slate-500 tabular-nums">
                Achitat până acum:{" "}
                <strong className="text-[#081c3b]">{fmtRon(paid)}</strong> din{" "}
                {fmtRon(billed)}
              </p>
            </div>

            {/* Radial Settlement Ratio Ring */}
            <div
              className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center"
              title={`${settledPercent}% din totalul facturat este achitat`}
            >
              <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={r}
                  fill="none"
                  stroke="#e5eef8"
                  strokeWidth="4.5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={r}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className="absolute font-mono text-[11px] font-bold text-[#081c3b] tabular-nums">
                {settledPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Itemized Unpaid Stays List */}
        <div className="max-h-[256px] flex-1 divide-y divide-[#e6eff8] overflow-y-auto px-6 sm:px-7">
          {summary.unpaid_stays.map((stay) => (
            <div
              key={stay.booking_id}
              className="flex flex-wrap items-center justify-between gap-3 py-4 sm:flex-nowrap"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 whitespace-nowrap rounded-lg border border-[#bfd6ee] bg-[#eef6ff] px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-[#081c3b]">
                    #{stay.booking_code}
                  </span>
                  <span className="truncate text-[14px] font-bold text-[#081c3b]">
                    {stay.room_title}
                  </span>
                </div>
                {stay.unpaid_items.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {stay.unpaid_items.map((it, idx) => (
                      <span
                        key={idx}
                        className="inline-flex max-w-full truncate rounded-md border border-[#d8e6f5] bg-[#f6faff] px-2 py-0.5 text-[11.5px] font-medium text-slate-600"
                      >
                        {it.label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="whitespace-nowrap text-[15px] font-bold text-[#081c3b] tabular-nums">
                  {fmtRon(stay.balance_due)}
                </span>
                <button
                  type="button"
                  disabled={payingId === stay.booking_id}
                  onClick={() => void handlePayStay(stay.booking_id)}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white shadow-[0_10px_20px_-10px_rgba(8,28,59,0.5)] transition hover:bg-[#0284c7] disabled:opacity-55"
                >
                  {payingId === stay.booking_id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CreditCard className="h-3.5 w-3.5 text-sky-300" />
                  )}
                  <span>Achită</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Sync Note */}
        <div className="border-t border-[#e3edf8] bg-[#f4f9ff] px-6 py-3.5 text-[12.5px] text-slate-600 sm:px-7">
          După achitare online sau la recepție, soldul contului revine automat la{" "}
          <strong className="font-bold text-[#081c3b]">0 RON</strong>.
        </div>
      </div>
    </ProfileSpotlightCard>
  );
}
