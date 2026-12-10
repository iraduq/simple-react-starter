import { test, expect } from "@playwright/test";
import { mockApi, PUBLIC_ROUTES } from "./helpers";

/** Probleme reale încă nereparate. Când sunt reparate, test.fail() va semnala să le scoți de aici. */
const KNOWN_ISSUES: Record<string, string> = {
  "/cookies": "comutatoarele (role=switch) nu au aria-label",
};

for (const path of PUBLIC_ROUTES) {
  test(`accesibilitate: ${path} — imagini, butoane și legături au nume`, async ({ page }) => {
    test.fail(path in KNOWN_ISSUES, KNOWN_ISSUES[path]);
    await mockApi(page);
    await page.goto(path);
    await expect(page.locator("h1, h2").first()).toBeAttached();

    const problems = await page.evaluate(() => {
      const issues: string[] = [];
      document.querySelectorAll("img:not([alt])").forEach((el) => issues.push(`img fără alt: ${el.getAttribute("src")}`));
      document.querySelectorAll("button, a[href]").forEach((el) => {
        if (el.closest(".leaflet-container, .skiptranslate, [aria-hidden='true']")) return;
        // Bula animată a asistentului arată doar „…” o clipă; apariția ei depinde de cronometru.
        if (el.matches("button.hidden.text-left")) return;
        const name =
          el.textContent?.trim() ||
          el.getAttribute("aria-label") ||
          el.getAttribute("title") ||
          el.querySelector("img[alt]")?.getAttribute("alt");
        if (!name) issues.push(`${el.tagName.toLowerCase()} fără nume: ${el.outerHTML.slice(0, 120)}`);
      });
      return issues;
    });

    expect(problems).toEqual([]);
  });
}

test("accesibilitate: formularul de login se poate folosi doar din tastatură", async ({ page }) => {
  const seen = await mockApi(page, { "/auth/login": () => ({ status: 401, json: { detail: "Greșit." } }) });
  await page.goto("/login");

  await page.getByPlaceholder("Adresa de email").focus();
  await page.keyboard.type("ana@x.ro");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Parola123!");
  await page.keyboard.press("Enter");

  await expect(page.getByRole("alert")).toBeVisible();
  expect(seen.some((r) => r.path === "/auth/login")).toBe(true);
});
