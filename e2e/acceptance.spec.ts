/** Teste de acceptanță: criterii formulate din punctul de vedere al utilizatorului (Dat / Când / Atunci). */
import { test, expect } from "@playwright/test";
import { mockApi } from "./helpers";

test("Dat un vizitator, Când trimite formularul de login gol, Atunci nu pleacă nicio cerere", async ({ page }) => {
  const seen = await mockApi(page);
  await page.goto("/login");

  await page.getByRole("button", { name: /intră în cont/i }).click();

  await expect(page).toHaveURL(/\/login/);
  expect(seen.filter((r) => r.path === "/auth/login")).toEqual([]);
});

test("Dat un cont dezactivat, Când se autentifică, Atunci vede explicația și legătura spre contact", async ({ page }) => {
  await mockApi(page, { "/auth/login": () => ({ status: 403, json: { detail: "Cont dezactivat" } }) });
  await page.goto("/login");

  await page.getByPlaceholder("Adresa de email").fill("ana@x.ro");
  await page.getByPlaceholder("Parola").fill("Parola123!");
  await page.getByRole("button", { name: /intră în cont/i }).click();

  await expect(page.getByText("Cont dezactivat", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Contactează-ne" })).toBeVisible();
});

test("Dat un server defect, Când mă autentific, Atunci primesc un mesaj omenesc", async ({ page }) => {
  await mockApi(page, { "/auth/login": () => ({ status: 500, json: { detail: "Traceback..." } }) });
  await page.goto("/login");

  await page.getByPlaceholder("Adresa de email").fill("ana@x.ro");
  await page.getByPlaceholder("Parola").fill("Parola123!");
  await page.getByRole("button", { name: /intră în cont/i }).click();

  await expect(page.getByRole("alert")).toContainText("problemă pe server");
  await expect(page.getByText("Traceback")).toHaveCount(0);
});

test("Dat un vizitator, Când lasă formularul de înregistrare gol, Atunci contul nu se creează", async ({ page }) => {
  const seen = await mockApi(page);
  await page.goto("/register");

  await page.getByRole("button", { name: /înregistrează-te$/i }).click();

  await expect(page).toHaveURL(/\/register/);
  expect(seen.filter((r) => r.path === "/auth/register")).toEqual([]);
});

test("Dat un vizitator pe login, Când apasă „Creează unul acum”, Atunci ajunge la înregistrare și înapoi", async ({ page }) => {
  await mockApi(page);
  await page.goto("/login");

  await page.getByRole("link", { name: "Creează unul acum" }).click();
  await expect(page).toHaveURL(/\/register/);

  await page.getByRole("link", { name: "Autentifică-te" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("Dat că am uitat parola, Când apas legătura, Atunci emailul scris este păstrat", async ({ page }) => {
  await mockApi(page);
  await page.goto("/login");
  await page.getByPlaceholder("Adresa de email").fill("ana@x.ro");

  await page.getByRole("button", { name: "Ai uitat parola?" }).click();

  await expect(page).toHaveURL(/\/forgot-password/);
  await expect(page.locator('input[type="email"]')).toHaveValue("ana@x.ro");
});

for (const [label, url] of [
  ["Termeni și condiții", "/termeni-si-conditii"],
  ["Confidențialitate", "/confidentialitate"],
  ["Politica de Cookie", "/cookies"],
  ["GDPR", "/gdpr"],
]) {
  test(`Dat footerul, Când apăs „${label}”, Atunci ajung la ${url}`, async ({ page }) => {
    await mockApi(page);
    await page.goto("/contact");

    await page.locator("footer").getByRole("link", { name: label, exact: true }).click();

    await expect(page).toHaveURL(new RegExp(`${url}$`));
  });
}
