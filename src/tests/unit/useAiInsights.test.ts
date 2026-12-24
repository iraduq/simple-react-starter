import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "bun:test";
import {
  FIXTURE_BOOKINGS_INSIGHTS,
  FIXTURE_CORRELATIONS,
  FIXTURE_MAINTENANCE_INSIGHTS,
  FIXTURE_OVERVIEW,
  FIXTURE_STATS,
} from "../../lib/aiInsightsFixtures";
import {
  AI_INSIGHTS_EXCLUDED_TABS,
  AI_SECTION_TO_TAB,
  TAB_TO_AI_SECTION,
  VALID_AI_SECTIONS,
  type AiInsight,
} from "../../lib/aiInsightsTypes";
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

  it("fiecare cheie de tab din AdminDashboard este fie în TAB_TO_AI_SECTION, fie în lista explicită de excepții", () => {
    const dashboardPath = resolve(
      import.meta.dir,
      "../../components/admin/AdminDashboard.tsx",
    );
    const source = readFileSync(dashboardPath, "utf8");
    const tabKeyBlock = source.match(/export type TabKey =([\s\S]*?);/);
    expect(tabKeyBlock).not.toBeNull();

    const tabKeys = Array.from(tabKeyBlock![1].matchAll(/"([a-z0-9_]+)"/g)).map(
      (m) => m[1],
    );
    expect(tabKeys.length).toBeGreaterThan(20);

    const mappedSet = new Set(Object.keys(TAB_TO_AI_SECTION));
    const excludedSet = new Set(AI_INSIGHTS_EXCLUDED_TABS);
    const validSectionsSet = new Set<string>(VALID_AI_SECTIONS);

    for (const key of tabKeys) {
      const inMap = mappedSet.has(key);
      const inExcluded = excludedSet.has(key);
      expect(inMap || inExcluded).toBe(true);
      expect(inMap && inExcluded).toBe(false);
    }

    // Fiecare valoare mapată este o secțiune validă din contract
    for (const section of Object.values(TAB_TO_AI_SECTION)) {
      expect(validSectionsSet.has(section)).toBe(true);
    }

    // Fiecare secțiune validă are cel puțin un tab asociat în harta inversă
    for (const section of VALID_AI_SECTIONS) {
      expect(typeof AI_SECTION_TO_TAB[section]).toBe("string");
    }
  });
});
