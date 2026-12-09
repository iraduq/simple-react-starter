import { ArrowDown, MessageCircle, CalendarCheck, HelpCircle, Sparkles } from "lucide-react";
import { Card, Skeleton } from "../admin/ui";
import type { FunnelAttribution } from "../../types/analytics";
import { AiText, formatNum, formatRon } from "./shared";

export default function ConversionFunnelCard({
  data,
  loading,
}: {
  data?: FunnelAttribution | null;
  loading: boolean;
}) {
  if (loading) return <Skeleton className="h-96" />;
  const rate = Number(data?.conversion_rate_pct ?? 0);
  const steps = data?.funnel_steps?.length
    ? data.funnel_steps
    : [
        {
          key: "chat_opened",
          label: "Solicitări disponibilitate în asistent",
          count: Number(data?.chat_availability_inquiries ?? 0),
        },
        {
          key: "payment_succeeded",
          label: "Rezervări confirmate",
          count: Number(data?.direct_bookings_created ?? 0),
        },
      ];
  const topCount = Math.max(1, ...steps.map((s) => s.count));

  return (
    <Card className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-[22px] font-extrabold text-[#0f2950]" style={{ fontFamily: "var(--font-display)" }}>
            Funnel conversie AI Chat
          </h3>
          <p className="text-[12px] text-slate-500">
            Chat deschis → Cameră văzută → Date alese → Plată începută → Plată reușită
          </p>
        </div>
        <div className="flex items-center gap-2">
          {typeof data?.ai_chat_bookings_count === "number" && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-[11.5px] font-bold text-[#0369a1]">
              <Sparkles size={12} /> {formatNum(data.ai_chat_bookings_count)} din AI Chat
            </span>
          )}
          <span className="rounded-full bg-[#0f2950] px-3.5 py-1.5 text-[12px] font-bold text-sky-200">
            Rată de conversie: {rate.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}%
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-xl flex-col items-center gap-2">
        {steps.map((step, idx) => {
          const pctWidth = Math.max(48, Math.min(100, Math.round((step.count / topCount) * 100)));
          const prevCount = idx > 0 ? steps[idx - 1].count : null;
          const stepRate =
            prevCount && prevCount > 0
              ? Math.min(100, Math.round((step.count / prevCount) * 100))
              : null;
          const isLast = idx === steps.length - 1;
          return (
            <div key={step.key} className="w-full flex flex-col items-center">
              {idx > 0 && (
                <div className="my-0.5 flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400">
                  <ArrowDown className="text-[#0284c7]" size={15} />
                  {stepRate !== null && <span>{stepRate}%</span>}
                </div>
              )}
              <div
                className={`flex items-center justify-between rounded-2xl px-5 py-3.5 text-white shadow-xs transition-all ${
                  isLast
                    ? "bg-gradient-to-r from-emerald-600 to-emerald-500"
                    : idx === 0
                      ? "bg-[#0f2950]"
                      : "bg-gradient-to-r from-[#133466] to-[#0284c7]"
                }`}
                style={{ width: `${pctWidth}%` }}
              >
                <span className="flex items-center gap-2.5 text-[13px] font-semibold">
                  {isLast ? <CalendarCheck size={16} /> : <MessageCircle size={16} className="text-sky-200" />}
                  {step.label}
                </span>
                <span className="text-lg font-extrabold tabular-nums">{formatNum(step.count)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200/80 bg-sky-50/45 p-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Venit Din Rezervări Ghidate
          </div>
          <div className="mt-1 text-[22px] font-extrabold text-[#0f2950]">
            {formatRon(data?.estimated_chat_driven_revenue_ron)}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Calculat pe baza rezervărilor finalizate prin AI Concierge.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-sky-50/45 p-4">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
            Rată de Finalizare Rezervare
          </div>
          <div className="mt-1 text-[22px] font-extrabold text-[#0f2950]">
            {rate.toLocaleString("ro-RO", { maximumFractionDigits: 1 })}%
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Procentul întrebărilor de cazare din chat urmate de o rezervare fermă.
          </p>
        </div>
      </div>

      {data?.executive_assessment && (
        <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-5">
          <h4 className="mb-2 text-[13px] font-bold uppercase tracking-[0.14em] text-[#0f2950] flex items-center gap-2">
            <HelpCircle size={15} className="text-[#0284c7]" />
            Concluzii
          </h4>
          <AiText text={data.executive_assessment} />
        </div>
      )}
    </Card>
  );
}
