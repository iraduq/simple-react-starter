import { test, expect } from "@playwright/test";
import { mockApi, PUBLIC_ROUTES } from "./helpers";

for (const path of PUBLIC_ROUTES) {
  test(`accesibilitate: ${path} — imagini, butoane și legături au nume`, async ({ page }) => {
    await mockApi(page);
    await page.goto(path);
    await expect(page.locator("h1, h2").first()).toBeAttached();

    const problems = await page.evaluate(() => {
      const issues: string[] = [];
      document.querySelectorAll("img:not([alt])").forEach((el) => issues.push(`img fără alt: ${el.getAttribute("src")}`));
      document.querySelectorAll("button, a[href]").forEach((el) => {
        if (el.closest(".leaflet-container, .skiptranslate, [aria-hidden='true']")) return;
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

test("accesibilitate: bula asistentului are nume și cât timp arată doar „…”", async ({ page }) => {
  await mockApi(page);
  await page.goto("/contact");

  await expect(page.getByRole("button", { name: "Deschide asistentul virtual" }).first()).toBeVisible();
  await expect(page.locator("button.hidden.text-left")).toHaveAttribute("aria-label", "Deschide asistentul virtual", {
    timeout: 15_000,
  });
});

test("accesibilitate: pe pagina de cookie-uri fiecare comutator spune ce controlează", async ({ page }) => {
  await mockApi(page);
  await page.goto("/cookies");

  const switches = page.getByRole("switch");
  await expect(switches.first()).toBeVisible();
  const names = await switches.evaluateAll((els) => els.map((el) => el.getAttribute("aria-label") ?? ""));

  expect(names.every((name) => name.length > 3)).toBe(true);
  expect(new Set(names).size).toBe(names.length);
});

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
