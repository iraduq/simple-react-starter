import { Check, Clock, Sparkles, XCircle } from "lucide-react";
import HotelSceneLottie from "../../../components/lottie/HotelSceneLottie";
import HotelIconLottie from "../../../components/lottie/HotelIconLottie";
import { STEPS } from "../../../types/orderProgress";

interface OrderProgressTimelineProps {
  loc: { primary: string; secondary: string | null };
  orderTime: string;
  isCancelled: boolean;
  activeStep: (typeof STEPS)[number];
  currentStepIdx: number;
  progressPct: number;
  onSelectStep?: (idx: number) => void;
}

export default function OrderProgressTimeline({
  isCancelled,
  activeStep,
  currentStepIdx,
  onSelectStep,
}: OrderProgressTimelineProps) {
  if (isCancelled) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8 flex items-center gap-4 text-rose-900">
        <XCircle size={28} className="text-rose-600 shrink-0" />
        <div>
          <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-lg font-extrabold">Comandă anulată</div>
          <p className="text-sm text-rose-700 mt-0.5">
            Această comandă a fost anulată. Punctele VIP utilizate (dacă au existat) au fost returnate automat în contul tău.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
      {/* Hero Stage: Scena Animată Mare + Status Modern */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/25 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              Etapa 0{currentStepIdx + 1} / 0{STEPS.length}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-[11px] font-bold text-emerald-700">
              <Clock size={12} />
              {activeStep.etaLabel}
            </span>
          </div>

          <h2 className="!font-['Plus_Jakarta_Sans',sans-serif] text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight tracking-tight">
            {activeStep.headline}
          </h2>

          <p className="text-sm sm:text-[15px] text-slate-500 leading-relaxed">
            {activeStep.description}
          </p>

          {/* Bară de progres modernă segmentată în 4 pași */}
          <div className="pt-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2 tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-slate-700">
                <Sparkles size={13} className="text-amber-500" />
                Progres preparare &amp; livrare
              </span>
              <span className="text-emerald-600">{Math.round(((currentStepIdx + 1) / STEPS.length) * 100)}%</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {STEPS.map((s, i) => (
                <div
                  key={s.key}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    i < currentStepIdx
                      ? "bg-emerald-500"
                      : i === currentStepIdx
                        ? "bg-gradient-to-r from-amber-500 to-emerald-500"
                        : "bg-slate-100"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <div className="w-full rounded-2xl overflow-hidden border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
            <HotelSceneLottie id={activeStep.sceneId} speed={3.5} />
          </div>
        </div>
      </div>

      {/* Cei 4 Pași Interactivi pe Toată Lățimea */}
      <div className="mt-7 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {STEPS.map((step, idx) => {
          const done = idx < currentStepIdx;
          const isCurrent = idx === currentStepIdx;

          return (
            <button
              key={step.key}
              type="button"
              onClick={() => onSelectStep?.(idx)}
              className={`group relative flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                isCurrent
                  ? "border-slate-900 bg-slate-900 text-white shadow-[0_10px_25px_-5px_rgba(15,23,42,0.25)]"
                  : done
                    ? "border-emerald-200 bg-emerald-50/30 hover:bg-emerald-50/60 text-slate-900"
                    : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60 text-slate-900"
              }`}
            >
              <div
                className={`relative w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  isCurrent
                    ? "bg-white"
                    : done
                      ? "bg-white border border-emerald-200"
                      : "bg-slate-50 border border-slate-200/70"
                }`}
              >
                <HotelIconLottie id={step.iconLottieId} size={38} speed={3.5} loop={isCurrent} />
                {done && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-2xs">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className={`text-[10px] font-extrabold uppercase tracking-widest tabular-nums ${
                    isCurrent ? "text-amber-400" : done ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  Pasul 0{idx + 1}
                </div>
                <div
                  className={`!font-['Plus_Jakarta_Sans',sans-serif] text-sm font-extrabold truncate mt-0.5 ${
                    isCurrent ? "text-white" : "text-slate-900"
                  }`}
                >
                  {step.title}
                </div>
                <div
                  className={`text-[11.5px] truncate ${
                    isCurrent ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {step.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
