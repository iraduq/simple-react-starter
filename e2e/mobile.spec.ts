import { test, expect, type Page } from "@playwright/test";
import { expectNoHorizontalScroll, mockApi, PUBLIC_ROUTES } from "./helpers";

const PHONES = [
  { name: "mic (360px)", width: 360, height: 780 },
  { name: "Samsung A56 (384px)", width: 384, height: 832 },
  { name: "mare (412px)", width: 412, height: 915 },
];

for (const phone of PHONES) {
  test.describe(`telefon ${phone.name}`, () => {
    test.use({ viewport: { width: phone.width, height: phone.height }, hasTouch: true, isMobile: true });

    for (const path of PUBLIC_ROUTES) {
      test(`${path} încape pe lățimea ecranului`, async ({ page }) => {
        await mockApi(page);
        await page.goto(path);
        await expect(page.locator("h1, h2").first()).toBeAttached();
        await expectNoHorizontalScroll(page);
      });
    }
  });
}

test.describe("aspect pe Samsung A56", () => {
  test.use({ viewport: { width: 384, height: 832 }, hasTouch: true, isMobile: true });

  const box = async (page: Page, selector: ReturnType<Page["getByText"]>) => {
    await selector.scrollIntoViewIfNeeded();
    return (await selector.boundingBox())!;
  };

  for (const path of ["/login", "/register"]) {
    test(`${path}: fotografia de fundal este vizibilă (nu fundal alb)`, async ({ page }) => {
      await mockApi(page);
      await page.goto(path);
      await expect(page.getByRole("link", { name: /înapoi acasă/i }).first()).toBeVisible();

      // În ordinea de desenare, panoul cu poză trebuie să fie deasupra containerului alb.
      const onTop = await page.evaluate(() => {
        const stack = document.elementsFromPoint(2, window.innerHeight - 2) as HTMLElement[];
        const photo = stack.findIndex((el) => el.style.backgroundImage);
        const white = stack.findIndex((el) => el.classList.contains("bg-white"));
        return photo !== -1 && (white === -1 || photo < white);
      });
      expect(onTop).toBe(true);
    });
  }

  test("„Povestea noastră”: textul e deasupra pozei", async ({ page }) => {
    await mockApi(page);
    await page.goto("/");
    const text = page.getByText(/Am creat Hotel Radu/);
    const photo = page.getByAltText("Suită luminoasă Hotel Radu Mamaia");
    await expect(photo).toBeAttached();
    // Ambele poziții se citesc în același moment, ca derularea să nu le decaleze.
    const photoHandle = await photo.elementHandle();
    const gap = await text.evaluate(
      (t, img) => (img as Element).getBoundingClientRect().top - t.getBoundingClientRect().bottom,
      photoHandle,
    );
    expect(gap).toBeGreaterThan(0);
  });

  test("butoanele din „Povestea noastră” stau unul lângă altul", async ({ page }) => {
    await mockApi(page);
    await page.goto("/");
    const rooms = page.getByRole("link", { name: /vezi camerele/i }).last();
    const facilities = page.getByRole("link", { name: /vezi facilitățile/i });
    await box(page, rooms);
    await expect(facilities).toBeVisible();
    // Ambele poziții se citesc în același moment, ca derularea să nu le decaleze.
    const [a, b] = await rooms.evaluate(
      (first, second) => [first, second as Element].map((el) => el.getBoundingClientRect().toJSON() as DOMRect),
      await facilities.elementHandle(),
    );
    expect(Math.abs(a.y - b.y)).toBeLessThan(4);
    expect(b.x).toBeGreaterThan(a.x + a.width - 1);
  });

  test("„Google Maps” și „Sună” stau pe același rând", async ({ page }) => {
    await mockApi(page);
    await page.goto("/");
    const maps = page.locator("#locatie").getByRole("link", { name: /google maps/i });
    const call = page.locator("#locatie").getByRole("link", { name: /sună/i });
    const a = await box(page, maps);
    const b = await box(page, call);
    expect(Math.abs(a.y - b.y)).toBeLessThan(4);
  });

  test("footer: „Navigare” și „Facilități” sunt pe două coloane", async ({ page }) => {
    await mockApi(page);
    await page.goto("/contact");
    const footer = page.locator("footer");
    const nav = await box(page, footer.getByRole("heading", { name: "Navigare" }));
    const facilities = await box(page, footer.getByRole("heading", { name: "Facilități" }));
    expect(Math.abs(nav.y - facilities.y)).toBeLessThan(4);
    expect(facilities.x).toBeGreaterThan(nav.x);
  });

  test("experiențele se pot parcurge cu săgețile", async ({ page }) => {
    await mockApi(page);
    await page.goto("/");
    const rail = page.locator("#descopera div.snap-x");
    const next = page.getByRole("button", { name: "Experiența următoare" });
    const previous = page.getByRole("button", { name: "Experiența anterioară" });
    await next.scrollIntoViewIfNeeded();
    await expect(previous).toBeDisabled();

    await next.click({ force: true });

    await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await expect(previous).toBeEnabled();
  });
});
