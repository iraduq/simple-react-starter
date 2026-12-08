import { test, expect, type Page } from "@playwright/test";

const ROOM = {
  id: "room-1",
  title: "Apartament cu vedere la mare",
  description: "Balcon spre plajă.",
  price_per_night: 450,
  max_guests_adults: 2,
  is_active: true,
  images: [],
  facilities: [],
};

type Handler = (body: unknown) => { status?: number; json: unknown };

/** Orice cerere /api neprevăzută primește o listă goală; testele nu ating serverul real. */
async function mockApi(page: Page, routes: Record<string, Handler> = {}) {
  const seen: { path: string; body: unknown }[] = [];
  await page.route(/^https?:\/\/localhost:4173\/api\//, async (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^\/api/, "");
    const body = route.request().postData() ? route.request().postDataJSON() : null;
    seen.push({ path, body });
    const reply = routes[path]?.(body) ?? { json: [] };
    await route.fulfill({ status: reply.status ?? 200, json: reply.json });
  });
  return seen;
}

test("catalogul afișează camerele primite de la server", async ({ page }) => {
  await mockApi(page, { "/rooms": () => ({ json: [ROOM] }) });

  await page.goto("/camere");

  await expect(page.getByText(ROOM.title).first()).toBeVisible();
});

test("profilul cere autentificare", async ({ page }) => {
  await mockApi(page);

  await page.goto("/profile");

  await expect(page).toHaveURL(/\/login/);
});

test("autentificarea reușită trimite datele și părăsește pagina de login", async ({ page }) => {
  const seen = await mockApi(page, {
    "/auth/login": () => ({ json: { message: "Autentificare reușită", role: "customer" } }),
    "/auth/me": () => ({ json: { email: "ana@x.ro", role: "customer", first_name: "Ana", last_name: "Pop" } }),
  });
  await page.goto("/login");

  await page.getByPlaceholder("Adresa de email").fill("ana@x.ro");
  await page.getByPlaceholder("Parola").fill("Parola123!");
  await page.getByRole("button", { name: /intră în cont/i }).click();

  await expect(page).not.toHaveURL(/\/login/);
  expect(seen.find((r) => r.path === "/auth/login")?.body).toMatchObject({ email: "ana@x.ro" });
  const stored = await page.evaluate(() => Object.keys(localStorage));
  expect(stored.filter((key) => /token/i.test(key))).toEqual([]);
});

test("parola greșită păstrează utilizatorul pe login cu mesajul serverului", async ({ page }) => {
  await mockApi(page, {
    "/auth/login": () => ({ status: 401, json: { detail: "Email sau parolă incorectă." } }),
  });
  await page.goto("/login");

  await page.getByPlaceholder("Adresa de email").fill("ana@x.ro");
  await page.getByPlaceholder("Parola").fill("gresit");
  await page.getByRole("button", { name: /intră în cont/i }).click();

  await expect(page.getByText(/incorect/i).first()).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("o adresă inexistentă nu strică aplicația", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await mockApi(page);

  await page.goto("/pagina-care-nu-exista");

  await expect(page.getByText(/404|nu a fost găsit|nu există/i).first()).toBeVisible();
  expect(errors).toEqual([]);
});
