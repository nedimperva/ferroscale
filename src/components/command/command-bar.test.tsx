// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { cleanup, screen, waitFor, within } from "@testing-library/react";
import { currentQuery, renderCommandShell } from "@/test/render-command";

/**
 * Interaction coverage for the command bar: chip editing, suggestion
 * insertion, ghost acceptance and history recall. These are the paths the
 * keyboard work in the "bar gets faster" sprint rewrites.
 */

describe("command bar", { timeout: 15_000 }, () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("starts on the demo query and shows a live result", async () => {
    const h = await renderCommandShell();
    expect(screen.getByText("LIVE")).toBeDefined();
    expect(currentQuery(h)).toContain("hea120");
    expect(currentQuery(h)).toContain("6m");
  });

  it("chips the completed tokens and keeps the trailing partial in the input", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "ipe20");

    expect(h.input().value).toBe("ipe20");
    expect(h.queryAllByRole("button", { name: /^Edit / })).toHaveLength(0);

    await h.user.type(h.input(), "0 ");
    await waitFor(() => {
      expect(h.getByRole("button", { name: "Edit ipe200" })).toBeDefined();
    });
    expect(h.input().value).toBe("");
  });

  it("removes a chip and pulls one back for editing", async () => {
    const h = await renderCommandShell();
    await waitFor(() => expect(h.getByRole("button", { name: "Edit x2" })).toBeDefined());

    await h.user.click(h.getByRole("button", { name: "Remove x2" }));
    await waitFor(() => expect(h.queryByRole("button", { name: "Edit x2" })).toBeNull());
    expect(currentQuery(h)).not.toContain("x2");

    // Editing a chip moves it to the end of the line as the live partial.
    await h.user.click(h.getByRole("button", { name: "Edit 6m" }));
    await waitFor(() => expect(h.input().value).toBe("6m"));
    expect(h.queryByRole("button", { name: "Edit 6m" })).toBeNull();
  });

  it("Clear empties the line and Undo in the toast brings it back", async () => {
    const h = await renderCommandShell();
    await waitFor(() => expect(h.getByRole("button", { name: "Edit x2" })).toBeDefined());
    const before = currentQuery(h);

    await h.user.click(h.input());
    await h.user.keyboard("{Escape}");
    await waitFor(() => expect(currentQuery(h)).toBe(""));

    await h.user.click(h.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(currentQuery(h)).toBe(before));
  });

  it("inserts the suggestion a chip click names", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    // A complete alias resolves immediately (and the bar moves on to sizes),
    // so the profile chips are what a partial like "sh" offers.
    await h.user.type(h.input(), "sh");

    const chip = await screen.findByRole("button", { name: /^SHS$/ });
    await h.user.click(chip);
    await waitFor(() => expect(currentQuery(h)).toContain("shs"));
  });

  it("completes the ghost with Tab", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "he");

    await h.user.keyboard("{Tab}");
    await waitFor(() => expect(currentQuery(h)).toMatch(/^he[ab]/));
    expect(currentQuery(h).length).toBeGreaterThan(2);
  });

  it("Enter logs a valid line to the session tape and ↑ recalls it", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "ipe200 4m x3 ");
    await h.user.keyboard("{Enter}");

    // The tape row carries the logged calculation (the breakdown names it too).
    await waitFor(() => expect(screen.getAllByText("IPE 200").length).toBeGreaterThan(1));

    await h.user.keyboard("{Control>}k{/Control}");
    expect(currentQuery(h)).toBe("");
    await h.user.keyboard("{ArrowUp}");
    await waitFor(() => expect(currentQuery(h)).toContain("ipe200"));
  });

  it("only Add puts a line on today's tape: clearing and saving leave it alone", async () => {
    const h = await renderCommandShell();
    await waitFor(() => expect(h.getByRole("button", { name: "Edit x2" })).toBeDefined());
    const tape = () => JSON.parse(localStorage.getItem("ferroscale-quick-history") ?? "[]");

    // ⌘S bookmarks the demo line; it does not log it.
    h.input().focus();
    await h.user.keyboard("{Meta>}s{/Meta}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Name it" })).toBeDefined());
    expect(tape()).toEqual([]);

    // Esc (and ⌘K) wipe the line without logging it.
    await h.user.click(h.input());
    await h.user.keyboard("{Escape}");
    await waitFor(() => expect(currentQuery(h)).toBe(""));
    await h.user.type(h.input(), "ipe200 4m x3 ");
    await h.user.keyboard("{Control>}k{/Control}");
    await waitFor(() => expect(currentQuery(h)).toBe(""));
    expect(tape()).toEqual([]);
  });

  it("a second Enter on a line already on the tape says so and adds nothing", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "ipe200 4m x3 ");
    await h.user.keyboard("{Enter}");
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem("ferroscale-quick-history") ?? "[]")).toEqual([
        "ipe200 4m x3",
      ]),
    );
    const counts = () =>
      JSON.parse(localStorage.getItem("ferroscale-quick-history-counts-v1") ?? "{}");
    const before = counts();

    await h.user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByText("Already on today's tape")).toBeDefined());
    expect(counts()).toEqual(before);
  });

  it("Enter mid-query inserts the first suggestion instead of logging", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea");
    await h.user.keyboard("{Enter}");
    await waitFor(() => expect(currentQuery(h)).toContain("hea"));
    // Still no valid result — Enter advanced the query, it didn't log.
    expect(screen.getByText("WAITING")).toBeDefined();
  });

  it("backspace on an empty partial pulls the last chip back", async () => {
    const h = await renderCommandShell();
    await waitFor(() => expect(h.getByRole("button", { name: /^Edit s235$/ })).toBeDefined());
    h.input().focus();
    await h.user.keyboard("{Backspace}");
    await waitFor(() => expect(h.input().value).toBe("s235"));
  });

  it("picks the nth suggestion with ⌥N without leaving the input", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "he");

    // The second chip in the profile row (HEB), by position.
    await h.user.keyboard("{Alt>}{2}{/Alt}");
    await waitFor(() => expect(currentQuery(h)).toContain("heb"));
    expect(document.activeElement).toBe(h.input());
  });

  it("offers variations once the line is complete, and applies one in place", async () => {
    const h = await renderCommandShell();
    // The demo query is a finished calculation: hea120 6m x2 s235.
    const double = await screen.findByRole("button", { name: /× 4/ });
    await h.user.click(double);

    await waitFor(() => expect(currentQuery(h)).toContain("x4"));
    // Everything else stayed put — that's what makes it a refinement.
    expect(currentQuery(h)).toContain("hea120");
    expect(currentQuery(h)).toContain("6m");
    expect(currentQuery(h)).toContain("s235");
    expect(currentQuery(h)).not.toContain("x2");
  });

  it("⌘S saves the line and the button reports it", async () => {
    const h = await renderCommandShell();
    h.input().focus();
    await h.user.keyboard("{Meta>}s{/Meta}");
    // The result panel's Save toggle flips (the "Saved" tab shares its name,
    // so match the one that reports pressed state).
    await waitFor(() =>
      expect(
        screen
          .getAllByRole("button", { name: "Saved" })
          .some((el) => el.getAttribute("aria-pressed") === "true"),
      ).toBe(true),
    );
    expect(screen.getByRole("button", { name: "Name it" })).toBeDefined();
  });

  it("? opens the command reference", async () => {
    const h = await renderCommandShell();
    h.input().focus();
    await h.user.keyboard("?");
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: "Command reference" })).toBeDefined(),
    );
    // Every shortcut the resolver implements is documented there.
    expect(screen.getByText("Accept the inline completion")).toBeDefined();
  });

  it("shows what Enter means right now", async () => {
    const h = await renderCommandShell();
    // Demo query is valid → Enter logs.
    expect(screen.getByText("log")).toBeDefined();

    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea");
    await waitFor(() => expect(screen.getByText("insert")).toBeDefined());
  });

  it("surfaces a did-you-mean correction for a typo", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hae120 ");
    const fix = await screen.findByRole("button", { name: /hea120/ });
    await h.user.click(fix);
    await waitFor(() => expect(currentQuery(h)).toContain("hea120"));
  });
});

describe("target queries in the bar", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("solves for pieces and says how far over the target it lands", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea120 6m =500kg ");

    await waitFor(() => {
      expect(h.getAllByText(/pieces for 500 kg/).length).toBeGreaterThan(0);
    });
    // The equation line reflects the solved quantity, not the typed one.
    expect(h.getAllByText(/over/).length).toBeGreaterThan(0);
  });

  it("leaves ordinary queries without a target badge", async () => {
    const h = await renderCommandShell();
    expect(h.queryAllByText(/pieces for/)).toHaveLength(0);
  });
});

describe("multi-item lines", { timeout: 15_000 }, () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("the refine bar offers a second item, and typing continues into it", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    // The refine chips only appear once every stage is filled — profile, size,
    // length, quantity, grade.
    await h.user.type(h.input(), "hea120 6m x2 s355 ");

    // The action button under the hero is also "+ item" now — the chip lives
    // in the suggestion strip, so scope the lookup there.
    const strip = h.container.querySelector("[data-suggestion-strip]") as HTMLElement;
    const addItem = await within(strip).findByRole("button", { name: /\+ item/ });
    await h.user.click(addItem);
    // The separator is decoration between chip groups, not a chip of its own,
    // so the proof it landed is that what follows parses as a second item.
    await h.user.type(h.input(), "ipe200 4m ");
    await waitFor(() => {
      expect(h.getAllByRole("listitem").length).toBeGreaterThanOrEqual(2);
    });
    // Finished items collapse to one chip; the item being typed stays open.
    expect(h.getByRole("button", { name: /Item 1, HEA 120/ })).toBeDefined();
    expect(h.getByRole("button", { name: "Edit ipe200" })).toBeDefined();
    expect(h.getByRole("button", { name: "Edit 4m" })).toBeDefined();
    // Opening the first item shows its own tokens — it didn't swallow the second.
    await h.user.click(h.getByRole("button", { name: /Item 1, HEA 120/ }));
    await waitFor(() => {
      expect(h.getByRole("button", { name: "Edit hea120" })).toBeDefined();
    });
    expect(h.getByRole("button", { name: "Edit 6m" })).toBeDefined();
    expect(h.getByRole("button", { name: /Item 2, IPE 200/ })).toBeDefined();
  });

  it("edits a token of an earlier item in place", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea120 6m x2 + ipe200 4m ");

    await h.user.click(h.getByRole("button", { name: /Item 1, HEA 120/ }));
    await h.user.click(await h.findByRole("button", { name: "Edit 6m" }));
    const editor = await h.findByRole("textbox", { name: /Editing 6m/ });
    await h.user.clear(editor);
    await h.user.type(editor, "7.5m{Enter}");
    // The item stays open with the new length; the second item is untouched
    // and still its own item — the edit didn't land in it.
    await waitFor(() => expect(h.getByRole("button", { name: "Edit 7.5m" })).toBeDefined());
    expect(h.queryByRole("button", { name: "Edit 6m" })).toBeNull();
    expect(h.getByRole("button", { name: /Item 2, IPE 200/ })).toBeDefined();
    expect(currentQuery(h)).toBe("hea120 7.5m x2");
  });

  it("takes back a + that nothing was typed after", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea120 6m + ");
    await h.user.click(await h.findByRole("button", { name: "Remove the empty item" }));
    await waitFor(() => expect(h.queryByRole("button", { name: "Remove the empty item" })).toBeNull());
    expect(currentQuery(h)).toBe("hea120 6m");

    // Backspace on the empty item takes the + back too.
    await h.user.type(h.input(), "+ ");
    await h.findByRole("button", { name: "Remove the empty item" });
    await h.user.keyboard("{Backspace}");
    await waitFor(() => expect(h.queryByRole("button", { name: "Remove the empty item" })).toBeNull());
    expect(currentQuery(h)).toBe("hea120 6m");
  });

  it("removes a whole finished item", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea120 6m + ipe200 4m ");
    await h.user.click(h.getByRole("button", { name: /Remove item 1, HEA 120/ }));
    await waitFor(() => expect(h.queryByRole("button", { name: /Item 1, HEA 120/ })).toBeNull());
    expect(currentQuery(h)).toBe("ipe200 4m");
  });

  it("saves a multi-item line as one assembly, not two entries", async () => {
    const h = await renderCommandShell();
    await h.user.click(h.input());
    await h.user.keyboard("{Control>}k{/Control}");
    await h.user.type(h.input(), "hea120 6m x2 + ipe200 4m x3 ");

    await h.user.keyboard("{Control>}s{/Control}");
    // One entry, not one per item — the tab count is the assertion that matters.
    const partsTab = await h.findByRole("button", { name: /^Parts\s*1$/ });
    await h.user.click(partsTab);
    await waitFor(() => {
      expect(h.getAllByText(/assembly · 2 parts/).length).toBeGreaterThan(0);
    });
  });

  it("shows discovery tiles on clean slate and allows trying demo", async () => {
    const h = await renderCommandShell({ query: "" });
    expect(screen.getByTestId("profile-discovery")).toBeDefined();
    expect(screen.getByRole("button", { name: /Beams/i })).toBeDefined();

    await h.user.click(screen.getByRole("button", { name: /Beams/i }));
    await waitFor(() => {
      expect(currentQuery(h)).toContain("hea");
    });
  });

  it("allows picking sub-options like chq directly from discovery tiles", async () => {
    const h = await renderCommandShell({ query: "" });
    const chqBtn = screen.getByRole("button", { name: /chq/i });
    expect(chqBtn).toBeDefined();

    await h.user.click(chqBtn);
    await waitFor(() => {
      expect(currentQuery(h)).toContain("chq");
    });
  });

  it("opens quick defaults in the command deck and updates default unit and grade", async () => {
    const h = await renderCommandShell();
    const trigger = h.getByRole("button", { name: "Quick defaults — currency, unit and grade" });
    await h.user.click(trigger);

    const dialog = await h.findByRole("dialog", { name: "Quick defaults — currency, unit and grade" });
    await h.user.click(within(dialog).getByRole("button", { name: "mm" }));
    await h.user.click(within(dialog).getByRole("button", { name: /304/ }));

    await waitFor(() => {
      expect(trigger.textContent).toContain("mm");
      expect(trigger.textContent).toContain("304");
    });
  });

  it("swaps weight and price when clicking the paired secondary hero metric", async () => {
    const h = await renderCommandShell();
    const swapToPrice = await h.findByRole("button", { name: "Switch primary readout to price" });
    await h.user.click(swapToPrice);

    await waitFor(() => {
      expect(h.getByRole("button", { name: "Switch primary readout to weight" })).toBeDefined();
    });
  });

  it("keeps the answer card to the answer: no steppers, + adds another item", async () => {
    const h = await renderCommandShell();
    // Length and count edit in place as chips; the card no longer repeats them.
    expect(h.queryByRole("button", { name: "Increase length" })).toBeNull();
    expect(h.queryByRole("button", { name: "Increase quantity" })).toBeNull();

    await h.user.click(h.getByRole("button", { name: "Add another item" }));
    // What follows the + parses as a second item.
    await h.user.type(h.input(), "ipe200 4m ");
    await waitFor(() => {
      expect(h.getByRole("button", { name: /Item 1, HEA/ })).toBeDefined();
    });
    expect(h.getByRole("button", { name: "Edit ipe200" })).toBeDefined();
  });

  it("shows the Command Grammar sheet on an empty bar and loads a clickable example", async () => {
    const h = await renderCommandShell({ query: "" });
    expect(h.getByText("COMMAND GRAMMAR")).toBeDefined();

    await h.user.click(h.getByRole("button", { name: /rhs 80x40x3 4\.5m @2\.4\/kg/ }));
    await waitFor(() => {
      expect(screen.getByText("LIVE")).toBeDefined();
      expect(currentQuery(h)).toContain("rhs");
      expect(currentQuery(h)).toContain("80x40x3");
    });
  });

  it("steps to an adjacent EN size from the breakdown's nearby sizes", async () => {
    const h = await renderCommandShell();
    expect(h.queryByRole("group", { name: "Adjacent sizes in this family" })).toBeNull();
    const nearby = await h.findByRole("list", { name: "Nearby sizes" });
    const nextSize = within(nearby).getByRole("button", { name: /Use HEA 140 instead/ });
    await h.user.click(nextSize);

    await waitFor(() => {
      expect(currentQuery(h)).toContain("hea140");
      expect(currentQuery(h)).toContain("6m");
    });
  });
});


