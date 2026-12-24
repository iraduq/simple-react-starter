import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, mockApi } from "./helpers";

const signIn = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem("casaesy_auth_session", "1");
    localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
  });

const adminUser = () => ({
  json: {
    email: "admin@x.ro",
    role: "admin",
    first_name: "Radu",
    last_name: "Admin",
    permissions: ["users:read", "users:update"],
  },
});

const baseCapabilities = () => ({
  json: {
    role: "admin",
    role_label: "Administrator",
    tools: ["open_recovery_cases", "propose_resolve_recovery_case", "pending_price_proposals", "propose_price_decision"],
    suggestions: [
      "Ce oaspeți nemulțumiți așteaptă răspuns?",
      "Ce propuneri de preț sunt în așteptare?",
    ],
  },
});

const baseBriefing = () => ({
  json: {
    date: "2026-12-24",
    greeting_name: "Radu",
    role: "admin",
    role_label: "Administrator",
    operations: {
      arrivals: [],
      turnarounds: [],
      no_show_risk: [],
      open_recovery: 1,
      high_recovery: 0,
      overdue_tickets: 0,
      tomorrow_arrivals: 0,
    },
    stats: {
      total_units: 12,
      dirty_units: 2,
      maintenance_units: 0,
      active_orders: 0,
      occupancy_today_pct: 74,
      revenue_month_ron: 42500,
    },
    telegram_configured: false,
    can_send_telegram: false,
  },
});

const acceptCookies = async (page: Page) => {
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();
};

const openCopilot = async (page: Page) => {
  await expect(page.getByText(/Briefing matinal/i)).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog", { name: /Copilot AI/i })).toBeVisible();
};

test.describe("Staff Copilot — acțiuni în așteptare", () => {
  test("afișează cardul cu previzualizarea, nu confirmă fără click și trimite tokenul o singură dată la Confirmă", async ({ page }) => {
    const errors = collectPageErrors(page);
    await signIn(page);

    const pendingAction = {
      token: "tok-recovery-101",
      kind: "recovery_resolve",
      preview: "Caz #7, camera 101 (climatizare, high): trimite un cupon de scuze (15%). Oaspetele Ana Popescu va primi un email.",
      status: "pending",
      expires_in: 272,
    };

    const seen = await mockApi(page, {
      "/auth/me": adminUser,
      "/staff-copilot/capabilities": baseCapabilities,
      "/staff-copilot/briefing": baseBriefing,
      "/staff-copilot/actions": () => ({ json: [] }),
      "/staff-copilot/ask": () => ({
        json: {
          reply: "Am pregătit propunerea de cupon 15% pentru camera 101. Verifică detaliile și confirmă.",
          role: "admin",
          tools_available: ["propose_resolve_recovery_case"],
          tools_used: ["propose_resolve_recovery_case"],
          actions: [],
          pending_actions: [pendingAction],
          suggestions: ["Ce alte cazuri mai sunt deschise?"],
          model: "gemini-2.5-flash",
        },
      }),
      "/staff-copilot/actions/tok-recovery-101/confirm": () => ({
        json: {
          ...pendingAction,
          status: "confirmed",
          expires_in: 265,
          result: "Caz #7 rezolvat: coupon, cupon DESOLE-AB12CD",
        },
      }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    await openCopilot(page);

    const dialog = page.getByRole("dialog", { name: /Copilot AI/i });
    const input = dialog.locator('input[type="text"]');
    await input.fill("dă 15% cupon oaspetelui din 101");
    await dialog.getByRole("button", { name: /Execută/i }).click();

    const card = dialog.getByRole("group", { name: "Acțiune în așteptare" });
    await expect(card).toBeVisible();
    await expect(card.getByText("Rezolvare caz de oaspete")).toBeVisible();
    await expect(card.getByText(pendingAction.preview)).toBeVisible();
    await expect(card.getByText("Nimic nu s-a executat încă")).toBeVisible();
    await expect(card.getByText(/expiră în 4:3[0-2]/)).toBeVisible();

    // Enter nu confirmă niciodată automat
    await input.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    expect(seen.filter((r) => r.path.includes("/confirm"))).toHaveLength(0);

    // Click pe Confirmă trimite exact tokenul o singură dată
    const confirmBtn = card.getByRole("button", { name: /Confirmă acțiunea: Rezolvare caz de oaspete/i });
    await confirmBtn.click();

    await expect(card.getByText("Caz #7 rezolvat: coupon, cupon DESOLE-AB12CD")).toBeVisible();
    await expect(confirmBtn).toHaveCount(0);

    const confirmCalls = seen.filter((r) => r.path === "/staff-copilot/actions/tok-recovery-101/confirm" && r.method === "POST");
    expect(confirmCalls).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  test("la 410 arată mesaj uman de expirare fără cod HTTP și oferă Cere din nou", async ({ page }) => {
    await signIn(page);
    let askCount = 0;

    const firstAction = {
      token: "tok-price-expired",
      kind: "price_decision",
      preview: "Aplică propunerea #3: 400 → 520 RON (+30%), 26.12–28.12. Motiv: Ocupare mare.",
      status: "pending",
      expires_in: 180,
    };
    const refreshedAction = {
      ...firstAction,
      token: "tok-price-fresh",
      expires_in: 300,
    };

    const seen = await mockApi(page, {
      "/auth/me": adminUser,
      "/staff-copilot/capabilities": baseCapabilities,
      "/staff-copilot/briefing": baseBriefing,
      "/staff-copilot/actions": () => ({ json: [] }),
      "/staff-copilot/ask": () => {
        askCount += 1;
        return {
          json: {
            reply: "Am pregătit aprobarea propunerii de preț #3.",
            role: "admin",
            tools_available: ["propose_price_decision"],
            tools_used: ["propose_price_decision"],
            actions: [],
            pending_actions: [askCount === 1 ? firstAction : refreshedAction],
            suggestions: [],
            model: "gemini-2.5-flash",
          },
        };
      },
      "/staff-copilot/actions/tok-price-expired/confirm": () => ({
        status: 410,
        json: { detail: "Acțiunea a expirat. Cere-o din nou." },
      }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    await openCopilot(page);

    const dialog = page.getByRole("dialog", { name: /Copilot AI/i });
    await dialog.locator('input[type="text"]').fill("aprobă prețul pentru weekend");
    await dialog.getByRole("button", { name: /Execută/i }).click();

    const firstCard = dialog.getByRole("group", { name: "Acțiune în așteptare" }).first();
    await expect(firstCard.getByText("Decizie de preț")).toBeVisible();
    await firstCard.getByRole("button", { name: /Confirmă acțiunea: Decizie de preț/i }).click();

    await expect(firstCard.getByRole("alert")).toContainText(/expirat/i);
    await expect(firstCard.getByRole("alert")).not.toContainText("410");

    await firstCard.getByRole("button", { name: /Cere din nou/i }).click();
    await expect(dialog.getByRole("group", { name: "Acțiune în așteptare" })).toHaveCount(2);

    const askCalls = seen.filter((r) => r.path === "/staff-copilot/ask");
    expect(askCalls).toHaveLength(2);
    expect(askCalls[1]?.body).toMatchObject({ question: "aprobă prețul pentru weekend" });
  });

  test("Anulează apelează cancel, nu apelează confirm și marchează cardul Anulat", async ({ page }) => {
    await signIn(page);

    const pendingAction = {
      token: "tok-cancel-202",
      kind: "recovery_resolve",
      preview: "Caz #9, camera 202 (zgomot, medium): oferă micul dejun gratuit.",
      status: "pending",
      expires_in: 240,
    };

    const seen = await mockApi(page, {
      "/auth/me": adminUser,
      "/staff-copilot/capabilities": baseCapabilities,
      "/staff-copilot/briefing": baseBriefing,
      "/staff-copilot/actions": () => ({ json: [] }),
      "/staff-copilot/ask": () => ({
        json: {
          reply: "Am pregătit oferta de mic dejun gratuit pentru camera 202.",
          role: "admin",
          tools_available: ["propose_resolve_recovery_case"],
          tools_used: ["propose_resolve_recovery_case"],
          actions: [],
          pending_actions: [pendingAction],
          suggestions: [],
          model: "gemini-2.5-flash",
        },
      }),
      "/staff-copilot/actions/tok-cancel-202/cancel": () => ({
        json: { ...pendingAction, status: "cancelled" },
      }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    await openCopilot(page);

    const dialog = page.getByRole("dialog", { name: /Copilot AI/i });
    await dialog.locator('input[type="text"]').fill("oferă mic dejun gratuit camerei 202");
    await dialog.getByRole("button", { name: /Execută/i }).click();

    const card = dialog.getByRole("group", { name: "Acțiune în așteptare" });
    await card.getByRole("button", { name: /Anulează acțiunea: Rezolvare caz de oaspete/i }).click();

    await expect(card.getByText("Anulat", { exact: true })).toBeVisible();
    await expect(card.getByRole("button", { name: /Confirmă/i })).toHaveCount(0);
    expect(seen.some((r) => r.path === "/staff-copilot/actions/tok-cancel-202/cancel" && r.method === "POST")).toBe(true);
    expect(seen.some((r) => r.path.includes("/confirm"))).toBe(false);
  });

  test("reîncarcă acțiunile din GET /staff-copilot/actions la deschidere și ascunde butoanele la expirare", async ({ page }) => {
    await signIn(page);

    const expiringAction = {
      token: "tok-expiring-soon",
      kind: "price_decision",
      preview: "Respinge propunerea #5: 350 → 420 RON (+20%), 01.07–03.07.",
      status: "pending",
      expires_in: 2,
    };

    const seen = await mockApi(page, {
      "/auth/me": adminUser,
      "/staff-copilot/capabilities": baseCapabilities,
      "/staff-copilot/briefing": baseBriefing,
      "/staff-copilot/actions": () => ({ json: [expiringAction] }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    await openCopilot(page);

    const dialog = page.getByRole("dialog", { name: /Copilot AI/i });
    const card = dialog.getByRole("group", { name: "Acțiune în așteptare" });
    await expect(card).toBeVisible();
    await expect(card.getByText(expiringAction.preview)).toBeVisible();

    // Așteaptă expirarea cronometrului (2 secunde)
    await expect(card.getByText("Expirat", { exact: true })).toBeVisible({ timeout: 5000 });
    await expect(card.getByRole("button", { name: /Confirmă/i })).toHaveCount(0);
    await expect(card.getByRole("button", { name: /Anulează/i })).toHaveCount(0);
    expect(seen.some((r) => r.path === "/staff-copilot/actions" && r.method === "GET")).toBe(true);
    expect(seen.some((r) => r.path.includes("/confirm"))).toBe(false);
  });

  test("la 375px cardul ocupă toată lățimea și butoanele sunt unul sub altul fără derulare orizontală", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await signIn(page);

    const pendingAction = {
      token: "tok-mobile-375",
      kind: "recovery_resolve",
      preview: "Caz #12, camera 305 (curățenie, high): trimite un cupon de scuze (20%). Oaspetele Ion Ionescu va primi un email.",
      status: "pending",
      expires_in: 250,
    };

    await mockApi(page, {
      "/auth/me": adminUser,
      "/staff-copilot/capabilities": baseCapabilities,
      "/staff-copilot/briefing": baseBriefing,
      "/staff-copilot/actions": () => ({ json: [pendingAction] }),
    });

    await page.goto("/admin?tab=bookings");
    await acceptCookies(page);
    await openCopilot(page);

    const dialog = page.getByRole("dialog", { name: /Copilot AI/i });
    const card = dialog.getByRole("group", { name: "Acțiune în așteptare" });
    await expect(card).toBeVisible();

    const confirmBtn = card.getByRole("button", { name: /Confirmă acțiunea/i });
    const cancelBtn = card.getByRole("button", { name: /Anulează acțiunea/i });
    const [cardBox, confirmBox, cancelBox] = await Promise.all([
      card.boundingBox(),
      confirmBtn.boundingBox(),
      cancelBtn.boundingBox(),
    ]);

    expect(cardBox).not.toBeNull();
    expect(confirmBox).not.toBeNull();
    expect(cancelBox).not.toBeNull();
    // Cardul ocupă aproape toată lățimea ferestrei la 375px
    expect(cardBox!.width).toBeGreaterThan(300);
    // Butoanele sunt unul sub altul
    expect(cancelBox!.y).toBeGreaterThan(confirmBox!.y + confirmBox!.height - 2);
    // Fără derulare orizontală
    const hasHorizontalScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasHorizontalScroll).toBe(false);
  });
});
