"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandLine, CommandParseResult } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { marginPercentStore, massTolerancePercentStore } from "@/lib/settings-stores";
import { formatCommandParseName } from "./command-copy";
import {
  buildBreakdownRows,
  type BreakdownRow,
  type BreakdownRowId,
} from "./breakdown-rows";

/**
 * The command palette's breakdown: the answer's figures as plain rows under
 * it, always open, in three short groups (weight, price, section). Any row
 * copies its value. The full ledger, with how each figure is calculated and an
 * assembly's parts, stays one tap away in the result sheet.
 */

const WEIGHT_IDS: BreakdownRowId[] = [
  "massPerMetre",
  "massPerArea",
  "perPieceWeight",
  "totalWeight",
  "massBand",
];
const PRICE_IDS: BreakdownRowId[] = [
  "rate",
  "perPiecePrice",
  "waste",
  "vat",
  "totalCost",
  "sellPrice",
];
const SECTION_IDS: BreakdownRowId[] = ["sectionArea", "secIy", "secWelY"];
const TOTAL_IDS = new Set<BreakdownRowId>(["totalWeight", "totalCost"]);

export interface PaletteRow {
  key: string;
  label: string;
  value: string;
  /** The row that answers the group: drawn in the accent when it is the headline. */
  total?: boolean;
}

export interface PaletteGroup {
  id: "weight" | "price" | "section";
  title: string;
  rows: PaletteRow[];
}

type CommandT = (key: string, values?: Record<string, string | number>) => string;

function pick(rows: BreakdownRow[], ids: BreakdownRowId[]): PaletteRow[] {
  return ids.flatMap((id) =>
    rows
      .filter((row) => row.id === id)
      .map((row) => ({ key: row.id, label: row.label, value: row.value, total: TOTAL_IDS.has(row.id) })),
  );
}

/**
 * The groups for a line. A single calculation reads its rows from the shared
 * breakdown; a `+`-joined line lists its parts by weight and by price, with
 * the line's totals last.
 */
export function buildPaletteGroups(
  t: CommandT,
  p: CommandParseResult,
  line: CommandLine,
  metric: "weight" | "price",
  options: { marginPercent: number; massTolerancePercent: number },
): PaletteGroup[] {
  if (!p.valid) return [];
  let weight: PaletteRow[] = [];
  let price: PaletteRow[] = [];
  let section: PaletteRow[] = [];

  if (line.multi) {
    const kg = (v: number) => `${fsWeight(v)} ${fsWeightUnit()}`;
    line.items.forEach((item, index) => {
      const parse = item.parse;
      if (!parse.calc) return;
      const name = formatCommandParseName(t, parse) ?? parse.name ?? `#${index + 1}`;
      const r = parse.calc.result;
      const sym = CURRENCY_SYMBOLS[r.currency] ?? "€";
      weight.push({ key: `w${index}`, label: name, value: kg(r.totalWeightKg) });
      price.push({ key: `p${index}`, label: name, value: `${sym} ${fsMoney(r.grandTotalAmount)}` });
    });
    const sym = CURRENCY_SYMBOLS[p.calc?.result.currency ?? "EUR"] ?? "€";
    if (line.totalKg != null) {
      weight.push({ key: "wt", label: t("result.totalWeight"), value: kg(line.totalKg), total: true });
    }
    if (line.totalAmount != null) {
      price.push({
        key: "pt",
        label: t("result.totalCost"),
        value: `${sym} ${fsMoney(line.totalAmount)}`,
        total: true,
      });
    }
  } else {
    const rows = buildBreakdownRows(p, t, options);
    if (!rows) return [];
    const all = [...rows.geometry, ...rows.pricing, ...rows.section];
    weight = pick(all, WEIGHT_IDS);
    price = pick(all, PRICE_IDS);
    section = pick(all, SECTION_IDS);
  }

  const groups: PaletteGroup[] = [
    { id: "weight", title: t("settings.weight"), rows: weight },
    { id: "price", title: t("settings.price"), rows: price },
    { id: "section", title: t("palette.section"), rows: section },
  ];
  // The answer's own metric leads.
  if (metric === "price") groups.unshift(groups.splice(1, 1)[0]);
  return groups.filter((group) => group.rows.length > 0);
}

export function usePaletteGroups(
  p: CommandParseResult,
  line: CommandLine,
  metric: "weight" | "price",
): PaletteGroup[] {
  const t = useTranslations("command");
  const marginPercent = useSyncExternalStore(
    marginPercentStore.subscribe,
    marginPercentStore.getSnapshot,
    marginPercentStore.getServerSnapshot,
  );
  const massTolerancePercent = useSyncExternalStore(
    massTolerancePercentStore.subscribe,
    massTolerancePercentStore.getSnapshot,
    massTolerancePercentStore.getServerSnapshot,
  );
  return buildPaletteGroups(t, p, line, metric, { marginPercent, massTolerancePercent });
}

export function PaletteBreakdown({
  p,
  line,
  metric,
  onCopy,
  onOpenFull,
  rowHeight = 44,
}: {
  p: CommandParseResult;
  line: CommandLine;
  metric: "weight" | "price";
  /** Copy one row's value; the shell says so in its toast. */
  onCopy: (value: string, label: string) => void;
  /** Open the full ledger. */
  onOpenFull: () => void;
  rowHeight?: number;
}) {
  const t = useTranslations("command");
  const groups = usePaletteGroups(p, line, metric);
  if (groups.length === 0) return null;
  const headline = metric === "price" ? "price" : "weight";

  return (
    <section data-palette-breakdown="" aria-label={t("palette.breakdown")} className="flex flex-col">
      {groups.map((group) => (
        <div key={group.id} className="flex flex-col">
          <h3 className="px-1 pt-3.5 pb-1.5 text-[12px] font-medium text-muted">{group.title}</h3>
          <div className="fs-pal-group">
            {group.rows.map((row, index) => (
              <button
                key={row.key}
                type="button"
                data-palette-row={row.key}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  haptic("tap");
                  onCopy(row.value, row.label);
                }}
                aria-label={t("palette.copyRow", { label: row.label, value: row.value })}
                className="fs-pal-row w-full flex items-center justify-between gap-3 px-3.5 text-left cursor-pointer bg-transparent border-0"
                style={{
                  minHeight: rowHeight,
                  borderTop: index === 0 ? undefined : "1px solid var(--border-faint)",
                  color: "var(--foreground)",
                }}
              >
                <span className="min-w-0 truncate text-[14px] text-foreground-secondary">
                  {row.label}
                </span>
                <span
                  className="flex-shrink-0 font-mono text-[14px] font-medium whitespace-nowrap"
                  style={{
                    color: row.total && group.id === headline ? "var(--accent)" : "var(--foreground)",
                  }}
                >
                  {row.value}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        data-phone-breakdown=""
        aria-haspopup="dialog"
        onClick={() => {
          haptic("tap");
          onOpenFull();
        }}
        className="fs-pal-row fs-pal-control mt-3 self-start inline-flex items-center gap-1.5 h-10 px-3 text-[13px] font-medium cursor-pointer bg-transparent border-0 text-foreground"
      >
        {t("palette.fullBreakdown")}
        <span aria-hidden="true" className="font-mono text-muted">
          →
        </span>
      </button>
    </section>
  );
}
