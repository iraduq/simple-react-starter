import { expect, test, type Page } from "@playwright/test";
import { collectPageErrors, expectNoHorizontalScroll, mockApi } from "./helpers";

const accept = async (page: Page) => {
  const banner = page.getByRole("button", { name: "Acceptă toate" });
  if (await banner.isVisible().catch(() => false)) await banner.click();
};

const answer = {
  engine: "rules",
  understood: ["2 persoane", "sub 400 lei/noapte", "Balcon"],
  message: null,
  results: [
    {
      room_id: "r1", title: "Dublă cu grădină", image_url: null, price_per_night: 320, check_in: "2027-07-15",
      check_out: "2027-07-17", matches: ["Balcon: apare în descrierea sau dotările camerei"],
      misses: ["Liniște: nu apare în informațiile camerei"],
    },
  ],
};

test.describe("căutare în limbaj natural", () => {
  for (const width of [1280, 375]) {
    test(`arată ce a înțeles și de ce se potrivește camera (${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const errors = collectPageErrors(page);
      const seen = await mockApi(page, { "/rooms/search/smart": () => ({ json: answer }) });
      await page.goto("/camere");
      await accept(page);

      await page.getByPlaceholder("Spune-ne ce cauți, cu cuvintele tale").fill("pentru doi cu balcon sub 400");
      await page.getByRole("button", { name: "Caută cu AI" }).click();

      const search = page.getByRole("region", { name: "Căutare inteligentă" });
      await expect(search.getByText("Balcon: apare în descrierea")).toBeVisible();
      await expect(search.getByText("Liniște: nu apare")).toBeVisible();
      await expect(search.getByRole("link", { name: "Vezi camera" })).toHaveAttribute(
        "href", "/camere/r1?check_in=2027-07-15&check_out=2027-07-17");
      expect(seen.find((r) => r.path === "/rooms/search/smart")?.body).toEqual({ query: "pentru doi cu balcon sub 400" });
      await expectNoHorizontalScroll(page);
      expect(errors).toEqual([]);
    });
  }
});

test("chatul arată pașii asistentului deasupra răspunsului", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("casaesy_auth_session", "1"));
  await mockApi(page, { "/ws/ticket": () => ({ json: { ticket: "t" } }) });
  const events = [
    { type: "step", id: 1, tool: "check_room_availability", label: "Caut camere libere", state: "running" },
    { type: "step", id: 1, tool: "check_room_availability", label: "Caut camere libere", state: "done" },
    { type: "step", id: 2, tool: "get_price_quote", label: "Calculez prețul", state: "done" },
    { type: "token", text: "Avem o cameră liberă." },
    { type: "done", response: { reply: "Avem o cameră liberă.", session_id: "s", message_id: "m" } },
  ];
  await page.route(/\/api\/api\/chat\/stream$/, (route) =>
    route.fulfill({ contentType: "text/event-stream", body: events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join("") }));
  await page.goto("/");
  await accept(page);
  await page.getByRole("button", { name: "Deschide asistentul virtual" }).last().click();

  const field = page.getByPlaceholder(/Scrie sau apasă microfonul|Întreabă sau comandă/);
  await field.fill("Aveți camere libere?");
  await field.press("Enter");

  await expect(page.getByText("Avem o cameră liberă.")).toBeVisible();
  const steps = page.getByRole("list", { name: "Pașii asistentului" });
  await expect(steps.getByRole("listitem")).toHaveText(["Caut camere libere", "Calculez prețul"]);
});
