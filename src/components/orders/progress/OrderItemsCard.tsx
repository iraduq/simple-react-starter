import { Crown } from "lucide-react";
import type { OrderData } from "../../../types/orderProgress";
import { lei } from "../../../types/orderProgress";
import HotelIconLottie from "../../../components/lottie/HotelIconLottie";

export default function OrderItemsCard({ order }: { order: OrderData }) {
  const totalQty = order.items.reduce((acc, it) => acc + it.qty, 0);

  return (
    <div className="lg:col-span-7 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-center justify-center shrink-0">
            <HotelIconLottie id="icon-cloche" size={34} speed={3.5} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Detalii comandă
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Produse comandate
            </h2>
          </div>
        </div>

        <span className="inline-flex items-center rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold text-slate-700">
          {totalQty} {totalQty === 1 ? "produs" : "produse"}
        </span>
      </div>

      <div className="divide-y divide-slate-100 mt-1">
        {order.items.map((item, i) => (
          <div key={i} className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-9 min-w-9 px-2.5 items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 text-slate-900 text-xs font-bold shrink-0">
                {item.qty}×
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-[15px] text-slate-900 leading-snug">
                  {item.title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lei(item.price)} / porție
                </div>
              </div>
            </div>
            <span className="font-bold text-[15px] text-slate-900 shrink-0">
              {lei(item.price * item.qty)}
            </span>
          </div>
        ))}
      </div>

      {order.notes && (
        <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200/70 px-4 py-3.5 text-xs text-slate-600 leading-relaxed">
          <strong className="font-bold text-slate-900 mr-1.5">
            Notă pentru bucătărie:
          </strong>
          „{order.notes}”
        </div>
      )}

      {order.discount_amount && order.discount_amount > 0 ? (
        <div className="mt-5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
              <Crown size={16} />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">
                Beneficiu VIP {order.vip_tier || ""}
                {order.discount_percent ? ` (−${order.discount_percent}%)` : ""}
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                {order.discount_reason ||
                  `Reducere aplicată automat pentru statutul VIP ${order.vip_tier || ""}.`}
              </p>
            </div>
          </div>
          <span className="self-start sm:self-auto inline-block rounded-full bg-white border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800 shrink-0">
            −{lei(order.discount_amount)}
          </span>
        </div>
      ) : null}
    </div>
  );
}
