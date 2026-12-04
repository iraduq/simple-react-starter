import React from "react";
import { AlertTriangle, ThumbsUp, TrendingUp } from "lucide-react";
import { Card } from "../ui";
import { formatScore, type ReviewAnalyticsData } from "./reviewTypes";
import ReviewsKpiRow from "./ReviewsKpiRow";

export default function ReviewsOverviewSection({
  overallScore,
  totalCount,
  unrepliedCount,
  posPct,
  neuPct,
  negPct,
  analytics,
}: {
  overallScore: number;
  totalCount: number;
  unrepliedCount: number;
  posPct: number;
  neuPct: number;
  negPct: number;
  analytics: ReviewAnalyticsData | null;
}) {
  const criteriaItems = [
    { label: "Curățenie", score: analytics?.criteria?.cleanliness ?? 5, barClass: "bg-[#1f6b45]" },
    { label: "Confortul camerei", score: analytics?.criteria?.comfort ?? 5, barClass: "bg-[#0d2c5c]" },
    { label: "Personal și recepție", score: analytics?.criteria?.staff ?? 5, barClass: "bg-[#0284c7]" },
    { label: "Micul dejun și bar", score: analytics?.criteria?.breakfast ?? 5, barClass: "bg-[#d97706]" },
  ];

  const evolutionItems = analytics?.satisfaction_evolution?.length
    ? analytics.satisfaction_evolution
    : [
        { period: "Iun", score: 4.8 },
        { period: "Iul", score: 4.9 },
        { period: "Aug", score: 4.95 },
        { period: "Sep", score: 4.92 },
      ];

  const topPraised = (
    analytics?.top_praised?.length
      ? analytics.top_praised
      : [
          { label: "Curățenie impecabilă", count: 12 },
          { label: "Personal și ospitalitate", count: 11 },
          { label: "Mic dejun și gastronomie", count: 9 },
        ]
  ).slice(0, 4);

  return (
    <div className="space-y-4">
      <ReviewsKpiRow
        overallScore={overallScore}
        totalCount={totalCount}
        unrepliedCount={unrepliedCount}
        posPct={posPct}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0d2c5c]">Evaluare pe criterii</h3>
            <span className="text-[11px] font-semibold text-slate-400">Medie / 5.0</span>
          </div>
          <div className="space-y-3.5">
            {criteriaItems.map((item) => {
              const pct = Math.max(0, Math.min(100, (Number(item.score) / 5) * 100));
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600">{item.label}</span>
                    <span className="font-extrabold text-[#0d2c5c] tabular-nums">{formatScore(item.score)} / 5</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${item.barClass}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0d2c5c]">Distribuție sentiment</h3>
              <span className="text-[11px] font-semibold text-slate-400 tabular-nums">{totalCount} recenzii</span>
            </div>
            <div className="flex items-center h-2.5 w-full rounded-full overflow-hidden bg-slate-100">
              {posPct > 0 && <div className="h-full bg-[#1f6b45] transition-all" style={{ width: `${posPct}%` }} title={`Pozitive: ${posPct}%`} />}
              {neuPct > 0 && <div className="h-full bg-amber-400 transition-all" style={{ width: `${neuPct}%` }} title={`Neutre: ${neuPct}%`} />}
              {negPct > 0 && <div className="h-full bg-rose-600 transition-all" style={{ width: `${negPct}%` }} title={`Atenție: ${negPct}%`} />}
            </div>
            <div className="flex items-center justify-between text-[11px] mt-2.5 font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#1f6b45]"><span className="w-2 h-2 rounded-full bg-[#1f6b45]" />{posPct}% Pozitiv</span>
              <span className="inline-flex items-center gap-1.5 text-amber-700"><span className="w-2 h-2 rounded-full bg-amber-400" />{neuPct}% Neutru</span>
              <span className="inline-flex items-center gap-1.5 text-rose-700"><span className="w-2 h-2 rounded-full bg-rose-600" />{negPct}% Atenție</span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 mb-1.5">
                <ThumbsUp size={12} className="text-[#1f6b45]" /><span>Cele mai apreciate</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topPraised.map((item, idx) => (
                  <span key={idx} className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#e6f2ea] text-[#1f6b45] border border-[#1f6b45]/20">
                    {item.label} ({item.count})
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-start gap-1.5 text-[11px]">
              <AlertTriangle size={13} className="text-rose-600 shrink-0 mt-0.5" />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-slate-600">Reclamații recurente:</span>
                {analytics?.recurring_complaints && analytics.recurring_complaints.length > 0 ? (
                  analytics.recurring_complaints.map((item, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      {item.label} ({item.count})
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400">Nicio reclamație recurentă în ultimele 30 de zile.</span>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#0d2c5c] flex items-center gap-1.5">
              <TrendingUp size={14} className="text-[#0d2c5c]" />Evoluția scorului
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">Ultimele luni</span>
          </div>
          <div className="flex items-end justify-between gap-3 h-32 pt-4 px-1">
            {evolutionItems.map((item, i) => {
              const clamped = Math.max(0, Math.min(1, (Number(item.score) - 3.5) / 1.5));
              const barHeightPx = Math.round(clamped * 68 + 16);
              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
                  <span className="text-[11px] font-extrabold text-[#0d2c5c] mb-1.5 tabular-nums">{formatScore(item.score)}</span>
                  <div className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-[#0d2c5c] to-[#1e5099] shadow-xs group-hover:from-[#003580] group-hover:to-[#2563eb] transition-all duration-300" style={{ height: `${barHeightPx}px` }} />
                  <span className="text-[11px] font-semibold text-slate-400 mt-2">{item.period}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
