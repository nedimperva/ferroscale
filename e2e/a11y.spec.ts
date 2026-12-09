import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * A share link carrying a live result. These scans all wait for one, and the
 * app stopped seeding a demo query when clean-slate onboarding landed — so
 * every one of them has been failing on its first assertion, and axe has not
 * actually run on any surface since.
 */
const DEMO_LINK = "/en?q=hea120+6m+x2";

/**
 * Automated axe scans of the main surfaces. Critical-impact violations fail;
 * serious ones are logged so they can be triaged without blocking.
 */
async function scan(page: import("@playwright/test").Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const critical = results.violations.filter((v) => v.impact === "critical");
  const serious = results.violations.filter((v) => v.impact === "serious");
  if (serious.length > 0) {
    console.log(
      `[axe] ${label} — serious (non-blocking):`,
      serious.map((v) => `${v.id} ×${v.nodes.length}`).join(", "),
    );
  }
  expect(
    critical,
    `${label}: critical a11y violations:\n` +
      critical.map((v) => `${v.id}: ${v.help} (${v.nodes.length} nodes)`).join("\n"),
  ).toEqual([]);
}

test.describe("axe scans", () => {
  test("wide desktop workspace", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await scan(page, "wide /en");
  });

  test("saved library with a card in it", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await page.getByLabel("FerroScale Command query").click();
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await page
      .getByRole("button", { name: /^Saved?$/ })
      .and(page.locator("[aria-pressed]"))
      .click();
    await page.getByRole("button", { name: /^Parts\s*1$/ }).click();
    await expect(page.getByRole("button", { name: /in the calculator$/ })).toBeVisible();
    await scan(page, "wide /en saved");
  });

  test("saved edit sheet open", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await page.getByLabel("FerroScale Command query").click();
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await page
      .getByRole("button", { name: /^Saved?$/ })
      .and(page.locator("[aria-pressed]"))
      .click();
    await page.getByRole("button", { name: /^Parts\s*1$/ }).click();
    await page.getByRole("button", { name: /^Edit / }).first().click();
    await expect(page.getByRole("dialog", { name: "Edit saved calculation" })).toBeVisible();
    await scan(page, "wide /en saved edit sheet");
  });

  test.describe("compact workspace (640–1023)", () => {
    test.use({ viewport: { width: 800, height: 900 } });

    test("single-column dashboard", async ({ page }) => {
      await page.goto(DEMO_LINK);
      await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
      await scan(page, "compact /en");
    });
  });

  test.describe("phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("native command bar shell", async ({ page }) => {
      await page.goto(DEMO_LINK);
      await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
      await scan(page, "phone /en");

      await page.getByLabel("FerroScale Command query").click();
      await expect(page.locator('[data-phone-hero="compact"][data-valid="true"]')).toBeVisible();
      await scan(page, "phone /en typing");
    });

    test("settings sheet open", async ({ page }) => {
      await page.goto("/en");
      await page.getByRole("button", { name: "Settings" }).click();
      await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
      await scan(page, "phone /en + settings sheet");
    });
  });
});
