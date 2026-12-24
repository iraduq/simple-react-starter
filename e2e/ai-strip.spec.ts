import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, expectNoHorizontalScroll, mockApi } from "./helpers";
import {
  FIXTURE_BOOKINGS_INSIGHTS,
  FIXTURE_CORRELATIONS,
  FIXTURE_MAINTENANCE_INSIGHTS,
  FIXTURE_OVERVIEW,
  FIXTURE_PROPOSE_RESPONSE,
  FIXTURE_STATS,
} from "../src/lib/aiInsightsFixtures";
import { TAB_TO_AI_SECTION, VALID_AI_SECTIONS } from "../src/lib/aiInsightsTypes";

const signIn = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem("casaesy_auth_session", "1");
    localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
  });

const adminAuth = () => ({
  json: {
    email: "admin@x.ro",
    role: "admin",
    first_name: "Radu",
    last_name: "Admin",
    permissions: ["users:read", "users:update"],
  },
});

const acceptCookies = async (page: Page) => {
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();
};

test.describe("Bara AI observă (AiStrip), insigne, corelații și calitate", () => {
  test("afișează observațiile ordonate, dovezile la 'De ce spune asta?' și insignele din meniul lateral", async ({ page }) => {
    const errors = collectPageErrors(page);
    await signIn(page);

    // Trimite intenționat în ordine inversă ca să verificăm și sortarea descrescătoare
    const unsortedBookings = {
      ...FIXTURE_BOOKINGS_INSIGHTS,
      insights: [...FIXTURE_BOOKINGS_INSIGHTS.insights].reverse(),
    };

    await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ json: FIXTURE_OVERVIEW }),
      "/api/ai-insights/bookings": () => ({ json: unsortedBookings }),
      "/api/ai-insights/maintenance": () => ({ json: FIXTURE_MAINTENANCE_INSIGHTS }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);

    // Insigne în meniul lateral
    const bookingsBadge = page.locator('[data-ai-badge="bookings"]').first();
    await expect(bookingsBadge).toBeVisible();
    await expect(bookingsBadge).toHaveText("2");
    await expect(bookingsBadge).toHaveAttribute("data-severity", "critical");

    const maintenanceBadge = page.locator('[data-ai-badge="maintenance"]').first();
    await expect(maintenanceBadge).toBeVisible();
    await expect(maintenanceBadge).toHaveText("1");
    await expect(maintenanceBadge).toHaveAttribute("data-severity", "warning");

    // Bara compactă
    const strip = page.getByRole("region", { name: "Observații AI" });
    await expect(strip).toBeVisible();
    await expect(strip.getByText(FIXTURE_BOOKINGS_INSIGHTS.summary!)).toBeVisible();

    // Extindere și verificare ordine descrescătoare după score (92 înainte de 68)
    await strip.getByRole("button", { name: /Extinde observațiile AI/i }).click();
    const titles = strip.locator("article h4");
    await expect(titles.nth(0)).toHaveText("2 sosiri cu risc de neprezentare");
    await expect(titles.nth(1)).toHaveText("Cerere ridicată pentru weekendul viitor");

    // „De ce spune asta?” dezvăluie dovezile cu valori și link clicabil
    await strip.getByRole("button", { name: /De ce spune asta\? 2 sosiri/i }).click();
    await expect(strip.getByText("Plată neîncasată")).toBeVisible();
    await expect(strip.getByText("Camerele 101, 204")).toBeVisible();

    await strip.getByRole("button", { name: /Deschide Plată neîncasată: 2 rezervări/i }).click();
    await expect(page).toHaveURL(/tab=bookings/);
    await expect(page).toHaveURL(/q=status%3Dpending/);

    expect(errors).toEqual([]);
  });

  test("feedback-ul trimite exact verdictul, ascunde observația și permite Anulează", async ({ page }) => {
    await signIn(page);

    const seen = await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ json: FIXTURE_OVERVIEW }),
      "/api/ai-insights/bookings": () => ({ json: FIXTURE_BOOKINGS_INSIGHTS }),
      "/api/ai-insights/bookings:no_show:2026-12-24/feedback": () => ({ json: { ok: true } }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);

    const strip = page.getByRole("region", { name: "Observații AI" });
    await strip.getByRole("button", { name: /Extinde observațiile AI/i }).click();
    await expect(strip.getByText("2 sosiri cu risc de neprezentare")).toBeVisible();

    await strip.getByRole("button", { name: /Marchează util: 2 sosiri/i }).click();

    // Observația dispare imediat din listă
    await expect(strip.locator("article h4", { hasText: "2 sosiri cu risc de neprezentare" })).toHaveCount(0);

    // Feedback-ul trimite exact verdictul
    const fbCall = seen.find((r) => r.path === "/api/ai-insights/bookings:no_show:2026-12-24/feedback");
    expect(fbCall?.method).toBe("POST");
    expect(fbCall?.body).toEqual({ verdict: "useful" });

    // Anulează readuce observația în listă
    await strip.getByRole("button", { name: /Anulează feedback-ul/i }).click();
    await expect(strip.locator("article h4", { hasText: "2 sosiri cu risc de neprezentare" })).toBeVisible();
  });

  test("acțiunea propose cere pending_action și afișează cardul de confirmare cu Confirmă", async ({ page }) => {
    await signIn(page);

    const seen = await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ json: FIXTURE_OVERVIEW }),
      "/api/ai-insights/bookings": () => ({ json: FIXTURE_BOOKINGS_INSIGHTS }),
      "/api/ai-insights/bookings:no_show:2026-12-24/actions/remind": () => ({
        json: FIXTURE_PROPOSE_RESPONSE,
      }),
      "/staff-copilot/actions/tok-insight-remind-1/confirm": () => ({
        json: {
          ...FIXTURE_PROPOSE_RESPONSE.pending_action,
          status: "confirmed",
          result: "Mementoul a fost trimis pentru 2 rezervări.",
        },
      }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);

    const strip = page.getByRole("region", { name: "Observații AI" });
    await strip.getByRole("button", { name: /Extinde observațiile AI/i }).click();

    await strip.getByRole("button", { name: /Trimite memento — 2 sosiri/i }).click();

    const confirmCard = strip.getByRole("group", { name: "Acțiune în așteptare" });
    await expect(confirmCard).toBeVisible();
    await expect(confirmCard.getByRole("heading", { name: "Memento de plată" })).toBeVisible();
    await expect(confirmCard.getByText(FIXTURE_PROPOSE_RESPONSE.pending_action.preview)).toBeVisible();
    await expect(confirmCard.getByText("Nimic nu s-a executat încă")).toBeVisible();

    await confirmCard.getByRole("button", { name: /Confirmă acțiunea/i }).click();
    await expect(confirmCard.getByText("Mementoul a fost trimis pentru 2 rezervări.")).toBeVisible();

    expect(
      seen.some((r) => r.path === "/api/ai-insights/bookings:no_show:2026-12-24/actions/remind" && r.method === "POST"),
    ).toBe(true);
    expect(
      seen.some((r) => r.path === "/staff-copilot/actions/tok-insight-remind-1/confirm" && r.method === "POST"),
    ).toBe(true);
  });

  test("la 403 și 404 bara AI și panoul de statistici se ascund fără să strice tab-ul", async ({ page }) => {
    const errors = collectPageErrors(page);
    await signIn(page);

    await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ status: 403, json: { detail: "Fără acces" } }),
      "/api/ai-insights/bookings": () => ({ status: 404, json: { detail: "Secțiunea nu există." } }),
      "/api/ai-insights/maintenance": () => ({ status: 403, json: { detail: "Nu ai acces la această secțiune." } }),
      "/api/ai-insights/stats": () => ({ status: 403, json: { detail: "Doar conducerea vede statisticile." } }),
      "/api/ai-insights/reports": () => ({ status: 403, json: { detail: "Fără acces" } }),
      "/api/chat/admin/reports/business-monthly": () => ({ status: 404, json: { detail: "Lipsă" } }),
      "/api/chat/admin/analytics/business-compare": () => ({ status: 404, json: { detail: "Lipsă" } }),
    });

    // 404 pe bookings
    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    await expect(page.getByRole("region", { name: "Observații AI" })).toHaveCount(0);
    await expect(page.getByRole("heading").first()).toBeVisible();

    // 403 pe maintenance
    await page.locator('[data-admin-tab="maintenance"]').first().click();
    await expect(page).toHaveURL(/tab=maintenance/);
    await expect(page.getByRole("region", { name: "Observații AI" })).toHaveCount(0);

    // 403 pe stats în Rapoarte ascunde panoul de calitate
    await page.locator('[data-admin-tab="analytics"]').first().click();
    await expect(page).toHaveURL(/tab=analytics/);
    await expect(page.getByRole("region", { name: "Calitatea sugestiilor AI" })).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test("tab-ul Rapoarte afișează Corelațiile și Calitatea sugestiilor AI", async ({ page }) => {
    await signIn(page);

    await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ json: FIXTURE_OVERVIEW }),
      "/api/ai-insights/reports": () => ({
        json: { section: "reports", generated_at: "2026-12-24T09:30:00+00:00", summary: null, insights: [] },
      }),
      "/api/ai-insights/correlations": () => ({ json: FIXTURE_CORRELATIONS }),
      "/api/ai-insights/stats": () => ({ json: FIXTURE_STATS }),
      "/api/chat/admin/reports/business-monthly": () => ({ status: 404, json: { detail: "Lipsă date" } }),
      "/api/chat/admin/analytics/business-compare": () => ({ status: 404, json: { detail: "Lipsă date" } }),
    });

    await page.goto("/admin?tab=analytics");
    await acceptCookies(page);

    // Stare goală discretă pe reports
    await expect(page.getByText("Totul în regulă aici")).toBeVisible();

    // Card corelații
    const corrSection = page.getByRole("region", { name: "Corelații detectate de AI" });
    await expect(corrSection).toBeVisible();
    await expect(corrSection.getByText("Aceeași cauză probabilă la etajul 2")).toBeVisible();

    // Panou calitate AI
    const statsSection = page.getByRole("region", { name: "Calitatea sugestiilor AI" });
    await expect(statsSection).toBeVisible();
    await expect(statsSection.getByText("78%")).toBeVisible();
    await expect(statsSection.getByText("Rezervări")).toBeVisible();

    // Click pe chip-ul Mentenanță din corelații navighează la tab-ul maintenance
    await corrSection.getByRole("button", { name: /Deschide secțiunea Mentenanță/i }).click();
    await expect(page).toHaveURL(/tab=maintenance/);
  });

  test("la 375 px bara AI încape fără derulare orizontală pe 3 tab-uri (bookings, maintenance, reviews)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await signIn(page);

    const reviewsFixture = {
      section: "reviews",
      generated_at: "2026-12-24T09:30:00+00:00",
      summary: "O temă recurentă în recenziile din ultima săptămână.",
      insights: [
        {
          id: "reviews:theme:zgomot",
          section: "reviews",
          title: "2 recenzii menționează zgomot la etajul 2",
          message: "Verifică unitățile de climatizare și izolația fonică pe etajul 2.",
          severity: "warning",
          score: 76,
          confidence: 0.81,
          evidence: [{ label: "Recenzii recente", value: "2 mențiuni", link: null }],
          actions: [],
          related: ["maintenance:cluster:ac_floor2"],
          first_seen: "2026-12-24T08:00:00+00:00",
        },
      ],
    };

    await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ json: FIXTURE_OVERVIEW }),
      "/api/ai-insights/bookings": () => ({ json: FIXTURE_BOOKINGS_INSIGHTS }),
      "/api/ai-insights/maintenance": () => ({ json: FIXTURE_MAINTENANCE_INSIGHTS }),
      "/api/ai-insights/reviews": () => ({ json: reviewsFixture }),
      "/api/ai-insights/bookings:no_show:2026-12-24/actions/remind": () => ({
        json: FIXTURE_PROPOSE_RESPONSE,
      }),
    });

    // 1. Bookings
    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    const bookingsStrip = page.getByRole("region", { name: "Observații AI" });
    await bookingsStrip.getByRole("button", { name: /Extinde observațiile AI/i }).click();
    await bookingsStrip.getByRole("button", { name: /De ce spune asta\? 2 sosiri/i }).click();
    await bookingsStrip.getByRole("button", { name: /Trimite memento — 2 sosiri/i }).click();
    await expect(bookingsStrip.getByRole("group", { name: "Acțiune în așteptare" })).toBeVisible();
    await expectNoHorizontalScroll(page);

    // 2. Maintenance
    await page.goto("/admin?tab=maintenance");
    const maintStrip = page.getByRole("region", { name: "Observații AI" });
    await maintStrip.getByRole("button", { name: /Extinde observațiile AI/i }).click();
    await expect(maintStrip.getByText("3 sesizări climatizare la etajul 2")).toBeVisible();
    await expectNoHorizontalScroll(page);

    // 3. Reviews
    await page.goto("/admin?tab=reviews");
    const revStrip = page.getByRole("region", { name: "Observații AI" });
    await revStrip.getByRole("button", { name: /Extinde observațiile AI/i }).click();
    await expect(revStrip.getByText("2 recenzii menționează zgomot la etajul 2")).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test("parcurge toate tab-urile din TAB_TO_AI_SECTION și cere /api/ai-insights/<secțiune>", async ({ page }) => {
    await signIn(page);

    const sectionMocks: Record<string, () => { status?: number; json: unknown }> = {
      "/auth/me": adminAuth,
      "/api/ai-insights/overview": () => ({ json: FIXTURE_OVERVIEW }),
      "/api/ai-insights/correlations": () => ({ json: [] }),
      "/api/ai-insights/stats": () => ({ status: 404, json: {} }),
      "/api/chat/admin/reports/business-monthly": () => ({ status: 404, json: {} }),
      "/api/chat/admin/analytics/business-compare": () => ({ status: 404, json: {} }),
    };

    for (const sec of VALID_AI_SECTIONS) {
      sectionMocks[`/api/ai-insights/${sec}`] = () => ({
        json: {
          section: sec,
          generated_at: "2026-12-24T09:30:00+00:00",
          summary: `Observații ${sec}`,
          insights: [],
        },
      });
    }

    const seen = await mockApi(page, sectionMocks);

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);

    for (const [tabKey, expectedSection] of Object.entries(TAB_TO_AI_SECTION)) {
      const startIndex = seen.length;
      const btn = page.locator(`[data-admin-tab="${tabKey}"]`).first();
      await expect(btn).toBeVisible();
      if (tabKey !== "bookings") {
        await btn.click();
      }
      await expect
        .poll(
          () =>
            seen
              .slice(tabKey === "bookings" ? 0 : startIndex)
              .some((r) => r.path === `/api/ai-insights/${expectedSection}` && r.method === "GET"),
          { message: `Tab-ul "${tabKey}" trebuia să ceară /api/ai-insights/${expectedSection}` },
        )
        .toBe(true);
    }
  });
});
