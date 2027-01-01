import { Link } from "react-router-dom";
import { CheckCircle2, CreditCard, Banknote, Receipt, ShieldCheck, ArrowUpRight } from "lucide-react";
import type { OrderData } from "../../../types/orderProgress";
import { lei } from "../../../types/orderProgress";
import HotelIconLottie from "../../../components/lottie/HotelIconLottie";

interface OrderPaymentSummaryProps {
  order: OrderData;
  loc: { primary: string; secondary: string | null };
  isCardPaid: boolean;
  isCancelled: boolean;
  payingWithCard: boolean;
  onPayWithCard: () => void;
}

export default function OrderPaymentSummary({
  order,
  loc,
  isCardPaid,
  isCancelled,
  payingWithCard,
  onPayWithCard,
}: OrderPaymentSummaryProps) {
  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
              Rezumat plată
            </p>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-slate-900 mt-0.5">
              Sumar financiar
            </h2>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center shrink-0">
            <HotelIconLottie id="icon-stars" size={34} speed={3.5} />
          </div>
        </div>

        <div className="mt-5 space-y-3.5 text-sm">
          <div className="flex items-center justify-between gap-3 text-slate-500">
            <span className="shrink-0">Destinație</span>
            <span className="font-bold text-slate-900 text-right truncate">{loc.primary}</span>
          </div>

          {loc.secondary && (
            <div className="flex items-center justify-between gap-3 text-slate-500">
              <span className="shrink-0">Tip unitate</span>
              <span className="font-semibold text-slate-700 text-right truncate">{loc.secondary}</span>
            </div>
          )}

          {order.booking_code && (
            <div className="flex items-center justify-between text-slate-500">
              <span>Rezervare asociată</span>
              <span className="font-mono font-extrabold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded-lg text-xs tabular-nums">
                #{order.booking_code.replace(/^#/, "")}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-slate-500">
            <span>Metodă de plată</span>
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
              {isCardPaid ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-700">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  Achitată
                </span>
              ) : order.payment_method === "card" ? (
                <>
                  <CreditCard size={14} className="text-[#0284c7]" /> Card la livrare
                </>
              ) : order.payment_method === "cash" ? (
                <>
                  <Banknote size={14} className="text-[#0284c7]" /> Numerar
                </>
              ) : (
                <>
                  <Receipt size={14} className="text-[#0284c7]" /> Pe nota camerei
                </>
              )}
            </span>
          </div>

          {order.discount_amount && order.discount_amount > 0 && order.subtotal_amount ? (
            <>
              <div className="flex items-center justify-between text-slate-500 pt-3 border-t border-slate-100 tabular-nums">
                <span>Subtotal produse</span>
                <span className="line-through">{lei(order.subtotal_amount)}</span>
              </div>
              <div className="flex items-center justify-between text-emerald-600 font-bold tabular-nums">
                <span>Reducere VIP</span>
                <span>−{lei(order.discount_amount)}</span>
              </div>
            </>
          ) : null}

          {order.vat_breakdown && order.vat_breakdown.length > 0 && (
            <div className="rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/60 p-3.5 space-y-1.5 text-xs tabular-nums">
              <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#0f2950]">
                Defalcare fiscală TVA (inclusă în preț)
              </div>
              {order.vat_breakdown.map((bk) => (
                <div
                  key={bk.vat_rate_percent}
                  className="flex items-center justify-between gap-2 text-slate-600"
                >
                  <span className="truncate">
                    <strong className="text-[#0f2950]">{bk.label}</strong>{" "}
                    <span className="text-slate-500">({bk.description})</span>
                  </span>
                  <span className="font-bold text-[#0f2950] shrink-0">
                    {bk.vat_amount.toFixed(2)} RON
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 mt-2 border-t-2 border-dashed border-slate-100 flex items-baseline justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Total comandă
            </span>
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-3xl font-extrabold text-slate-900 tabular-nums">
              {lei(order.total_amount)}
            </span>
          </div>
        </div>

        {order.payment_method === "room_charge" && !isCardPaid && !isCancelled && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-start gap-2.5 mb-4">
              <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed">
                Comanda este înregistrată pe cameră. O poți achita oricând și online cu cardul prin Stripe.
              </p>
            </div>

            <button
              type="button"
              disabled={payingWithCard}
              onClick={onPayWithCard}
              className="w-full h-12 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer shadow-sm tabular-nums"
            >
              <CreditCard size={15} className="text-sky-300" />
              {payingWithCard ? "Se deschide Stripe..." : `Plătește cu cardul · ${lei(order.total_amount)}`}
            </button>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-slate-200/80 bg-white p-5 flex items-center justify-between gap-4 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#eef6ff] border border-[#bfd7f0] flex items-center justify-center shrink-0">
            <HotelIconLottie id="icon-bell" size={38} speed={3.5} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">Asistență Room Service</div>
            <div className="text-xs text-slate-500">Recepția este disponibilă 24/7.</div>
          </div>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 no-underline transition shrink-0"
        >
          Contact
          <ArrowUpRight size={13} />
        </Link>
      </div>
    </div>
  );
}
