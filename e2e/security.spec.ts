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

test.describe("asistentul AI cere cont", () => {
  const open = (page: import("@playwright/test").Page) =>
    page.getByRole("button", { name: "Deschide asistentul virtual" }).last().click();

  test("un vizitator vede invitația la autentificare, nu câmpul de scris", async ({ page }) => {
    const errors = collectPageErrors(page);
    const seen = await mockApi(page);
    await page.goto("/");
    await open(page);

    await expect(page.getByText("Autentifică-te ca să vorbești cu asistentul")).toBeVisible();
    await expect(page.getByPlaceholder(/Scrie sau apasă microfonul/)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Înregistrează un mesaj vocal" })).toHaveCount(0);
    await page.getByRole("link", { name: "Autentifică-te" }).click();
    await expect(page).toHaveURL(/\/login/);
    expect(seen.filter((r) => r.path.startsWith("/api/api/chat") || r.path.includes("/chat/stream"))).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("un utilizator autentificat poate scrie și mesajul poartă tichetul", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("casaesy_auth_session", "1"));
    const seen = await mockApi(page, {
      "/ws/ticket": () => ({ json: { ticket: "tichet-semnat" } }),
      "/api/chat/stream": () => ({ status: 200, json: {} }),
    });
    await page.goto("/");
    await open(page);

    const field = page.getByPlaceholder(/Scrie sau apasă microfonul|Întreabă sau comandă/);
    await expect(field).toBeVisible();
    await expect(page.getByText("Autentifică-te ca să vorbești cu asistentul")).toHaveCount(0);
    await field.fill("Salut");
    await field.press("Enter");

    await expect.poll(() => seen.some((r) => r.path.includes("/chat/stream"))).toBe(true);
    const sent = seen.find((r) => r.path.includes("/chat/stream"));
    expect(sent?.body).toMatchObject({ message: "Salut", viewer_ticket: "tichet-semnat" });
  });

  test("invitația încape pe telefon", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await mockApi(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Acceptă toate" }).click(); // bannerul de cookie-uri acoperă bula
    await page.goto("/");
    await open(page);

    await expect(page.getByText("Autentifică-te ca să vorbești cu asistentul")).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});

test.describe("autentificare în doi pași", () => {
  const me = () => ({ json: { email: "admin@x.ro", role: "customer", first_name: "Ana", last_name: "Pop", permissions: [] } });

  test("loginul cere codul și îl trimite împreună cu parola", async ({ page }) => {
    const errors = collectPageErrors(page);
    const seen = await mockApi(page, {
      "/auth/login": (body) =>
        (body as { totp_code?: string }).totp_code === "123456"
          ? { json: { message: "ok", role: "customer" } }
          : { status: 401, json: { code: "two_factor_required", message: "Introdu codul." } },
      "/auth/me": me,
    });
    await page.goto("/login");
    await page.getByPlaceholder("Adresa de email").fill("admin@x.ro");
    await page.getByPlaceholder("Parola").fill("Zx9!qmLp2Wd");
    await page.getByRole("button", { name: "Intră în cont" }).click();

    const code = page.getByLabel("Cod de autentificare");
    await expect(code).toBeVisible();
    await expect(page.getByPlaceholder("Parola")).toHaveCount(0);

    await code.fill("000000");
    await page.getByRole("button", { name: "Confirmă" }).click();
    await expect(page).toHaveURL(/\/login/);

    await code.fill("123456");
    await page.getByRole("button", { name: "Confirmă" }).click();
    await expect(page).not.toHaveURL(/\/login/);

    const attempts = seen.filter((r) => r.path === "/auth/login").map((r) => r.body);
    expect(attempts[0]).not.toHaveProperty("totp_code");
    expect(attempts.at(-1)).toMatchObject({ email: "admin@x.ro", password: "Zx9!qmLp2Wd", totp_code: "123456" });
    expect(errors).toEqual([]);
  });

  test("un cod greșit arată o eroare și rămâne la pasul codului", async ({ page }) => {
    await mockApi(page, {
      "/auth/login": (body) =>
        (body as { totp_code?: string }).totp_code
          ? { status: 401, json: { code: "invalid_two_factor_code", message: "Cod invalid." } }
          : { status: 401, json: { code: "two_factor_required", message: "Introdu codul." } },
    });
    await page.goto("/login");
    await page.getByPlaceholder("Adresa de email").fill("admin@x.ro");
    await page.getByPlaceholder("Parola").fill("Zx9!qmLp2Wd");
    await page.getByRole("button", { name: "Intră în cont" }).click();
    await page.getByLabel("Cod de autentificare").fill("000000");
    await page.getByRole("button", { name: "Confirmă" }).click();

    await expect(page.getByText("Cod invalid sau expirat")).toBeVisible();
    await expect(page.getByLabel("Cod de autentificare")).toBeVisible();
  });

  test("din profil: activare cu cod QR, apoi coduri de rezervă", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("casaesy_auth_session", "1");
      localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
    });
    let enabled = false;
    const seen = await mockApi(page, {
      "/auth/me": me,
      "/auth/2fa/status": () => ({ json: { enabled, required: false, recovery_codes_left: enabled ? 8 : 0 } }),
      "/auth/2fa/setup": () => ({
        json: {
          secret: "JBSWY3DPEHPK3PXP",
          otpauth_uri: "otpauth://totp/x",
          qr: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        },
      }),
      "/auth/2fa/enable": () => {
        enabled = true;
        return { json: { recovery_codes: ["aaaaaa-bbbbbb", "cccccc-dddddd"] } };
      },
    });
    await page.goto("/profile");
    await page.getByRole("button", { name: /Securitate/ }).first().click();

    await page.getByRole("button", { name: "Activează" }).click();
    await expect(page.getByText("JBSWY3DPEHPK3PXP")).toBeVisible();
    await page.getByLabel("Cod din aplicație").fill("654321");
    await page.getByRole("button", { name: "Confirmă și activează" }).click();

    await expect(page.getByText("aaaaaa-bbbbbb")).toBeVisible();
    await expect(page.getByText(/Activă\. Mai ai 8 coduri de rezervă/)).toBeVisible();
    expect(seen.find((r) => r.path === "/auth/2fa/enable")?.body).toEqual({ code: "654321" });
  });

  test("pasul codului încape pe telefon", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await mockApi(page, {
      "/auth/login": () => ({ status: 401, json: { code: "two_factor_required", message: "Introdu codul." } }),
    });
    await page.goto("/login");
    await page.getByPlaceholder("Adresa de email").fill("admin@x.ro");
    await page.getByPlaceholder("Parola").fill("Zx9!qmLp2Wd");
    await page.getByRole("button", { name: "Intră în cont" }).click();

    await expect(page.getByLabel("Cod de autentificare")).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});
