import { describe, it, expect, afterEach } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ChatInsightsPanel from "../../components/admin/ChatInsightsPanel";

const realFetch = globalThis.fetch;
const requested: string[] = [];

const data: Record<string, object> = {
  "security-metrics": {
    total_incidents: 3,
    by_type: { prompt_injection: 3 },
    recent_incidents: [{ timestamp: 1760000000, type: "prompt_injection", session_id: "abc", risk_score: 0.9, flags: [] }],
  },
  metrics: { counters: { requests: 41 }, latency_ms: { p50: 820, p95: 2100, n: 41 }, sessions_active: 5 },
  compare: {
    current_period: "2026-12", previous_period: "2026-11", current_messages: 120, previous_messages: 100,
    growth_rate_pct: 20, current_avg_latency_ms: 900, previous_avg_latency_ms: 1000,
    current_positive_feedback_pct: 80, previous_positive_feedback_pct: 70,
  },
  monthly: {
    period: "2026-12", total_conversations: 17, total_messages: 120, intent_distribution: { booking: 9 },
    language_distribution: { ro: 100 }, feedback_stats: { rating_1: 8 }, executive_ai_summary: "Luna bună.",
  },
};

const serve = () => {
  requested.length = 0;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = String(input);
    requested.push(path);
    const key = ["security-metrics", "compare", "monthly", "metrics"].find((k) => path.includes(k))!;
    return new Response(JSON.stringify(data[key]), { headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
};

afterEach(() => {
  cleanup();
  globalThis.fetch = realFetch;
});

describe("statistici chat", () => {
  it("arată incidentele de securitate, traficul și comparația", async () => {
    serve();

    render(<ChatInsightsPanel />);

    expect((await screen.findByTestId("incidents")).textContent).toContain("3");
    expect((await screen.findByTestId("latency")).textContent).toContain("820");
    expect((await screen.findByTestId("growth")).textContent).toContain("+20%");
  });

  it("raportul lunar (generat de AI) se cere doar la apăsarea butonului", async () => {
    serve();
    render(<ChatInsightsPanel />);
    await screen.findByTestId("incidents");
    expect(requested.some((p) => p.includes("reports/monthly"))).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: /generează raportul/i }));

    expect(await screen.findByText("Luna bună.")).toBeDefined();
  });
});
