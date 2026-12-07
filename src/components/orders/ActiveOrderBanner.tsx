import { Link } from "react-router-dom";
import {
  ChefHat,
  Clock,
  Bike,
  CheckCircle2,
  ArrowRight,
  BedDouble,
} from "lucide-react";
import { useActiveRoomServiceOrder } from "../../hooks/useActiveRoomServiceOrder";

const STATUS_CONFIG: Record<
  string,
  {
    stepIndex: number;
    title: string;
    subtitle: string;
    barCls: string;
    iconBoxCls: string;
    badgeCls: string;
    stepActiveCls: string;
    icon: typeof ChefHat;
  }
> = {
  new: {
    stepIndex: 1,
    title: "Comandă Înregistrată",
    subtitle: "Recepționată în sistem · Așteaptă preluarea în bucătărie",
    barCls: "from-sky-500 to-cyan-500",
    iconBoxCls: "bg-sky-50 text-sky-600 border-sky-200/80",
    badgeCls: "bg-sky-50 text-sky-700 border-sky-200/80",
    stepActiveCls: "w-7 bg-sky-500 ring-2 ring-sky-200",
    icon: Clock,
  },
  preparing: {
    stepIndex: 2,
    title: "În Preparare în Bucătărie",
    subtitle: "Se gătește proaspăt acum de către bucătar",
    barCls: "from-amber-500 to-orange-500",
    iconBoxCls: "bg-orange-50 text-orange-600 border-orange-200/80",
    badgeCls: "bg-orange-50 text-orange-700 border-orange-200/80",
    stepActiveCls: "w-7 bg-orange-500 ring-2 ring-orange-200",
    icon: ChefHat,
  },
  delivering: {
    stepIndex: 3,
    title: "În Drum spre Cameră",
    subtitle: "Personalul de servire transportă comanda spre camera ta",
    barCls: "from-indigo-500 to-violet-500",
    iconBoxCls: "bg-indigo-50 text-indigo-600 border-indigo-200/80",
    badgeCls: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    stepActiveCls: "w-7 bg-indigo-600 ring-2 ring-indigo-200",
    icon: Bike,
  },
  delivered: {
    stepIndex: 4,
    title: "Livrată în Cameră",
    subtitle: "Predată cu succes oaspetelui · Poftă bună!",
    barCls: "from-emerald-500 to-teal-500",
    iconBoxCls: "bg-emerald-50 text-emerald-600 border-emerald-200/80",
    badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    stepActiveCls: "w-7 bg-emerald-600 ring-2 ring-emerald-200",
    icon: CheckCircle2,
  },
};

export default function ActiveOrderBanner() {
  const { activeOrder } = useActiveRoomServiceOrder();

  if (!activeOrder) return null;

  const config = STATUS_CONFIG[activeOrder.status] || STATUS_CONFIG.new;
  const Icon = config.icon;

  return (
    <div className="mb-8 rounded-2xl bg-white border border-slate-200/80 shadow-[0_12px_36px_rgba(13,44,92,0.06)] overflow-hidden">
      {/* Accent top stripe */}
      <div className={`h-1.5 w-full bg-gradient-to-r transition-all duration-500 ${config.barCls}`} />

      <div className="p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Left Info Column */}
          <div className="flex items-start gap-4 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${config.iconBoxCls}`}
            >
              <Icon size={22} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-xs font-extrabold text-[#0d2c5c] bg-slate-100 px-2.5 py-0.5 rounded-lg border border-slate-200/80">
                  #{activeOrder.order_code}
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <BedDouble size={13} className="text-indigo-500" />
                  {activeOrder.location_label}
                </span>

                {activeOrder.booking_code && (
                  <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200/80">
                    #{activeOrder.booking_code.replace(/^#/, "")}
                  </span>
                )}
              </div>

              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {config.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                {config.subtitle}
              </p>
            </div>
          </div>

          {/* Right Progress Stepper + CTA */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 lg:shrink-0">
            <div className="bg-slate-50/90 border border-slate-200/80 px-4 py-2.5 rounded-xl flex items-center gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Pasul {config.stepIndex} / 4
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4].map((step) => {
                  const isDone = step <= config.stepIndex;
                  const isCurrent = step === config.stepIndex;
                  return (
                    <div
                      key={step}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isCurrent
                          ? config.stepActiveCls
                          : isDone
                            ? "w-4 bg-[#0d2c5c]"
                            : "w-4 bg-slate-200"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <Link
              to={`/comanda/${activeOrder.order_code}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0d2c5c] hover:bg-[#133b78] text-white text-xs font-bold transition-all no-underline shadow-xs hover:shadow-sm"
            >
              <span>Vezi Progresul</span>
              <ArrowRight size={13} className="text-sky-300" />
            </Link>
          </div>
        </div>

        {/* Short items summary if available */}
        {activeOrder.items && activeOrder.items.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-800">Preparate comandate:</span>
              {activeOrder.items.map((it, i) => (
                <span
                  key={i}
                  className="bg-slate-50 border border-slate-200/80 px-2.5 py-0.5 rounded-lg text-[11.5px] text-slate-700"
                >
                  <strong className="text-[#0d2c5c]">{it.qty}×</strong> {it.title}
                </span>
              ))}
            </div>

            <div className="!font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-slate-900 text-sm tabular-nums">
              Total: {Number(activeOrder.total_amount || 0).toFixed(2)} RON
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
