import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiFetch } from "./api";
import {
  encodeInsightPathSegment,
  type AiCorrelation,
  type AiFeedbackResponse,
  type AiFeedbackVerdict,
  type AiInsight,
  type AiInsightSeverity,
  type AiOverviewResponse,
  type AiOverviewSection,
  type AiSectionInsightsResponse,
  type AiStatsResponse,
} from "./aiInsightsTypes";

const REFRESH_INTERVAL_MS = 60_000;
const UNDO_WINDOW_MS = 5_000;

const SEVERITY_ORDER: Readonly<Record<AiInsightSeverity, number>> = {
  critical: 4,
  warning: 3,
  opportunity: 2,
  info: 1,
};

export function severityRank(severity: AiInsightSeverity): number {
  return SEVERITY_ORDER[severity] ?? 0;
}

/** Sortează observațiile descrescător după prioritate (score), apoi severitate. */
export function sortInsightsByPriority(insights: readonly AiInsight[]): AiInsight[] {
  return [...insights].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return severityRank(b.severity) - severityRank(a.severity);
  });
}

export function countBySeverity(
  insights: readonly AiInsight[],
): Record<AiInsightSeverity, number> {
  const counts: Record<AiInsightSeverity, number> = {
    critical: 0,
    warning: 0,
    opportunity: 0,
    info: 0,
  };
  for (const item of insights) {
    if (item.severity in counts) {
      counts[item.severity] += 1;
    }
  }
  return counts;
}

/** Elimină observațiile ascunse optimist fără a muta lista sursă. */
export function applyOptimisticDismiss(
  insights: readonly AiInsight[],
  dismissedIds: ReadonlySet<string>,
): AiInsight[] {
  if (dismissedIds.size === 0) return [...insights];
  return insights.filter((item) => !dismissedIds.has(item.id));
}

export interface OptimisticFeedbackState {
  section: string;
  dismissedIds: Set<string>;
  undoEntry: { insight: AiInsight; verdict: AiFeedbackVerdict } | null;
}

export function dismissInsightState(
  prev: OptimisticFeedbackState,
  insight: AiInsight,
  verdict: AiFeedbackVerdict,
): OptimisticFeedbackState {
  const nextIds = new Set(prev.dismissedIds);
  nextIds.add(insight.id);
  return {
    section: prev.section,
    dismissedIds: nextIds,
    undoEntry: { insight, verdict },
  };
}

export function undoDismissInsightState(
  prev: OptimisticFeedbackState,
): OptimisticFeedbackState {
  if (!prev.undoEntry) return prev;
  const nextIds = new Set(prev.dismissedIds);
  nextIds.delete(prev.undoEntry.insight.id);
  return {
    section: prev.section,
    dismissedIds: nextIds,
    undoEntry: null,
  };
}

export function rollbackDismissInsightState(
  prev: OptimisticFeedbackState,
  insightId: string,
): OptimisticFeedbackState {
  const nextIds = new Set(prev.dismissedIds);
  nextIds.delete(insightId);
  return {
    section: prev.section,
    dismissedIds: nextIds,
    undoEntry: prev.undoEntry?.insight.id === insightId ? null : prev.undoEntry,
  };
}

export function isValidSectionResponse(
  raw: unknown,
): raw is AiSectionInsightsResponse {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const rec = raw as Record<string, unknown>;
  return typeof rec.section === "string" && Array.isArray(rec.insights);
}

export function isValidOverviewResponse(raw: unknown): raw is AiOverviewResponse {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const rec = raw as Record<string, unknown>;
  return Boolean(
    rec.sections && typeof rec.sections === "object" && !Array.isArray(rec.sections),
  );
}

export function isValidCorrelationsResponse(raw: unknown): raw is AiCorrelation[] {
  if (!Array.isArray(raw)) return false;
  return raw.every(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof (item as Record<string, unknown>).id === "string" &&
      typeof (item as Record<string, unknown>).title === "string" &&
      Array.isArray((item as Record<string, unknown>).sections),
  );
}

export function isValidStatsResponse(raw: unknown): raw is AiStatsResponse {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const rec = raw as Record<string, unknown>;
  return (
    typeof rec.total === "number" &&
    typeof rec.acceptance_rate === "number" &&
    Boolean(rec.by_section && typeof rec.by_section === "object")
  );
}

/* ── Cache global ușor pentru titluri de observații (pentru chip-urile `related`) ── */
const cachedInsightsById = new Map<string, { title: string; section: string }>();

export function cacheSectionInsights(insights: readonly AiInsight[]): void {
  for (const ins of insights) {
    cachedInsightsById.set(ins.id, { title: ins.title, section: ins.section });
  }
}

export function lookupCachedInsight(
  insightId: string,
): { title: string; section: string } | null {
  return cachedInsightsById.get(insightId) ?? null;
}

export function clearInsightCache(): void {
  cachedInsightsById.clear();
}

/** Notifică meniul lateral când o observație primește feedback sau e anulată. */
const overviewListeners = new Set<() => void>();

export function notifyAiOverviewChanged(): void {
  overviewListeners.forEach((fn) => fn());
}

interface SectionFetchState {
  section: string;
  status: "loading" | "ready" | "hidden";
  summary: string | null;
  generatedAt: string | null;
  insights: AiInsight[];
}

export interface UseAiInsightsResult {
  status: "loading" | "ready" | "hidden";
  summary: string | null;
  generatedAt: string | null;
  insights: AiInsight[];
  severityCounts: Record<AiInsightSeverity, number>;
  undoEntry: { insight: AiInsight; verdict: AiFeedbackVerdict } | null;
  submitFeedback: (insight: AiInsight, verdict: AiFeedbackVerdict) => Promise<boolean>;
  undoFeedback: () => void;
  refresh: () => Promise<void>;
}

const EMPTY_DISMISSED = new Set<string>();

export function useAiInsights(section: string): UseAiInsightsResult {
  const [dataState, setDataState] = useState<SectionFetchState>({
    section,
    status: "loading",
    summary: null,
    generatedAt: null,
    insights: [],
  });

  const [feedbackState, setFeedbackState] = useState<OptimisticFeedbackState>({
    section,
    dismissedIds: new Set<string>(),
    undoEntry: null,
  });

  const undoTimerRef = useRef<number | null>(null);
  const activeSectionRef = useRef(section);

  useEffect(() => {
    activeSectionRef.current = section;
  }, [section]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const fetchSection = useCallback(async (targetSection: string) => {
    try {
      const res = await apiFetch<unknown>(
        `/api/ai-insights/${encodeURIComponent(targetSection)}`,
      );
      if (activeSectionRef.current !== targetSection) return;
      if (!isValidSectionResponse(res)) {
        setDataState({
          section: targetSection,
          status: "hidden",
          summary: null,
          generatedAt: null,
          insights: [],
        });
        return;
      }
      const sorted = sortInsightsByPriority(res.insights);
      cacheSectionInsights(sorted);
      setDataState({
        section: targetSection,
        status: "ready",
        summary: res.summary ?? null,
        generatedAt: res.generated_at ?? null,
        insights: sorted,
      });
    } catch {
      if (activeSectionRef.current !== targetSection) return;
      setDataState({
        section: targetSection,
        status: "hidden",
        summary: null,
        generatedAt: null,
        insights: [],
      });
    }
  }, []);

  useEffect(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }

    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      void fetchSection(section);
    };

    run();

    const interval = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      run();
    }, REFRESH_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        run();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [section, fetchSection]);

  const submitFeedback = useCallback(
    async (insight: AiInsight, verdict: AiFeedbackVerdict): Promise<boolean> => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
        undoTimerRef.current = null;
      }

      setFeedbackState((prev) => {
        const base: OptimisticFeedbackState =
          prev.section === section
            ? prev
            : { section, dismissedIds: new Set<string>(), undoEntry: null };
        return dismissInsightState(base, insight, verdict);
      });

      undoTimerRef.current = window.setTimeout(() => {
        setFeedbackState((prev) =>
          prev.section === section ? { ...prev, undoEntry: null } : prev,
        );
        undoTimerRef.current = null;
      }, UNDO_WINDOW_MS);

      try {
        await apiFetch<AiFeedbackResponse>(
          `/api/ai-insights/${encodeInsightPathSegment(insight.id)}/feedback`,
          {
            method: "POST",
            body: JSON.stringify({ verdict }),
          },
        );
        notifyAiOverviewChanged();
        return true;
      } catch {
        if (undoTimerRef.current !== null) {
          window.clearTimeout(undoTimerRef.current);
          undoTimerRef.current = null;
        }
        setFeedbackState((prev) =>
          prev.section === section
            ? rollbackDismissInsightState(prev, insight.id)
            : prev,
        );
        return false;
      }
    },
    [section],
  );

  const undoFeedback = useCallback(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setFeedbackState((prev) =>
      prev.section === section ? undoDismissInsightState(prev) : prev,
    );
    notifyAiOverviewChanged();
  }, [section]);

  const isCurrentSection = dataState.section === section;
  const status = isCurrentSection ? dataState.status : "loading";
  const rawInsights = useMemo(
    () => (isCurrentSection ? dataState.insights : []),
    [isCurrentSection, dataState.insights],
  );
  const dismissedIds =
    feedbackState.section === section ? feedbackState.dismissedIds : EMPTY_DISMISSED;
  const undoEntry =
    feedbackState.section === section ? feedbackState.undoEntry : null;

  const visibleInsights = useMemo(
    () => applyOptimisticDismiss(rawInsights, dismissedIds),
    [rawInsights, dismissedIds],
  );

  const severityCounts = useMemo(
    () => countBySeverity(visibleInsights),
    [visibleInsights],
  );

  const refresh = useCallback(async () => {
    await fetchSection(section);
  }, [fetchSection, section]);

  return {
    status,
    summary: isCurrentSection ? dataState.summary : null,
    generatedAt: isCurrentSection ? dataState.generatedAt : null,
    insights: visibleInsights,
    severityCounts,
    undoEntry,
    submitFeedback,
    undoFeedback,
    refresh,
  };
}

/** Încarcă insignele din meniul lateral din GET /api/ai-insights/overview, cu refresh la 60s. */
export function useAiOverview(
  enabled: boolean,
): Record<string, AiOverviewSection> {
  const [sections, setSections] = useState<Record<string, AiOverviewSection>>({});

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const load = async () => {
      try {
        const res = await apiFetch<unknown>("/api/ai-insights/overview");
        if (!active) return;
        if (isValidOverviewResponse(res)) {
          setSections(res.sections);
        }
      } catch {
        if (active) setSections({});
      }
    };

    void load();

    const interval = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      void load();
    }, REFRESH_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void load();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onOverviewChanged = () => {
      void load();
    };
    overviewListeners.add(onOverviewChanged);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      overviewListeners.delete(onOverviewChanged);
    };
  }, [enabled]);

  return sections;
}
