import { test, expect } from "@playwright/test";
import { collectPageErrors, mockApi } from "./helpers";

const CATEGORIES = [
  { id: "autentificare", label: "Autentificare" },
  { id: "cont", label: "Cont" },
  { id: "rezervari", label: "Rezervări" },
  { id: "plati", label: "Plăți" },
  { id: "chat", label: "Chat AI" },
  { id: "admin", label: "Admin" },
  { id: "sistem", label: "Sistem" },
  { id: "erori", label: "Erori și pagini speciale" },
] as const;

test("dev gallery: /dev/alerte afișează cel puțin un card în fiecare categorie", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await mockApi(page);

  await page.goto("/dev/alerte");

  const heading = page.getByRole("heading", {
    name: /Galerie alerte și notificări/i,
  });

  // Ruta /dev/alerte este activă doar când import.meta.env.DEV === true
  const isDevRouteAvailable = await heading
    .isVisible({ timeout: 3000 })
    .catch(() => false);
  test.skip(
    !isDevRouteAvailable,
    "Ruta /dev/alerte este disponibilă doar în modul development (npm run dev).",
  );

  await expect(heading).toBeVisible();

  for (const cat of CATEGORIES) {
    await page.getByTestId(`filter-${cat.id}`).click();
    const section = page.getByTestId(`category-section-${cat.id}`);
    await expect(section).toBeVisible();
    const cards = section.locator('[data-testid^="alert-card-"]');
    expect(await cards.count()).toBeGreaterThanOrEqual(1);
  }

  // Verifică lipsa scroll-ului orizontal pe telefon (375 px)
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByTestId("filter-toate").click();
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1,
  );
  expect(hasOverflow).toBe(false);
  expect(errors).toEqual([]);
});
