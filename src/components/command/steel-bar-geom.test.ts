import { describe, expect, it } from "vitest";
import { cmdParse } from "@ferroscale/metal-core";
import type { CommandParserSettings } from "@ferroscale/metal-core";
import { rackLayout, sectionForInput, steelBarShape } from "./steel-bar-geom";

const SETTINGS: CommandParserSettings = {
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

function shapeOf(query: string) {
  const p = cmdParse(query, SETTINGS);
  expect(p.valid, query).toBe(true);
  const section = sectionForInput(p.calc!.input, p.alias!.fam);
  expect(section, query).not.toBeNull();
  return steelBarShape(section!);
}

describe("steelBarShape", () => {
  it("draws every common family as a cut face with sides behind it", () => {
    for (const query of ["hea120 6m", "upn100 6m", "l50x50x5 6m", "shs40x40x3 6m", "chs48.3x3.2 6m", "flt50x5 6m"]) {
      const shape = shapeOf(query);
      expect(shape.front.startsWith("M"), query).toBe(true);
      expect(shape.front, query).not.toContain("NaN");
      expect(shape.sides.length, query).toBeGreaterThan(0);
      expect(shape.width, query).toBeGreaterThan(0);
      expect(shape.height, query).toBeGreaterThan(0);
    }
  });

  it("opens hollow sections and leaves solid ones closed", () => {
    expect(shapeOf("shs40x40x3 6m").holes).toHaveLength(1);
    expect(shapeOf("chs48.3x3.2 6m").holes).toHaveLength(1);
    expect(shapeOf("hea120 6m").holes).toHaveLength(0);
  });
});

describe("rackLayout", () => {
  it("stands the bars on one line, larger sections larger", () => {
    const rack = rackLayout([shapeOf("hea200 6m"), shapeOf("shs40x40x3 6m")], 20);
    const [beam, tube] = rack.slots;
    expect(beam.y + beam.shape.height * beam.scale).toBeCloseTo(rack.height);
    expect(tube.y + tube.shape.height * tube.scale).toBeCloseTo(rack.height);
    expect(tube.x).toBeGreaterThan(beam.x + beam.shape.width * beam.scale);
    expect(beam.shape.height * beam.scale).toBeGreaterThan(tube.shape.height * tube.scale);
  });

  it("keeps a tiny section visible beside a big one", () => {
    const flat = rackLayout([shapeOf("hea300 6m"), shapeOf("flt20x3 6m")], 20).slots[1];
    expect(Math.max(flat.shape.width, flat.shape.height) * flat.scale).toBeGreaterThanOrEqual(33);
  });
});
