import { useState } from "react";
import { CheckCircle2, CreditCard, Loader2, Receipt } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { useToast } from "../Toast";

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

  if (!summary) return null;

  const hasDebt = summary.total_balance_due > 0 && summary.unpaid_stays.length > 0;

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

  if (!hasDebt) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#dce6f2] bg-white px-6 py-4 shadow-[0_14px_34px_-24px_rgba(8,28,59,0.12)]">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <p className="m-0 text-[14px] font-bold text-[#081c3b]">
              Situație financiară la zi
            </p>
            <p className="m-0 text-[12.5px] text-slate-500">
              Toate rezervările și serviciile tale sunt achitate integral.
            </p>
          </div>
        </div>
        <span className="inline-flex h-9 items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 text-[12.5px] font-bold text-emerald-700 tabular-nums">
          Sold de plată: 0 RON
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[28px] border border-[#dce6f2] bg-white shadow-[0_20px_50px_-28px_rgba(8,28,59,0.16)]">
      {/* Crisp coastal navy header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#081c3b] px-6 py-5 text-white">
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-300/25 bg-[#0284c7]/25 text-sky-300">
            <Receipt className="h-5 w-5" />
          </span>
          <div>
            <p className="m-0 text-xs font-medium text-sky-300">
              Situație financiară cont
            </p>
            <h3 className="m-0 mt-0.5 text-[19px] font-bold tracking-[-0.02em] text-white sm:text-[21px]">
              Sume rămase de achitat
            </h3>
          </div>
        </div>

        <div className="text-right">
          <span className="block text-[11px] font-medium text-sky-200/75">
            Total restant
          </span>
          <span className="text-[22px] font-bold tracking-tight text-white tabular-nums">
            {fmtRon(summary.total_balance_due)}
          </span>
        </div>
      </div>

      {/* Hairline-divided clean ledger */}
      <div className="divide-y divide-slate-100 px-6">
        {summary.unpaid_stays.map((stay) => (
          <div
            key={stay.booking_id}
            className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-[#0f2950]">
                  #{stay.booking_code}
                </span>
                <span className="text-[14.5px] font-bold text-[#081c3b]">
                  {stay.room_title}
                  {stay.unit_number ? ` · Camera ${stay.unit_number}` : ""}
                </span>
                {stay.status === "completed" && (
                  <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                    După check-out
                  </span>
                )}
              </div>

              {stay.unpaid_items.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {stay.unpaid_items.map((item, idx) => (
                    <span
                      key={`${stay.booking_id}-${idx}`}
                      className="rounded-lg border border-[#dce6f2] bg-[#f5f8fc] px-2.5 py-1 text-[12px] font-medium text-[#0f2950]"
                    >
                      {item.label}:{" "}
                      <strong className="font-bold text-[#081c3b] tabular-nums">
                        {fmtRon(item.amount)}
                      </strong>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
              <div className="text-left sm:text-right">
                <span className="block text-[11px] font-medium text-slate-400">
                  De plată
                </span>
                <span className="text-[17px] font-bold text-[#081c3b] tabular-nums">
                  {fmtRon(stay.balance_due)}
                </span>
              </div>
              <button
                type="button"
                disabled={payingId === stay.booking_id}
                onClick={() => void handlePayStay(stay.booking_id)}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7] disabled:opacity-55"
              >
                {payingId === stay.booking_id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4 text-sky-300" />
                )}
                <span>
                  {payingId === stay.booking_id ? "Se deschide..." : "Achită online"}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-100 bg-[#f8fbff] px-6 py-3 text-[12px] text-slate-500">
        După achitare (online sau la recepție), soldul contului revine automat la{" "}
        <strong className="text-[#081c3b]">0 RON</strong>.
      </div>
    </div>
  );
}
