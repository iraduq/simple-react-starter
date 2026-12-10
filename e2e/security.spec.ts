import { expect, test } from "@playwright/test";
import { collectPageErrors, expectNoHorizontalScroll, mockApi } from "./helpers";

const CODE = "BK-1A2B3C4D";
const stay = {
  booking_id: "1",
  booking_code: CODE,
  guest_name: "Ana Popescu",
  room_name: "Dublă",
  unit_number: "101",
  check_in: new Date(Date.now() - 3600_000).toISOString(),
  check_out: new Date(Date.now() + 2 * 86400_000).toISOString(),
  status: "confirmed",
  payment_status: "paid",
  is_checked_in: false,
  access_pin: null,
};
const needsName = () => ({
  status: 403,
  json: { code: "checkin_verification_required", message: "Introdu numele de familie sau emailul." },
});

test.describe("check-in online", () => {
  test("cere numele de familie înainte să arate rezervarea și îl trimite la check-in", async ({ page }) => {
    const errors = collectPageErrors(page);
    const seen = await mockApi(page, {
      [`/api/checkin/${CODE}/info`]: needsName,
      [`/api/checkin/${CODE}/verify`]: (body) =>
        (body as { identity: string }).identity === "Popescu"
          ? { json: stay }
          : { status: 403, json: { code: "checkin_identity_mismatch", message: "Numele sau emailul nu se potrivește cu această rezervare." } },
      [`/api/checkin/${CODE}`]: () => ({ json: { access_pin: "573920", unit_number: "101" } }),
    });
    await page.goto(`/checkin/${CODE}`);
    const field = page.getByLabel("Numele de familie sau emailul");
    await expect(field).toBeVisible();
    await expect(page.getByText("Ana Popescu")).toHaveCount(0);

    await field.fill("Ionescu");
    await page.getByRole("button", { name: "Deschide rezervarea" }).click();
    await expect(page.getByRole("alert")).toContainText("nu se potrivește");

    await field.fill("Popescu");
    await page.getByRole("button", { name: "Deschide rezervarea" }).click();
    await page.getByRole("button", { name: /Finalizează check-in-ul/ }).click();
    await expect(page.getByText("Check-in Realizat")).toBeVisible();

    const checkin = seen.find((r) => r.method === "POST" && r.path === `/api/checkin/${CODE}`);
    expect(checkin?.body).toMatchObject({ identity: "Popescu" });
    expect(errors).toEqual([]);
  });

  test("formularul încape pe telefon", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await mockApi(page, { [`/api/checkin/${CODE}/info`]: needsName });
    await page.goto(`/checkin/${CODE}`);
    await expect(page.getByLabel("Numele de familie sau emailul")).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});

test.describe("chei secrete din panou", () => {
  test("cere parola din nou înainte să arate valoarea", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("casaesy_auth_session", "1");
      localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
    });
    let confirmed = false;
    const variable = {
      source: "render", key: "STRIPE_SECRET_KEY", category: "Plăți Stripe", description: "Cheia Stripe",
      is_secret: true, is_set: true, masked_value: "sk_••••", value_preview: "sk_••••", context: "production", scopes: [],
    };
    const seen = await mockApi(page, {
      "/auth/me": () => ({ json: { email: "admin@x.ro", role: "admin", first_name: "Radu", last_name: "Admin", permissions: ["users:read", "users:update"] } }),
      "/admin/env/status": () => ({ json: { render: { connected: true }, netlify: { connected: true }, local: { connected: true } } }),
      "/admin/env/variables": () => ({ json: { source: "render", connected: true, variables: [variable] } }),
      "/admin/env/reveal": () =>
        confirmed
          ? { json: { value: "sk_live_valoare_reala" } }
          : { status: 403, json: { code: "password_confirmation_required", message: "Confirmă parola." } },
      "/admin/env/confirm-password": (body) => {
        confirmed = (body as { password: string }).password === "ParolaMea1";
        return confirmed ? { json: { ok: true } } : { status: 403, json: { code: "password_confirmation_failed", message: "Parolă greșită." } };
      },
    });
    await page.goto("/admin?tab=env_config");
    await page.getByTitle("Afișează valoarea").first().click();

    const password = page.getByLabel("Parola contului");
    await password.fill("gresita");
    await page.getByRole("button", { name: "Confirmă parola" }).click();
    await expect(page.getByRole("alert")).toContainText("Parolă greșită");

    await password.fill("ParolaMea1");
    await page.getByRole("button", { name: "Confirmă parola" }).click();
    await expect(page.getByText("sk_live_valoare_reala")).toBeVisible();
    expect(seen.filter((r) => r.path === "/admin/env/confirm-password")).toHaveLength(2);
  });
});
