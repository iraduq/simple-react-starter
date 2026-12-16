import { expect, test } from "@playwright/test";
import { collectPageErrors, mockApi } from "./helpers";

const signIn = (page: import("@playwright/test").Page) =>
  page.addInitScript(() => {
    localStorage.setItem("casaesy_auth_session", "1");
    localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
  });
const admin = () => ({
  json: { email: "admin@x.ro", role: "admin", first_name: "Radu", last_name: "Admin", permissions: ["users:read", "users:update"] },
});
const accept = async (page: import("@playwright/test").Page) => {
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();
};

test.describe("părerea oaspetelui în timpul șederii", () => {
  test("o notă mică trimite părerea și spune că recepția a fost anunțată", async ({ page }) => {
    const errors = collectPageErrors(page);
    await signIn(page);
    const seen = await mockApi(page, {
      "/auth/me": () => ({ json: { email: "ana@x.ro", role: "customer", first_name: "Ana", last_name: "P", permissions: [] } }),
      "/api/stay-feedback": () => ({ json: { case_opened: true, message: "Ne pare rău, colegii de la recepție au fost anunțați." } }),
    });
    await page.goto("/feedback/BK-1A2B3C4D");
    await accept(page);
    await expect(page.getByRole("button", { name: "Trimite" })).toBeDisabled();

    await page.getByRole("radio", { name: /^2 din 5/ }).click();
    await page.getByLabel(/Ce putem face mai bine/).fill("Aerul condiționat nu merge");
    await page.getByRole("button", { name: "Trimite" }).click();

    await expect(page.getByText("colegii de la recepție au fost anunțați")).toBeVisible();
    const sent = seen.find((r) => r.path === "/api/stay-feedback");
    expect(sent?.body).toMatchObject({ booking_code: "BK-1A2B3C4D", rating: 2, comment: "Aerul condiționat nu merge" });
    expect(errors).toEqual([]);
  });

  test("fără autentificare ești trimis la login", async ({ page }) => {
    await mockApi(page);
    await page.goto("/feedback/BK-1A2B3C4D");
    await expect(page).toHaveURL(/login/);
  });
});

test.describe("panouri AI pentru personal", () => {
  test("recepția rezolvă un oaspete nemulțumit cu un click și vede codul cuponului", async ({ page }) => {
    await signIn(page);
    let open = true;
    const item = {
      id: 7, guest_name: "Ana Popescu", unit_number: "101", source: "chat", rating: 1, summary: "Aerul condiționat nu merge",
      category: "climatizare", severity: "high", status: "open", resolution: null, coupon_code: null, created_at: new Date().toISOString(),
      suggestions: [{ action: "coupon", label: "Trimite cupon", percent: 15 }, { action: "room_change", label: "Schimbă camera" }],
    };
    const seen = await mockApi(page, {
      "/auth/me": admin,
      "/api/recovery/cases": () => ({ json: open ? [item] : [] }),
      "/api/recovery/cases/7/resolve": () => {
        open = false;
        return { json: { ...item, status: "resolved", coupon_code: "DESOLE-AB12CD" } };
      },
    });
    await page.goto("/admin?tab=recovery");
    await accept(page);
    await expect(page.getByText("Aerul condiționat nu merge")).toBeVisible();
    await expect(page.getByText("Urgent", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: /Trimite cupon \(15%\)/ }).click();

    await expect(page.getByText("Niciun oaspete nemulțumit în acest moment")).toBeVisible();
    const call = seen.find((r) => r.path === "/api/recovery/cases/7/resolve");
    expect(call?.body).toMatchObject({ action: "coupon", percent: 15 });
  });

  test("managerul vede propunerea de preț cu motiv și o aplică", async ({ page }) => {
    await signIn(page);
    let pending = true;
    const proposal = {
      id: 3, room_title: "Dublă", start_date: "2026-12-26", end_date: "2026-12-28", current_price: 400, suggested_price: 520,
      change_pct: 30, reason: "Ocupare 100% cu 5 zile înainte: cererea depășește oferta.", status: "pending", signals: {},
    };
    const seen = await mockApi(page, {
      "/auth/me": admin,
      "/api/revenue/proposals": () => ({ json: pending ? [proposal] : [] }),
      "/api/revenue/forecast": () => ({ json: Array.from({ length: 5 }, (_, i) => ({ date: `2026-12-2${i}`, occupancy_pct: 20 * i, last_year_pct: null })) }),
      "/api/revenue/proposals/3/approve": () => {
        pending = false;
        return { json: { ...proposal, status: "approved" } };
      },
    });
    await page.goto("/admin?tab=revenue_ai");
    await accept(page);
    await expect(page.getByText("Ocupare 100% cu 5 zile înainte")).toBeVisible();
    await expect(page.getByText(/400 RON/)).toBeVisible();

    await page.getByRole("button", { name: "Aplică prețul" }).click();

    await expect(page.getByText("Nicio propunere de preț în așteptare.")).toBeVisible();
    expect(seen.some((r) => r.path === "/api/revenue/proposals/3/approve" && r.method === "POST")).toBe(true);
  });
});

test.describe("conversație vocală în chat", () => {
  test("fără acces la microfon oprește modul și spune de ce", async ({ page }) => {
    await signIn(page);
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.reject(new Error("denied")) },
        configurable: true,
      });
    });
    await mockApi(page, { "/ws/ticket": () => ({ json: { ticket: "t" } }) });
    await page.goto("/");
    await accept(page);
    await page.getByRole("button", { name: "Deschide asistentul virtual" }).last().click();

    await page.getByRole("button", { name: "Pornește conversația vocală" }).click();

    await expect(page.getByText(/Nu am acces la microfon/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Pornește conversația vocală" })).toBeVisible();
  });

  test("cu microfon ascultă, iar butonul de oprire readuce câmpul de text", async ({ page }) => {
    await signIn(page);
    await page.addInitScript(() => {
      // un flux audio real (liniște), ca analiza de sunet să funcționeze fără microfon fizic
      Object.defineProperty(navigator, "mediaDevices", {
        value: { getUserMedia: () => Promise.resolve(new AudioContext().createMediaStreamDestination().stream) },
        configurable: true,
      });
      class FakeRecorder {
        state = "inactive";
        mimeType = "audio/webm";
        ondataavailable: ((e: unknown) => void) | null = null;
        onstop: (() => void) | null = null;
        static isTypeSupported() { return true; }
        start() { this.state = "recording"; }
        stop() { this.state = "inactive"; this.onstop?.(); }
      }
      (window as unknown as { MediaRecorder: unknown }).MediaRecorder = FakeRecorder;
    });
    await mockApi(page, { "/ws/ticket": () => ({ json: { ticket: "t" } }) });
    await page.goto("/");
    await accept(page);
    await page.getByRole("button", { name: "Deschide asistentul virtual" }).last().click();

    await page.getByRole("button", { name: "Pornește conversația vocală" }).click();
    await expect(page.getByText("Te ascult… vorbește liber")).toBeVisible();

    await page.getByRole("button", { name: "Oprește conversația vocală" }).click();
    await expect(page.getByPlaceholder(/Scrie sau apasă microfonul|Întreabă sau comandă/)).toBeVisible();
  });
});
