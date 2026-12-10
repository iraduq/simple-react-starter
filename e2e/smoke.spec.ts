import { test, expect } from "@playwright/test";
import { collectPageErrors, mockApi, PUBLIC_ROUTES } from "./helpers";

for (const path of PUBLIC_ROUTES) {
  test(`smoke: ${path} se încarcă fără erori`, async ({ page }) => {
    const errors = collectPageErrors(page);
    await mockApi(page);

    await page.goto(path);

    await expect(page.locator("#root")).not.toBeEmpty();
    await expect(page.locator("h1, h2").first()).toBeAttached();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    expect(errors).toEqual([]);
  });
}

for (const path of ["/profile", "/rezervarile-mele", "/admin", "/admin/analytics", "/housekeeping"]) {
  test(`securitate: ${path} trimite un vizitator la login`, async ({ page }) => {
    await mockApi(page);

    await page.goto(path);

    await expect(page).toHaveURL(/\/login/);
  });
}
