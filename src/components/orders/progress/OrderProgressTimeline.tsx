import { Check, Clock, MapPin, XCircle } from "lucide-react";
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
  loc,
  isCancelled,
  activeStep,
  currentStepIdx,
  progressPct,
  onSelectStep,
}: OrderProgressTimelineProps) {
  if (isCancelled) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8 flex items-center gap-4 text-rose-900 shadow-2xs">
        <XCircle size={28} className="text-rose-600 shrink-0" />
        <div>
          <div className="text-lg font-bold">Comandă anulată</div>
          <p className="text-sm text-rose-700 mt-0.5">
            Această comandă a fost anulată. Punctele VIP utilizate (dacă au existat) au fost returnate automat în contul tău.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      {/* Secțiunea de sus: Statusul curent + Scena animată încadrată curat pe alb */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200/80 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            Pasul {currentStepIdx + 1} din {STEPS.length} · {activeStep.title}
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight">
            {activeStep.headline}
          </h2>

          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
            {activeStep.description}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200/70 px-4 py-2.5 text-xs font-semibold text-slate-700">
              <Clock size={15} className="text-emerald-600" />
              <span>{activeStep.etaLabel}</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-50 border border-slate-200/70 px-4 py-2.5 text-xs font-semibold text-slate-700">
              <MapPin size={15} className="text-amber-600" />
              <span>{loc.primary}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="max-w-[340px] mx-auto lg:ml-auto rounded-2xl overflow-hidden border border-slate-200/80 bg-white shadow-xs">
            <HotelSceneLottie id={activeStep.sceneId} speed={3.5} />
          </div>
        </div>
      </div>

      {/* Secțiunea de jos: Cei 4 pași pe toată lățimea cardului alb */}
      <div className="mt-8 pt-7 border-t border-slate-100">
        <div className="relative mb-6 hidden sm:block">
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-700"
              style={{ width: `${Math.max(12, progressPct)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {STEPS.map((step, idx) => {
            const done = idx < currentStepIdx;
            const isCurrent = idx === currentStepIdx;

            return (
              <button
                key={step.key}
                type="button"
                onClick={() => onSelectStep?.(idx)}
                className={`group flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                  isCurrent
                    ? "border-slate-900 bg-white shadow-[0_6px_20px_rgba(15,23,42,0.06)]"
                    : done
                      ? "border-emerald-200/80 bg-white hover:border-emerald-300"
                      : "border-slate-200/70 bg-slate-50/50 hover:bg-white hover:border-slate-300"
                }`}
              >
                <div
                  className={`relative w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                    isCurrent
                      ? "bg-amber-50/70 border-amber-200"
                      : done
                        ? "bg-emerald-50/70 border-emerald-200"
                        : "bg-white border-slate-200/80 opacity-75"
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
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10.5px] font-bold uppercase tracking-wider ${
                        isCurrent ? "text-amber-600" : done ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      Pasul 0{idx + 1}
                    </span>
                  </div>
                  <div
                    className={`text-sm font-bold truncate mt-0.5 ${
                      isCurrent || done ? "text-slate-900" : "text-slate-500"
                    }`}
                  >
                    {step.title}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{step.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
