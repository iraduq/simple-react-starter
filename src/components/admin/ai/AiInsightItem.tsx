import { useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  Link2,
  Loader2,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import {
  aiSectionLabel,
  encodeInsightPathSegment,
  resolveTabForAiSection,
  type AiFeedbackVerdict,
  type AiInsight,
  type AiInsightAction,
  type AiInsightSeverity,
  type AiPendingAction,
  type AiProposeActionResponse,
} from "../../../lib/aiInsightsTypes";
import { lookupCachedInsight } from "../../../lib/useAiInsights";
import PendingActionCard from "../copilot/PendingActionCard";
import { formatCopilotActionError } from "../copilot/copilotMeta";

export interface AiInsightItemProps {
  insight: AiInsight;
  currentTab?: string;
  onNavigate: (tab: string, query?: string) => void;
  onFeedback: (insight: AiInsight, verdict: AiFeedbackVerdict) => Promise<boolean>;
  onActionConfirmed?: () => void;
}

interface SeverityVisual {
  label: string;
  cardBorder: string;
  iconBox: string;
  badge: string;
  Icon: typeof Info;
}

const SEVERITY_STYLES: Readonly<Record<AiInsightSeverity, SeverityVisual>> = {
  critical: {
    label: "Critic",
    cardBorder: "border-rose-200/90 hover:border-rose-300",
    iconBox: "border-rose-200 bg-rose-50 text-rose-600",
    badge: "border-rose-200 bg-rose-50 text-rose-700",
    Icon: AlertOctagon,
  },
  warning: {
    label: "Atenție",
    cardBorder: "border-amber-200/90 hover:border-amber-300",
    iconBox: "border-amber-200 bg-amber-50 text-amber-700",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: AlertTriangle,
  },
  opportunity: {
    label: "Oportunitate",
    cardBorder: "border-emerald-200/90 hover:border-emerald-300",
    iconBox: "border-emerald-200 bg-emerald-50 text-emerald-600",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: TrendingUp,
  },
  info: {
    label: "Informare",
    cardBorder: "border-sky-200/90 hover:border-sky-300",
    iconBox: "border-sky-200 bg-sky-50 text-[#0284c7]",
    badge: "border-sky-200 bg-sky-50 text-[#0369a1]",
    Icon: Info,
  },
};

function confidenceDots(confidence: number): { filled: number; pct: number } {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(confidence) ? confidence : 0));
  const pct = Math.round(clamped * 100);
  const filled = clamped >= 0.75 ? 3 : clamped >= 0.45 ? 2 : clamped > 0 ? 1 : 0;
  return { filled, pct };
}

function deriveSectionFromRelatedId(relatedId: string): string {
  const colonIdx = relatedId.indexOf(":");
  if (colonIdx > 0) return relatedId.slice(0, colonIdx);
  return relatedId;
}

function computeExpiryTimestamp(expiresInSeconds: number): number {
  return Date.now() + Math.max(0, Number(expiresInSeconds) || 0) * 1000;
}

export default function AiInsightItem({
  insight,
  currentTab,
  onNavigate,
  onFeedback,
  onActionConfirmed,
}: AiInsightItemProps) {
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const [proposingActionId, setProposingActionId] = useState<string | null>(null);
  const [proposeError, setProposeError] = useState<string | null>(null);
  const [proposedAction, setProposedAction] = useState<{
    action: AiPendingAction;
    expiresAtMs: number;
    sourceAction: AiInsightAction;
  } | null>(null);

  const visual = SEVERITY_STYLES[insight.severity] ?? SEVERITY_STYLES.info;
  const SeverityIcon = visual.Icon;
  const { filled, pct } = confidenceDots(insight.confidence);

  const handlePropose = async (act: AiInsightAction) => {
    if (proposingActionId !== null) return;
    setProposingActionId(act.id);
    setProposeError(null);
    try {
      const res = await apiFetch<AiProposeActionResponse>(
        `/api/ai-insights/${encodeInsightPathSegment(insight.id)}/actions/${encodeInsightPathSegment(act.id)}`,
        { method: "POST" },
      );
      if (res?.pending_action && typeof res.pending_action.token === "string") {
        setProposedAction({
          action: res.pending_action,
          expiresAtMs: computeExpiryTimestamp(res.pending_action.expires_in),
          sourceAction: act,
        });
      } else {
        setProposeError("Nu am putut pregăti propunerea de acțiune. Încearcă din nou.");
      }
    } catch (err: unknown) {
      setProposeError(formatCopilotActionError(err).message);
    } finally {
      setProposingActionId(null);
    }
  };

  const handleActionClick = (act: AiInsightAction) => {
    if (act.kind === "navigate") {
      // `actions.tab` este cheie directă de tab (ex. "revenue_ai", "orders_kds").
      const targetTab = act.tab || resolveTabForAiSection(insight.section);
      onNavigate(targetTab, act.query ?? undefined);
      return;
    }
    void handlePropose(act);
  };

  return (
    <article
      className={`w-full min-w-0 rounded-2xl border bg-white p-4 shadow-[0_8px_22px_-16px_rgba(15,41,80,0.18)] transition-colors ${visual.cardBorder}`}
    >
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
        <div className="flex items-start gap-3 min-w-0">
          <span
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${visual.iconBox}`}
            aria-hidden="true"
          >
            <SeverityIcon size={17} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${visual.badge}`}
              >
                {visual.label}
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500"
                title={`Încredere ${pct}%`}
                aria-label={`Încredere ${pct}%`}
              >
                <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                  {[1, 2, 3].map((dot) => (
                    <span
                      key={dot}
                      className={`h-1.5 w-1.5 rounded-full ${
                        dot <= filled ? "bg-[#0284c7]" : "bg-slate-300"
                      }`}
                    />
                  ))}
                </span>
                <span className="sr-only">Încredere {pct}%</span>
              </span>
            </div>
            <h4 className="mt-1.5 mb-0 text-[15px] font-bold text-[#0f2950] leading-snug break-words">
              {insight.title}
            </h4>
          </div>
        </div>
      </div>

      {/* Explanatory message */}
      <p className="mt-2 mb-0 text-[13.5px] leading-relaxed text-slate-600 break-words">
        {insight.message}
      </p>

      {/* Related insights chips */}
      {insight.related.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {insight.related.map((relId) => {
            const cached = lookupCachedInsight(relId);
            const targetSection = cached?.section ?? deriveSectionFromRelatedId(relId);
            const targetTab = resolveTabForAiSection(targetSection);
            const displayText = cached?.title ?? aiSectionLabel(targetSection);
            return (
              <button
                key={relId}
                type="button"
                onClick={() => onNavigate(targetTab)}
                aria-label={`Deschide observația asociată: ${displayText}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-indigo-200/85 bg-indigo-50/75 px-2.5 py-1 text-[11.5px] font-semibold text-indigo-800 hover:border-indigo-300 hover:bg-indigo-100/75 transition cursor-pointer"
              >
                <Link2 size={12} className="shrink-0" aria-hidden="true" />
                <span className="truncate">Legat de: {displayText}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Evidence toggle & list */}
      {insight.evidence.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            aria-expanded={evidenceOpen}
            aria-label={`De ce spune asta? ${insight.title}`}
            onClick={() => setEvidenceOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/90 px-3 py-1.5 text-[12px] font-semibold text-[#0f2950] hover:border-sky-300 hover:bg-sky-50/60 transition cursor-pointer"
          >
            <span>De ce spune asta?</span>
            {evidenceOpen ? (
              <ChevronUp size={13} aria-hidden="true" />
            ) : (
              <ChevronDown size={13} aria-hidden="true" />
            )}
          </button>

          {evidenceOpen && (
            <ul className="mt-2 space-y-1.5 rounded-xl border border-slate-200/80 bg-[#f8fbff] p-3 list-none m-0">
              {insight.evidence.map((ev, idx) => (
                <li
                  key={`${ev.label}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[12.5px]"
                >
                  <span className="font-medium text-slate-600 break-words">
                    {ev.label}
                  </span>
                  {ev.link ? (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(ev.link!.tab, ev.link!.query ?? undefined)
                      }
                      aria-label={`Deschide ${ev.label}: ${ev.value}`}
                      className="inline-flex items-center gap-1 self-start sm:self-auto rounded-md bg-white border border-sky-200/90 px-2.5 py-0.5 font-bold text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-50 transition cursor-pointer"
                    >
                      <span>{ev.value}</span>
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="font-bold text-[#0f2950]">{ev.value}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Actions & Feedback bar */}
      <div className="mt-3.5 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Insight actions */}
        {insight.actions.length > 0 ? (
          <div className="flex flex-col sm:flex-row flex-wrap gap-2">
            {insight.actions.map((act) => {
              const isProposing = proposingActionId === act.id;
              const targetTab = act.tab || resolveTabForAiSection(insight.section);
              const isSameTab = act.kind === "navigate" && Boolean(currentTab && targetTab === currentTab);
              return (
                <button
                  key={act.id}
                  type="button"
                  disabled={proposingActionId !== null}
                  aria-label={`${act.label} — ${insight.title}`}
                  onClick={() => handleActionClick(act)}
                  className={`inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-[12.5px] font-bold transition cursor-pointer disabled:opacity-55 ${
                    act.kind === "propose"
                      ? "border-none bg-gradient-to-r from-[#0f2950] via-[#13386e] to-[#0284c7] text-white shadow-[0_8px_18px_-10px_rgba(2,132,199,0.65)] hover:brightness-110"
                      : "border border-sky-200/90 bg-sky-50/80 text-[#0369a1] hover:border-[#0284c7] hover:bg-sky-100/70"
                  }`}
                >
                  {isProposing ? (
                    <Loader2 size={13} className="animate-spin" aria-hidden="true" />
                  ) : act.kind === "propose" ? (
                    <Sparkles size={13} aria-hidden="true" />
                  ) : isSameTab ? (
                    <ArrowDown size={13} aria-hidden="true" />
                  ) : (
                    <ArrowUpRight size={13} aria-hidden="true" />
                  )}
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        {/* Feedback row */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={`Feedback pentru ${insight.title}`}
        >
          <button
            type="button"
            onClick={() => void onFeedback(insight, "useful")}
            aria-label={`Marchează util: ${insight.title}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 transition cursor-pointer"
          >
            <ThumbsUp size={12} aria-hidden="true" />
            <span>Util</span>
          </button>
          <button
            type="button"
            onClick={() => void onFeedback(insight, "not_relevant")}
            aria-label={`Nu e relevant: ${insight.title}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
          >
            <ThumbsDown size={12} aria-hidden="true" />
            <span>Nu e relevant</span>
          </button>
          <button
            type="button"
            onClick={() => void onFeedback(insight, "snooze")}
            aria-label={`Amână observația: ${insight.title}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 transition cursor-pointer"
          >
            <Clock size={12} aria-hidden="true" />
            <span>Amână</span>
          </button>
        </div>
      </div>

      {/* Propose error message */}
      {proposeError && (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-[12.5px] font-semibold text-amber-900 break-words"
        >
          {proposeError}
        </div>
      )}

      {/* Reused Copilot PendingActionCard for human-in-the-loop confirmation */}
      {proposedAction && (
        <div className="mt-3">
          <PendingActionCard
            key={proposedAction.action.token}
            action={proposedAction.action}
            expiresAtMs={proposedAction.expiresAtMs}
            onConfirmed={() => {
              onActionConfirmed?.();
            }}
            onRetryQuestion={() => {
              void handlePropose(proposedAction.sourceAction);
            }}
          />
        </div>
      )}
    </article>
  );
}
