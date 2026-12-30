import { test, expect, devices } from "@playwright/test";

test.use({ ...devices["Pixel 7"] });

const validHero = '[data-phone-hero="full"][data-valid="true"]';
const query = "hea120 6m x2";

// Unlike the dev suite, this exercises the real service worker, static
// chunks, hydration, and Next's production routes without external accounts.
test("production mobile calculator stays usable after disconnect, save and reload", async ({ page, context }) => {
  await page.goto("/en");
  await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);

  // Load the app shell under the active service worker, including its chunks,
  // before simulating a loss of signal. No arbitrary sleep or real network APIs.
  await page.reload();
  await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
  const input = page.getByLabel("FerroScale Command query");
  await input.fill(query);
  await input.press("Enter");
  await expect(page.locator(validHero)).toBeVisible();

  await page.waitForFunction(async () => {
    const assets = performance.getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => new URL(name).origin === location.origin && new URL(name).pathname.startsWith("/_next/static/"));
    return assets.length > 0 && (await Promise.all(assets.map((name) => caches.match(name)))).every(Boolean);
  });

  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
  await expect(page.getByRole("status").filter({ hasText: /offline/i })).toBeVisible();
  await input.fill("ipe200 4m x3");
  await input.press("Enter");
  await expect(page.locator(validHero)).toBeVisible();
  await expect(input).toHaveValue("ipe200 4m x3");
  const save = page.locator(validHero).getByRole("button", { name: /^Saved?$/ });
  await save.click();
  await expect(save).toHaveAccessibleName("Saved");
  await page.goto("/en?q=ipe200+4m+x3");
  await expect(page.locator(validHero)).toBeVisible();
  await expect(save).toHaveAccessibleName("Saved");

  await context.setOffline(false);
  await expect(page.getByRole("status").filter({ hasText: /offline/i })).toBeHidden();
  await expect(page.locator(validHero)).toBeVisible();
});
