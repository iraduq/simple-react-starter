import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Globe,
  BookOpen,
  PlusCircle,
  MessageSquare,
} from "lucide-react";
import { get, post, errMsg, dateTimeFmt } from "../../lib/admin";
import { useToast } from "../Toast";
import { Card, EmptyState, TableSkeleton, inputCls } from "./ui";

interface AuditGap {
  id: string;
  message_id: number;
  session_id: string;
  question: string;
  reply: string;
  intent: string;
  language: string;
  sentiment: string;
  issue_type: "kb_miss" | "negative_sentiment" | "escalation" | string;
  created_at?: string | null;
  suggested_rule_title: string;
  suggested_rule_text: string;
  target_field: string;
}

interface QualityAuditData {
  period_days: number;
  overall_score: number;
  grade: string;
  metrics: {
    total_sessions: number;
    total_turns: number;
    rag_hit_rate_pct: number;
    positive_neutral_pct: number;
    escalation_rate_pct: number;
    avg_latency_ms: number;
    p95_latency_ms: number;
    kb_misses_count: number;
    escalations_count: number;
    feedback_total: number;
    feedback_positive_pct: number | null;
    rag_docs_total: number;
  };
  top_intents: Array<{ intent: string; count: number; pct: number }>;
  languages: Array<{ language: string; count: number; pct: number }>;
  gaps: AuditGap[];
  recommendations: string[];
}

const TARGET_FIELD_OPTIONS = [
  { value: "custom_rules", label: "Instrucțiuni personalizate" },
  { value: "house_rules", label: "Reguli în cameră" },
  { value: "breakfast_and_dining_info", label: "Mic dejun, Restaurant și bar" },
  { value: "local_area_tips", label: "Recomandări locale" },
];

export default function AiQualityAuditPanel({
  onOpenSession,
  onConfigUpdated,
}: {
  onOpenSession?: (sessionId: string) => void;
  onConfigUpdated?: () => void;
}) {
  const { toast } = useToast();
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<QualityAuditData | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});
  const [drafts, setDrafts] = useState<
    Record<string, { title: string; text: string; target_field: string }>
  >({});

  const loadAudit = useCallback(
    async (period = days) => {
      setLoading(true);
      try {
        const res = await get<QualityAuditData>(
          `/api/chat/admin/quality-audit?days=${period}`,
        );
        setData(res);
        const initialDrafts: Record<
          string,
          { title: string; text: string; target_field: string }
        > = {};
        for (const g of res.gaps || []) {
          initialDrafts[g.id] = {
            title: g.suggested_rule_title,
            text: g.suggested_rule_text,
            target_field: g.target_field || "custom_rules",
          };
        }
        setDrafts(initialDrafts);
      } catch (e) {
        toast(errMsg(e), "error");
      } finally {
        setLoading(false);
      }
    },
    [days, toast],
  );

  useEffect(() => {
    void loadAudit(days);
  }, [days, loadAudit]);

  const handleApplySuggestion = async (gap: AuditGap) => {
    const draft = drafts[gap.id] || {
      title: gap.suggested_rule_title,
      text: gap.suggested_rule_text,
      target_field: gap.target_field || "custom_rules",
    };
    if (!draft.text.trim()) {
      toast("Completează textul regulii înainte de a o aplica.", "error");
      return;
    }
    setApplyingId(gap.id);
    try {
      await post("/api/chat/admin/quality-audit/apply-suggestion", {
        target_field: draft.target_field,
        rule_title: draft.title.trim() || "Regulă nouă Concierge",
        rule_text: draft.text.trim(),
      });
      setAppliedIds((prev) => ({ ...prev, [gap.id]: true }));
      toast("Regula a fost adăugată în Creierul AI Esy și este activă imediat!", "success");
      onConfigUpdated?.();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setApplyingId(null);
    }
  };

  if (loading && !data) {
    return (
      <Card className="p-6 border-slate-200/80">
        <TableSkeleton rows={5} />
      </Card>
    );
  }

  if (!data) {
    return (
      <Card className="p-6 border-slate-200/80">
        <EmptyState
          title="Auditul de calitate AI nu a putut fi încărcat"
          hint="Încearcă să reîmprospătezi datele."
        />
      </Card>
    );
  }

  const score = data.overall_score;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (score / 100) * circumference;
  const scoreStroke =
    score >= 86 ? "#059669" : score >= 70 ? "#f97316" : "#e11d48";
  const scoreBadgeCls =
    score >= 86
      ? "border-emerald-200/80 bg-emerald-50 text-emerald-700"
      : score >= 70
        ? "border-orange-200/80 bg-orange-50 text-orange-700"
        : "border-rose-200/80 bg-rose-50 text-rose-700";

  return (
    <div className="space-y-6">
      {/* Hero Quality Audit Card */}
      <Card className="relative overflow-hidden border-slate-200/80 shadow-xs">
        <div className="h-1 w-full bg-gradient-to-r from-[#0d2c5c] via-indigo-500 to-emerald-500" />
        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                <ShieldCheck size={21} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[19px] font-extrabold text-slate-900 leading-tight">
                    AI Quality Audit · Conversații Esy &amp; Auto-Învățare RAG
                  </h3>
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${scoreBadgeCls}`}>
                    Calificativ {data.grade}
                  </span>
                </div>
                <p className="text-[12.5px] text-slate-500 mt-0.5">
                  Evaluează automat calitatea răspunsurilor, detectează întrebările fără acoperire în RAG și propune reguli gata de aplicat cu 1 click.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 gap-1">
                {[7, 30, 90].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`rounded-lg px-3 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                      days === d
                        ? "bg-[#0d2c5c] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
                    }`}
                  >
                    {d} zile
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void loadAudit(days)}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-bold text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw size={13} className={loading ? "animate-spin" : "text-slate-500"} />
                Reanalizează
              </button>
            </div>
          </div>

          {/* Score Gauge + 4 KPI Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-3 flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={scoreStroke}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeOffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-extrabold text-slate-900 leading-none tabular-nums">
                    {score}
                  </span>
                  <span className="text-[10.5px] font-bold text-slate-400 mt-0.5">
                    / 100
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Scor Calitate AI
                </div>
                <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[16px] font-extrabold text-slate-900 mt-0.5">
                  {score >= 90
                    ? "Excelent"
                    : score >= 78
                      ? "Foarte bun"
                      : "Necesită atenție"}
                </div>
                <div className="text-[11.5px] text-slate-500 mt-1">
                  {data.metrics.total_turns} replici · {data.metrics.total_sessions} sesiuni
                </div>
              </div>
            </div>

            <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-blue-500" />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Acoperire RAG</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-200/80 bg-indigo-50 text-indigo-600">
                      <BookOpen size={14} />
                    </span>
                  </div>
                  <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-extrabold text-indigo-700 mt-2 tabular-nums">
                    {data.metrics.rag_hit_rate_pct}%
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-1">
                    {data.metrics.rag_docs_total} doc. · {data.metrics.kb_misses_count} lacune
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sentiment OK</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                      <CheckCircle2 size={14} />
                    </span>
                  </div>
                  <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-extrabold text-emerald-700 mt-2 tabular-nums">
                    {data.metrics.positive_neutral_pct}%
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-1">
                    Escaladări: {data.metrics.escalation_rate_pct}%
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                <div className="h-1 w-full bg-gradient-to-r from-sky-500 to-cyan-500" />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Latență Medie</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/80 bg-sky-50 text-sky-600">
                      <Clock size={14} />
                    </span>
                  </div>
                  <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-extrabold text-sky-700 mt-2 tabular-nums">
                    {data.metrics.avg_latency_ms} ms
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-1">
                    P95: {data.metrics.p95_latency_ms} ms
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
                <div className="h-1 w-full bg-gradient-to-r from-violet-500 to-purple-500" />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Limbi Active</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-200/80 bg-violet-50 text-violet-600">
                      <Globe size={14} />
                    </span>
                  </div>
                  <div className="!font-['Plus_Jakarta_Sans',sans-serif] text-[24px] font-extrabold text-violet-700 mt-2 tabular-nums">
                    {data.languages.length || 1}
                  </div>
                  <div className="text-[11.5px] text-slate-500 mt-1 truncate">
                    {data.languages.map((l) => l.language).join(", ") || "RO"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recomandări AI */}
          {data.recommendations.length > 0 && (
            <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/40 p-4 space-y-2">
              <div className="text-[11.5px] font-bold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                <Sparkles size={14} /> Recomandări Executive AI
              </div>
              <ul className="space-y-1.5 text-[13px] text-slate-800">
                {data.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      {/* Distribuție Intenții & Limbi */}
      {(data.top_intents.length > 0 || data.languages.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5 border-slate-200/80 shadow-xs space-y-3.5">
            <div className="text-[12px] font-bold uppercase tracking-wider text-slate-700">
              Top Intenții Oaspeți
            </div>
            {data.top_intents.length === 0 ? (
              <p className="text-[12.5px] text-slate-500">Încă nu există date suficiente.</p>
            ) : (
              <div className="space-y-3">
                {data.top_intents.map((it) => (
                  <div key={it.intent} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-bold text-slate-800">{it.intent}</span>
                      <span className="text-slate-500 font-semibold tabular-nums">
                        {it.count} ({it.pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0d2c5c] to-indigo-500"
                        style={{ width: `${Math.max(4, it.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5 border-slate-200/80 shadow-xs space-y-3.5">
            <div className="text-[12px] font-bold uppercase tracking-wider text-slate-700">
              Distribuție Limbi Conversații
            </div>
            {data.languages.length === 0 ? (
              <p className="text-[12.5px] text-slate-500">Încă nu există date suficiente.</p>
            ) : (
              <div className="space-y-3">
                {data.languages.map((lg) => (
                  <div key={lg.language} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="font-bold text-slate-800">{lg.language}</span>
                      <span className="text-slate-500 font-semibold tabular-nums">
                        {lg.count} ({lg.pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-teal-500"
                        style={{ width: `${Math.max(4, lg.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Lacune RAG & Propuneri de Auto-Învățare 1-Click */}
      <Card className="p-6 border-slate-200/80 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-200/80 bg-orange-50 text-orange-600">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h4 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900 leading-tight">
                Lacune RAG Detectate &amp; Auto-Învățare ({data.gaps.length})
              </h4>
              <p className="text-[12.5px] text-slate-500 mt-0.5">
                Revizuiește regula propusă de AI pentru fiecare întrebare cu probleme și apasă „Adaugă în Creierul AI” — Esy o va folosi instant în conversațiile viitoare.
              </p>
            </div>
          </div>
        </div>

        {data.gaps.length === 0 ? (
          <EmptyState
            title="Zero lacune RAG detectate în această perioadă"
            hint="Esy a răspuns complet și pozitiv la toate întrebările oaspeților!"
          />
        ) : (
          <div className="space-y-4">
            {data.gaps.map((gap) => {
              const draft = drafts[gap.id] || {
                title: gap.suggested_rule_title,
                text: gap.suggested_rule_text,
                target_field: gap.target_field || "custom_rules",
              };
              const isApplied = Boolean(appliedIds[gap.id]);

              return (
                <div
                  key={gap.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {gap.issue_type === "kb_miss" ? (
                        <span className="inline-flex items-center rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">
                          Lipsă în RAG (KB Miss)
                        </span>
                      ) : gap.issue_type === "negative_sentiment" ? (
                        <span className="inline-flex items-center rounded-full border border-rose-200/80 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          Sentiment Negativ
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          Escaladare
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {gap.intent}
                      </span>
                      <span className="text-[11.5px] font-medium text-slate-500">
                        {gap.language}
                        {gap.created_at ? ` · ${dateTimeFmt(gap.created_at)}` : ""}
                      </span>
                    </div>
                    {onOpenSession && (
                      <button
                        type="button"
                        onClick={() => onOpenSession(gap.session_id)}
                        className="inline-flex items-center gap-1 text-[12px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        <MessageSquare size={13} /> Vezi conversația →
                      </button>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 space-y-1.5">
                    <div className="text-[13px] font-bold text-slate-900">
                      Întrebare oaspete: „{gap.question}”
                    </div>
                    <div className="text-[12px] text-slate-500 line-clamp-2">
                      Răspuns anterior Esy: {gap.reply}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-7">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                        Titlu regulă propusă
                      </label>
                      <input
                        value={draft.title}
                        onChange={(e) =>
                          setDrafts((p) => ({
                            ...p,
                            [gap.id]: { ...draft, title: e.target.value },
                          }))
                        }
                        className={`${inputCls} text-[13px] bg-white`}
                      />
                    </div>
                    <div className="md:col-span-5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                        Secțiune în Creierul AI
                      </label>
                      <select
                        value={draft.target_field}
                        onChange={(e) =>
                          setDrafts((p) => ({
                            ...p,
                            [gap.id]: { ...draft, target_field: e.target.value },
                          }))
                        }
                        className={`${inputCls} text-[13px] bg-white`}
                      >
                        {TARGET_FIELD_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-12">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                        Text regulă / răspuns oficial (editabil)
                      </label>
                      <textarea
                        rows={2}
                        value={draft.text}
                        onChange={(e) =>
                          setDrafts((p) => ({
                            ...p,
                            [gap.id]: { ...draft, text: e.target.value },
                          }))
                        }
                        className={`${inputCls} text-[13px] resize-y bg-white`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end">
                    {isApplied ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-[12px] font-bold text-emerald-700">
                        <CheckCircle2 size={14} /> Adăugat în Creierul AI
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleApplySuggestion(gap)}
                        disabled={applyingId === gap.id}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0d2c5c] px-4 py-2 text-[12px] font-bold text-white shadow-xs transition hover:bg-[#133b78] disabled:opacity-50 cursor-pointer"
                      >
                        <PlusCircle size={14} className="text-sky-300" />
                        {applyingId === gap.id
                          ? "Se aplică..."
                          : "Adaugă în Creierul AI (1-click)"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
