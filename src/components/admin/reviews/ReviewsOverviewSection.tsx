import React from "react";
import { AlertTriangle, SlidersHorizontal, Sparkles, ThumbsUp } from "lucide-react";
import { Badge, Card } from "../ui";
import { formatScore, type ReviewAnalyticsData, type ReviewFilterMode } from "./reviewTypes";
import ReviewsKpiRow from "./ReviewsKpiRow";
import ReviewsEvolutionCard from "./ReviewsEvolutionCard";

export default function ReviewsOverviewSection({
  overallScore,
  totalCount,
  unrepliedCount,
  negativeCount,
  posPct,
  neuPct,
  negPct,
  analytics,
  activeFilter,
  onSelectFilter,
}: {
  overallScore: number;
  totalCount: number;
  unrepliedCount: number;
  negativeCount: number;
  posPct: number;
  neuPct: number;
  negPct: number;
  analytics: ReviewAnalyticsData | null;
  activeFilter: ReviewFilterMode;
  onSelectFilter: (mode: ReviewFilterMode) => void;
}) {
  const criteriaItems = [
    { label: "Curățenie", score: analytics?.criteria?.cleanliness ?? 5, barClass: "bg-[#1f6b45]", scoreCls: "text-[#1f6b45]" },
    { label: "Confortul camerei", score: analytics?.criteria?.comfort ?? 5, barClass: "bg-[#003580]", scoreCls: "text-[#003580]" },
    { label: "Personal și recepție", score: analytics?.criteria?.staff ?? 5, barClass: "bg-indigo-500", scoreCls: "text-indigo-700" },
    { label: "Micul dejun și bar", score: analytics?.criteria?.breakfast ?? 5, barClass: "bg-[#c69a3f]", scoreCls: "text-[#c69a3f]" },
  ];

  const bestCriterion = [...criteriaItems].sort((a, b) => Number(b.score) - Number(a.score))[0];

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

  const complaints = analytics?.recurring_complaints ?? [];

  return (
    <div className="space-y-4">
      <ReviewsKpiRow
        overallScore={overallScore}
        totalCount={totalCount}
        unrepliedCount={unrepliedCount}
        posPct={posPct}
        negativeCount={negativeCount}
        activeFilter={activeFilter}
        onSelectFilter={onSelectFilter}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/70 text-[#0d2c5c] flex items-center justify-center shrink-0">
                  <SlidersHorizontal size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                    Evaluare pe criterii
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Medie multi-criterială</span>
                </div>
              </div>
              <Badge tone="navy">Medie / 5.0</Badge>
            </div>
            <div className="space-y-3">
              {criteriaItems.map((item) => {
                const pct = Math.max(0, Math.min(100, (Number(item.score) / 5) * 100));
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-[12.5px] mb-1.5">
                      <span className="font-medium text-slate-600">{item.label}</span>
                      <span className={`font-extrabold tabular-nums ${item.scoreCls}`}>
                        {formatScore(item.score)}<span className="text-slate-400 font-semibold text-[11px]"> / 5</span>
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${item.barClass}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
            <span>Cel mai apreciat</span>
            <span className="text-[#1f6b45]">{bestCriterion?.label}</span>
          </div>
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#e6f2ea] border border-[#1f6b45]/20 text-[#1f6b45] flex items-center justify-center shrink-0">
                  <Sparkles size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                    Distribuție sentiment
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Clasificare AI NLP</span>
                </div>
              </div>
              <Badge tone="green">{totalCount} recenzii</Badge>
            </div>

            <div className="flex items-center gap-1 h-2.5 w-full rounded-full overflow-hidden bg-slate-100">
              {posPct > 0 && <div className="h-full rounded-full bg-[#1f6b45] transition-all" style={{ width: `${posPct}%` }} title={`Pozitive: ${posPct}%`} />}
              {neuPct > 0 && <div className="h-full rounded-full bg-[#c69a3f] transition-all" style={{ width: `${neuPct}%` }} title={`Neutre: ${neuPct}%`} />}
              {negPct > 0 && <div className="h-full rounded-full bg-rose-500 transition-all" style={{ width: `${negPct}%` }} title={`Atenție: ${negPct}%`} />}
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] font-bold">
              <div className="rounded-xl bg-[#e6f2ea]/70 border border-[#1f6b45]/15 px-2.5 py-1.5 text-center text-[#1f6b45] tabular-nums">
                {posPct}% Pozitiv
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200/70 px-2.5 py-1.5 text-center text-amber-800 tabular-nums">
                {neuPct}% Neutru
              </div>
              <div className="rounded-xl bg-rose-50 border border-rose-200/70 px-2.5 py-1.5 text-center text-rose-700 tabular-nums">
                {negPct}% Atenție
              </div>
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
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 mb-1.5">
                <AlertTriangle size={12} className="text-rose-600" /><span>Reclamații recurente</span>
              </div>
              {complaints.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {complaints.slice(0, 4).map((item, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
                      {item.label} ({item.count})
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-[11.5px] text-slate-400">Nicio reclamație recurentă în ultimele 30 de zile.</span>
              )}
            </div>
          </div>
        </Card>

        <ReviewsEvolutionCard evolutionItems={evolutionItems} overallScore={overallScore} />
      </div>
    </div>
  );
}
