import { test, expect } from "@playwright/test";

/**
 * A share link carrying the query these tests used to get for free: the app
 * seeded a demo line on every visit until the clean-slate onboarding landed,
 * and a pristine screen has no live result to measure.
 */
const DEMO_LINK = "/en?q=hea120+6m+x2";

// Desktop Chrome (1280px) renders the wide two-pane command workspace.
test.describe("Command bar", () => {
  test("loads with the demo query and a live result", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await expect(page.getByText("hea120", { exact: true })).toBeVisible();
    await expect(page.getByText(/kg\/m ×/).first()).toBeVisible();
  });

  test("typing a query produces a result", async ({ page }) => {
    await page.goto("/en");
    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    // ⌘K / Ctrl+K starts a new calculation (clears the demo query).
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.getByText("WAITING")).toBeVisible();
    await input.pressSequentially("ipe200 4m ");
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await expect(page.getByText("ipe200", { exact: true })).toBeVisible();
  });

  test("a nearby size under the breakdown rewrites just the section", async ({ page }) => {
    await page.goto("/en?q=hea120+6m+x2");
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Use HEB 120 instead" }).click();
    await expect(page.getByText("heb120", { exact: true })).toBeVisible();
    await expect(page.getByText("x2", { exact: true })).toBeVisible();
  });

  test("compare sits under the breakdown: pin, try a size, swap it into the bar", async ({ page }) => {
    await page.goto("/en?q=hea200+6m+x4");
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    // No Compare page on the rail: it lives at the foot of the breakdown.
    await expect(
      page.getByRole("navigation", { name: "WORKSPACE" }).getByRole("button", { name: /Compare/ }),
    ).toHaveCount(0);
    const dock = page.getByTestId("compare-dock");
    await dock.getByRole("button", { name: /Pin HEA 200/ }).click();
    await expect(dock.getByText(/HEA 200 is pinned/)).toBeVisible();
    await dock.getByRole("button", { name: "Pin IPE 270 to compare" }).click();
    const card = dock.getByRole("article", { name: "IPE 270" });
    await expect(card.getByText("HOLDS")).toBeVisible();
    await expect(dock.getByText(/IPE 270 is \d+% lighter/)).toBeVisible();
    await card.getByRole("button", { name: "Put IPE 270 in the bar" }).click();
    await expect(page.getByText("ipe270", { exact: true })).toBeVisible();
    await expect(page.getByText("x4", { exact: true })).toBeVisible();
    // The line it replaced is pinned where the card stood.
    await expect(dock.getByRole("article", { name: "HEA 200" })).toBeVisible();
    await expect(dock.getByRole("article", { name: "IPE 270" })).toHaveCount(0);
  });

  test("a shared ?q= link hydrates the command line", async ({ page }) => {
    await page.goto("/en?q=ipe200+4m+x3");
    await expect(page.getByText("ipe200", { exact: true })).toBeVisible();
    await expect(page.getByText("x3", { exact: true })).toBeVisible();
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
  });

  test("a target query solves for pieces and shows the overshoot", async ({ page }) => {
    await page.goto("/en?q=hea120+6m+%3D500kg");
    await expect(page.getByText("=500kg", { exact: true })).toBeVisible();
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await expect(page.getByText(/pieces for 500 kg/)).toBeVisible();
    // Whole bars overshoot: the badge says by how much.
    await expect(page.getByText(/over/).first()).toBeVisible();
  });

  test("a + joins two items, sums them, and lists both", async ({ page }) => {
    await page.goto("/en?q=hea120+6m+x2+%2B+ipe200+4m+x3");
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    // Finished items collapse to one chip; the last item stays spelled out.
    await expect(page.getByRole("button", { name: /Item 1, HEA 120/ })).toBeVisible();
    await expect(page.getByRole("button", { name: "Edit ipe200" })).toBeVisible();

    // The item list replaces the single-item equation line...
    const items = page.getByRole("list", { name: "Assembly parts" });
    await expect(items.getByRole("listitem")).toHaveCount(2);

    // ...and the hero is the sum of the two, not either one alone.
    const hero = page.locator(".fs-display-num").first();
    await expect(hero).not.toHaveText("—");
    const total = Number((await hero.innerText()).replace(/[^0-9.]/g, ""));
    expect(total).toBeGreaterThan(300);
  });

  test("editing one item leaves the other alone", async ({ page }) => {
    await page.goto("/en?q=hea120+6m+x2+%2B+ipe200+4m+x3");
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    // Removing the second item's quantity must not touch the first item's.
    await page.getByRole("button", { name: "Remove x3" }).click();
    await expect(page.getByRole("button", { name: "Edit x3" })).toHaveCount(0);
    // Second item stays on the line even if its tokens are the caret now.
    await expect(page.getByRole("list", { name: "Assembly parts" }).getByRole("listitem")).toHaveCount(2);
    // First item is a grey chip when the last item is open; after some edits
    // it is already spelled out. Either way its quantity must still be there.
    const collapsed = page.getByRole("button", { name: /Item 1, HEA 120/ });
    const x2 = page.getByRole("button", { name: "Edit x2" });
    await expect(collapsed.or(x2)).toBeVisible();
    if (await collapsed.isVisible()) await collapsed.click();
    await expect(x2).toBeVisible();
    await expect(page.getByRole("button", { name: "Edit hea120" })).toBeVisible();
  });

  test("pasting a cut list turns each row into an item", async ({ page }) => {
    await page.goto("/en");
    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    await page.keyboard.press("ControlOrMeta+k");

    // Paste two rows the way a spreadsheet hands them over.
    await input.evaluate((el: HTMLInputElement) => {
      const data = new DataTransfer();
      data.setData("text", "hea120 6m x2\nipe200 4m x3");
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true }));
    });

    await expect(page.getByRole("list", { name: "Assembly parts" }).getByRole("listitem")).toHaveCount(2);
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
  });

  test("pasting adds to the line instead of wiping what was typed", async ({ page }) => {
    await page.goto("/en");
    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    await page.keyboard.press("ControlOrMeta+k");
    await input.pressSequentially("hea120 6m x2 ");

    await input.evaluate((el: HTMLInputElement) => {
      const data = new DataTransfer();
      data.setData("text", "ipe200 4m x3\nrnd20 3m");
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true }));
    });

    // Three items: the one that was typed, plus the two pasted.
    await expect(page.getByRole("list", { name: "Assembly parts" }).getByRole("listitem")).toHaveCount(3);
    await expect(page.getByRole("button", { name: /Item 1, HEA 120/ })).toBeVisible();
  });

  test("the breakdown says which item it describes on a multi-item line", async ({ page }) => {
    await page.goto("/en?q=hea120+6m+x2+%2B+ipe200+4m+x3");
    // The hero totals the line; the assembly list in the breakdown picks a part.
    // The same heading also sits under the hero number — don't require a unique match.
    await expect(page.getByText("Assembly · 2 parts").first()).toBeVisible();
    await expect(page.getByRole("list", { name: "Assembly parts" })).toBeVisible();

    await page.goto("/en?q=hea120+6m+x2");
    await expect(page.getByText(/Assembly · \d+ parts/)).toHaveCount(0);
  });

  test("arithmetic in a token prices the cut length", async ({ page }) => {
    await page.goto("/en?q=hea120+6m-50mm+x2");
    await expect(page.getByText("LIVE", { exact: true })).toBeVisible();
    await expect(page.getByText("6m-50mm", { exact: true })).toBeVisible();
    // 5.95 m, not 6 — the equation line shows the length actually used.
    await expect(page.getByText(/5\.95/).first()).toBeVisible();
  });

  test("an unrecognized token shows a parse issue", async ({ page }) => {
    await page.goto("/en");
    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    await page.keyboard.press("ControlOrMeta+k");
    await input.pressSequentially("zzz ");
    await expect(page.getByText('Didn\'t understand "zzz"')).toBeVisible();
  });

  test("an unknown standard size shows a parse issue", async ({ page }) => {
    await page.goto("/en?q=hea999+6m");
    await expect(page.getByText('No HEA size "999"')).toBeVisible();
    await expect(page.getByText("WAITING")).toBeVisible();
  });
});

// Phone (<640) — brutally simplified shell with a bottom-docked native command bar
// and sheets for Settings, Library and Result. Everything wider gets the workspace.
test.describe("Phone fold (390x844)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the whole screen fits without scrolling", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    const fits = await page.evaluate(
      () => document.documentElement.scrollHeight <= window.innerHeight,
    );
    expect(fits).toBe(true);
  });

  test("carries the tape header, the live line, and the command bar flush on the bottom edge", async ({
    page,
  }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await expect(page.locator("[data-session-pill]")).toBeVisible();
    await expect(page.getByText("Breakdown", { exact: false }).first()).toBeVisible();
    await expect(page.getByLabel("FerroScale Command query")).toBeVisible();

    const deck = page.locator("[data-command-deck]");
    const box = await deck.boundingBox();
    const viewportHeight = page.viewportSize()!.height;
    expect(Math.abs(box!.y + box!.height - viewportHeight)).toBeLessThanOrEqual(1);
  });

  test("suggestions show only while typing, as a one-column list above 3 named operators", async ({
    page,
  }) => {
    await page.goto("/en?q=shs");
    await expect(page.locator('[data-phone-hero="full"]')).toBeVisible();
    // Reading mode is the answer and today's tape — no suggestions.
    await expect(page.locator("[data-suggestion-strip]")).toHaveCount(0);

    await page.getByLabel("FerroScale Command query").click();
    const grid = page.locator("[data-suggestion-strip]");
    await expect(grid).toBeVisible();
    const cells = grid.getByRole("button");
    const first = (await cells.nth(0).boundingBox())!;
    const second = (await cells.nth(1).boundingBox())!;
    // One to a row, each a full thumb target.
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height - 1);
    expect(first.height).toBeGreaterThanOrEqual(44);
    // A size carries its kg/m.
    await expect(grid).toContainText("kg/m");
    // The unfinished line has no answer yet and the list's heading names the
    // profile, so the answer card steps aside to give the sizes its room.
    await expect(grid).toContainText("SHS");
    await expect(page.locator("[data-phone-hero]")).toHaveCount(0);

    const ops = page.locator("[data-phone-operators]");
    for (const op of ["+", "@", "x"]) {
      await expect(ops.getByRole("button", { name: `Insert ${op}` })).toBeVisible();
    }
    await expect(ops.getByRole("button")).toHaveCount(3);
  });

  test("focusing the command input compacts the hero for typing; Enter returns to reading view", async ({
    page,
  }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();

    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    await expect(page.locator('[data-phone-hero="compact"][data-valid="true"]')).toBeVisible();
    // Full-width native input leaves generous typing room (no cramped Done/↵ buttons inside).
    expect((await input.boundingBox())!.width).toBeGreaterThan(280);

    await page.keyboard.press("Enter");
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
  });

  test("typing in the native input and tapping pinned operators computes live", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));

    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    await input.fill("hea120 6m x2");
    await page.getByRole("button", { name: "Insert +" }).click();
    await expect(input).toHaveValue(/^hea120 6m x2 \+ ?$/);
    await input.pressSequentially("ipe200 4m");
    await expect(page.getByText("Assembly · 2 parts").first()).toBeVisible();
    await expect(page.locator('[data-phone-hero="compact"][data-valid="true"]')).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
  });

  test("pasting a multi-line cut list on phone joins rows into an assembly", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));

    const input = page.getByLabel("FerroScale Command query");
    await input.click();
    await input.evaluate((el: HTMLInputElement) => {
      const data = new DataTransfer();
      data.setData("text", "hea120 6m x2\nipe200 4m x3");
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true }));
    });

    await expect(page.locator('[data-valid="true"]')).toBeVisible();
    await expect(page.getByText("Assembly · 2 parts").first()).toBeVisible();
  });

  test("the readout keeps its place as the line grows", async ({ page }) => {
    const items = [
      "heb120 12m x1 s235",
      "shs50x50x3 6m x2 s235",
      "ipe200 12m x1 s235",
      "rhs80x40x3 6m x1 s235",
      "rnd20 6m x4 s235",
      "flt50x5 6m x2 s235",
      "upn100 6m x3 s235",
      "chs48.3x3.2 6m x2 s235",
    ];
    // The readout is pinned to the top of the screen, so its controls stay
    // where the thumb left them however long the line in the input gets.
    const saveTop = async (count: number) => {
      await page.goto(`/en?q=${encodeURIComponent(items.slice(0, count).join(" + "))}`);
      await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
      await expect(page.getByText(`Assembly · ${count} parts`).first()).toBeVisible();
      const save = (await page.getByRole("button", { name: "Save", exact: true }).boundingBox())!;
      return Math.round(save.y);
    };

    const atThree = await saveTop(3);
    expect(await saveTop(5)).toBe(atThree);
    expect(await saveTop(8)).toBe(atThree);
  });

  test("the command bar wraps long queries onto new rows while staying bounded on small phones", async ({
    page,
  }) => {
    const long = "hea120 6m x2 s355 @2.50/kg + ipe200 4m x3 s235 + rnd20 3m x5";
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    const singleRow = (await page.locator("[data-query-line]").boundingBox())!.height;

    await page.goto(`/en?q=${encodeURIComponent(long)}`);
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    const multiRow = (await page.locator("[data-query-line]").boundingBox())!.height;
    expect(multiRow).toBeGreaterThan(singleRow);
    expect(multiRow).toBeLessThanOrEqual(124);

    for (const [width, height] of [[390, 844], [375, 667], [320, 568]]) {
      await page.setViewportSize({ width, height });
      for (const q of ["", "t", long]) {
        await page.goto(q ? `/en?q=${encodeURIComponent(q)}` : "/en");
        await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
        const line = await page.locator("[data-query-line]").boundingBox();
        const deck = await page.locator("[data-command-deck]").boundingBox();
        expect(line, `"${q}" at ${width}x${height}`).not.toBeNull();
        expect(line!.height, `"${q}" at ${width}x${height}`).toBeLessThanOrEqual(
          q === long ? 124 : 56,
        );
        expect(deck!.y + deck!.height, `"${q}" at ${width}x${height}`).toBeLessThanOrEqual(
          height + 1,
        );
      }
    }
  });

  test("filling the session keeps the tape header in place", async ({ page }) => {
    const pill = () => page.locator("[data-session-pill]");
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    const empty = await pill().boundingBox();

    await page.addInitScript(() => {
      localStorage.setItem(
        "ferroscale-quick-history",
        JSON.stringify(["ipe200 4m x3", "rnd20 3m x5", "shs40x40x3 6m x8", "hea120 6m x2"]),
      );
    });
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    const full = await pill().boundingBox();

    expect(full!.height).toBe(empty!.height);
    expect(full!.y).toBe(empty!.y);
  });

  test("Add puts the line on the tape under the readout and clears the input", async ({
    page,
  }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    // Before Add, today's tape shows the line waiting, with Add on it, and the total it would make.
    const tape = page.locator("[data-phone-tape]");
    await expect(
      tape.locator("[data-tape-pending]").getByRole("button", { name: "Add this line to the session" }),
    ).toBeVisible();
    await expect(tape.locator("[data-tape-total]")).toContainText("Total after Add · 1");

    // Add sits on the waiting line in the tape, so the bar is only the input.
    const addButton = tape.locator("[data-tape-pending]").getByRole("button", {
      name: "Add this line to the session",
    });
    await expect(page.locator("[data-query-line]").getByRole("button", { name: /Add/ })).toHaveCount(0);

    await addButton.click();
    await expect(tape).toBeVisible();
    await expect(tape.locator("[data-tape-pending]")).toHaveCount(0);
    await expect(tape.locator("[data-tape-total]")).toContainText("Total · 1");
    await expect(page.getByLabel("FerroScale Command query")).toHaveValue("");

    // The readout says what landed, and sits above the tape.
    const added = page.locator("[data-phone-added]");
    await expect(added).toContainText("is on the tape");
    const addedBox = (await added.boundingBox())!;
    const tapeBox = (await tape.boundingBox())!;
    expect(addedBox.y + addedBox.height).toBeLessThanOrEqual(tapeBox.y + 1);

    // Typing gives the middle of the screen to the next step.
    await page.getByLabel("FerroScale Command query").click();
    await expect(page.locator("[data-suggestion-strip]")).toBeVisible();
    await expect(tape).toHaveCount(0);
  });

  test("the save control says its whole label, not a letter", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    const clipped = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll("button")).find((b) =>
        /^(Save|Saved|Add to )/.test(b.getAttribute("title") ?? ""),
      );
      const span = btn?.querySelector("span");
      if (!span) return "no save control";
      return span.scrollWidth > span.clientWidth + 1 ? span.textContent : null;
    });
    expect(clipped).toBeNull();
  });

  test("more menu exposes Compare, Share link, Add another item, and New calculation", async ({
    page,
  }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await page.getByRole("button", { name: "More actions" }).click();
    for (const item of ["Compare", "Share link", "Add another item (+)", "New calculation"]) {
      await expect(page.getByRole("menuitem", { name: item })).toBeVisible();
    }
  });

  test("a pristine screen offers eight drawn shapes, and a tap starts the line", async ({
    page,
  }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    const shapes = page.locator('[data-testid="profile-discovery"]');
    await expect(shapes).toBeInViewport();
    for (const name of ["HEA", "IPE", "UPN", "L", "SHS", "RHS", "CHS", "FLT"]) {
      await expect(shapes.getByRole("button", { name, exact: true })).toBeVisible();
    }
    await shapes.getByRole("button", { name: "SHS", exact: true }).click();
    await expect(page.getByLabel("FerroScale Command query")).toHaveValue("shs");
  });

  test("a pristine screen opens on the example line, and tapping it answers", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    const example = page.getByTestId("example-line");
    await expect(example).toBeInViewport();
    await example.click();
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    // A sample the app loaded is not the user's work: the address stays clean.
    await expect(page).toHaveURL(/\/en$/);
  });

  test("a library row offers editing without a menu, name intact", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await page.getByRole("button", { name: /^Save$/ }).click();
    await page.getByRole("button", { name: "Parts" }).click();

    const sheet = page.getByRole("dialog", { name: "Parts" });
    const editRow = sheet.getByRole("button", { name: "Edit HEA 120" });
    await expect(editRow).toBeVisible();
    const clipped = await page.evaluate(() => {
      const dialogs = Array.from(document.querySelectorAll('[role="dialog"]'));
      const sheetEl = dialogs[dialogs.length - 1];
      return Array.from(sheetEl?.querySelectorAll("span,button") ?? [])
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => (el.textContent ?? "").trim());
    });
    expect(clipped).toEqual([]);

    await editRow.click();
    await expect(page.getByRole("dialog", { name: "Edit saved calculation" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save changes" })).toBeVisible();
  });

  test("the breakdown carries three controls, not nine", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await page.getByRole("button", { name: /breakdown/i }).first().click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const actions = await dialog.evaluate((el) =>
      Array.from(el.querySelectorAll("button"))
        .map((b) => (b.textContent || b.getAttribute("aria-label") || "").trim())
        .filter((label) =>
          /^(Copy|Save|Saved|Add to|Share|Compare|New|More actions)/.test(label),
        ),
    );
    expect(actions).toEqual(["Copy summary", "Save", "Save somewhere else", "More actions"]);

    await dialog.getByRole("button", { name: "More actions" }).click();
    for (const item of ["Copy value", "Share link", "Compare", "New calculation"]) {
      await expect(page.getByRole("menuitem", { name: item })).toBeVisible();
    }
  });

  test("every library tab label is readable, not clipped", async ({ page }) => {
    await page.goto(DEMO_LINK);
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await page.getByRole("button", { name: "Parts" }).click();
    const clipped = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[role="tab"] span:not([aria-hidden])'))
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent),
    );
    expect(clipped).toEqual([]);
  });
});

test.describe("Sheet dialogs (phone viewport)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the settings sheet is a modal dialog: named, focused, Escape closes", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    await page.getByRole("button", { name: "Settings" }).click();

    const dialog = page.getByRole("dialog", { name: "Settings" });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Settings" })).toBeFocused();
  });

  test("Tab cycles inside the dialog without escaping it", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    await page.getByRole("button", { name: "Parts" }).click();
    const dialog = page.getByRole("dialog", { name: "Parts" });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Shift+Tab");
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
    }
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  });

  test("the backdrop click still closes the sheet", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    await page.getByRole("button", { name: "Settings" }).click();
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await expect(dialog).toBeVisible();
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await expect(dialog).toBeHidden();
  });

  test("settings and library fill the phone screen", async ({ page }) => {
    await page.goto("/en");
    await page.waitForFunction(() => document.documentElement.classList.contains("app-ready"));
    await page.getByRole("button", { name: "Settings" }).click();
    const dialog = page.getByRole("dialog", { name: "Settings" });
    const box = await dialog.boundingBox();
    expect(box!.height).toBeGreaterThan(700);
    await page.getByRole("button", { name: "Back", exact: true }).click();

    await page.getByRole("button", { name: "Parts" }).click();
    const library = page.getByRole("dialog", { name: "Parts" });
    expect((await library.boundingBox())!.height).toBeGreaterThan(700);
  });
});

test.describe("Formula QA page", () => {
  test("renders the benchmark table with all checks passing", async ({ page }) => {
    await page.goto("/en/qa");
    await expect(page.getByRole("heading", { name: "Formula QA" })).toBeVisible();
    await expect(page.getByText(/All \d+ checks pass/)).toBeVisible();
    await expect(page.getByText("HEA 200")).toBeVisible();
    await expect(page.getByText("FAIL", { exact: true })).toHaveCount(0);
  });
});

test.describe("Compare in the breakdown (phone viewport)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the library has no Compare tab; the breakdown sheet holds the pins", async ({ page }) => {
    await page.goto("/en?q=hea200+6m+x4");
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await page.getByRole("button", { name: /breakdown/i }).first().click();
    const dialog = page.getByRole("dialog");
    const dock = dialog.getByTestId("compare-dock");
    await dock.getByRole("button", { name: /Pin HEA 200/ }).click();
    await dock.getByRole("button", { name: "Pin HEA 220 to compare" }).click();
    const card = dock.getByRole("article", { name: "HEA 220" });
    await expect(card).toBeVisible();
    // The card fits the sheet: nothing in it is cut off.
    const clipped = await card.evaluate((el) =>
      Array.from(el.querySelectorAll("span,button,div"))
        .filter((node) => node.scrollWidth > node.clientWidth + 1)
        .map((node) => (node.textContent ?? "").trim()),
    );
    expect(clipped).toEqual([]);
    // Use in bar keeps the sheet open on the new line, the old one pinned.
    await card.getByRole("button", { name: "Put HEA 220 in the bar" }).click();
    await expect(dialog.getByTestId("compare-dock").getByRole("article", { name: "HEA 200" })).toBeVisible();

    await dialog.getByRole("button", { name: /close/i }).first().click();
    await page.getByRole("button", { name: "Parts" }).click();
    await expect(page.getByRole("tab", { name: /Compare/ })).toHaveCount(0);
  });
});

test.describe("Assembly breakdown (phone viewport)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("lists every part and opens the one you tap", async ({ page }) => {
    await page.goto(`/en?q=${encodeURIComponent("hea120 6m x2 + ipe200 4m x3")}`);
    await expect(page.locator('[data-phone-hero="full"][data-valid="true"]')).toBeVisible();
    await page.getByRole("button", { name: /Breakdown/i }).first().click();
    const dialog = page.getByRole("dialog", { name: /Assembly/ });
    await expect(dialog).toBeVisible();
    const parts = dialog.getByRole("list", { name: "Assembly parts" });
    await expect(parts).toBeVisible();
    await expect(parts.getByRole("button", { name: /HEA 120/ })).toBeVisible();
    await expect(parts.getByRole("button", { name: /IPE 200/ })).toBeVisible();
    const strip = dialog.getByRole("group", { name: "Breakdown scope" });
    await expect(strip.getByRole("button", { name: /IPE 200/ })).toBeVisible();
    await parts.getByRole("button", { name: /Part 2: IPE 200/ }).click();
    await expect(dialog.getByRole("button", { name: "Assembly", exact: true })).toBeVisible();
    await expect(dialog.getByRole("list", { name: "Assembly parts" })).toHaveCount(0);
    await expect(dialog.getByRole("region", { name: "Weight" })).toBeVisible();
    await dialog.getByRole("button", { name: "Assembly", exact: true }).click();
    await expect(dialog.getByRole("list", { name: "Assembly parts" })).toBeVisible();
  });
});
