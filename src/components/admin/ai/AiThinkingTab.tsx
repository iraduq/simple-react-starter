import { useCallback, useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  Filter,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { ApiError, apiFetch } from "../../../lib/api";
import { humanizeError } from "../../../lib/errorMessages";
import {
  aiSectionLabel,
  type AiCorrelation,
  type AiFeedbackVerdict,
  type AiInsightSeverity,
  type AiStatsResponse,
} from "../../../lib/aiInsightsTypes";
import AiCorrelationsCard from "./AiCorrelationsCard";
import SmartSearchNluInspector from "./SmartSearchNluInspector";

export interface ThinkingScore {
  impact: number;
  urgency: number;
  impact_points: number;
  urgency_points: number;
  base: number;
  useful: number;
  rejected: number;
  factor: number;
  score: number;
}

export type ThinkingDecision =
  | { state: "shown"; rank: number }
  | {
      state: "hidden";
      reason?: string;
      verdict?: "not_relevant" | "snooze" | string;
      until?: string | null;
    }
  | { state: "cutoff"; reason?: string };

export interface ThinkingCandidate {
  id: string;
  kind_key: string;
  title: string;
  message: string;
  severity: AiInsightSeverity;
  confidence: number;
  detector: string;
  score: ThinkingScore;
  decision: ThinkingDecision;
  tags: string[];
  evidence: Array<{ label: string; value: string }>;
  actions: string[];
}

export interface ThinkingSection {
  section: string;
  shown: number;
  hidden: number;
  cutoff: number;
  candidates: ThinkingCandidate[];
}

export interface ThinkingDetector {
  name: string;
  section: string;
  found: number;
  ms: number;
  error: string | null;
}

export interface ThinkingLearningRow {
  kind_key: string;
  useful: number;
  rejected: number;
  factor: number;
}

export interface ThinkingFeedbackRow {
  insight_id: string;
  verdict: AiFeedbackVerdict | string;
  by: string;
  at: string;
}

export interface ThinkingResponse {
  generated_at: string;
  methodology: {
    formula?: string;
    impact?: string;
    urgency?: string;
    learning?: string;
    visibility?: string;
    grounding?: string;
  };
  sections: ThinkingSection[];
  detectors: ThinkingDetector[];
  learning: ThinkingLearningRow[];
  recent_feedback: ThinkingFeedbackRow[];
  stats: AiStatsResponse;
  correlations: AiCorrelation[];
}

const SEVERITY_META: Readonly<
  Record<AiInsightSeverity, { label: string; cls: string }>
> = {
  critical: {
    label: "Critic",
    cls: "border-[#f3c5bf] bg-[#fff4f2] text-[#a93c34]",
  },
  warning: {
    label: "Atenție",
    cls: "border-sky-300 bg-[#eef6ff] text-[#0f2950]",
  },
  opportunity: {
    label: "Oportunitate",
    cls: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  info: {
    label: "Informare",
    cls: "border-[#cce3f9] bg-[#f5f8fc] text-[#0284c7]",
  },
};

const METHODOLOGY_LABELS: ReadonlyArray<{
  key: keyof ThinkingResponse["methodology"];
  label: string;
}> = [
  { key: "formula", label: "Formula de scor" },
  { key: "impact", label: "Impact" },
  { key: "urgency", label: "Urgență" },
  { key: "learning", label: "Învățare din feedback" },
  { key: "visibility", label: "Vizibilitate și limită" },
  { key: "grounding", label: "Ancorare în date reale" },
];

function formatDateTimeRo(iso: string | null | undefined): string {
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

function verdictLabelRo(verdict: string): string {
  if (verdict === "useful") return "Util";
  if (verdict === "not_relevant") return "Nu e relevant";
  if (verdict === "snooze") return "Amânat";
  return verdict;
}

function DecisionBadge({ decision }: { decision: ThinkingDecision }) {
  if (decision.state === "shown") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
        <Eye size={11.5} />
        <span>Afișată #{decision.rank}</span>
      </span>
    );
  }
  if (decision.state === "hidden") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#f3c5bf] bg-[#fff4f2] px-2.5 py-0.5 text-[11px] font-bold text-[#a93c34]">
        <EyeOff size={11.5} />
        <span>
          {decision.until
            ? `Ascunsă până la ${formatDateTimeRo(decision.until)}`
            : "Ascunsă"}
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
      <span>Sub limită</span>
    </span>
  );
}

function ScoreSegmentedBar({ score }: { score: ThinkingScore }) {
  const totalBase = Math.max(score.impact_points + score.urgency_points, 1);
  const impactWidth = Math.min(100, Math.round((score.impact_points / totalBase) * 100));
  const urgencyWidth = Math.max(0, 100 - impactWidth);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] tabular-nums">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f2950]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#0f2950]" />
            Impact: {score.impact_points.toFixed(1)} pct
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0284c7]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#0284c7]" />
            Urgență: {score.urgency_points.toFixed(1)} pct
          </span>
          <span className="text-slate-500">
            Bază: <strong className="text-[#0f2950]">{score.base}</strong>
          </span>
          <span className="text-slate-500">
            × Factor: <strong className="text-[#0284c7]">{score.factor.toFixed(2)}</strong>
          </span>
        </div>
        <span className="rounded-lg bg-[#081c3b] px-2.5 py-0.5 text-[12.5px] font-extrabold text-white">
          Scor final: {score.score}
        </span>
      </div>

      <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#e6eff9]">
        <div
          style={{ width: `${impactWidth}%` }}
          className="h-full bg-[#0f2950] transition-all duration-300"
          title={`Impact: ${score.impact_points.toFixed(1)}`}
        />
        <div
          style={{ width: `${urgencyWidth}%` }}
          className="h-full bg-[#0284c7] transition-all duration-300"
          title={`Urgență: ${score.urgency_points.toFixed(1)}`}
        />
      </div>
    </div>
  );
}

interface AiThinkingTabProps {
  onNavigate: (tab: string, query?: string) => void;
}

export default function AiThinkingTab({ onNavigate }: AiThinkingTabProps) {
  const reduced = Boolean(useReducedMotion());
  const [data, setData] = useState<ThinkingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [onlyHidden, setOnlyHidden] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    apiFetch<ThinkingResponse>("/api/ai-insights/thinking")
      .then((res) => {
        if (!active) return;
        setError(null);
        setForbidden(false);
        setData(res);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 403) {
          setForbidden(true);
        } else {
          setError(humanizeError(err, "admin").message);
        }
        setData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setForbidden(false);
    setReloadTick((t) => t + 1);
  }, []);

  const allCandidates = useMemo(() => {
    if (!data) return [];
    return data.sections.flatMap((sec) =>
      sec.candidates.map((c) => ({ ...c, _section: sec.section })),
    );
  }, [data]);

  const activeCandidate = useMemo(() => {
    if (allCandidates.length === 0) return null;
    return (
      allCandidates.find((c) => c.id === selectedCandidateId) ?? allCandidates[0]
    );
  }, [allCandidates, selectedCandidateId]);

  const summary = useMemo(() => {
    if (!data) {
      return { total: 0, shown: 0, hidden: 0, cutoff: 0, detectorErrors: 0, acceptancePct: 0 };
    }
    let total = 0;
    let shown = 0;
    let hidden = 0;
    let cutoff = 0;
    for (const s of data.sections) {
      total += s.candidates.length;
      shown += s.shown;
      hidden += s.hidden;
      cutoff += s.cutoff;
    }
    const detectorErrors = data.detectors.filter((d) => Boolean(d.error)).length;
    const acceptancePct = Math.round((data.stats?.acceptance_rate ?? 0) * 100);
    return { total, shown, hidden, cutoff, detectorErrors, acceptancePct };
  }, [data]);

  const filteredSections = useMemo(() => {
    if (!data) return [];
    return data.sections
      .filter((s) => sectionFilter === "all" || s.section === sectionFilter)
      .map((s) => ({
        ...s,
        candidates: s.candidates.filter((c) => {
          if (severityFilter !== "all" && c.severity !== severityFilter) return false;
          if (onlyHidden && c.decision.state !== "hidden") return false;
          return true;
        }),
      }))
      .filter((s) => s.candidates.length > 0);
  }, [data, sectionFilter, severityFilter, onlyHidden]);

  const maxDetectorMs = useMemo(() => {
    if (!data || data.detectors.length === 0) return 1;
    return Math.max(...data.detectors.map((d) => d.ms || 0), 1);
  }, [data]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (forbidden) {
    return (
      <section className="rounded-2xl border border-[#cce3f9] bg-[#f5f8fc] p-6 text-center">
        <ShieldAlert size={28} className="mx-auto text-[#0f2950]" />
        <h2 className="m-0 mt-3 text-[18px] font-extrabold text-[#0f2950]">
          Acces rezervat conducerii
        </h2>
        <p className="m-0 mt-1 text-[13.5px] text-slate-600">
          Secțiunea „Cum gândește AI-ul” este disponibilă doar pentru administrator, proprietar și manager.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0284c7]">
            Transparență decizională AI
          </span>
          <h2 className="m-0 mt-0.5 text-[24px] sm:text-[28px] font-extrabold text-[#0f2950]">
            Cum gândește AI-ul
          </h2>
          {data?.generated_at && (
            <p className="m-0 mt-1 text-[12.5px] text-slate-500">
              Ultima analiză: {formatDateTimeRo(data.generated_at)}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#cce3f9] bg-white px-4 py-2.5 text-[13px] font-bold text-[#0f2950] shadow-2xs hover:border-[#0284c7] hover:bg-[#eef6ff] transition cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Actualizează</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-[#f3c5bf] bg-[#fff4f2] p-4 text-[13.5px] font-semibold text-[#a93c34] flex flex-wrap items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-lg bg-[#0f2950] px-3 py-1.5 text-[12px] font-bold text-white border-0 cursor-pointer"
          >
            Reîncearcă
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className={`space-y-4 ${reduced ? "" : "animate-pulse"}`} role="status">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-[#eef6ff]" />
            ))}
          </div>
          <div className="h-52 rounded-2xl bg-[#f5f8fc]" />
          <div className="h-64 rounded-2xl bg-[#f5f8fc]" />
        </div>
      ) : data ? (
        <>
          {/* (a) Rezumat KPI */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-[#dce7f4] bg-white p-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Observații candidate
              </span>
              <span className="mt-1 block text-[26px] font-extrabold text-[#081c3b] tabular-nums">
                {summary.total}
              </span>
              <span className="text-[11.5px] text-slate-500">
                din {data.sections.length} secțiuni
              </span>
            </div>

            <div className="rounded-2xl border border-[#dce7f4] bg-white p-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Afișate / Ascunse
              </span>
              <div className="mt-1 flex items-baseline gap-2 tabular-nums">
                <span className="text-[26px] font-extrabold text-[#0284c7]">
                  {summary.shown}
                </span>
                <span className="text-[14px] font-bold text-slate-400">
                  / {summary.hidden} ascunse
                </span>
              </div>
              <span className="text-[11.5px] text-slate-500">
                {summary.cutoff} sub limită
              </span>
            </div>

            <div className="rounded-2xl border border-[#cce3f9] bg-[#eef6ff]/60 p-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0284c7]">
                Rată de acceptare
              </span>
              <span className="mt-1 block text-[26px] font-extrabold text-[#0f2950] tabular-nums">
                {summary.acceptancePct}%
              </span>
              <span className="text-[11.5px] text-slate-600">
                din {data.stats.total} evaluări
              </span>
            </div>

            <div
              className={`rounded-2xl border p-4 ${
                summary.detectorErrors > 0
                  ? "border-[#f3c5bf] bg-[#fff4f2]"
                  : "border-[#dce7f4] bg-white"
              }`}
            >
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Detectoare cu erori
              </span>
              <span
                className={`mt-1 block text-[26px] font-extrabold tabular-nums ${
                  summary.detectorErrors > 0 ? "text-[#a93c34]" : "text-emerald-700"
                }`}
              >
                {summary.detectorErrors}
              </span>
              <span className="text-[11.5px] text-slate-500">
                din {data.detectors.length} detectoare rulate
              </span>
            </div>
          </div>

          {/* (b) Diagnostic Căutare Colocvială (NLU & Tool Calling) */}
          <SmartSearchNluInspector />

          {/* (c) Card „Formula” */}
          <section
            aria-label="Formula de calcul a scorului AI"
            className="rounded-2xl border border-[#dce7f4] bg-white p-5 sm:p-6 shadow-[0_12px_30px_-24px_rgba(8,28,59,0.2)] space-y-5"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0f2950] text-sky-300">
                  <Brain size={17} />
                </span>
                <div>
                  <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                    Formula de prioritizare
                  </h3>
                  <p className="m-0 text-[12px] text-slate-500">
                    Cum combină AI-ul impactul, urgența și feedback-ul echipei pentru o observație.
                  </p>
                </div>
              </div>

              {allCandidates.length > 0 && (
                <label className="flex items-center gap-2 text-[12px] font-semibold text-[#133466]">
                  <span className="shrink-0">Observație:</span>
                  <select
                    value={activeCandidate?.id ?? ""}
                    onChange={(e) => setSelectedCandidateId(e.target.value)}
                    className="max-w-[260px] rounded-xl border border-[#cce3f9] bg-[#f5f8fc] px-3 py-2 text-[12.5px] font-semibold text-[#0f2950] outline-none focus:border-[#0284c7]"
                  >
                    {allCandidates.map((c) => (
                      <option key={c.id} value={c.id}>
                        [{aiSectionLabel(c._section)}] {c.title} ({c.score.score})
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            {activeCandidate && (
              <div className="rounded-2xl border border-[#cce3f9] bg-[#f5f8fc] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] font-extrabold text-[#081c3b]">
                    {activeCandidate.title}
                  </span>
                  <DecisionBadge decision={activeCandidate.decision} />
                </div>
                <ScoreSegmentedBar score={activeCandidate.score} />
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-slate-600 tabular-nums">
                  <span>
                    Impact brut: <strong>{Math.round(activeCandidate.score.impact * 100)}%</strong>
                  </span>
                  <span>
                    Urgență brută: <strong>{Math.round(activeCandidate.score.urgency * 100)}%</strong>
                  </span>
                  <span>
                    Feedback anterior: <strong>{activeCandidate.score.useful} utile</strong>,{" "}
                    <strong>{activeCandidate.score.rejected} respinse</strong>
                  </span>
                  <span>
                    Încredere: <strong>{Math.round(activeCandidate.confidence * 100)}%</strong>
                  </span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {METHODOLOGY_LABELS.map(({ key, label }) => {
                const text = data.methodology?.[key];
                if (!text) return null;
                return (
                  <div
                    key={key}
                    className="rounded-xl border border-[#e3edf8] bg-[#f8fbff] p-3.5"
                  >
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0284c7]">
                      {label}
                    </span>
                    <p className="m-0 mt-1 text-[12.5px] leading-relaxed text-slate-600">
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* (c) Lista pe secțiuni + Filtre */}
          <section
            aria-label="Observații candidate pe secțiuni"
            className="rounded-2xl border border-[#dce7f4] bg-white p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-[#0284c7]" />
                <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                  Observații candidate pe secțiuni
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Filtrează după severitate"
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="rounded-xl border border-[#cce3f9] bg-[#f5f8fc] px-3 py-1.5 text-[12.5px] font-semibold text-[#0f2950] outline-none focus:border-[#0284c7]"
                >
                  <option value="all">Toate severitățile</option>
                  <option value="critical">Critic</option>
                  <option value="warning">Atenție</option>
                  <option value="opportunity">Oportunitate</option>
                  <option value="info">Informare</option>
                </select>

                <select
                  aria-label="Filtrează după secțiune"
                  value={sectionFilter}
                  onChange={(e) => setSectionFilter(e.target.value)}
                  className="rounded-xl border border-[#cce3f9] bg-[#f5f8fc] px-3 py-1.5 text-[12.5px] font-semibold text-[#0f2950] outline-none focus:border-[#0284c7]"
                >
                  <option value="all">Toate secțiunile</option>
                  {data.sections.map((s) => (
                    <option key={s.section} value={s.section}>
                      {aiSectionLabel(s.section)} ({s.candidates.length})
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-2 rounded-xl border border-[#cce3f9] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#0f2950] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyHidden}
                    onChange={(e) => setOnlyHidden(e.target.checked)}
                    className="accent-[#0284c7]"
                  />
                  <span>Doar ascunse</span>
                </label>
              </div>
            </div>

            {filteredSections.length === 0 ? (
              <p className="m-0 rounded-xl border border-[#e3edf8] bg-[#f5f8fc] p-4 text-[13px] text-slate-500">
                Nicio observație nu corespunde filtrelor curente.
              </p>
            ) : (
              <div className="space-y-4">
                {filteredSections.map((sec) => (
                  <div
                    key={sec.section}
                    className="rounded-2xl border border-[#e3edf8] bg-[#f8fbff] p-3.5 sm:p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="m-0 text-[14px] font-extrabold text-[#0f2950]">
                        {aiSectionLabel(sec.section)}
                      </h4>
                      <span className="text-[11.5px] font-semibold text-slate-500 tabular-nums">
                        {sec.shown} afișate · {sec.hidden} ascunse · {sec.cutoff} sub limită
                      </span>
                    </div>

                    <div className="space-y-2">
                      {sec.candidates.map((cand) => {
                        const isOpen = expandedIds.has(cand.id);
                        const sev = SEVERITY_META[cand.severity] ?? SEVERITY_META.info;
                        return (
                          <div
                            key={cand.id}
                            className="overflow-hidden rounded-xl border border-[#dce7f4] bg-white"
                          >
                            <button
                              type="button"
                              onClick={() => toggleExpand(cand.id)}
                              aria-expanded={isOpen}
                              className="flex w-full flex-wrap items-center justify-between gap-2 px-3.5 py-3 text-left bg-transparent border-0 cursor-pointer hover:bg-[#f5f8fc] transition-colors"
                            >
                              <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${sev.cls}`}
                                >
                                  {sev.label}
                                </span>
                                <span className="text-[13.5px] font-bold text-[#0f2950] break-words">
                                  {cand.title}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <DecisionBadge decision={cand.decision} />
                                <span className="rounded-lg bg-[#eef6ff] px-2 py-0.5 text-[12px] font-extrabold text-[#0f2950] tabular-nums">
                                  {cand.score.score}
                                </span>
                                <ChevronDown
                                  size={15}
                                  className={`text-slate-400 transition-transform ${
                                    isOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </div>
                            </button>

                            {isOpen && (
                              <div className="border-t border-[#e5eef8] bg-[#fbfdff] px-4 py-3.5 space-y-3.5">
                                <p className="m-0 text-[13px] leading-relaxed text-slate-600">
                                  {cand.message}
                                </p>

                                <ScoreSegmentedBar score={cand.score} />

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-slate-600">
                                  <span>
                                    Detector:{" "}
                                    <code className="rounded bg-[#eef6ff] px-1.5 py-0.5 text-[11.5px] font-bold text-[#0f2950]">
                                      {cand.detector}
                                    </code>
                                  </span>
                                  <span>
                                    Încredere:{" "}
                                    <strong className="text-[#0f2950]">
                                      {Math.round(cand.confidence * 100)}%
                                    </strong>
                                  </span>
                                  {cand.decision.state !== "shown" && cand.decision.reason && (
                                    <span>
                                      Motiv: <strong className="text-[#0f2950]">{cand.decision.reason}</strong>
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCandidateId(cand.id)}
                                    className="ml-auto border-0 bg-transparent p-0 text-[12px] font-bold text-[#0284c7] hover:text-[#0f2950] cursor-pointer"
                                  >
                                    Analizează în Formula ↑
                                  </button>
                                </div>

                                {cand.evidence.length > 0 && (
                                  <div>
                                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                                      Dovezi folosite
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {cand.evidence.map((ev, idx) => (
                                        <div
                                          key={`${ev.label}-${idx}`}
                                          className="flex items-center justify-between gap-2 rounded-lg border border-[#e3edf8] bg-white px-3 py-1.5 text-[12px]"
                                        >
                                          <span className="text-slate-500">{ev.label}</span>
                                          <strong className="text-[#0f2950]">{ev.value}</strong>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {cand.actions.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                                      Acțiuni propuse:
                                    </span>
                                    {cand.actions.map((act) => (
                                      <span
                                        key={act}
                                        className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#0f2950]"
                                      >
                                        {act}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Corelații refolosite din AiCorrelationsCard */}
          {data.correlations.length > 0 && (
            <AiCorrelationsCard items={data.correlations} onNavigate={onNavigate} />
          )}

          {/* (d) Tabel „Detectoarele” */}
          <section
            aria-label="Detectoarele AI"
            className="rounded-2xl border border-[#dce7f4] bg-white p-5 sm:p-6 space-y-3"
          >
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-[#0284c7]" />
              <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                Detectoarele
              </h3>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#e3edf8]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#e3edf8] bg-[#f5f8fc] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-3.5 py-2.5">Detector</th>
                    <th className="px-3.5 py-2.5">Secțiune</th>
                    <th className="px-3.5 py-2.5 text-right">Găsite</th>
                    <th className="px-3.5 py-2.5">Timp execuție</th>
                    <th className="px-3.5 py-2.5">Stare</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.detectors.map((det) => {
                    const barPct = Math.max(
                      4,
                      Math.round(((det.ms || 0) / maxDetectorMs) * 100),
                    );
                    return (
                      <tr key={`${det.section}-${det.name}`} className="hover:bg-[#f8fbff]">
                        <td className="px-3.5 py-2.5 font-mono text-[12px] font-bold text-[#0f2950]">
                          {det.name}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600">
                          {aiSectionLabel(det.section)}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold text-[#0f2950] tabular-nums">
                          {det.found}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="flex items-center gap-2 min-w-[120px]">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef6ff]">
                              <div
                                style={{ width: `${barPct}%` }}
                                className={`h-full rounded-full ${
                                  det.error ? "bg-[#d9534f]" : "bg-[#0284c7]"
                                }`}
                              />
                            </div>
                            <span className="w-14 text-right text-[12px] font-semibold text-slate-600 tabular-nums">
                              {det.ms} ms
                            </span>
                          </div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          {det.error ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#f3c5bf] bg-[#fff4f2] px-2.5 py-0.5 text-[11px] font-bold text-[#a93c34]">
                              <AlertTriangle size={11.5} />
                              {det.error}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 size={11.5} />
                              OK
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* (e) „Ce a învățat din feedback” + recent_feedback */}
          <section
            aria-label="Ce a învățat din feedback"
            className="rounded-2xl border border-[#dce7f4] bg-white p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={16} className="text-[#0284c7]" />
              <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
                Ce a învățat din feedback
              </h3>
            </div>

            {data.learning.length > 0 ? (
              <div className="overflow-x-auto rounded-xl border border-[#e3edf8]">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[#e3edf8] bg-[#f5f8fc] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-3.5 py-2.5">Tip observație (kind_key)</th>
                      <th className="px-3.5 py-2.5 text-right">Utile</th>
                      <th className="px-3.5 py-2.5 text-right">Respinse</th>
                      <th className="px-3.5 py-2.5">Factor de vizibilitate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.learning.map((row) => {
                      const clamped = Math.max(0.4, Math.min(1.6, row.factor));
                      const deltaPct = Math.round(((clamped - 1) / 0.6) * 50);
                      const isBoost = row.factor > 1.005;
                      const isDemote = row.factor < 0.995;
                      return (
                        <tr key={row.kind_key} className="hover:bg-[#f8fbff]">
                          <td className="px-3.5 py-2.5 font-mono text-[12px] font-bold text-[#0f2950]">
                            {row.kind_key}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-semibold text-emerald-700 tabular-nums">
                            {row.useful}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-semibold text-[#a93c34] tabular-nums">
                            {row.rejected}
                          </td>
                          <td className="px-3.5 py-2.5">
                            <div className="flex items-center gap-3 min-w-[180px]">
                              <div className="relative h-2.5 flex-1 rounded-full bg-[#eef6ff]">
                                <span
                                  aria-hidden="true"
                                  className="absolute left-1/2 top-0 h-full w-px bg-slate-300"
                                />
                                {isBoost && (
                                  <div
                                    style={{
                                      left: "50%",
                                      width: `${Math.max(4, deltaPct)}%`,
                                    }}
                                    className="absolute top-0 h-full rounded-r-full bg-[#0284c7]"
                                  />
                                )}
                                {isDemote && (
                                  <div
                                    style={{
                                      right: "50%",
                                      width: `${Math.max(4, Math.abs(deltaPct))}%`,
                                    }}
                                    className="absolute top-0 h-full rounded-l-full bg-[#d9534f]"
                                  />
                                )}
                              </div>
                              <span className="w-28 text-right text-[11.5px] font-bold tabular-nums text-[#0f2950]">
                                ×{row.factor.toFixed(2)}{" "}
                                <span className="font-medium text-slate-500">
                                  {isBoost
                                    ? "(mai vizibil)"
                                    : isDemote
                                      ? "(mai rar)"
                                      : "(neutru)"}
                                </span>
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="m-0 text-[13px] text-slate-500">
                Încă nu există ajustări de învățare din feedback.
              </p>
            )}

            {data.recent_feedback.length > 0 && (
              <div className="space-y-2">
                <h4 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-slate-500">
                  Feedback recent
                </h4>
                <div className="divide-y divide-slate-100 rounded-xl border border-[#e3edf8]">
                  {data.recent_feedback.map((fb, idx) => (
                    <div
                      key={`${fb.insight_id}-${fb.at}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px]"
                    >
                      <code className="font-mono text-[12px] font-semibold text-[#0f2950] break-all">
                        {fb.insight_id}
                      </code>
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="rounded-full border border-[#cce3f9] bg-[#eef6ff] px-2.5 py-0.5 font-bold text-[#0f2950]">
                          {verdictLabelRo(fb.verdict)}
                        </span>
                        <span className="text-slate-500">{fb.by}</span>
                        <span className="text-slate-400 tabular-nums">
                          {formatDateTimeRo(fb.at)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
