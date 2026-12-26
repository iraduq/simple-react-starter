import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { aiSectionLabel, type AiStatsResponse } from "../../../lib/aiInsightsTypes";
import { isValidStatsResponse } from "../../../lib/useAiInsights";

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface AiQualityStatsCardProps {
  /** Dacă este furnizat direct (ex. din live_feedback în Evaluare AI), nu mai face request separat. */
  stats?: AiStatsResponse | null;
  title?: string;
  subtitle?: string;
}

export default function AiQualityStatsCard({
  stats: externalStats,
  title = "Calitatea sugestiilor AI",
  subtitle = "Cum evaluează echipa observațiile și recomandările automate.",
}: AiQualityStatsCardProps = {}) {
  const [fetchedStats, setFetchedStats] = useState<AiStatsResponse | null>(null);

  useEffect(() => {
    if (externalStats !== undefined) return;
    let active = true;
    apiFetch<unknown>("/api/ai-insights/stats")
      .then((res) => {
        if (!active) return;
        if (isValidStatsResponse(res)) {
          setFetchedStats(res);
        }
      })
      .catch(() => {
        if (active) setFetchedStats(null);
      });
    return () => {
      active = false;
    };
  }, [externalStats]);

  const stats = externalStats !== undefined ? externalStats : fetchedStats;

  if (!stats) return null;

  const acceptancePct = Math.max(
    0,
    Math.min(100, Math.round(stats.acceptance_rate * 100)),
  );
  const strokeOffset =
    RING_CIRCUMFERENCE - (acceptancePct / 100) * RING_CIRCUMFERENCE;
  const sectionRows = Object.entries(stats.by_section);

  return (
    <section
      role="region"
      aria-label="Calitatea sugestiilor AI"
      className="mt-6 w-full min-w-0 rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-6 shadow-[0_10px_28px_-20px_rgba(15,41,80,0.18)]"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f2950] to-[#0284c7] text-white"
          aria-hidden="true"
        >
          <Sparkles size={16} />
        </span>
        <div>
          <h3 className="m-0 text-[16px] font-bold text-[#0f2950]">
            {title}
          </h3>
          <p className="m-0 text-[12.5px] text-slate-500">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-5 items-center">
        {/* Acceptance ring */}
        <div className="flex items-center gap-4 rounded-2xl border border-sky-100 bg-[#f6faff] p-4">
          <div className="relative h-24 w-24 shrink-0">
            <svg
              className="h-24 w-24 -rotate-90"
              viewBox="0 0 96 96"
              aria-hidden="true"
            >
              <circle
                cx="48"
                cy="48"
                r={RING_RADIUS}
                fill="none"
                stroke="#dbeafe"
                strokeWidth="9"
              />
              <circle
                cx="48"
                cy="48"
                r={RING_RADIUS}
                fill="none"
                stroke="#0284c7"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[20px] font-extrabold text-[#0f2950] tabular-nums">
                {acceptancePct}%
              </span>
            </div>
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0284c7]">
              Rată de acceptare
            </span>
            <span className="mt-0.5 block text-[13px] font-semibold text-slate-600">
              Din {stats.total} evaluări înregistrate
            </span>
          </div>
        </div>

        {/* Summary KPI grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/75 p-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total
            </span>
            <span className="mt-1 block text-[20px] font-extrabold text-[#0f2950] tabular-nums">
              {stats.total}
            </span>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              Utile
            </span>
            <span className="mt-1 block text-[20px] font-extrabold text-emerald-800 tabular-nums">
              {stats.useful}
            </span>
          </div>
          <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-rose-700">
              Nerelevante
            </span>
            <span className="mt-1 block text-[20px] font-extrabold text-rose-800 tabular-nums">
              {stats.not_relevant}
            </span>
          </div>
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Amânate
            </span>
            <span className="mt-1 block text-[20px] font-extrabold text-amber-900 tabular-nums">
              {stats.snoozed}
            </span>
          </div>
        </div>
      </div>

      {/* Section breakdown table */}
      {sectionRows.length > 0 && (
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200/85">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3.5 py-2.5">Secțiune</th>
                <th className="px-3.5 py-2.5 text-right">Total</th>
                <th className="px-3.5 py-2.5 text-right">Utile</th>
                <th className="px-3.5 py-2.5 text-right">Nerelevante</th>
                <th className="px-3.5 py-2.5 text-right">Acceptare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sectionRows.map(([sec, row]) => {
                const decided = row.useful + row.not_relevant;
                const rate = decided > 0 ? Math.round((row.useful / decided) * 100) : 0;
                return (
                  <tr key={sec} className="hover:bg-[#f8fbff]">
                    <td className="px-3.5 py-2.5 font-semibold text-[#0f2950]">
                      {aiSectionLabel(sec)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums text-slate-600">
                      {row.total}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums font-semibold text-emerald-700">
                      {row.useful}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums text-rose-700">
                      {row.not_relevant}
                    </td>
                    <td className="px-3.5 py-2.5 text-right tabular-nums font-bold text-[#0369a1]">
                      {rate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
