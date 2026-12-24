import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useAiInsights } from "../../../lib/useAiInsights";
import type { AiInsightSeverity } from "../../../lib/aiInsightsTypes";
import AiInsightItem from "./AiInsightItem";

export interface AiStripProps {
  section: string;
  currentTab?: string;
  onNavigate: (tab: string, query?: string) => void;
}

const SEVERITY_BADGE_META: ReadonlyArray<{
  key: AiInsightSeverity;
  label: string;
  cls: string;
  dot: string;
}> = [
  {
    key: "critical",
    label: "critice",
    cls: "border-rose-200 bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
  },
  {
    key: "warning",
    label: "atenție",
    cls: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  {
    key: "opportunity",
    label: "oportunități",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  {
    key: "info",
    label: "informări",
    cls: "border-sky-200 bg-sky-50 text-[#0369a1]",
    dot: "bg-[#0284c7]",
  },
];

const INITIAL_VISIBLE_LIMIT = 3;

export default function AiStrip({ section, currentTab, onNavigate }: AiStripProps) {
  const reducedMotion = useReducedMotion();
  const {
    status,
    summary,
    insights,
    severityCounts,
    undoEntry,
    submitFeedback,
    undoFeedback,
    refresh,
  } = useAiInsights(section);

  const [expanded, setExpanded] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (status === "hidden") return null;

  if (status === "loading") {
    return (
      <section
        role="region"
        aria-label="Observații AI"
        aria-busy="true"
        className="mb-5 w-full min-w-0 rounded-2xl border border-[#dce6f2] bg-white/90 px-4 py-3 shadow-[0_6px_18px_-14px_rgba(15,41,80,0.16)]"
      >
        <div className="flex items-center gap-3 animate-pulse">
          <div className="h-8 w-8 shrink-0 rounded-xl bg-sky-100" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-44 max-w-[65%] rounded-full bg-slate-200" />
            <div className="h-2.5 w-28 max-w-[40%] rounded-full bg-slate-100" />
          </div>
        </div>
      </section>
    );
  }

  // Stare goală (fără observații active și fără banner de anulare)
  if (insights.length === 0 && !undoEntry) {
    return (
      <section
        role="region"
        aria-label="Observații AI"
        aria-live="polite"
        className="mb-5 w-full min-w-0 rounded-2xl border border-emerald-200/75 bg-gradient-to-r from-emerald-50/65 via-white to-white px-4 py-2.5 shadow-[0_6px_18px_-16px_rgba(15,41,80,0.12)]"
      >
        <div className="flex items-center gap-2.5 text-[13px] font-semibold text-emerald-800">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Totul în regulă aici</span>
        </div>
      </section>
    );
  }

  const handleItemNavigate = (targetTab: string, query?: string) => {
    setExpanded(false);
    onNavigate(targetTab, query);
  };

  const displayedInsights = showAll
    ? insights
    : insights.slice(0, INITIAL_VISIBLE_LIMIT);
  const remainingCount = Math.max(0, insights.length - displayedInsights.length);

  return (
    <section
      role="region"
      aria-label="Observații AI"
      aria-live="polite"
      className="mb-5 w-full min-w-0 overflow-hidden rounded-2xl border border-[#cfe0f5] bg-gradient-to-r from-[#f3f9ff] via-white to-[#f6faff] shadow-[0_10px_28px_-20px_rgba(15,41,80,0.22)]"
    >
      {/* Compact bar */}
      {insights.length > 0 && (
        <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white shadow-xs"
              aria-hidden="true"
            >
              <Sparkles size={16} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0284c7]">
                  AI observă
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SEVERITY_BADGE_META.map((meta) => {
                    const count = severityCounts[meta.key];
                    if (count <= 0) return null;
                    return (
                      <span
                        key={meta.key}
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold tabular-nums ${meta.cls}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${meta.dot}`}
                          aria-hidden="true"
                        />
                        <span>
                          {count} {meta.label}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
              <p className="mt-0.5 mb-0 text-[13.5px] font-semibold text-[#0f2950] leading-snug break-words">
                {summary ||
                  `${insights.length} ${insights.length === 1 ? "observație necesită" : "observații necesită"} atenția ta.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={expanded}
            aria-label={expanded ? "Restrânge observațiile AI" : "Extinde observațiile AI"}
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sky-200/90 bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-sky-50/70 transition cursor-pointer"
          >
            <span>{expanded ? "Restrânge" : "Vezi observațiile"}</span>
            {expanded ? (
              <ChevronUp size={15} aria-hidden="true" />
            ) : (
              <ChevronDown size={15} aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {/* Undo feedback bar (5 seconds) */}
      {undoEntry && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-sky-100 bg-sky-50/75 px-4 py-2.5 text-[12.5px] text-[#0f2950] sm:px-5"
        >
          <span className="font-medium break-words">
            Am înregistrat feedback-ul pentru{" "}
            <strong className="font-bold">„{undoEntry.insight.title}”</strong>.
          </span>
          <button
            type="button"
            onClick={undoFeedback}
            aria-label="Anulează feedback-ul și readu observația"
            className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-white px-3 py-1.5 text-[12px] font-bold text-[#0369a1] hover:bg-sky-100/70 transition cursor-pointer"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Anulează</span>
          </button>
        </div>
      )}

      {/* Expanded insights list */}
      <AnimatePresence initial={false}>
        {expanded && insights.length > 0 && (
          <motion.div
            key="ai-strip-body"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#e2ecf7] bg-[#f8fbff]/75"
          >
            <div className="space-y-3 p-3.5 sm:p-5">
              {displayedInsights.map((insight) => (
                <AiInsightItem
                  key={insight.id}
                  insight={insight}
                  currentTab={currentTab}
                  onNavigate={handleItemNavigate}
                  onFeedback={submitFeedback}
                  onActionConfirmed={() => void refresh()}
                />
              ))}

              {insights.length > INITIAL_VISIBLE_LIMIT && (
                <div className="flex justify-center pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[12.5px] font-bold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/60 transition cursor-pointer"
                  >
                    {showAll ? (
                      <>
                        <ChevronUp size={14} aria-hidden="true" />
                        <span>Arată mai puține</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown size={14} aria-hidden="true" />
                        <span>Vezi încă {remainingCount}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
