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
      <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#c7dbf0] bg-white p-6 shadow-[0_18px_42px_-24px_rgba(8,28,59,0.14)] sm:p-7 animate-pulse">
        <div className="h-4 w-32 rounded bg-slate-100" />
        <div className="my-6 h-10 w-40 rounded bg-slate-100" />
        <div className="h-10 w-full rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (!hasDebt) {
    return (
      <div className="flex h-full flex-col justify-between rounded-[28px] border border-[#c7dbf0] bg-white p-6 shadow-[0_18px_42px_-24px_rgba(8,28,59,0.14)] sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0369a1]">
              Situație financiară
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              La zi
            </span>
          </div>

          <p className="m-0 mt-5 text-[36px] font-bold leading-none tracking-[-0.03em] text-[#081c3b] tabular-nums">
            0 RON
          </p>
          <p className="m-0 mt-2.5 text-[14px] leading-relaxed text-slate-600">
            Sold de plată zero. Toate rezervările, comenzile și serviciile tale
            sunt achitate integral.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#e2ebf5] pt-4 text-[13px] text-slate-600">
          <span>Total achitat istoric</span>
          <strong className="font-bold text-[#081c3b] tabular-nums">
            {fmtRon(summary.total_paid)}
          </strong>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-[#c7dbf0] bg-white shadow-[0_18px_42px_-24px_rgba(8,28,59,0.16)]">
      <div className="p-6 pb-4 sm:p-7 sm:pb-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0369a1]">
            <Receipt className="h-4 w-4 text-[#0284c7]" />
            Sold rămas de achitat
          </span>
          <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-0.5 text-xs font-semibold text-rose-700">
            {summary.unpaid_stays_count}{" "}
            {summary.unpaid_stays_count === 1 ? "sejur" : "sejururi"}
          </span>
        </div>

        <p className="m-0 mt-3 text-[34px] font-bold leading-none tracking-[-0.03em] text-[#081c3b] tabular-nums">
          {fmtRon(summary.total_balance_due)}
        </p>
      </div>

      {/* Crisp hairline-divided list with zero wrapping on booking code */}
      <div className="max-h-[250px] flex-1 divide-y divide-[#e2ebf5] overflow-y-auto border-t border-[#e2ebf5] px-6 sm:px-7">
        {summary.unpaid_stays.map((stay) => (
          <div
            key={stay.booking_id}
            className="flex flex-wrap items-center justify-between gap-3 py-4 sm:flex-nowrap"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="shrink-0 whitespace-nowrap rounded-md border border-[#bfd6ee] bg-[#eef6ff] px-2 py-0.5 font-mono text-[11.5px] font-bold text-[#081c3b]">
                  #{stay.booking_code}
                </span>
                <span className="truncate text-[14px] font-bold text-[#081c3b]">
                  {stay.room_title}
                </span>
              </div>
              {stay.unpaid_items.length > 0 && (
                <p className="m-0 mt-1 truncate text-[12.5px] font-medium text-slate-600">
                  {stay.unpaid_items.map((it) => it.label).join(" · ")}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="whitespace-nowrap text-[14.5px] font-bold text-[#081c3b] tabular-nums">
                {fmtRon(stay.balance_due)}
              </span>
              <button
                type="button"
                disabled={payingId === stay.booking_id}
                onClick={() => void handlePayStay(stay.booking_id)}
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-none bg-[#081c3b] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0284c7] disabled:opacity-55"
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

      <div className="border-t border-[#e2ebf5] bg-[#f4f9ff] px-6 py-3.5 text-[12.5px] text-slate-600 sm:px-7">
        După achitare online sau la recepție, soldul contului revine automat la{" "}
        <strong className="font-bold text-[#081c3b]">0 RON</strong>.
      </div>
    </div>
  );
}
