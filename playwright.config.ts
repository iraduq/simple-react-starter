import { defineConfig, devices } from "@playwright/test";

// API-ul este simulat în teste, deci nu e nevoie de backend pornit.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:4173", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] }, testIgnore: /hotel-3d-model/ },
    // Modelul 3D greu rulează după restul, ca randarea pe procesor să nu încetinească celelalte teste.
    { name: "model-3d", use: { ...devices["Desktop Chrome"] }, testMatch: /hotel-3d-model/, dependencies: ["chromium"] },
  ],
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
