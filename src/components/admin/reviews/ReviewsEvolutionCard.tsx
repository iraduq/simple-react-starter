import React from "react";
import { TrendingUp } from "lucide-react";
import { Badge, Card } from "../ui";
import { formatScore } from "./reviewTypes";

export default function ReviewsEvolutionCard({
  evolutionItems,
  overallScore,
}: {
  evolutionItems: Array<{ period: string; score: number }>;
  overallScore: number;
}) {
  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 text-[#003580] flex items-center justify-center shrink-0">
              <TrendingUp size={16} />
            </div>
            <div className="min-w-0">
              <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[15px] font-extrabold text-slate-900 leading-tight truncate">
                Evoluția scorului
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tendință lunară
              </span>
            </div>
          </div>
          <Badge tone="navy">Ultimele luni</Badge>
        </div>

        <div className="relative flex items-end justify-between gap-3 h-40 pt-5 px-2">
          <div className="pointer-events-none absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between">
            <div className="border-t border-dashed border-slate-200/80" />
            <div className="border-t border-dashed border-slate-200/80" />
            <div className="border-t border-slate-200/90" />
          </div>
          {evolutionItems.map((item, i) => {
            const isLatest = i === evolutionItems.length - 1;
            const clamped = Math.max(0.12, Math.min(1, (Number(item.score) - 3.0) / 2.0));
            const barHeightPx = Math.round(clamped * 86 + 14);
            return (
              <div key={i} className="relative z-10 flex-1 flex flex-col items-center justify-end h-full group">
                <span className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-extrabold mb-1.5 tabular-nums ${isLatest ? "bg-blue-50 text-[#003580] border border-blue-200/80" : "text-slate-600"}`}>
                  {formatScore(item.score)}
                </span>
                <div
                  className={`w-full max-w-[38px] rounded-t-xl transition-all duration-300 ${
                    isLatest
                      ? "bg-[#0d2c5c] shadow-[0_6px_16px_rgba(13,44,92,0.18)]"
                      : "bg-slate-200/90 group-hover:bg-[#003580]/75"
                  }`}
                  style={{ height: `${barHeightPx}px` }}
                />
                <span className={`text-[11px] font-bold mt-2 ${isLatest ? "text-[#0d2c5c]" : "text-slate-400"}`}>
                  {item.period}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
        <span>Medie curentă</span>
        <span className="text-[#003580]">{formatScore(overallScore)} / 5.0</span>
      </div>
    </Card>
  );
}
