import { useCallback, useEffect, useState } from "react";
import { CalendarRange, Sparkles, Wallet, CalendarCheck } from "lucide-react";
import { Card, Skeleton } from "../admin/ui";
import { useToast } from "../Toast";
import type { PricingForecast } from "../../types/analytics";
import { getPricingForecast } from "../../services/analyticsService";
import { httpErrorMessage } from "../../services/apiClient";
import AnalyticsPeriodPicker from "./AnalyticsPeriodPicker";
import { AiText, formatNum, formatRon, periodLabel } from "./shared";

export default function PricingForecastCard({
  baseYear,
  baseMonth,
}: {
  baseYear: number;
  baseMonth: number;
}) {
  const { toast } = useToast();
  const next = baseMonth === 12 ? { y: baseYear + 1, m: 1 } : { y: baseYear, m: baseMonth + 1 };
  const [y, setY] = useState(next.y);
  const [m, setM] = useState(next.m);
  const [data, setData] = useState<PricingForecast | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getPricingForecast(y, m));
    } catch (e) {
      toast(httpErrorMessage(e, "Prognoza tarifară nu a putut fi încărcată."), "error");
    } finally {
      setLoading(false);
    }
  }, [y, m, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Card className="p-6 border-slate-200/80 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
            <CalendarRange size={20} />
          </span>
          <div>
            <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[20px] font-extrabold text-slate-900 leading-tight">
              Prognoză rezervări și prețuri
            </h3>
            <p className="text-[12.5px] text-slate-500 mt-0.5">
              Situația contractată în avans și ajustări sugerate de tarife pentru lunile următoare
            </p>
          </div>
        </div>
        <AnalyticsPeriodPicker
          year={y}
          month={m}
          loading={loading}
          onChange={(a, b) => {
            setY(a);
            setM(b);
          }}
          onRefresh={() => void load()}
        />
      </div>

      {loading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <>
          <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-1.5 text-[12px] font-bold text-indigo-900">
            <span className="text-slate-500 font-semibold">Perioadă vizată:</span>
            <span className="text-indigo-700">{periodLabel(data?.target_period)}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Venituri garantate în avans
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                    <Wallet size={16} />
                  </span>
                </div>
                <div className="mt-2 !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-emerald-700 tabular-nums">
                  {formatRon(data?.current_booked_revenue_ron)}
                </div>
                <p className="mt-1 text-[12px] text-slate-500">
                  Valoarea totală a rezervărilor confirmate pentru această lună viitoare.
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
              <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-blue-500" />
              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Rezervări confirmate în avans
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                    <CalendarCheck size={16} />
                  </span>
                </div>
                <div className="mt-2 !font-['Plus_Jakarta_Sans',sans-serif] text-[26px] font-extrabold text-indigo-700 tabular-nums">
                  {formatNum(data?.confirmed_bookings_count)}
                </div>
                <p className="mt-1 text-[12px] text-slate-500">
                  Număr de sejururi deja rezervate și blocate în calendar.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
            <h4 className="mb-3.5 text-[13px] font-bold text-slate-900 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                <Sparkles size={14} />
              </span>
              Recomandări de preț și sejur minim
            </h4>
            <AiText text={data?.ai_pricing_strategy} />
          </div>
        </>
      )}
    </Card>
  );
}
