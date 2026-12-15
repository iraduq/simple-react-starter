import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, expectNoHorizontalScroll, mockApi } from "./helpers";

const FORBIDDEN_STRINGS = [
  "Not Found",
  "Internal Server Error",
  "undefined",
  "[object Object]",
  '"detail"',
];

async function expectNoTechnicalJargon(page: Page) {
  const text = await page.locator("body").innerText();
  for (const forbidden of FORBIDDEN_STRINGS) {
    expect(text, `Textul tehnic interzis „${forbidden}” nu trebuie să apară pe ecran`).not.toContain(
      forbidden,
    );
  }
}

test.describe("gestionarea erorilor și pagini speciale", () => {
  test("o rută inexistentă arată pagina 404 în română cu butoane și fără derulare la 375px", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await mockApi(page);

    await page.goto("/aceasta-pagina-nu-exista-deloc");

    await expect(page.getByRole("heading", { name: "Pagina nu există" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Înapoi acasă" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Vezi camerele" })).toBeVisible();
    await expectNoTechnicalJargon(page);
    await expectNoHorizontalScroll(page);
    expect(errors).toEqual([]);
  });

  test("o rută inexistentă din /admin/* arată pagina 404 în română", async ({ page }) => {
    const errors = collectPageErrors(page);
    await mockApi(page);

    await page.goto("/admin/sectiune-inexistenta");

    await expect(page.getByRole("heading", { name: "Pagina nu există" })).toBeVisible();
    await expectNoTechnicalJargon(page);
    expect(errors).toEqual([]);
  });

  test("rutele cu majuscule, slash la final sau aliasuri vechi fac redirect la ruta canonică", async ({
    page,
  }) => {
    await mockApi(page);

    await page.goto("/CAMERE/");
    await expect(page).toHaveURL(/\/camere$/);

    await page.goto("/locatii/");
    await expect(page).toHaveURL(/\/places$/);
  });

  test("API care întoarce 500 pe rezervările mele arată mesaj uman și buton Încearcă din nou", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await page.addInitScript(() => {
      localStorage.setItem("casaesy_auth_session", "1");
      localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
    });

    await mockApi(page, {
      "/auth/me": () => ({
        json: {
          email: "ana@exemplu.ro",
          role: "customer",
          first_name: "Ana",
          last_name: "Popescu",
          permissions: [],
        },
      }),
      "/bookings/my-bookings": () => ({
        status: 500,
        json: { detail: "Internal Server Error" },
      }),
    });

    await page.goto("/rezervarile-mele");

    const alert = page.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("Nu am putut încărca rezervările");
    await expect(page.getByRole("button", { name: /Încearcă din nou/ })).toBeVisible();
    await expectNoTechnicalJargon(page);
    expect(errors).toEqual([]);
  });

  test("API care întoarce 422 cu listă Pydantic la înregistrare arată mesaje pe câmp în română", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await mockApi(page, {
      "/auth/register": () => ({
        status: 422,
        json: {
          detail: [
            {
              loc: ["body", "email"],
              msg: "value is not a valid email address",
              type: "value_error.email",
            },
            {
              loc: ["body", "password"],
              msg: "String should have at least 8 characters",
              type: "string_too_short",
              ctx: { min_length: 8 },
            },
          ],
        },
      }),
    });

    await page.goto("/register");
    await page.locator('input[name="first_name"]').fill("Ana");
    await page.locator('input[name="last_name"]').fill("Popescu");
    await page.locator('input[name="email"]').fill("ana@exemplu.ro");
    await page.locator('input.PhoneInputInput, input[type="tel"]').first().fill("+40721234567");
    await page.locator('input[name="password"]').fill("ParolaBuna1!");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Înregistrează-te", exact: true }).click();

    await expect(page.getByText("Emailul nu pare corect.", { exact: true })).toBeVisible();
    await expect(page.getByText("Parola trebuie să aibă minim 8 caractere.", { exact: true })).toBeVisible();
    await expectNoTechnicalJargon(page);
    expect(errors).toEqual([]);
  });

  test("cod de check-in inexistent afișează mesaj clar despre rezervare", async ({ page }) => {
    const errors = collectPageErrors(page);
    await mockApi(page, {
      "/api/checkin/BK-INEXISTENT/info": () => ({
        status: 404,
        json: { detail: "Not Found" },
      }),
      "/checkin/BK-INEXISTENT/info": () => ({
        status: 404,
        json: { detail: "Not Found" },
      }),
    });

    await page.goto("/checkin/BK-INEXISTENT");

    await expect(page.getByRole("heading", { name: "Nu găsim rezervarea cu acest cod" })).toBeVisible();
    await expectNoTechnicalJargon(page);
    expect(errors).toEqual([]);
  });

  test("pagina de plată anulată afișează pașii următori în română", async ({ page }) => {
    const errors = collectPageErrors(page);
    await mockApi(page);

    await page.goto("/plata-anulata");

    await expect(page.getByRole("heading", { name: "Ai anulat plata prin Stripe" })).toBeVisible();
    await expectNoTechnicalJargon(page);
    expect(errors).toEqual([]);
  });
});
