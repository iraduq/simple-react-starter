import React from "react";
import { MessageSquare, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Card } from "../ui";
import { formatScore } from "./reviewTypes";

export default function ReviewsKpiRow({
  overallScore,
  totalCount,
  unrepliedCount,
  posPct,
}: {
  overallScore: number;
  totalCount: number;
  unrepliedCount: number;
  posPct: number;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div className="rounded-2xl bg-gradient-to-br from-[#0d2c5c] to-[#133b78] p-5 text-white shadow-[0_8px_24px_rgba(13,44,92,0.16)] border border-[#0d2c5c]/20 flex items-center justify-between">
        <div>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-white/75">
            Scor general
          </span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold leading-none tabular-nums">
              {formatScore(overallScore)}
            </span>
            <span className="text-sm text-white/65 font-semibold">/ 5</span>
          </div>
          <div className="flex items-center gap-0.5 mt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={13}
                className={i < Math.round(overallScore) ? "fill-amber-400 text-amber-400" : "text-white/25"}
              />
            ))}
          </div>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
          <Star size={20} className="fill-amber-400 text-amber-400" />
        </div>
      </div>

      <Card className="p-5 flex items-center justify-between">
        <div>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Recenzii verificate
          </span>
          <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-[#0d2c5c] leading-none mt-1.5 tabular-nums">
            {totalCount}
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block">Sejururi confirmate (#BK)</span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-slate-100 text-[#0d2c5c] border border-slate-200/70 flex items-center justify-center shrink-0">
          <ShieldCheck size={20} />
        </div>
      </Card>

      <Card className="p-5 flex items-center justify-between">
        <div>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Necesită răspuns
          </span>
          <div className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold leading-none mt-1.5 tabular-nums ${unrepliedCount > 0 ? "text-[#c69a3f]" : "text-[#1f6b45]"}`}>
            {unrepliedCount}
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block">
            {unrepliedCount === 0 ? "Toate recenziile au răspuns" : "Așteaptă răspuns oficial"}
          </span>
        </div>
        <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${unrepliedCount > 0 ? "bg-amber-50 text-[#c69a3f] border-amber-200/80" : "bg-[#e6f2ea] text-[#1f6b45] border-[#1f6b45]/20"}`}>
          <MessageSquare size={20} />
        </div>
      </Card>

      <Card className="p-5 flex items-center justify-between">
        <div>
          <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
            Sentiment pozitiv AI
          </span>
          <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-[#1f6b45] leading-none mt-1.5 tabular-nums">
            {posPct}%
          </div>
          <span className="text-xs text-slate-500 mt-1.5 block">Analiză automată NLP română</span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-[#e6f2ea] text-[#1f6b45] border border-[#1f6b45]/20 flex items-center justify-center shrink-0">
          <Sparkles size={20} />
        </div>
      </Card>
    </div>
  );
}
