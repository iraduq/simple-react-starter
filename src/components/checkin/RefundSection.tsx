import { RotateCcw, RefreshCw } from "lucide-react";
import { type CheckInInfo } from "../../types/checkin";

interface RefundSectionProps {
  info: CheckInInfo;
  refundMeta: { eligible: boolean; daysLeft: number; reason: string };
  showRefundConfirm: boolean;
  setShowRefundConfirm: (show: boolean) => void;
  refundReason: string;
  setRefundReason: (reason: string) => void;
  refunding: boolean;
  refundError: string | null;
  setRefundError: (err: string | null) => void;
  onRequestRefund: () => Promise<void>;
}

export default function RefundSection({
  info,
  refundMeta,
  showRefundConfirm,
  setShowRefundConfirm,
  refundReason,
  setRefundReason,
  refunding,
  refundError,
  setRefundError,
  onRequestRefund,
}: RefundSectionProps) {
  if (info.status === "cancelled") {
    return (
      <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/75 p-5 text-[13px] text-rose-900 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
          <RotateCcw size={16} />
        </span>
        <div>
          <p className="font-bold m-0">Rezervare anulată</p>
          <p className="text-[12.5px] text-rose-800/90 mt-0.5 m-0">
            {info.payment_status === "refunded"
              ? "Suma achitată a fost rambursată automat prin Stripe pe cardul folosit la plată."
              : "Această rezervare a fost anulată."}
          </p>
        </div>
      </div>
    );
  }

  if (info.is_checked_in || (!refundMeta.eligible && !refundMeta.reason)) {
    return null;
  }

  return (
    <div className="mt-6 rounded-2xl border border-slate-200/85 bg-slate-50/75 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200/80 text-[#0f2950]">
            <RotateCcw size={15} />
          </span>
          <div>
            <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[13.5px] font-bold text-[#0f2950] m-0">
              Anulare cu rambursare (max. 30 zile)
            </h4>
            <p className="text-[12.5px] text-slate-500 mt-0.5 m-0">
              {refundMeta.eligible
                ? `Poți anula rezervarea și primi banii înapoi pe card în termen de 30 de zile de la rezervare (mai ai ${refundMeta.daysLeft} ${
                    refundMeta.daysLeft === 1 ? "zi" : "zile"
                  }).`
                : refundMeta.reason}
            </p>
          </div>
        </div>

        {refundMeta.eligible && !showRefundConfirm && (
          <button
            type="button"
            onClick={() => {
              setRefundError(null);
              setShowRefundConfirm(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2 text-[12px] font-bold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <RotateCcw size={13.5} />
            <span>Anulare</span>
          </button>
        )}
      </div>

      {refundMeta.eligible && showRefundConfirm && (
        <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-3">
          <input
            type="text"
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
            placeholder="Motivul anulării (opțional)"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-[13px] text-[#0f2950] placeholder:text-slate-400 outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
          />
          {refundError && (
            <p className="text-[12px] text-rose-600 font-semibold m-0">
              {refundError}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={refunding}
              onClick={() => void onRequestRefund()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-[12px] font-bold text-white hover:bg-rose-700 transition-colors disabled:opacity-60 cursor-pointer border-none"
            >
              {refunding ? (
                <RefreshCw size={14} className="animate-spin" />
              ) : (
                <RotateCcw size={14} />
              )}
              <span>
                {refunding ? "Se procesează anularea..." : "Confirmă anularea"}
              </span>
            </button>
            <button
              type="button"
              disabled={refunding}
              onClick={() => setShowRefundConfirm(false)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Renunță
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
