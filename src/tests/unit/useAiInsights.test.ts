import { beforeEach, describe, expect, it } from "bun:test";
import {
  FIXTURE_BOOKINGS_INSIGHTS,
  FIXTURE_CORRELATIONS,
  FIXTURE_MAINTENANCE_INSIGHTS,
  FIXTURE_OVERVIEW,
  FIXTURE_STATS,
} from "../../lib/aiInsightsFixtures";
import type { AiInsight } from "../../lib/aiInsightsTypes";
import {
  applyOptimisticDismiss,
  cacheSectionInsights,
  clearInsightCache,
  countBySeverity,
  dismissInsightState,
  isValidCorrelationsResponse,
  isValidOverviewResponse,
  isValidSectionResponse,
  isValidStatsResponse,
  lookupCachedInsight,
  rollbackDismissInsightState,
  sortInsightsByPriority,
  undoDismissInsightState,
  type OptimisticFeedbackState,
} from "../../lib/useAiInsights";

describe("useAiInsights — logică pură", () => {
  beforeEach(() => {
    clearInsightCache();
  });

  it("sortează observațiile descrescător după score și folosește severitatea la egalitate", () => {
    const low: AiInsight = {
      ...FIXTURE_BOOKINGS_INSIGHTS.insights[1],
      id: "low",
      score: 40,
      severity: "info",
    };
    const tieWarn: AiInsight = {
      ...FIXTURE_BOOKINGS_INSIGHTS.insights[0],
      id: "tie-warn",
      score: 80,
      severity: "warning",
    };
    const tieCrit: AiInsight = {
      ...FIXTURE_BOOKINGS_INSIGHTS.insights[0],
      id: "tie-crit",
      score: 80,
      severity: "critical",
    };
    const top: AiInsight = {
      ...FIXTURE_BOOKINGS_INSIGHTS.insights[0],
      id: "top",
      score: 95,
      severity: "opportunity",
    };

    const input = [low, tieWarn, tieCrit, top];
    const sorted = sortInsightsByPriority(input);

    expect(sorted.map((x) => x.id)).toEqual(["top", "tie-crit", "tie-warn", "low"]);
    // Nu mută array-ul original
    expect(input.map((x) => x.id)).toEqual(["low", "tie-warn", "tie-crit", "top"]);
  });

  it("numără corect observațiile pe severități", () => {
    const counts = countBySeverity([
      ...FIXTURE_BOOKINGS_INSIGHTS.insights,
      ...FIXTURE_MAINTENANCE_INSIGHTS.insights,
    ]);
    expect(counts).toEqual({
      critical: 1,
      warning: 1,
      opportunity: 1,
      info: 0,
    });
  });

  it("ascunde optimist observația la feedback și o restaurează la Anulează", () => {
    const insights = FIXTURE_BOOKINGS_INSIGHTS.insights;
    const target = insights[0];
    const initial: OptimisticFeedbackState = {
      section: "bookings",
      dismissedIds: new Set<string>(),
      undoEntry: null,
    };

    const dismissed = dismissInsightState(initial, target, "useful");
    expect(dismissed.undoEntry).toEqual({ insight: target, verdict: "useful" });
    expect(
      applyOptimisticDismiss(insights, dismissed.dismissedIds).map((i) => i.id),
    ).toEqual([insights[1].id]);

    const undone = undoDismissInsightState(dismissed);
    expect(undone.undoEntry).toBeNull();
    expect(
      applyOptimisticDismiss(insights, undone.dismissedIds).map((i) => i.id),
    ).toEqual(insights.map((i) => i.id));
  });

  it("face rollback corect dacă cererea de feedback eșuează pe server", () => {
    const [first, second] = FIXTURE_BOOKINGS_INSIGHTS.insights;
    let state: OptimisticFeedbackState = {
      section: "bookings",
      dismissedIds: new Set<string>(),
      undoEntry: null,
    };
    state = dismissInsightState(state, first, "not_relevant");
    state = dismissInsightState(state, second, "snooze");

    const rolled = rollbackDismissInsightState(state, first.id);
    expect(rolled.dismissedIds.has(first.id)).toBe(false);
    expect(rolled.dismissedIds.has(second.id)).toBe(true);
    expect(rolled.undoEntry?.insight.id).toBe(second.id);
  });

  it("memorează și regăsește observațiile din cache pentru chip-urile related", () => {
    cacheSectionInsights(FIXTURE_MAINTENANCE_INSIGHTS.insights);
    const cached = lookupCachedInsight("maintenance:cluster:ac_floor2");
    expect(cached).toEqual({
      title: "3 sesizări climatizare la etajul 2",
      section: "maintenance",
    });
    expect(lookupCachedInsight("inexistent")).toBeNull();
  });

  it("validează defensiv formele răspunsurilor API (ignoră [] sau {} de la mock-uri generice)", () => {
    expect(isValidSectionResponse(FIXTURE_BOOKINGS_INSIGHTS)).toBe(true);
    expect(isValidSectionResponse([])).toBe(false);
    expect(isValidSectionResponse({})).toBe(false);

    expect(isValidOverviewResponse(FIXTURE_OVERVIEW)).toBe(true);
    expect(isValidOverviewResponse([])).toBe(false);

    expect(isValidCorrelationsResponse(FIXTURE_CORRELATIONS)).toBe(true);
    expect(isValidCorrelationsResponse([])).toBe(true);
    expect(isValidCorrelationsResponse({})).toBe(false);

    expect(isValidStatsResponse(FIXTURE_STATS)).toBe(true);
    expect(isValidStatsResponse([])).toBe(false);
    expect(isValidStatsResponse({})).toBe(false);
  });
});
