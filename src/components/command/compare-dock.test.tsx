// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import messages from "../../../messages/en.json";
import { cmdParse } from "@ferroscale/metal-core";
import type { CommandCalc, CommandParserSettings } from "@ferroscale/metal-core";
import type { CompareItem } from "@/hooks/useCompare";
import { normalizeProfileSnapshot } from "@/lib/profiles/normalize";
import { compareDockHiddenStore } from "@/lib/settings-stores";
import { CompareDock, LIVE_COMPARE_ID, type CompareActions } from "./compare-dock";

afterEach(() => {
  cleanup();
  compareDockHiddenStore.set(false);
});

const settings: CommandParserSettings = {
  pricing: {
    priceBasis: "weight",
    priceUnit: "kg",
    unitPrice: 1.2,
    currency: "EUR",
    wastePercent: 0,
    includeVat: false,
    vatPercent: 0,
  },
  defaultGradeId: "steel-s235jr",
  defaultLengthUnit: "m",
};

function calc(command: string): CommandCalc {
  const parsed = cmdParse(command, settings);
  if (!parsed.calc) throw new Error(`does not parse: ${command}`);
  return parsed.calc;
}

function pin(command: string, id: string): CompareItem {
  const c = calc(command);
  return {
    id,
    timestamp: "2026-12-19T00:00:00.000Z",
    input: c.input,
    result: c.result,
    normalizedProfile: normalizeProfileSnapshot(c.input),
  };
}

function actions(items: CompareItem[], over: Partial<CompareActions> = {}): CompareActions {
  return {
    items,
    canAdd: true,
    onPin: vi.fn(),
    onRemove: vi.fn(),
    onClear: vi.fn(),
    onUse: vi.fn(),
    onAddSize: vi.fn(),
    ...over,
  };
}

function renderDock(live: CommandCalc | null, bag: CompareActions, itemIndex = 0) {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <CompareDock live={live} itemIndex={itemIndex} actions={bag} variant="rail" />
    </NextIntlClientProvider>,
  );
}

describe("CompareDock", () => {
  it("with nothing pinned, offers to pin the line and the lighter size that holds", () => {
    const bag = actions([]);
    const live = calc("hea200 6m x4");
    renderDock(live, bag);
    fireEvent.click(screen.getByRole("button", { name: /Pin HEA 200/ }));
    expect(bag.onPin).toHaveBeenCalledWith(live);
    // Size down and up are already the breakdown's nearby sizes.
    expect(screen.getByRole("button", { name: "Pin IPE 270 to compare" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Pin HEA 180 to compare" })).toBeNull();
  });

  it("draws nothing without a line or a pin", () => {
    const { container } = renderDock(null, actions([]));
    expect(container.innerHTML).toBe("");
  });

  it("does not draw the bar's own line twice when it is pinned", () => {
    renderDock(calc("hea200 6m x4"), actions([pin("hea200 6m x4", "a")]));
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByText(/HEA 200 is pinned/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pin HEA 180 to compare" })).toBeTruthy();
  });

  it("reads each pin against the line in the bar", () => {
    const bag = actions([pin("hea200 6m x4", "a"), pin("ipe270 6m x4", "b"), pin("ipe200 6m x4", "c")]);
    renderDock(calc("hea200 6m x4"), bag);
    expect(screen.getByRole("heading", { name: "Compare · 2" })).toBeTruthy();
    expect(screen.getByText("against your line, weighed at 6 m × 4")).toBeTruthy();
    const ipe270 = screen.getByRole("article", { name: "IPE 270" });
    expect(within(ipe270).getByText("HOLDS")).toBeTruthy();
    expect(within(screen.getByRole("article", { name: "IPE 200" })).getByText("TOO WEAK")).toBeTruthy();
    expect(screen.getByText(/IPE 270 is \d+% lighter and holds about the strong axis/)).toBeTruthy();
    expect(screen.getByText(/Weak axis −\d+%, check the bracing/)).toBeTruthy();
  });

  it("Use in bar hands over the card, the base and the item it replaces", () => {
    const bag = actions([pin("ipe270 6m x4", "b")]);
    renderDock(calc("hea200 6m x4"), bag, 1);
    fireEvent.click(screen.getByRole("button", { name: "Put IPE 270 in the bar" }));
    const [candidate, use, index] = (bag.onUse as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(candidate.id).toBe("b");
    expect(use.base.id).toBe(LIVE_COMPARE_ID);
    expect(use.atBaseRun).toBe(false);
    expect(index).toBe(1);
  });

  it("weighs a pin typed at another run at the line's run, and says so", () => {
    const bag = actions([pin("ipe270 4m x2", "b")]);
    renderDock(calc("hea200 6m x4"), bag);
    expect(screen.getByText("typed 4 m × 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Put IPE 270 in the bar" }));
    expect((bag.onUse as ReturnType<typeof vi.fn>).mock.calls[0][1].atBaseRun).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "As typed" }));
    expect(screen.getByText("against your line, each as typed")).toBeTruthy();
    expect(screen.queryByText("typed 4 m × 2")).toBeNull();
  });

  it("with the bar empty, the first pin stands in as the base", () => {
    renderDock(null, actions([pin("hea200 6m x4", "a"), pin("ipe270 6m x4", "b")]));
    expect(screen.getByText("against HEA 200, weighed at 6 m × 4")).toBeTruthy();
    expect(screen.getByRole("article", { name: "IPE 270" })).toBeTruthy();
    expect(screen.queryByRole("article", { name: "HEA 200" })).toBeNull();
  });

  it("removes a pin, clears them all, and folds to its header", () => {
    const bag = actions([pin("ipe270 6m x4", "b")]);
    renderDock(calc("hea200 6m x4"), bag);
    fireEvent.click(screen.getByRole("button", { name: "Remove IPE 270 from compare" }));
    expect(bag.onRemove).toHaveBeenCalledWith("b");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(bag.onClear).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Hide" }));
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("button", { name: "Show" })).toBeTruthy();
  });

  it("says so when compare is full instead of offering sizes", () => {
    renderDock(calc("hea200 6m x4"), actions([pin("ipe270 6m x4", "b")], { canAdd: false }));
    expect(screen.getByText(/Compare is full/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /to compare$/ })).toBeNull();
  });
});
