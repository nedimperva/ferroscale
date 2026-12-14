// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { cleanup, screen, waitFor } from "@testing-library/react";
import { renderCommandShell } from "@/test/render-command";

/**
 * The phone shell as a command palette: the empty screen, the answer card with
 * its actions menu, today's tape under it with Add on the waiting line, and
 * what Add leaves behind.
 */
describe("phone shell", { timeout: 15_000 }, () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const phoneInput = () =>
    screen.getByLabelText("FerroScale Command query") as HTMLTextAreaElement;

  it("opens an empty screen on the zero readout, the example and the shapes", async () => {
    const h = await renderCommandShell({ width: 390, query: "" });
    await waitFor(() => expect(screen.getByTestId("example-line")).toBeDefined());
    expect(screen.getByTestId("profile-discovery")).toBeDefined();

    await h.user.click(screen.getByRole("button", { name: /SHS/ }));
    await waitFor(() => expect(phoneInput().value).toBe("shs"));
  });

  it("shows the answer with today's tape under it, Add on the waiting line", async () => {
    await renderCommandShell({ width: 390, query: "hea120 6m x2" });
    await waitFor(() =>
      expect(document.querySelector('[data-phone-hero="full"][data-valid="true"]')).not.toBeNull(),
    );
    const pending = document.querySelector("[data-phone-tape] [data-tape-pending]") as HTMLElement;
    expect(pending).not.toBeNull();
    expect(pending.textContent).toContain("HEA 120");
    expect(pending.querySelector('[aria-label="Add this line to the session"]')).not.toBeNull();
    expect(
      document.querySelector('[data-query-line] [aria-label="Add this line to the session"]'),
    ).toBeNull();
    expect(document.querySelector("[data-phone-tape] [data-tape-total]")?.textContent).toContain(
      "Total after Add · 1",
    );
  });

  it("opens the breakdown from the answer card and starts another item from the actions menu", async () => {
    const h = await renderCommandShell({ width: 390, query: "hea120 6m x2" });
    await waitFor(() => expect(document.querySelector("[data-phone-breakdown]")).not.toBeNull());
    await h.user.click(document.querySelector("[data-phone-breakdown]") as HTMLButtonElement);
    await waitFor(() => expect(screen.getByRole("dialog")).toBeDefined());
    await h.user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await h.user.click(screen.getByRole("button", { name: "More actions" }));
    await h.user.click(await screen.findByRole("menuitem", { name: "Add another item (+)" }));
    await waitFor(() => expect(phoneInput().value).toMatch(/hea120 6m x2 \+ ?$/));
  });

  it("Add puts the line on the tape, clears the input, and Undo takes it off", async () => {
    const h = await renderCommandShell({ width: 390, query: "hea120 6m x2" });
    const add = await screen.findByRole("button", { name: "Add this line to the session" });
    await h.user.click(add);

    await waitFor(() => expect(phoneInput().value).toBe(""));
    expect(screen.getByText(/HEA 120 · 6 m × 2 is on the tape/)).toBeDefined();
    expect(document.querySelector("[data-phone-tape] [data-tape-total]")?.textContent).toContain(
      "Total · 1",
    );

    await h.user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => expect(phoneInput().value.trim()).toBe("hea120 6m x2"));
    expect(document.querySelector("[data-phone-tape] [data-tape-total]")?.textContent ?? "").not.toContain(
      "Total · 1",
    );
  });

  it("Same again after Add loads the line back", async () => {
    const h = await renderCommandShell({ width: 390, query: "shs40x40x3 6m x4" });
    await h.user.click(
      await screen.findByRole("button", { name: "Add this line to the session" }),
    );
    await h.user.click(await screen.findByRole("button", { name: "Same again" }));
    await waitFor(() => expect(phoneInput().value.trim()).toBe("shs40x40x3 6m x4"));
  });
});
