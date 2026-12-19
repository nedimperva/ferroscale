import { describe, it, expect } from "vitest";
import { buildCompare, compareName, compareSuggestions, compareVerdict, computeCompareDeltas, bestIndex, holdsUp } from "./compare";
import { libraryPart } from "@/test/library-fixtures";
import type { CompareItem } from "@/hooks/useCompare";
import type { CalculationResult } from "@/lib/calculator/types";

function mk(id: string, totalWeightKg: number): CompareItem {
  // Only the fields computeCompareDeltas reads need to be real.
  const result = { totalWeightKg } as unknown as CalculationResult;
  return {
    id,
    timestamp: "2026-06-09T00:00:00.000Z",
    input: {} as CompareItem["input"],
    result,
    normalizedProfile: {} as CompareItem["normalizedProfile"],
  };
}

describe("computeCompareDeltas", () => {
  it("returns an empty array for no items", () => {
    expect(computeCompareDeltas([])).toEqual([]);
  });

  it("reads every item against the first one, the base", () => {
    const out = computeCompareDeltas([
      mk("a", 100),
      mk("b", 80),
      mk("c", 50),
    ]);
    expect(out.find((d) => d.id === "a")?.label).toBe("—");
    expect(out.find((d) => d.id === "b")?.label).toBe("-20%");
    expect(out.find((d) => d.id === "c")?.label).toBe("-50%");
  });

  it("labels ties with the base '—'", () => {
    const out = computeCompareDeltas([mk("a", 100), mk("b", 100)]);
    expect(out.map((d) => d.label)).toEqual(["—", "—"]);
  });

  it("handles all-zero weights gracefully", () => {
    const out = computeCompareDeltas([mk("a", 0), mk("b", 0)]);
    expect(out.every((d) => d.label === "—")).toBe(true);
  });

  it("rounds to whole percent", () => {
    const out = computeCompareDeltas([mk("a", 100), mk("b", 87.4)]);
    expect(out.find((d) => d.id === "b")?.label).toBe("-13%");
  });
});

describe("computeCompareDeltas — base is the first item, not the heaviest", () => {
  it("shows a heavier column as a plus against a lighter base", () => {
    const out = computeCompareDeltas([mk("a", 80), mk("b", 100)]);
    expect(out.map((d) => d.label)).toEqual(["—", "+25%"]);
  });
});

function item(command: string, id: string): CompareItem {
  const part = libraryPart([command, 0, id], id);
  return {
    id,
    timestamp: "2026-12-19T00:00:00.000Z",
    input: part.input,
    result: part.result,
    normalizedProfile: part.normalizedProfile,
  };
}

describe("buildCompare", () => {
  const hea = item("hea200 6m x4", "hea");
  const ipe = item("ipe270 4.5m x2", "ipe");

  it("weighs every column at the base's length × pieces on Same run", () => {
    const cols = buildCompare([hea, ipe], true);
    expect(cols[0].isBase).toBe(true);
    expect(cols[1].rescaled).toBe(true);
    expect(cols[1].lengthM).toBe(6);
    expect(cols[1].qty).toBe(4);
    // IPE 270 is 36.1 kg/m, HEA 200 is 42.3 kg/m.
    expect(cols[1].totalKg).toBeCloseTo((cols[1].kgm ?? 0) * 24, 1);
    expect(cols[1].delta.kg).toBeLessThan(0);
    // Price scales with the weight it is charged by.
    expect(cols[1].amount / cols[1].totalKg).toBeCloseTo(ipe.result.grandTotalAmount / ipe.result.totalWeightKg, 2);
  });

  it("leaves columns as typed when Same run is off", () => {
    const cols = buildCompare([hea, ipe], false);
    expect(cols[1].rescaled).toBe(false);
    expect(cols[1].totalKg).toBeCloseTo(ipe.result.totalWeightKg, 2);
  });

  it("brings catalogue strength and its deltas", () => {
    const cols = buildCompare([hea, ipe], true);
    expect(cols[0].section?.iyCm4).toBe(3692);
    expect(cols[1].section?.iyCm4).toBe(5789);
    expect(cols[1].delta.iy).toBeGreaterThan(0.5);
    expect(cols[1].delta.welZ).toBeLessThan(0);
  });

  it("names a column without its length", () => {
    expect(compareName(hea)).toBe("HEA 200");
  });

  it("carries enough of the section to draw it to scale", () => {
    const cols = buildCompare([hea, ipe, item("upn200 6m", "upn")], true);
    expect(cols[0].section).toMatchObject({ shape: "I", depthMm: 190, widthMm: 200 });
    expect(cols[1].section?.shape).toBe("I");
    expect(cols[2].section?.shape).toBe("U");
    expect(cols[0].section?.webMm).toBeGreaterThan(0);
    expect(cols[0].section?.flangeMm).toBeGreaterThan(0);
  });
});

describe("holdsUp", () => {
  it("holds when at least as stiff and strong about y-y, not otherwise", () => {
    const cols = buildCompare([item("hea200 6m", "hea"), item("ipe270 6m", "ipe"), item("ipe200 6m", "ipe2")], true);
    expect(holdsUp(cols[0])).toBeNull();
    expect(holdsUp(cols[1])).toBe(true);
    expect(holdsUp(cols[2])).toBe(false);
  });

  it("has no verdict without a catalogue section on both sides", () => {
    const cols = buildCompare([item("hea200 6m", "hea"), item("flat 100x10 6m", "flat")], true);
    expect(holdsUp(cols[1])).toBeNull();
  });
});

describe("compareVerdict", () => {
  it("names the lighter column that is at least as stiff and strong", () => {
    const cols = buildCompare([item("hea200 6m x4", "hea"), item("ipe270 6m x4", "ipe"), item("ipe200 6m x4", "ipe2")], true);
    const verdict = compareVerdict(cols);
    expect(verdict?.column.name).toBe("IPE 270");
    expect(verdict?.lighterPct).toBeGreaterThan(10);
    expect(verdict?.depthDiffMm).toBe(80);
    expect(verdict?.weakAxisWarning).toBe(true);
  });

  it("says nothing when no lighter column holds up", () => {
    const cols = buildCompare([item("hea200 6m", "hea"), item("ipe200 6m", "ipe")], true);
    expect(compareVerdict(cols)).toBeNull();
  });
});

describe("compareSuggestions", () => {
  it("offers the neighbours and the lightest beam that holds", () => {
    const out = compareSuggestions([item("hea200 6m", "hea")]);
    expect(out.map((s) => `${s.kind}:${s.label}`)).toEqual(["down:HEA 180", "up:HEA 220", "lighter:IPE 270"]);
  });

  it("leaves out sizes already on the board", () => {
    const out = compareSuggestions([item("hea200 6m", "hea"), item("hea180 6m", "x")]);
    expect(out.some((s) => s.label === "HEA 180")).toBe(false);
  });

  it("has nothing for a bar typed by its dimensions", () => {
    expect(compareSuggestions([item("flat 100x10 6m", "flat")])).toEqual([]);
  });
});

describe("bestIndex", () => {
  it("marks the least or the most, only when there is a choice", () => {
    expect(bestIndex([3, 1, 2], "min")).toBe(1);
    expect(bestIndex([3, 1, 2], "max")).toBe(0);
    expect(bestIndex([2, 2], "min")).toBe(-1);
    expect(bestIndex([null, 4], "max")).toBe(-1);
  });
});
