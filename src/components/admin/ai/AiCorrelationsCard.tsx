import { useEffect, useState } from "react";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import {
  aiSectionLabel,
  resolveTabForAiSection,
  type AiCorrelation,
  type AiInsightSeverity,
} from "../../../lib/aiInsightsTypes";
import { isValidCorrelationsResponse } from "../../../lib/useAiInsights";

interface AiCorrelationsCardProps {
  onNavigate: (tab: string, query?: string) => void;
  /** Dacă sunt furnizate direct (ex. din /api/ai-insights/thinking), nu mai face request separat. */
  items?: AiCorrelation[];
}

const SEVERITY_BADGE: Readonly<Record<AiInsightSeverity, string>> = {
  critical: "border-rose-200 bg-rose-50 text-rose-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  opportunity: "border-emerald-200 bg-emerald-50 text-emerald-700",
  info: "border-sky-200 bg-sky-50 text-[#0369a1]",
};

export default function AiCorrelationsCard({
  onNavigate,
  items: externalItems,
}: AiCorrelationsCardProps) {
  const [fetchedItems, setFetchedItems] = useState<AiCorrelation[]>([]);

  useEffect(() => {
    if (externalItems !== undefined) return;
    let active = true;
    apiFetch<unknown>("/api/ai-insights/correlations")
      .then((res) => {
        if (!active) return;
        if (isValidCorrelationsResponse(res)) {
          setFetchedItems(res);
        }
      })
      .catch(() => {
        if (active) setFetchedItems([]);
      });
    return () => {
      active = false;
    };
  }, [externalItems]);

  const items = externalItems !== undefined ? externalItems : fetchedItems;

  if (items.length === 0) return null;

  return (
    <section
      role="region"
      aria-label="Corelații detectate de AI"
      className="mb-6 w-full min-w-0 rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 shadow-[0_10px_28px_-20px_rgba(15,41,80,0.18)]"
    >
      <div className="flex items-center gap-2.5 mb-3.5">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600"
          aria-hidden="true"
        >
          <GitBranch size={16} />
        </span>
        <div>
          <h3 className="m-0 text-[15px] font-bold text-[#0f2950]">
            Corelații între secțiuni
          </h3>
          <p className="m-0 text-[12px] text-slate-500">
            Legături identificate automat între observații din zone diferite ale hotelului.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((corr) => (
          <div
            key={corr.id}
            className="rounded-xl border border-slate-200/85 bg-[#f8fbff] p-3.5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="m-0 text-[14px] font-bold text-[#0f2950] break-words">
                {corr.title}
              </h4>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${
                  SEVERITY_BADGE[corr.severity] ?? SEVERITY_BADGE.info
                }`}
              >
                {corr.severity === "critical"
                  ? "Critic"
                  : corr.severity === "warning"
                    ? "Atenție"
                    : corr.severity === "opportunity"
                      ? "Oportunitate"
                      : "Informare"}
              </span>
            </div>

            <p className="m-0 text-[13px] leading-relaxed text-slate-600 break-words">
              {corr.message}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {corr.sections.map((sec) => {
                const label = aiSectionLabel(sec);
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onNavigate(resolveTabForAiSection(sec))}
                    aria-label={`Deschide secțiunea ${label}`}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-200/90 bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-50 transition cursor-pointer"
                  >
                    <span>{label}</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
