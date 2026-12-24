import type { CalculationInput, CommandFamily, CommandParseResult } from "@ferroscale/metal-core";
import { resolveSection, sectionModel, type Pt, type Section } from "./profile-drawing-geom";

/**
 * A bar of the section, cut end to the viewer, for cards: the same millimetres
 * as the breakdown drawing, pushed back along one diagonal. It is a picture,
 * not a dimensioned drawing, so thin walls are thickened until they read at
 * 40px. The breakdown keeps the true proportions.
 */

/** Direction the bar recedes in: up and to the right. */
const BACK = { x: 0.8, y: -0.5 };
/** How far back the bar goes, as a share of its larger side. */
const DEPTH = 0.62;
const CIRCLE_STEPS = 36;
const MIN_WALL = 0.068;
const MIN_PLATE = 0.1;

export interface BarFace {
  d: string;
  /** 0 = a face turned sideways, 1 = a face turned up. */
  up: number;
}

export interface BarHole {
  /** The opening; also the clip for its inner walls. */
  d: string;
  walls: BarFace[];
}

export interface SteelBarShape {
  width: number;
  height: number;
  sides: BarFace[];
  holes: BarHole[];
  /** The cut face, holes included: fill it even-odd. */
  front: string;
}

/** The section a saved input describes, without a command line to parse. */
export function sectionForInput(
  input: CalculationInput,
  fam: CommandFamily | undefined,
): Section | null {
  if (!fam && !input.selectedSizeId) return null;
  // resolveSection reads three things off a parse: the input, the family and
  // the length. An input carries all three.
  return resolveSection({
    calc: { input },
    // A catalogue size carries its own geometry, whatever its family is called.
    alias: { fam: fam ?? "beam" },
    lengthM: null,
  } as unknown as CommandParseResult);
}

/** Walls thin enough to vanish in a thumbnail, brought up to where they read. */
function thicken(sec: Section): Section {
  switch (sec.kind) {
    case "ibeam":
    case "channel":
    case "tee": {
      const min = Math.max(sec.b, sec.h) * MIN_WALL;
      return { ...sec, tw: Math.max(sec.tw, min), tf: Math.max(sec.tf, min) };
    }
    case "angle":
      return { ...sec, t: Math.max(sec.t, Math.max(sec.a, sec.b) * MIN_WALL * 1.4) };
    case "box":
      return { ...sec, t: Math.max(sec.t, Math.max(sec.b, sec.h) * MIN_WALL) };
    case "pipe":
      return { ...sec, t: Math.max(sec.t, sec.d * MIN_WALL) };
    case "plate":
    case "sheet":
    case "chequered":
      return { ...sec, t: Math.max(sec.t, sec.w * MIN_PLATE) };
    default:
      return sec;
  }
}

function circle(cx: number, cy: number, r: number): Pt[] {
  return Array.from({ length: CIRCLE_STEPS }, (_, i) => {
    const a = (2 * Math.PI * i) / CIRCLE_STEPS;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  });
}

const n = (v: number) => Number(v.toFixed(2)).toString();
const path = (pts: Pt[]) => `M${pts.map((pt) => `${n(pt.x)} ${n(pt.y)}`).join("L")}Z`;

/** The faces of a ring that look towards the viewer once it is pushed back. */
function faces(ring: Pt[], back: Pt, inner: boolean): BarFace[] {
  const area = ring.reduce((sum, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + a.x * b.y - b.x * a.y;
  }, 0);
  const turn = (area > 0 ? 1 : -1) * (inner ? -1 : 1);
  return ring
    .map((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const normal = { x: ((b.y - a.y) / len) * turn, y: (-(b.x - a.x) / len) * turn };
      return {
        midY: (a.y + b.y) / 2,
        seen: normal.x * BACK.x + normal.y * BACK.y > 0.001,
        up: Math.max(0, -normal.y),
        d: path([a, b, { x: b.x + back.x, y: b.y + back.y }, { x: a.x + back.x, y: a.y + back.y }]),
      };
    })
    .filter((face) => face.seen)
    // Lower faces first, so the flange above covers the web behind it.
    .sort((a, b) => b.midY - a.midY)
    .map(({ d, up }) => ({ d, up }));
}

export function steelBarShape(section: Section): SteelBarShape {
  const model = sectionModel(thicken(section));
  const { widthMm, heightMm } = model;
  const depth = Math.max(widthMm, heightMm) * DEPTH;
  const back = { x: depth * BACK.x, y: depth * BACK.y };
  // Room above for the receding end; the cut face sits at the bottom left.
  const drop = (pt: Pt): Pt => ({ x: pt.x, y: pt.y - back.y });

  const outer = (
    model.kind === "circle" ? circle(model.cx, model.cy, model.outerR) : model.outer.pts
  ).map(drop);
  const openings = (
    model.kind === "circle"
      ? model.innerR
        ? [circle(model.cx, model.cy, model.innerR)]
        : []
      : model.holes.map((hole) => hole.pts)
  ).map((ring) => ring.map(drop));

  return {
    width: widthMm + back.x,
    height: heightMm - back.y,
    sides: faces(outer, back, false),
    holes: openings.map((ring) => ({ d: path(ring), walls: faces(ring, back, true) })),
    front: [outer, ...openings].map(path).join(""),
  };
}

export interface RackSlot {
  shape: SteelBarShape;
  x: number;
  y: number;
  scale: number;
}

/**
 * Several bars standing on one line at one scale, so a channel looks bigger
 * than the tube beside it. The smallest is held to a third of the largest:
 * a flat next to an HEA 300 would otherwise be a dot.
 */
export function rackLayout(
  shapes: SteelBarShape[],
  gap: number,
): { slots: RackSlot[]; width: number; height: number } {
  const size = (s: SteelBarShape) => Math.max(s.width, s.height);
  const largest = Math.max(1, ...shapes.map(size));
  const scaled = shapes.map((shape) => ({
    shape,
    scale: (100 / largest) * Math.max(1, (largest * 0.34) / size(shape)),
  }));
  const height = Math.max(1, ...scaled.map(({ shape, scale }) => shape.height * scale));
  let x = 0;
  const slots = scaled.map(({ shape, scale }) => {
    const slot = { shape, scale, x, y: height - shape.height * scale };
    x += shape.width * scale + gap;
    return slot;
  });
  return { slots, width: Math.max(1, x - gap), height };
}
