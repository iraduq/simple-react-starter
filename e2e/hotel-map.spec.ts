import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, expectNoHorizontalScroll, mockApi } from "./helpers";

const signIn = (page: Page) =>
  page.addInitScript(() => {
    localStorage.setItem("casaesy_auth_session", "1");
    localStorage.setItem("casaesy_refreshed_at", String(Date.now()));
  });

const adminAuth = () => ({
  json: {
    email: "admin@x.ro",
    role: "admin",
    first_name: "Radu",
    last_name: "Admin",
    permissions: ["users:read", "users:update"],
  },
});

const acceptCookies = async (page: Page) => {
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();
};

const sampleMap = {
  generated_at: "2026-12-16T12:00:00Z",
  summary: { alert: 1, out_of_service: 1, cleaning: 1, occupied: 1, free: 1 },
  floors: [
    {
      floor: 0,
      units: [
        {
          unit_id: "u-001",
          unit_number: "001",
          room_title: "Cameră Parter",
          state: "free",
          clean_status: "clean",
          occupied: false,
          arrival_today: true,
          departure_today: false,
          guest_name: null,
          urgent_tickets: 0,
          tickets: [],
          complaints: [],
        },
        {
          unit_id: "u-002",
          unit_number: "002",
          room_title: "Twin Standard",
          state: "out_of_service",
          clean_status: "dirty",
          occupied: false,
          arrival_today: false,
          departure_today: false,
          guest_name: null,
          urgent_tickets: 0,
          tickets: [
            {
              code: "TKT-9",
              title: "Schimbare baterie duș",
              category: "instalatii",
              priority: "normal",
              status: "open",
            },
          ],
          complaints: [],
        },
      ],
    },
    {
      floor: 2,
      units: [
        {
          unit_id: "u-201",
          unit_number: "201",
          room_title: "Deluxe Sea View",
          state: "alert",
          clean_status: "clean",
          occupied: true,
          arrival_today: false,
          departure_today: false,
          guest_name: "Ana Popescu",
          urgent_tickets: 1,
          tickets: [
            {
              code: "TKT-1",
              title: "Curge apă din AC",
              category: "ac",
              priority: "urgent",
              status: "open",
            },
          ],
          complaints: [
            {
              id: 7,
              category: "zgomot",
              severity: "high",
              summary: "Zgomot puternic de pe hol",
            },
          ],
        },
        {
          unit_id: "u-202",
          unit_number: "202",
          room_title: "Dublă Superior",
          state: "cleaning",
          clean_status: "dirty",
          occupied: false,
          arrival_today: false,
          departure_today: true,
          guest_name: null,
          urgent_tickets: 0,
          tickets: [],
          complaints: [],
        },
        {
          unit_id: "u-203",
          unit_number: "203",
          room_title: "Suite Familie",
          state: "occupied",
          clean_status: "clean",
          occupied: true,
          arrival_today: false,
          departure_today: false,
          guest_name: "Mihai Ionescu",
          urgent_tickets: 0,
          tickets: [],
          complaints: [],
        },
      ],
    },
  ],
};

test.describe("Harta hotelului (hotel_map)", () => {
  test("afișează toate cele 5 stări pe etaje (etajul de sus primul) și filtrează din contoare", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await signIn(page);
    const seen = await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/hotel-map": () => ({ json: sampleMap }),
    });

    await page.goto("/admin?tab=hotel_map");
    await acceptCookies(page);

    await expect(page.getByRole("heading", { name: "Harta hotelului" })).toBeVisible();

    // Etajul 2 trebuie randat înaintea Parterului
    const floorHeadings = page.locator("section[aria-label]");
    await expect(floorHeadings.nth(0)).toHaveAttribute("aria-label", "Etajul 2");
    await expect(floorHeadings.nth(1)).toHaveAttribute("aria-label", "Parter");

    // Verifică toate cele 5 stări + etichetele accesibile
    await expect(page.locator('[data-unit-number="201"]')).toHaveAttribute("data-unit-state", "alert");
    await expect(page.locator('[data-unit-number="202"]')).toHaveAttribute("data-unit-state", "cleaning");
    await expect(page.locator('[data-unit-number="203"]')).toHaveAttribute("data-unit-state", "occupied");
    await expect(page.locator('[data-unit-number="001"]')).toHaveAttribute("data-unit-state", "free");
    await expect(page.locator('[data-unit-number="002"]')).toHaveAttribute(
      "data-unit-state",
      "out_of_service",
    );
    await expect(page.locator('[data-unit-number="201"]')).toHaveAttribute(
      "aria-label",
      /Camera 201.*stare: Alertă/,
    );

    // Nu trebuie să ceară insight-uri la încărcarea hărții
    expect(seen.some((r) => r.path.includes("/insight"))).toBe(false);

    // Filtrare pe Alerte (click 1 -> evidențiază doar 201; click 2 -> anulează filtrul)
    const alertCounter = page
      .getByRole("group", { name: "Filtre după starea camerelor" })
      .getByRole("button", { name: /Alerte/ });
    await alertCounter.click();
    await expect(alertCounter).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-unit-number="201"]')).toHaveAttribute("data-dimmed", "false");
    await expect(page.locator('[data-unit-number="001"]')).toHaveAttribute("data-dimmed", "true");

    await alertCounter.click();
    await expect(alertCounter).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator('[data-unit-number="001"]')).toHaveAttribute("data-dimmed", "false");

    expect(errors).toEqual([]);
  });

  test("deschide panoul camerei, încarcă recomandarea AI / rules, folosește cache și se închide cu Escape", async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await signIn(page);
    const seen = await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/hotel-map": () => ({ json: sampleMap }),
      "/api/hotel-map/units/u-201/insight": () => ({
        json: {
          unit_id: "u-201",
          summary: "Camera are un tichet urgent la AC și o plângere de zgomot.",
          recommendations: ["Trimite echipa tehnică imediat", "Contactează oaspetele la recepție"],
          engine: "ai",
        },
      }),
      "/api/hotel-map/units/u-001/insight": () => ({
        json: {
          unit_id: "u-001",
          summary: "Camera este curată și pregătită pentru sosirea de azi.",
          recommendations: ["Confirmă codul PIN înainte de check-in"],
          engine: "rules",
        },
      }),
    });

    await page.goto("/admin?tab=hotel_map");
    await acceptCookies(page);

    // Deschide camera 201 (engine: "ai")
    await page.locator('[data-unit-number="201"]').click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Ana Popescu")).toBeVisible();
    await expect(dialog.getByText("Curge apă din AC")).toBeVisible();
    await expect(dialog.getByText("Zgomot puternic de pe hol")).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Recomandarea AI" })).toBeVisible();
    await expect(
      dialog.getByText("Camera are un tichet urgent la AC și o plângere de zgomot."),
    ).toBeVisible();
    await expect(dialog.getByText("Trimite echipa tehnică imediat")).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Recuperare oaspeți" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Mentenanță" })).toBeVisible();

    // Închide cu Escape și redeschide -> trebuie să folosească cache-ul (un singur request!)
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.locator('[data-unit-number="201"]').click();
    await expect(dialog).toBeVisible();
    const u201InsightCalls = seen.filter((r) => r.path === "/api/hotel-map/units/u-201/insight");
    expect(u201InsightCalls.length).toBe(1);

    await page.keyboard.press("Escape");

    // Deschide camera 001 (engine: "rules" -> titlu "Situația camerei")
    await page.locator('[data-unit-number="001"]').click();
    await expect(dialog.getByRole("heading", { name: "Situația camerei" })).toBeVisible();
    await expect(dialog.getByText("Confirmă codul PIN înainte de check-in")).toBeVisible();

    // Mod prezentare
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Mod prezentare" }).click();
    await expect(page.getByRole("region", { name: "Harta hotelului în mod prezentare" })).toBeVisible();
    await page.getByRole("button", { name: "Ieși din prezentare" }).click();

    expect(errors).toEqual([]);
  });

  test("afișează eroare în română cu reîncercare și păstrează harta veche dacă un refresh eșuează", async ({
    page,
  }) => {
    await signIn(page);
    let callNum = 0;
    await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/hotel-map": () => {
        callNum += 1;
        if (callNum === 1) return { status: 500, json: { detail: "Internal Server Error" } };
        if (callNum === 2) return { json: sampleMap };
        return { status: 500, json: { detail: "Internal Server Error" } };
      },
    });

    await page.goto("/admin?tab=hotel_map");
    await acceptCookies(page);

    // Eroare inițială în română + buton reîncercare (fără termeni tehnici în engleză)
    await expect(page.getByText("Nu am putut încărca harta hotelului")).toBeVisible();
    await expect(page.locator("body")).not.toContainText("Internal Server Error");

    await page.getByRole("button", { name: "Încearcă din nou" }).click();
    await expect(page.locator('[data-unit-number="201"]')).toBeVisible();

    // Refresh eșuat -> harta rămâne vizibilă + apare avertisment mic
    await page.getByRole("button", { name: "Reîmprospătează harta" }).click();
    await expect(page.getByText(/Actualizarea automată a eșuat/)).toBeVisible();
    await expect(page.locator('[data-unit-number="201"]')).toBeVisible();
  });

  test("funcționează la 375 px fără derulare orizontală", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize({ width: 375, height: 812 });
    await signIn(page);
    await mockApi(page, {
      "/auth/me": adminAuth,
      "/api/hotel-map": () => ({ json: sampleMap }),
      "/api/hotel-map/units/u-201/insight": () => ({
        json: {
          unit_id: "u-201",
          summary: "Verificare rapidă pe mobil.",
          recommendations: ["Trimite echipa tehnică"],
          engine: "ai",
        },
      }),
    });

    await page.goto("/admin?tab=hotel_map");
    await acceptCookies(page);

    await expect(page.locator('[data-unit-number="201"]')).toBeVisible();
    await expectNoHorizontalScroll(page);

    // Și cu foaia camerei deschisă
    await page.locator('[data-unit-number="201"]').click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expectNoHorizontalScroll(page);

    expect(errors).toEqual([]);
  });
});
