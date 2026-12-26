import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Database,
  Download,
  Info,
  Play,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { ApiError, apiFetch } from "../../../lib/api";
import { humanizeError } from "../../../lib/errorMessages";
import type { AiStatsResponse } from "../../../lib/aiInsightsTypes";
import AiQualityStatsCard from "./AiQualityStatsCard";

export interface EvalFailure {
  input: string;
  expected: string;
  got: string;
}

export interface EvalLangStats {
  total: number;
  hit_at_1: number;
  hit_at_k: number;
  mrr: number;
}

export interface EvalSuite {
  id:
    | "rag_retrieval"
    | "dates"
    | "intents"
    | "injection_block"
    | "injection_false_positive"
    | "language"
    | "smart_search"
    | "artifacts"
    | (string & {});
  title: string;
  description: string;
  total: number;
  passed: number;
  accuracy: number;
  ms: number;
  failures: EvalFailure[];
  hit_at_1?: number;
  hit_at_k?: number;
  mrr?: number;
  avg_ms?: number;
  by_lang?: Record<string, EvalLangStats>;
}

export interface StoredEvalVariantAnswers {
  total: number;
  answered: number;
  accuracy: number;
  errors: number;
  avg_ms: number;
}

export interface StoredEvalVariant {
  variant: string;
  hit_at_1: number;
  hit_at_k: number;
  mrr: number;
  avg_ms: number;
  answers: StoredEvalVariantAnswers | null;
}

export interface EvalReportResponse {
  generated_at: string;
  duration_ms: number;
  overall: {
    excludes?: string;
    total: number;
    passed: number;
    accuracy: number;
  };
  suites: EvalSuite[];
  stored_llm_eval: {
    file: string;
    date: string;
    variants: StoredEvalVariant[];
  } | null;
  live_feedback: AiStatsResponse | null;
  note?: string;
}

const HERO_RING_R = 54;
const HERO_RING_C = 2 * Math.PI * HERO_RING_R;

const LANG_LABELS: Readonly<Record<string, string>> = {
  ro: "Română (RO)",
  en: "Engleză (EN)",
  de: "Germană (DE)",
};

function fmtPct(v: number | undefined | null): string {
  if (typeof v !== "number" || Number.isNaN(v)) return "—";
  return `${Math.round(v * 1000) / 10}%`;
}

function fmtDateTimeRo(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("ro-RO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SuiteCard({ suite }: { suite: EvalSuite }) {
  const [openFailures, setOpenFailures] = useState(false);
  const pct = Math.max(0, Math.min(100, Math.round(suite.accuracy * 100)));
  const hasFailures = (suite.failures?.length ?? 0) > 0;

  return (
    <article className="flex flex-col rounded-2xl border border-[#dce7f4] bg-white p-4 sm:p-5 shadow-[0_10px_28px_-22px_rgba(8,28,59,0.2)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="m-0 text-[15px] font-extrabold text-[#0f2950] break-words">
            {suite.title}
          </h3>
          <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-slate-500">
            {suite.description}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[12px] font-extrabold tabular-nums ${
            pct >= 95
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : pct >= 80
                ? "border-[#cce3f9] bg-[#eef6ff] text-[#0284c7]"
                : "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]"
          }`}
        >
          {pct}%
        </span>
      </div>

      {/* Bară de acuratețe */}
      <div className="mt-4">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eef6ff]">
          <div
            style={{ width: `${pct}%` }}
            className={`h-full rounded-full transition-all duration-300 ${
              pct >= 95 ? "bg-emerald-600" : pct >= 80 ? "bg-[#0284c7]" : "bg-[#d9534f]"
            }`}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[12px] font-semibold text-slate-600 tabular-nums">
          <span>
            {suite.passed} / {suite.total} trecute
          </span>
          <span className="text-slate-400">{Math.round(suite.ms)} ms</span>
        </div>
      </div>

      {hasFailures && (
        <div className="mt-3.5 border-t border-[#e5eef8] pt-3">
          <button
            type="button"
            onClick={() => setOpenFailures((prev) => !prev)}
            aria-expanded={openFailures}
            className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[12px] font-bold text-[#a93c34] hover:text-[#0f2950] cursor-pointer"
          >
            <AlertTriangle size={13} />
            <span>Cazuri eșuate ({suite.failures.length})</span>
            <ChevronDown
              size={14}
              className={`transition-transform ${openFailures ? "rotate-180" : ""}`}
            />
          </button>

          {openFailures && (
            <div className="mt-2.5 space-y-2">
              {suite.failures.map((f, idx) => (
                <div
                  key={`${suite.id}-fail-${idx}`}
                  className="rounded-xl border border-[#f3c5bf] bg-[#fff8f7] p-3 text-[12px] space-y-1"
                >
                  <div>
                    <span className="font-bold text-[#0f2950]">Input: </span>
                    <span className="text-slate-700 break-words">{f.input}</span>
                  </div>
                  <div>
                    <span className="font-bold text-emerald-700">Așteptat: </span>
                    <span className="text-slate-700 break-words">{f.expected}</span>
                  </div>
                  <div>
                    <span className="font-bold text-[#a93c34]">Primit: </span>
                    <span className="text-slate-700 break-words">{f.got}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function AiEvalTab() {
  const reduced = Boolean(useReducedMotion());
  const [report, setReport] = useState<EvalReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runNotice, setRunNotice] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<EvalReportResponse>("/api/ai-eval/report")
      .then((data) => {
        if (!active) return;
        setError(null);
        setReport(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(humanizeError(err, "admin").message);
        setReport(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleRetryLoad = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  const handleRunAgain = async () => {
    if (running) return;
    setRunning(true);
    setRunNotice(null);
    setError(null);
    try {
      const data = await apiFetch<EvalReportResponse>("/api/ai-eval/report/run", {
        method: "POST",
      });
      setReport(data);
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 429) {
        setRunNotice(
          "Ai rulat evaluarea recent (limită 3 rulări pe minut). Încearcă din nou peste câteva momente.",
        );
      } else {
        setRunNotice(humanizeError(err, "admin").message);
      }
    } finally {
      setRunning(false);
    }
  };

  const handleDownloadJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const day = (report.generated_at || new Date().toISOString()).slice(0, 10);
    const link = document.createElement("a");
    link.href = url;
    link.download = `evaluare-ai-hotel-radu-${day}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const ragSuite = useMemo(
    () => report?.suites.find((s) => s.id === "rag_retrieval") ?? null,
    [report],
  );

  const otherSuites = useMemo(
    () => (report?.suites ?? []).filter((s) => s.id !== "rag_retrieval"),
    [report],
  );

  const overallPct = report
    ? Math.max(0, Math.min(100, Math.round(report.overall.accuracy * 100)))
    : 0;
  const heroOffset = HERO_RING_C - (overallPct / 100) * HERO_RING_C;

  const variants = report?.stored_llm_eval?.variants ?? [];
  const hasAnswerStats = variants.some((v) => v.answers !== null);

  return (
    <div className="ai-eval-printable space-y-6 w-full min-w-0">
      {/* Header cu butoane de acțiune */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0284c7]">
            Benchmark și verificare automată
          </span>
          <h2 className="m-0 mt-0.5 text-[24px] sm:text-[28px] font-extrabold text-[#0f2950]">
            Evaluare AI
          </h2>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRunAgain()}
            disabled={running || loading}
            className="inline-flex items-center gap-2 rounded-xl border-0 bg-gradient-to-r from-[#081c3b] via-[#133466] to-[#0284c7] px-4 py-2.5 text-[12.5px] font-bold text-white shadow-sm hover:brightness-110 transition cursor-pointer disabled:opacity-60"
          >
            <Play size={13.5} className={running ? "animate-pulse" : ""} />
            <span>{running ? "Se rulează…" : "Rulează din nou"}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer disabled:opacity-50"
          >
            <Download size={14} className="text-[#0284c7]" />
            <span>Descarcă JSON</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={!report}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cce3f9] bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#0f2950] hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer disabled:opacity-50"
          >
            <Printer size={14} className="text-[#0284c7]" />
            <span>Printează</span>
          </button>
        </div>
      </div>

      {runNotice && (
        <div
          role="status"
          className="rounded-2xl border border-[#cce3f9] bg-[#eef6ff] px-4 py-3 text-[13px] font-semibold text-[#0f2950]"
        >
          {runNotice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#f3c5bf] bg-[#fff4f2] p-4 text-[13.5px] font-semibold text-[#a93c34] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRetryLoad}
            className="rounded-lg bg-[#0f2950] px-3 py-1.5 text-[12px] font-bold text-white border-0 cursor-pointer"
          >
            Reîncearcă
          </button>
        </div>
      )}

      {loading && !report ? (
        <div className={`space-y-4 ${reduced ? "" : "animate-pulse"}`} role="status">
          <div className="h-44 rounded-3xl bg-[#eef6ff]" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-36 rounded-2xl bg-[#f5f8fc]" />
            ))}
          </div>
        </div>
      ) : report ? (
        <>
          {/* (a) Hero cu scorul general ca inel mare */}
          <section
            aria-label="Scor general evaluare AI"
            className="rounded-3xl border border-[#cce3f9] bg-gradient-to-br from-[#081c3b] via-[#0f2950] to-[#133466] p-6 sm:p-8 text-white shadow-[0_22px_50px_-26px_rgba(8,28,59,0.55)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                <svg viewBox="0 0 128 128" className="h-32 w-32 -rotate-90" aria-hidden="true">
                  <circle
                    cx="64"
                    cy="64"
                    r={HERO_RING_R}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={HERO_RING_R}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={HERO_RING_C}
                    strokeDashoffset={heroOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[28px] font-extrabold leading-none tabular-nums">
                    {overallPct}%
                  </span>
                  <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-200">
                    Scor global
                  </span>
                </div>
              </div>

              <div className="space-y-2 min-w-0">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/30 bg-white/10 px-3 py-1 text-[11px] font-bold text-sky-100">
                  <ShieldCheck size={13} className="text-sky-300" />
                  <span>Raport automat de calitate și siguranță</span>
                </div>
                <h3 className="m-0 text-[22px] sm:text-[26px] font-extrabold text-white">
                  {report.overall.passed} din {report.overall.total} verificări trecute
                </h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-sky-100/80">
                  <span>Rulat la: {fmtDateTimeRo(report.generated_at)}</span>
                  <span>Durată totală: {Math.round(report.duration_ms)} ms</span>
                  {report.overall.excludes && (
                    <span>Nu include în scorul global: {report.overall.excludes}</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* (b) Grid cu suitele de verificare */}
          <section aria-label="Suite de verificare" className="space-y-3">
            <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
              Suite de verificare ({otherSuites.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {otherSuites.map((suite) => (
                <SuiteCard key={suite.id} suite={suite} />
              ))}
            </div>
          </section>

          {/* (c) Secțiune separată „Căutarea în baza de cunoștințe” */}
          {(ragSuite || variants.length > 0) && (
            <section
              aria-label="Căutarea în baza de cunoștințe"
              className="rounded-2xl border border-[#dce7f4] bg-white p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300">
                    <Database size={17} />
                  </span>
                  <div>
                    <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                      Căutarea în baza de cunoștințe
                    </h3>
                    <p className="m-0 text-[12.5px] text-slate-500">
                      Comparație retrieval (lexical vs. hibrid cu embeddings) și metrici live pe limbi.
                    </p>
                  </div>
                </div>
                {report.stored_llm_eval?.date && (
                  <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-3 py-1 text-[11.5px] font-bold text-[#0f2950]">
                    Evaluare salvată: {report.stored_llm_eval.date}
                  </span>
                )}
              </div>

              {/* Grafic cu bare grupate pentru variantele din stored_llm_eval */}
              {variants.length > 0 && (
                <div className="rounded-2xl border border-[#e3edf8] bg-[#f8fbff] p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="m-0 text-[14px] font-extrabold text-[#0f2950]">
                      Comparație variante (Hit@1, Hit@5, MRR)
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11.5px] font-bold">
                      {variants.map((v, idx) => (
                        <span key={v.variant} className="inline-flex items-center gap-1.5 text-[#0f2950]">
                          <span
                            className={`h-2.5 w-2.5 rounded-sm ${
                              idx === 0 ? "bg-[#0f2950]" : "bg-[#0284c7]"
                            }`}
                          />
                          {v.variant}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(
                      [
                        { key: "hit_at_1", label: "Hit@1" },
                        { key: "hit_at_k", label: "Hit@5" },
                        { key: "mrr", label: "MRR" },
                      ] as const
                    ).map((metric) => (
                      <div
                        key={metric.key}
                        className="rounded-xl border border-[#e3edf8] bg-white p-3.5 space-y-2.5"
                      >
                        <span className="block text-[12px] font-extrabold uppercase tracking-wider text-[#133466]">
                          {metric.label}
                        </span>
                        <div className="space-y-2">
                          {variants.map((v, idx) => {
                            const val = v[metric.key];
                            const pct = Math.max(0, Math.min(100, Math.round(val * 100)));
                            return (
                              <div key={`${metric.key}-${v.variant}`} className="space-y-1">
                                <div className="flex items-center justify-between gap-2 text-[12px]">
                                  <span className="truncate font-semibold text-slate-600">
                                    {v.variant}
                                  </span>
                                  <span className="font-extrabold text-[#0f2950] tabular-nums">
                                    {fmtPct(val)}
                                  </span>
                                </div>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#eef6ff]">
                                  <div
                                    style={{ width: `${pct}%` }}
                                    className={`h-full rounded-full ${
                                      idx === 0 ? "bg-[#0f2950]" : "bg-[#0284c7]"
                                    }`}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tabel rezumat latență & răspunsuri generate */}
                  {hasAnswerStats && (
                    <div className="overflow-x-auto rounded-xl border border-[#e3edf8] bg-white">
                      <table className="w-full border-collapse text-left text-[12.5px]">
                        <thead>
                          <tr className="border-b border-[#e3edf8] bg-[#f5f8fc] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="px-3.5 py-2.5">Variantă</th>
                            <th className="px-3.5 py-2.5 text-right">Latență retrieval</th>
                            <th className="px-3.5 py-2.5 text-right">Acuratețe răspunsuri</th>
                            <th className="px-3.5 py-2.5 text-right">Răspunse</th>
                            <th className="px-3.5 py-2.5 text-right">Erori API</th>
                            <th className="px-3.5 py-2.5 text-right">Latență medie răspuns</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 tabular-nums">
                          {variants.map((v) => (
                            <tr key={`ans-${v.variant}`}>
                              <td className="px-3.5 py-2.5 font-bold text-[#0f2950]">
                                {v.variant}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-slate-600">
                                {Math.round(v.avg_ms)} ms
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-extrabold text-[#0284c7]">
                                {v.answers ? fmtPct(v.answers.accuracy) : "—"}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-slate-600">
                                {v.answers ? `${v.answers.answered} / ${v.answers.total}` : "—"}
                              </td>
                              <td
                                className={`px-3.5 py-2.5 text-right font-bold ${
                                  v.answers && v.answers.errors > 0
                                    ? "text-[#a93c34]"
                                    : "text-emerald-700"
                                }`}
                              >
                                {v.answers ? v.answers.errors : "—"}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-slate-600">
                                {v.answers ? `${Math.round(v.answers.avg_ms)} ms` : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Metrici live rag_retrieval + defalcare pe limbi */}
              {ragSuite && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-xl border border-[#e3edf8] bg-[#f5f8fc] p-3.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Live Hit@1
                      </span>
                      <span className="mt-1 block text-[20px] font-extrabold text-[#0f2950] tabular-nums">
                        {fmtPct(ragSuite.hit_at_1)}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#e3edf8] bg-[#f5f8fc] p-3.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Live Hit@5
                      </span>
                      <span className="mt-1 block text-[20px] font-extrabold text-[#0284c7] tabular-nums">
                        {fmtPct(ragSuite.hit_at_k)}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#e3edf8] bg-[#f5f8fc] p-3.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Live MRR
                      </span>
                      <span className="mt-1 block text-[20px] font-extrabold text-[#0f2950] tabular-nums">
                        {fmtPct(ragSuite.mrr)}
                      </span>
                    </div>
                    <div className="rounded-xl border border-[#e3edf8] bg-[#f5f8fc] p-3.5">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Latență medie
                      </span>
                      <span className="mt-1 block text-[20px] font-extrabold text-[#0f2950] tabular-nums">
                        {ragSuite.avg_ms != null ? `${Math.round(ragSuite.avg_ms)} ms` : `${Math.round(ragSuite.ms)} ms`}
                      </span>
                    </div>
                  </div>

                  {ragSuite.by_lang && Object.keys(ragSuite.by_lang).length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-[#e3edf8]">
                      <table className="w-full border-collapse text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-[#e3edf8] bg-[#f5f8fc] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="px-3.5 py-2.5">Limbă</th>
                            <th className="px-3.5 py-2.5 text-right">Întrebări</th>
                            <th className="px-3.5 py-2.5 text-right">Hit@1</th>
                            <th className="px-3.5 py-2.5 text-right">Hit@5</th>
                            <th className="px-3.5 py-2.5 text-right">MRR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 tabular-nums">
                          {Object.entries(ragSuite.by_lang).map(([lang, row]) => (
                            <tr key={lang} className="hover:bg-[#f8fbff]">
                              <td className="px-3.5 py-2.5 font-bold text-[#0f2950]">
                                {LANG_LABELS[lang] ?? lang.toUpperCase()}
                              </td>
                              <td className="px-3.5 py-2.5 text-right text-slate-600">
                                {row.total}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-semibold text-[#0f2950]">
                                {fmtPct(row.hit_at_1)}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-semibold text-[#0284c7]">
                                {fmtPct(row.hit_at_k)}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-bold text-[#0f2950]">
                                {fmtPct(row.mrr)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Notă metodologică despre dimensiunea setului (60 întrebări) */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#cce3f9] bg-[#eef6ff]/65 px-4 py-3 text-[12.5px] text-[#133466]">
                <Info size={16} className="mt-0.5 shrink-0 text-[#0284c7]" />
                <span>
                  Notă metodologică: setul de evaluare pentru căutarea în baza de cunoștințe are{" "}
                  <strong>60 de întrebări și este un set mic</strong> — cifrele sunt orientative
                  pentru compararea variantelor, nu un benchmark exhaustiv.
                </span>
              </div>
            </section>
          )}

          {/* (d) Calitatea observațiilor AI din live_feedback */}
          {report.live_feedback && (
            <AiQualityStatsCard
              stats={report.live_feedback}
              title="Calitatea observațiilor AI"
              subtitle="Feedback live al echipei asupra observațiilor generate automat."
            />
          )}

          {/* (e) Notă finală din raport */}
          {report.note && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#dce7f4] bg-[#f5f8fc] px-4 py-3.5 text-[12.5px] text-slate-600">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[#0284c7]" />
              <p className="m-0 leading-relaxed">{report.note}</p>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
