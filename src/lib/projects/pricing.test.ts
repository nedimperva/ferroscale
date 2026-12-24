import { describe, expect, it } from "vitest";
import type { Project, ProjectCalculation } from "@/hooks/useProjects";
import { paintCoatsPatch } from "./paint";
import {
  LEGACY_LABOUR_ID,
  effectiveQuoteLines,
  jobQuantities,
  normalizeQuoteLines,
  priceProject,
  quoteLinesPatch,
  seedFromPreset,
  type QuoteLine,
} from "./pricing";
import { STARTER_PRESETS, STARTER_RATE_CARD } from "./rate-card";
import { projectQuotedValue } from "./query";

function calc(
  id: string,
  seed: {
    profileId?: string;
    kg: number;
    amount: number;
    m2?: number;
    lengthMm?: number;
    qty?: number;
    vat?: number;
    assembly?: string;
  },
): ProjectCalculation {
  return {
    id,
    timestamp: "2026-12-18T10:00:00.000Z",
    input: { profileId: seed.profileId ?? "hea" } as ProjectCalculation["input"],
    result: {
      profileId: seed.profileId ?? "hea",
      totalWeightKg: seed.kg,
      grandTotalAmount: seed.amount,
      vatAmount: seed.vat ?? 0,
      surfaceAreaM2: seed.m2 ?? null,
      lengthMm: seed.lengthMm ?? 0,
      quantity: seed.qty ?? 1,
      currency: "EUR",
      profileLabel: id,
    } as unknown as ProjectCalculation["result"],
    normalizedProfile: { shortLabel: id } as ProjectCalculation["normalizedProfile"],
    assembly: seed.assembly,
  };
}

function job(extra: Partial<Project> = {}): Project {
  return {
    id: "carport",
    name: "Carport",
    createdAt: "2026-12-18T10:00:00.000Z",
    updatedAt: "2026-12-18T10:00:00.000Z",
    calculations: [
      calc("HEA 200", { kg: 1014.16, amount: 1216.99, m2: 30, lengthMm: 6000, qty: 4, assembly: "Frame" }),
      calc("UPN 120", { profileId: "upn", kg: 361.8, amount: 434.16, m2: 10.6, lengthMm: 4500, qty: 6, assembly: "Frame" }),
      calc("SHS 80", { profileId: "shs", kg: 221.33, amount: 265.6, m2: 6, lengthMm: 3000, qty: 8, assembly: "Roof" }),
      calc("L 50", { profileId: "angle", kg: 54.26, amount: 65.11, m2: 2.5, lengthMm: 1200, qty: 12, assembly: "Roof" }),
      calc("PL 10", { profileId: "plate", kg: 56.52, amount: 67.82, m2: 1.5, lengthMm: 300, qty: 8 }),
    ],
    ...extra,
  };
}

const line = (l: Partial<QuoteLine> & Pick<QuoteLine, "id" | "unit" | "rate">): QuoteLine => ({
  label: "",
  ...l,
});

describe("jobQuantities", () => {
  it("adds weight, surface, bar metres and pieces; plates add no metres", () => {
    const q = jobQuantities(job().calculations);
    expect(q.kg).toBe(1708.07);
    expect(q.m2).toBe(50.6);
    // 6×4 + 4.5×6 + 3×8 + 1.2×12 = 24 + 27 + 24 + 14.4; the plate is left out.
    expect(q.m).toBe(89.4);
    expect(q.pc).toBe(38);
  });
});

describe("priceProject", () => {
  it("prices the duplex carport line by line", () => {
    const price = priceProject(
      job({
        marginPercent: 12,
        vatPercent: 17,
        quoteLines: [
          line({ id: "fab", unit: "kg", rate: 1.1 }),
          line({ id: "zinc", unit: "kg", rate: 0.75, cost: 0.6 }),
          line({ id: "paint", unit: "m2", rate: 9, cost: 7 }),
          line({ id: "fit", unit: "h", rate: 35, qty: 16 }),
          line({ id: "truck", unit: "fixed", rate: 120 }),
          line({ id: "cons", unit: "pctSteel", rate: 5 }),
        ],
      }),
      0,
    );
    expect(price.materialCost).toBe(2049.68);
    expect(price.materialSell).toBe(2295.64);
    expect(price.lines.map((l) => l.amount)).toEqual([1878.88, 1281.05, 455.4, 560, 120, 102.48]);
    expect(price.netTotal).toBe(6693.45);
    expect(price.vatAmount).toBe(1137.89);
    expect(price.grossTotal).toBe(7831.34);
    expect(price.paidOut).toBe(3428.72);
    expect(price.kept).toBe(3264.73);
    expect(price.perKg).toBe(3.92);
  });

  it("applies a minimum charge only once the line charges something", () => {
    const small = priceProject(
      job({ quoteLines: [line({ id: "zinc", unit: "kg", rate: 0.01, minCharge: 80 })] }),
      0,
    );
    expect(small.lines[0].amount).toBe(80);
    expect(small.lines[0].minApplied).toBe(true);
    const none = priceProject(
      job({ quoteLines: [line({ id: "fit", unit: "h", rate: 35, minCharge: 80, qty: 0 })] }),
      0,
    );
    expect(none.lines[0].amount).toBe(0);
  });

  it("charges only the assemblies a line is scoped to, with added weight", () => {
    const price = priceProject(
      job({ quoteLines: [line({ id: "zinc", unit: "kg", rate: 1, addedPct: 10, scope: ["Roof"] })] }),
      0,
    );
    // Roof = 221.33 + 54.26 kg, +10% zinc pickup.
    expect(price.lines[0].qty).toBe(303.15);
    expect(price.lines[0].amount).toBe(303.15);
  });

  it("takes a typed quantity over the job's", () => {
    const price = priceProject(job({ quoteLines: [line({ id: "weld", unit: "m", rate: 4, qty: 12 })] }), 0);
    expect(price.lines[0].jobQty).toBe(89.4);
    expect(price.lines[0].amount).toBe(48);
  });

  it("works % of all out on everything before it, and allows a discount", () => {
    const price = priceProject(
      job({
        quoteLines: [
          line({ id: "truck", unit: "fixed", rate: 100 }),
          line({ id: "off", unit: "pctAll", rate: -10 }),
        ],
      }),
      0,
    );
    expect(price.lines[1].qty).toBe(2149.68);
    expect(price.lines[1].amount).toBe(-214.97);
    expect(price.netTotal).toBe(1934.71);
  });

  it("leaves the calculator's VAT out of the steel when the job adds its own", () => {
    const withLineVat = job({
      calculations: [calc("HEA", { kg: 100, amount: 121, vat: 21 })],
    });
    expect(priceProject(withLineVat, 0).materialCost).toBe(121);
    expect(priceProject({ ...withLineVat, vatPercent: 17 }, 0).materialCost).toBe(100);
  });
});

describe("paint", () => {
  const coats = [{ id: "f", kind: "finish" as const, layers: 1, coverageM2PerKg: 8, pricePerKg: 10 }];
  const painting = line({ id: "painting", unit: "m2", rate: 12 });

  it("bills the painting line once and keeps the coats as a cost", () => {
    const plain = priceProject(job({ quoteLines: [painting] }), 0);
    const price = priceProject(job({ quoteLines: [painting], paintCoats: coats, paintBilled: false }), 0);
    expect(price.netTotal).toBe(plain.netTotal);
    expect(price.paintCharged).toBe(0);
    expect(price.paintKg).toBeGreaterThan(0);
    expect(price.paidOut).toBeCloseTo(plain.paidOut + price.paintCost, 2);
    expect(price.kept).toBeCloseTo(plain.kept - price.paintCost, 2);
  });

  it("adds the coats when the job bills them, as jobs saved before the choice did", () => {
    const plain = priceProject(job(), 0);
    const old = priceProject(job({ paintCoats: coats }), 0);
    expect(old.netTotal).toBeCloseTo(plain.netTotal + old.paintCost, 2);
    expect(priceProject(job({ paintCoats: coats, paintBilled: true }), 0).netTotal).toBe(old.netTotal);
  });

  it("leaves unbilled paint out of a % of all line", () => {
    const pct = line({ id: "p", unit: "pctAll", rate: 10 });
    const price = priceProject(job({ quoteLines: [pct], paintCoats: coats, paintBilled: false }), 0);
    expect(price.lines[0].qty).toBe(price.materialSell);
  });

  it("starts the first coat as a cost and leaves an older job's choice alone", () => {
    expect(paintCoatsPatch({}, coats)).toEqual({ paintCoats: coats, paintBilled: false });
    expect(paintCoatsPatch({ paintCoats: coats }, [...coats, ...coats])).not.toHaveProperty("paintBilled");
    expect(paintCoatsPatch({ paintCoats: [], paintBilled: true }, coats)).not.toHaveProperty("paintBilled");
  });
});

describe("old labour and extras", () => {
  const legacy = job({
    marginPercent: 10,
    laborHours: 8,
    laborRatePerHour: 40,
    additionalCosts: [{ id: "a", label: "Bolts", amount: 55, category: "hardware" }],
  });

  it("read as lines, so the total is what the old formula gave", () => {
    const lines = effectiveQuoteLines(legacy);
    expect(lines.map((l) => [l.unit, l.rate, l.qty])).toEqual([
      ["h", 40, 8],
      ["fixed", 55, 1],
    ]);
    // material × 1.1 + 8 × 40 + 55
    expect(projectQuotedValue(legacy, 0)).toBe(Math.round((2049.68 * 1.1 + 320 + 55) * 100) / 100);
  });

  it("fold into stored lines on the first edit without moving the total", () => {
    let n = 0;
    const patch = quoteLinesPatch(effectiveQuoteLines(legacy), () => `id-${++n}`);
    expect(patch.laborHours).toBeUndefined();
    expect(patch.additionalCosts).toBeUndefined();
    expect(patch.quoteLines?.map((l) => l.id)).toEqual(["id-1", "id-2"]);
    expect(patch.quoteLines?.some((l) => l.id === LEGACY_LABOUR_ID)).toBe(false);
    const migrated = { ...legacy, ...patch };
    expect(priceProject(migrated, 0).netTotal).toBe(priceProject(legacy, 0).netTotal);
  });
});

describe("presets", () => {
  it("copy the preset's services into a new job", () => {
    const rates = STARTER_RATE_CARD.map((r) => (r.id === "galvanizing-kg" ? { ...r, rate: 0.75 } : r));
    let n = 0;
    const seed = seedFromPreset("galvanized", STARTER_PRESETS, rates, () => `l${++n}`);
    expect(seed?.lines.map((l) => l.rateId)).toEqual(["fabrication-kg", "galvanizing-kg", "transport-fixed"]);
    expect(seed?.lines[1].rate).toBe(0.75);
    expect(seedFromPreset("missing", STARTER_PRESETS, rates)).toBeNull();
    expect(seedFromPreset(undefined, STARTER_PRESETS, rates)).toBeNull();
  });
});

describe("normalizeQuoteLines", () => {
  it("keeps valid lines and drops the rest", () => {
    const lines = normalizeQuoteLines([
      { id: "a", label: " Zinc ", unit: "kg", rate: 0.75, cost: -1, addedPct: 6 },
      { id: "b", unit: "furlong", rate: 1 },
      { unit: "h", rate: 1 },
      { id: "c", unit: "h", rate: 30, addedPct: 5 },
    ]);
    expect(lines).toEqual([
      expect.objectContaining({ id: "a", label: "Zinc", unit: "kg", rate: 0.75, cost: 0, addedPct: 6 }),
      expect.objectContaining({ id: "c", unit: "h", addedPct: undefined }),
    ]);
    expect(normalizeQuoteLines("nope")).toBeUndefined();
  });
});
