/** Bugete de performanță pe build-ul de producție, cu praguri generoase. */
import { test, expect } from "@playwright/test";
import { mockApi } from "./helpers";

for (const path of ["/", "/camere", "/login"]) {
  test(`performanță: ${path} afișează conținut în sub 10 secunde`, async ({ page }) => {
    await mockApi(page);
    const start = Date.now();

    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1, h2").first()).toBeAttached();

    expect(Date.now() - start).toBeLessThan(10_000);
  });
}

test("performanță: JavaScript-ul încărcat la pornire rămâne sub 4 MB", async ({ page }) => {
  await mockApi(page);

  await page.goto("/", { waitUntil: "load" });

  const bytes = await page.evaluate(() =>
    (performance.getEntriesByType("resource") as PerformanceResourceTiming[])
      .filter((r) => r.name.endsWith(".js"))
      .reduce((sum, r) => sum + r.decodedBodySize, 0),
  );
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(4 * 1024 * 1024);
});

test("performanță: navigarea repetată nu produce erori", async ({ page }) => {
  test.slow(); // zece navigări consecutive
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await mockApi(page);
  await page.goto("/");

  for (let i = 0; i < 5; i++) {
    await page.locator("footer").getByRole("link", { name: "Contact", exact: true }).click();
    await expect(page).toHaveURL(/\/contact/);
    await page.locator("footer").getByRole("link", { name: "Acasă", exact: true }).click();
    await expect(page).toHaveURL(/4173\/$/);
  }

  expect(errors).toEqual([]);
});
