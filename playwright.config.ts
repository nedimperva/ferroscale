import { defineConfig, devices } from "@playwright/test";

const productionSmoke = process.env.PRODUCTION_SMOKE === "1";

export default defineConfig({
  testDir: "./e2e",
  ...(productionSmoke ? { testMatch: "**/production.spec.ts" } : { testIgnore: "**/production.spec.ts" }),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        // Allow environments with a system Chromium to skip the download.
        ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
          ? {
              launchOptions: {
                executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
              },
            }
          : {}),
      },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: productionSmoke ? "npm run start" : "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: !productionSmoke,
        timeout: 60_000,
      },
});
