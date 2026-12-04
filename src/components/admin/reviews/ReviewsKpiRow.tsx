import React from "react";
import { AlertTriangle, MessageSquare, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Card } from "../ui";
import { formatScore, type ReviewFilterMode } from "./reviewTypes";

export default function ReviewsKpiRow({
  overallScore,
  totalCount,
  unrepliedCount,
  posPct,
  negativeCount,
  activeFilter,
  onSelectFilter,
}: {
  overallScore: number;
  totalCount: number;
  unrepliedCount: number;
  posPct: number;
  negativeCount: number;
  activeFilter: ReviewFilterMode;
  onSelectFilter: (mode: ReviewFilterMode) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Card className="relative overflow-hidden">
        <div className="h-1 w-full bg-[#c69a3f]" />
        <div className="p-5 flex items-start justify-between gap-3">
          <div>
            <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              Scor general
            </span>
            <div className="flex items-baseline gap-1.5 mt-2">
              <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-[#c69a3f] leading-none tabular-nums">
                {formatScore(overallScore)}
              </span>
              <span className="text-[13px] font-bold text-slate-400">/ 5.0</span>
            </div>
            <div className="flex items-center gap-0.5 mt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={13}
                  className={i < Math.round(overallScore) ? "fill-amber-400 text-amber-400" : "text-slate-200"}
                />
              ))}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-[#c69a3f] flex items-center justify-center shrink-0">
            <Star size={18} className="fill-amber-400 text-amber-500" />
          </div>
        </div>
      </Card>

      <button
        type="button"
        onClick={() => onSelectFilter("all")}
        className="text-left cursor-pointer group"
      >
        <Card className={`relative overflow-hidden transition-all h-full ${activeFilter === "all" ? "border-[#0d2c5c]/50 ring-4 ring-[#0d2c5c]/8" : "hover:border-slate-300"}`}>
          <div className="h-1 w-full bg-[#0d2c5c]" />
          <div className="p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                Recenzii verificate
              </span>
              <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-[#0d2c5c] leading-none mt-2 tabular-nums">
                {totalCount}
              </div>
              <span className="text-xs text-slate-500 mt-2 block">Sejururi confirmate (#BK)</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/70 text-[#0d2c5c] flex items-center justify-center shrink-0">
              <ShieldCheck size={18} />
            </div>
          </div>
        </Card>
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter(activeFilter === "unreplied" ? "all" : "unreplied")}
        className="text-left cursor-pointer group"
      >
        <Card className={`relative overflow-hidden transition-all h-full ${activeFilter === "unreplied" ? "border-amber-400/80 ring-4 ring-amber-500/10" : "hover:border-slate-300"}`}>
          <div className={`h-1 w-full ${unrepliedCount > 0 ? "bg-amber-500" : "bg-[#1f6b45]"}`} />
          <div className="p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                Necesită răspuns
              </span>
              <div className={`!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold leading-none mt-2 tabular-nums ${unrepliedCount > 0 ? "text-[#c69a3f]" : "text-[#1f6b45]"}`}>
                {unrepliedCount}
              </div>
              <span className="text-xs text-slate-500 mt-2 inline-flex items-center gap-1.5">
                {unrepliedCount > 0 ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c69a3f] animate-pulse" />
                    Așteaptă răspuns oficial
                  </>
                ) : (
                  "Toate recenziile au răspuns"
                )}
              </span>
            </div>
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${unrepliedCount > 0 ? "bg-amber-50 border-amber-200/80 text-[#c69a3f]" : "bg-[#e6f2ea] border-[#1f6b45]/20 text-[#1f6b45]"}`}>
              <MessageSquare size={18} />
            </div>
          </div>
        </Card>
      </button>

      <button
        type="button"
        onClick={() => onSelectFilter(activeFilter === "negative" ? "all" : "negative")}
        className="text-left cursor-pointer group"
      >
        <Card className={`relative overflow-hidden transition-all h-full ${activeFilter === "negative" ? "border-rose-400/80 ring-4 ring-rose-500/10" : "hover:border-slate-300"}`}>
          <div className="h-1 w-full bg-[#1f6b45]" />
          <div className="p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                Sentiment pozitiv AI
              </span>
              <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[30px] font-extrabold text-[#1f6b45] leading-none mt-2 tabular-nums">
                {posPct}%
              </div>
              <span className="text-xs mt-2 inline-flex items-center gap-1.5 text-slate-500">
                {negativeCount > 0 ? (
                  <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                    <AlertTriangle size={11} /> {negativeCount} reclamații de analizat
                  </span>
                ) : (
                  "Analiză automată NLP română"
                )}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#e6f2ea] border border-[#1f6b45]/20 text-[#1f6b45] flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </div>
          </div>
        </Card>
      </button>
    </div>
  );
}
