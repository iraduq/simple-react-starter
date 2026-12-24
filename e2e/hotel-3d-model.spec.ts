import { expect, test } from "@playwright/test";
import { collectPageErrors, mockApi } from "./helpers";

// Modelul greu (hotel_radu.glb) se încarcă doar când un test îl cere cu `hotel_glb_e2e`.
const states = ["free", "occupied", "cleaning", "alert", "out_of_service"] as const;
const floors = Array.from({ length: 23 }, (_, f) => ({
  floor: f + 1,
  units: Array.from({ length: 6 }, (_, i) => ({
    unit_id: `u-${f}-${i}`,
    unit_number: `${f + 1}${String(i + 1).padStart(2, "0")}`,
    room_title: "Dublă",
    state: states[(i + f) % states.length],
    clean_status: "clean",
    occupied: (i + f) % states.length === 1,
    arrival_today: false,
    departure_today: false,
    guest_name: null,
    urgent_tickets: 0,
    tickets: [],
    complaints: [],
  })),
}));

test("modelul 3D al hotelului se încarcă și răspunde la comenzi", async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectPageErrors(page);
  await page.addInitScript(() => {
    localStorage.setItem("casaesy_auth_session", "1");
    localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
    localStorage.setItem("hotel_glb_e2e", "1");
  });
  await mockApi(page, {
    "/auth/me": () => ({ json: { email: "admin@x.ro", role: "admin", first_name: "R", last_name: "A", permissions: [] } }),
    "/api/hotel-map": () => ({
      json: { generated_at: "2026-12-16T12:00:00Z", summary: { alert: 23, out_of_service: 23, cleaning: 23, occupied: 23, free: 23 }, floors },
    }),
  });
  await page.goto("/admin?tab=hotel_map");
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();

  const scene = page.getByLabel("Model 3D interactiv Hotel Radu");
  await expect(scene).toBeVisible({ timeout: 60_000 });
  await expect(scene.getByText("Se încarcă modelul 3D")).toBeHidden({ timeout: 120_000 });
  await expect(scene.locator("canvas")).toBeVisible();

  await scene.getByRole("button", { name: "Noapte", exact: true }).click();
  await expect(scene.getByRole("button", { name: "Noapte", exact: true })).toHaveAttribute("aria-pressed", "true");
  await scene.getByRole("button", { name: "Separă etajele" }).click();
  await expect(scene.getByRole("button", { name: "Separă etajele" })).toHaveAttribute("aria-pressed", "true");
  await scene.getByRole("button", { name: "Izolează Etajul 23" }).click().catch(() => undefined);

  expect(errors.filter((e) => !/ERR_FAILED|favicon/i.test(e))).toEqual([]);
});
