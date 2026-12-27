import { useState } from "react";
import { AlertCircle, CheckCircle2, CreditCard, Loader2, Receipt } from "lucide-react";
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
      <div className="rounded-[24px] border border-emerald-200/80 bg-white px-5 py-4 shadow-[0_14px_34px_-24px_rgba(16,185,129,0.35)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200/80">
            <CheckCircle2 size={19} />
          </span>
          <div>
            <p className="text-[14px] font-bold text-[#081c3b] m-0">
              Situație financiară la zi · fără restanțe
            </p>
            <p className="text-[12px] text-slate-500 m-0">
              Toate rezervările și serviciile tale sunt achitate integral.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-[12.5px] font-extrabold text-emerald-700 tabular-nums">
          Sold de plată: 0 RON
        </span>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[28px] border border-amber-200/90 bg-white shadow-[0_22px_54px_-26px_rgba(19,52,102,0.18)]">
      <div className="bg-gradient-to-r from-[#081c3b] via-[#0f2950] to-[#133466] px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 border border-amber-300/35 text-amber-300">
            <AlertCircle size={19} />
          </span>
          <div>
            <p className="text-[11.5px] font-semibold text-sky-300 m-0">
              Situație financiară cont
            </p>
            <h3 className="text-[19px] sm:text-[21px] font-extrabold text-white leading-tight m-0 mt-0.5">
              Ai sume rămase de achitat
            </h3>
            <p className="text-[12px] text-sky-100/75 m-0 mt-0.5">
              După achitare (online sau la recepție), soldul revine automat la 0 RON.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-300/35 bg-white/10 px-4 py-2.5 text-right backdrop-blur-sm">
          <span className="block text-[11px] font-medium text-sky-200/80">
            Total restant de plată
          </span>
          <span className="text-[22px] font-black text-white tabular-nums">
            {fmtRon(summary.total_balance_due)}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-3.5">
        {summary.unpaid_stays.map((stay) => (
          <div
            key={stay.booking_id}
            className="rounded-2xl border border-slate-200/85 bg-[#f8fbff] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-sky-200 px-2.5 py-0.5 font-mono text-[11.5px] font-bold text-[#0369a1]">
                  <Receipt size={11} /> #{stay.booking_code}
                </span>
                <span className="text-[14px] font-bold text-[#081c3b]">
                  {stay.room_title}
                  {stay.unit_number ? ` · Camera ${stay.unit_number}` : ""}
                </span>
                {stay.status === "completed" && (
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                    Restanță după check-out
                  </span>
                )}
              </div>

              {stay.unpaid_items.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {stay.unpaid_items.map((item, idx) => (
                    <span
                      key={`${stay.booking_id}-${idx}`}
                      className="rounded-lg border border-amber-200/80 bg-amber-50/75 px-2.5 py-1 text-[11.5px] font-semibold text-amber-950"
                    >
                      {item.label}: <strong>{fmtRon(item.amount)}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
              <div className="text-left sm:text-right">
                <span className="block text-[11px] text-slate-500">De plată</span>
                <span className="text-[18px] font-black text-[#081c3b] tabular-nums">
                  {fmtRon(stay.balance_due)}
                </span>
              </div>
              <button
                type="button"
                disabled={payingId === stay.booking_id}
                onClick={() => void handlePayStay(stay.booking_id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#081c3b] to-[#0284c7] px-4 py-2 text-[12px] font-bold text-white shadow-sm hover:brightness-110 transition disabled:opacity-55 cursor-pointer"
              >
                {payingId === stay.booking_id ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <CreditCard size={13} className="text-sky-200" />
                )}
                <span>
                  {payingId === stay.booking_id ? "Se deschide..." : "Achită online"}
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
