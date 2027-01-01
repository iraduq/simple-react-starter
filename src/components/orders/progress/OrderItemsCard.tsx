import { Crown, MessageSquareText } from "lucide-react";
import type { OrderData } from "../../../types/orderProgress";
import { lei } from "../../../types/orderProgress";
import HotelIconLottie from "../../../components/lottie/HotelIconLottie";

export default function OrderItemsCard({ order }: { order: OrderData }) {
  const totalQty = order.items.reduce((acc, it) => acc + it.qty, 0);

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#eef6ff] border border-[#bfd7f0] flex items-center justify-center shrink-0">
            <HotelIconLottie id="icon-cloche" size={38} speed={3.5} />
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
              Coș Room Service
            </p>
            <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-xl font-extrabold text-slate-900">
              Produse comandate
            </h2>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white tabular-nums">
          {totalQty} {totalQty === 1 ? "produs" : "produse"}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {order.items.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/70 bg-slate-50/40 hover:bg-white hover:border-slate-300 p-4 transition-all"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-11 min-w-11 px-2.5 items-center justify-center rounded-xl bg-white border border-slate-200/90 text-slate-900 text-sm font-extrabold tabular-nums shrink-0 shadow-2xs">
                {item.qty}×
              </span>
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-slate-900 leading-snug truncate">
                  {item.title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums flex items-center gap-1.5 flex-wrap">
                  <span>{lei(item.price)} / porție</span>
                  {item.vat_rate_percent != null && (
                    <span className="rounded-md border border-[#cce3f9] bg-[#eef6ff] px-1.5 py-0.5 text-[10px] font-bold text-[#0f2950]">
                      TVA {item.vat_rate_percent}%
                    </span>
                  )}
                </div>
              </div>
            </div>
            <span className="font-extrabold text-base text-slate-900 tabular-nums shrink-0">
              {lei(item.price * item.qty)}
            </span>
          </div>
        ))}
      </div>

      {order.notes && (
        <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
          <MessageSquareText size={16} className="text-[#0284c7] shrink-0 mt-0.5" />
          <div>
            <strong className="font-extrabold text-slate-900 mr-1.5">
              Mențiuni bucătărie:
            </strong>
            „{order.notes}”
          </div>
        </div>
      )}

      {order.discount_amount && order.discount_amount > 0 ? (
        <div className="mt-4 rounded-2xl border border-[#bfd7f0] bg-gradient-to-r from-[#eef6ff] via-white to-[#f5f9ff] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0284c7] text-white shadow-xs">
              <Crown size={18} />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">
                Beneficiu VIP {order.vip_tier || ""}
                {order.discount_percent ? ` (−${order.discount_percent}%)` : ""}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {order.discount_reason ||
                  `Reducere aplicată automat pentru statutul VIP ${order.vip_tier || ""}.`}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-extrabold text-emerald-700 tabular-nums shrink-0">
            −{lei(order.discount_amount)} economisiți
          </span>
        </div>
      ) : null}
    </div>
  );
}
