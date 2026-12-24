"use client";

import { Fragment, useId, useMemo } from "react";
import type { CalculationInput } from "@ferroscale/metal-core";
import { familyForInput } from "./command-copy";
import { CommandGlyph } from "./command-glyph";
import { rackLayout, sectionForInput, steelBarShape } from "./steel-bar-geom";

const FACE = (up: number) =>
  `color-mix(in srgb, var(--steel-top) ${Math.round(up * 100)}%, var(--steel-side))`;
const WALL = (up: number) =>
  `color-mix(in srgb, var(--steel-side) ${Math.round(35 + up * 35)}%, var(--steel-hollow))`;

/**
 * The steel itself, drawn as cut bars: what a job, a saved part or the answer
 * is made of. Decorative, so it is hidden from screen readers; the name is
 * always written beside it. Sections the app cannot draw (expanded mesh,
 * corrugated sheet) fall back to their glyph.
 */
export function SteelBars({
  inputs,
  width,
  height,
  max = 3,
  align = "end",
  className,
}: {
  inputs: CalculationInput[];
  width: number;
  height: number;
  /** How many different sections to draw. */
  max?: number;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const rack = useMemo(() => {
    const seen = new Set<string>();
    const shapes = [];
    for (const input of inputs) {
      if (shapes.length >= max) break;
      const section = sectionForInput(input, familyForInput(input));
      if (!section) continue;
      const key = JSON.stringify(section);
      if (seen.has(key)) continue;
      seen.add(key);
      shapes.push(steelBarShape(section));
    }
    return shapes.length > 0 ? rackLayout(shapes, 22) : null;
  }, [inputs, max]);

  if (!rack) {
    const fam = inputs[0] ? familyForInput(inputs[0]) : undefined;
    if (!fam) return null;
    return (
      <span
        className={`flex items-center justify-center text-muted ${className ?? ""}`}
        style={{ width: Math.min(width, height), height }}
        aria-hidden="true"
      >
        <CommandGlyph
          fam={fam}
          alias={inputs[0].profileId}
          size={Math.round(Math.min(width, height) * 0.6)}
        />
      </span>
    );
  }

  const x = align === "start" ? "xMin" : align === "end" ? "xMax" : "xMid";
  return (
    <svg
      width={width}
      height={height}
      viewBox={`-1 -1 ${rack.width + 2} ${rack.height + 2}`}
      preserveAspectRatio={`${x}${align === "center" ? "YMid" : "YMax"} meet`}
      // Not an inline display: a caller hides the drawing where there is no room.
      className={`block flex-none ${className ?? ""}`}
      aria-hidden="true"
    >
      {rack.slots.map(({ shape, x: dx, y: dy, scale }, i) => (
        <g key={i} transform={`translate(${dx} ${dy}) scale(${scale})`}>
          {shape.sides.map((face) => (
            <path
              key={face.d}
              d={face.d}
              // A hairline in the face's own colour closes the seams between
              // the 36 slices of a round bar.
              style={{ fill: FACE(face.up), stroke: FACE(face.up), strokeWidth: 0.6 / scale }}
            />
          ))}
          {shape.holes.map((hole, h) => (
            <Fragment key={hole.d}>
              <clipPath id={`${id}-${i}-${h}`}>
                <path d={hole.d} />
              </clipPath>
              <g clipPath={`url(#${id}-${i}-${h})`}>
                <path d={hole.d} style={{ fill: "var(--steel-hollow)" }} />
                {hole.walls.map((wall) => (
                  <path key={wall.d} d={wall.d} style={{ fill: WALL(wall.up) }} />
                ))}
              </g>
            </Fragment>
          ))}
          <path d={shape.front} fillRule="evenodd" style={{ fill: "var(--steel-face)" }} />
        </g>
      ))}
    </svg>
  );
}

/** One section on its own rounded tile, the way a list row carries it. */
export function SteelTile({ input, size = 46 }: { input: CalculationInput; size?: number }) {
  const inputs = useMemo(() => [input], [input]);
  return (
    <span
      className="fs-pal-tile flex flex-shrink-0 items-center justify-center"
      style={{ width: size + 6, height: size }}
    >
      <SteelBars inputs={inputs} width={size - 6} height={Math.round(size * 0.72)} align="center" />
    </span>
  );
}
