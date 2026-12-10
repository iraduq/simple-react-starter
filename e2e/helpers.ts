import { expect, type Page } from "@playwright/test";

type Handler = (body: unknown) => { status?: number; json: unknown };

/**
 * API-ul e simulat, iar resursele externe (poze, hărți, Google) sunt blocate,
 * ca testele să fie rapide și să nu depindă de internet.
 */
export async function mockApi(page: Page, routes: Record<string, Handler> = {}) {
  const seen: { path: string; method: string; body: unknown }[] = [];
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
  await page.route(/^https?:\/\/localhost:4173\/api\//, async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/api/, "");
    const body = request.postData() ? request.postDataJSON() : null;
    seen.push({ path, method: request.method(), body });
    const reply = routes[path]?.(body) ?? { json: [] };
    await route.fulfill({ status: reply.status ?? 200, json: reply.json });
  });
  return seen;
}

export function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

export const expectNoHorizontalScroll = async (page: Page) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra, "pagina nu trebuie să se poată derula lateral").toBeLessThanOrEqual(0);
};

export const PUBLIC_ROUTES = [
  "/",
  "/camere",
  "/places",
  "/facilitati",
  "/contact",
  "/termeni-si-conditii",
  "/confidentialitate",
  "/cookies",
  "/gdpr",
  "/login",
  "/register",
  "/forgot-password",
];
