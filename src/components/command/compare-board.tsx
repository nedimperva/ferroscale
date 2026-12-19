"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsKgm, fsLength, fsMoney, fsWeight } from "@ferroscale/metal-core";
import type { CompareItem } from "@/hooks/useCompare";
import {
  bestIndex,
  buildCompare,
  compareSuggestions,
  compareVerdict,
  type CompareColumn,
  type CompareSuggestion,
} from "@/lib/command/compare";
import { CommandGlyph } from "./command-glyph";
import { familyForInput } from "./command-copy";

/**
 * One compare board for the phone and the desk. The first column is the base;
 * every other column reads against it, weighed at the base's length × pieces
 * unless "As typed" is picked. The best figure in a row is in the accent, so
 * the eye lands on the answer before it reads the numbers.
 */

export interface CompareBoardProps {
  items: CompareItem[];
  compact?: boolean;
  canAdd: boolean;
  onRemove: (id: string) => void;
  onMakeBase: (id: string) => void;
  onOpen: (item: CompareItem) => void;
  onAddSize: (base: CompareItem, profileId: string, sizeId: string) => void;
}

function pct(fraction: number | null): string | null {
  if (fraction == null || !Number.isFinite(fraction)) return null;
  const value = Math.round(fraction * 100);
  if (value === 0) return "±0%";
  return `${value > 0 ? "+" : "−"}${Math.abs(value)}%`;
}

function catalogue(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

type Row = {
  id: string;
  label: string;
  unit?: string;
  values: Array<number | null>;
  format: (value: number) => string;
  deltas?: Array<number | null>;
  prefer?: "min" | "max";
  big?: boolean;
};

export function CompareBoard({
  items,
  compact = false,
  canAdd,
  onRemove,
  onMakeBase,
  onOpen,
  onAddSize,
}: CompareBoardProps) {
  const t = useTranslations("command");
  const [sameRun, setSameRun] = useState(true);
  const cols = buildCompare(items, sameRun);
  const base = cols[0];
  if (!base) return null;
  const verdict = compareVerdict(cols);
  const suggestions = compareSuggestions(items);
  const sym = CURRENCY_SYMBOLS[base.item.result.currency] ?? "€";
  const anyRescalable = cols.some((c, i) => i > 0 && c.kgm != null) && base.kgm != null;
  const anySection = cols.some((c) => c.section != null);
  const anySurface = cols.some((c) => c.surfaceM2 != null);
  const sectionsToCompare = cols.filter((c) => c.section != null).length > 1;

  const rows: Row[] = [
    {
      id: "kgm",
      label: t("result.massPerMetre"),
      unit: "kg/m",
      values: cols.map((c) => c.kgm),
      format: fsKgm,
      prefer: "min",
    },
    {
      id: "kg",
      label: t("result.totalWeight"),
      unit: "kg",
      values: cols.map((c) => c.totalKg),
      deltas: cols.map((c) => c.delta.kg),
      format: fsWeight,
      prefer: "min",
      big: true,
    },
    {
      id: "amount",
      label: t("compare.material"),
      unit: sym,
      values: cols.map((c) => (c.amount > 0 ? c.amount : null)),
      deltas: cols.map((c) => c.delta.amount),
      format: fsMoney,
      prefer: "min",
    },
  ];
  if (anySection) {
    rows.push(
      {
        id: "depth",
        label: t("compare.depth"),
        unit: "mm",
        values: cols.map((c) => c.section?.depthMm ?? null),
        format: (v) => catalogue(v),
      },
      {
        id: "iy",
        label: t("result.secIy"),
        unit: "cm⁴",
        values: cols.map((c) => c.section?.iyCm4 ?? null),
        deltas: cols.map((c) => c.delta.iy),
        format: catalogue,
        prefer: "max",
      },
      {
        id: "welY",
        label: t("result.secWelY"),
        unit: "cm³",
        values: cols.map((c) => c.section?.welYCm3 ?? null),
        deltas: cols.map((c) => c.delta.welY),
        format: catalogue,
        prefer: "max",
      },
      {
        id: "welZ",
        label: t("compare.welZ"),
        unit: "cm³",
        values: cols.map((c) => c.section?.welZCm3 ?? null),
        deltas: cols.map((c) => c.delta.welZ),
        format: catalogue,
        prefer: "max",
      },
    );
  }
  if (anySurface && !compact) {
    rows.push({
      id: "surface",
      label: t("compare.surfaceArea"),
      unit: "m²",
      values: cols.map((c) => c.surfaceM2),
      format: (v) => v.toLocaleString("en-US", { maximumFractionDigits: 2 }),
    });
  }

  const labelW = compact ? 74 : 150;
  const pad = compact ? "8px 8px" : "12px 16px";
  const grid: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: compact
      ? `${labelW}px repeat(${cols.length}, minmax(0, 1fr))`
      : `${labelW}px repeat(${cols.length}, minmax(170px, 230px))`,
    width: compact ? "100%" : "fit-content",
    border: "1px solid var(--border-faint)",
    background: "var(--surface)",
  };
  const cell = (i: number): React.CSSProperties => ({
    padding: pad,
    borderTop: "1px solid var(--border-faint)",
    borderLeft: "1px solid var(--border-faint)",
    background: i === 0 ? "var(--surface-raised)" : "transparent",
    minWidth: 0,
  });
  const labelCell: React.CSSProperties = { padding: pad, borderTop: "1px solid var(--border-faint)", minWidth: 0 };

  const runText = (c: CompareColumn) => `${fsLength(c.lengthM)} m × ${c.qty}`;
  const removeButton = (c: CompareColumn) => (
    <button
      type="button"
      onClick={() => onRemove(c.item.id)}
      aria-label={t("compare.removeAria", { name: c.name })}
      title={t("common.remove")}
      className="flex-shrink-0 border-0 bg-transparent cursor-pointer text-muted p-0"
      style={
        compact
          ? { position: "absolute", top: 4, right: 2, width: 20, height: 20, lineHeight: "18px", fontSize: 14 }
          : { width: 22, height: 22, lineHeight: "20px", fontSize: 15 }
      }
    >
      ×
    </button>
  );

  return (
    <div className="flex flex-col" style={{ gap: compact ? 12 : 16 }}>
      {anyRescalable && (
        <div className="flex items-center flex-wrap" style={{ gap: 10 }}>
          <div role="group" aria-label={t("compare.weighedAt")} className="flex">
            {([true, false] as const).map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={sameRun === value}
                onClick={() => setSameRun(value)}
                className="text-[12px] font-semibold cursor-pointer"
                style={{
                  padding: "5px 11px",
                  border: `1px solid ${sameRun === value ? "var(--foreground)" : "var(--border)"}`,
                  background: sameRun === value ? "var(--foreground)" : "transparent",
                  color: sameRun === value ? "var(--background)" : "var(--foreground)",
                }}
              >
                {value ? t("compare.sameRun") : t("compare.asTyped")}
              </button>
            ))}
          </div>
          <span className="text-[12px] text-muted">
            {sameRun
              ? t("compare.sameRunHint", { run: runText(base), name: base.name })
              : t("compare.asTypedHint")}
          </span>
        </div>
      )}

      <div className={compact ? "" : "overflow-x-auto"}>
        <div style={grid}>
          {/* Header: name, base or "Make base", remove. */}
          <div style={{ padding: pad }} />
          {cols.map((c, i) => {
            const fam = familyForInput(c.item.input);
            return (
              <div key={c.item.id} style={{ ...cell(i), borderTop: "none", position: "relative" }}>
                {compact && removeButton(c)}
                <div className="flex items-start" style={{ gap: compact ? 4 : 8, paddingRight: compact ? 12 : 0 }}>
                  {!compact && fam && (
                    <span className="flex-shrink-0 text-foreground" style={{ marginTop: 2 }}>
                      <CommandGlyph fam={fam} alias={c.item.input.profileId} size={18} />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpen(c.item)}
                    title={t("compare.openInCalculator")}
                    className={`flex-1 min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer font-extrabold text-foreground ${compact ? "break-words" : "truncate"}`}
                    style={{ fontSize: compact ? 13 : 15, lineHeight: 1.25 }}
                  >
                    {c.name}
                  </button>
                  {!compact && removeButton(c)}
                </div>
                <div className="font-mono text-[11px] text-muted" style={{ marginTop: 2 }}>
                  {runText(c)}
                  {c.rescaled && (
                    <span className="text-muted-faint" title={t("compare.typedTitle")}>
                      {compact ? " *" : ` · ${t("compare.typed", { run: `${fsLength(c.item.result.lengthMm / 1000)} m × ${c.item.result.quantity}` })}`}
                    </span>
                  )}
                </div>
                <div style={{ marginTop: 6 }}>
                  {i === 0 ? (
                    <span
                      className="font-mono text-[10px] font-bold whitespace-nowrap"
                      style={{
                        letterSpacing: compact ? 0.5 : 1,
                        padding: compact ? "2px 4px" : "2px 6px",
                        color: "var(--accent-text)",
                        border: "1px solid var(--accent-border)",
                        background: "var(--accent-surface)",
                      }}
                    >
                      {t("compare.base")}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onMakeBase(c.item.id)}
                      className="font-mono text-[10px] font-bold cursor-pointer text-muted bg-transparent whitespace-nowrap"
                      style={{
                        letterSpacing: compact ? 0.5 : 1,
                        padding: compact ? "2px 4px" : "2px 6px",
                        border: "1px solid var(--border)",
                      }}
                    >
                      {t("compare.makeBase")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {rows.map((row) => {
            const best = row.prefer ? bestIndex(row.values, row.prefer) : -1;
            return (
              <Row key={row.id} label={row.label} unit={row.unit} labelCell={labelCell} compact={compact}>
                {cols.map((c, i) => {
                  const value = row.values[i];
                  const delta = i > 0 ? pct(row.deltas?.[i] ?? null) : null;
                  return (
                    <div key={c.item.id} style={cell(i)}>
                      <div className="flex items-baseline flex-wrap" style={{ columnGap: 6 }}>
                        <span
                          className="font-mono"
                          style={{
                            fontSize: row.big ? (compact ? 15 : 20) : compact ? 12 : 13,
                            fontWeight: row.big ? 500 : 600,
                            color: i === best ? "var(--accent)" : "var(--foreground)",
                            letterSpacing: row.big ? -0.4 : 0,
                          }}
                        >
                          {value == null ? "—" : row.format(value)}
                        </span>
                        {delta && (
                          <span className="font-mono text-[10.5px] text-muted">{delta}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </Row>
            );
          })}
        </div>
      </div>

      {verdict ? (
        <p className="text-[13px] text-foreground m-0" style={{ lineHeight: 1.5, maxWidth: 640 }}>
          {t("compare.verdict", {
            name: verdict.column.name,
            base: base.name,
            lighter: verdict.lighterPct,
            iy: verdict.iyPct,
            welY: verdict.welYPct,
          })}{" "}
          {verdict.depthDiffMm === 0
            ? t("compare.verdictSameDepth")
            : t("compare.verdictDepth", {
                mm: Math.abs(verdict.depthDiffMm),
                dir: verdict.depthDiffMm > 0 ? "deeper" : "shallower",
              })}{" "}
          {verdict.weakAxisWarning && t("compare.verdictWeakAxis", { welZ: Math.abs(verdict.welZPct) })}{" "}
          <span className="text-muted">{t("compare.verdictNote")}</span>
        </p>
      ) : (
        sectionsToCompare &&
        base.section && (
          <p className="text-[13px] text-muted m-0" style={{ lineHeight: 1.5, maxWidth: 640 }}>
            {t("compare.verdictNone", { base: base.name })}
          </p>
        )
      )}

      {suggestions.length > 0 && (
        <Suggestions
          base={base}
          suggestions={suggestions}
          canAdd={canAdd}
          onAdd={(s) => onAddSize(base.item, s.profileId, s.sizeId)}
        />
      )}
    </div>
  );
}

function Row({
  label,
  unit,
  labelCell,
  compact,
  children,
}: {
  label: string;
  unit?: string;
  labelCell: React.CSSProperties;
  compact: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <div style={labelCell}>
        <div className="font-semibold text-muted" style={{ fontSize: compact ? 11 : 12, lineHeight: 1.25 }}>
          {label}
        </div>
        {unit && <div className="font-mono text-[10px] text-muted-faint">{unit}</div>}
      </div>
      {children}
    </>
  );
}

function Suggestions({
  base,
  suggestions,
  canAdd,
  onAdd,
}: {
  base: CompareColumn;
  suggestions: CompareSuggestion[];
  canAdd: boolean;
  onAdd: (suggestion: CompareSuggestion) => void;
}) {
  const t = useTranslations("command");
  return (
    <div>
      <div className="font-mono text-[10px] uppercase text-muted" style={{ letterSpacing: 1.6, marginBottom: 6 }}>
        {t("compare.tryTitle", { name: base.name })}
      </div>
      <div className="flex flex-wrap" style={{ gap: 6 }}>
        {suggestions.map((s) => (
          <button
            key={`${s.profileId}:${s.sizeId}`}
            type="button"
            disabled={!canAdd}
            onClick={() => onAdd(s)}
            className="inline-flex items-baseline text-[12px] bg-transparent"
            style={{
              gap: 6,
              padding: "5px 10px",
              border: "1px solid var(--border)",
              color: "var(--foreground)",
              cursor: canAdd ? "pointer" : "default",
              opacity: canAdd ? 1 : 0.45,
            }}
          >
            <span className="font-bold">+ {s.label}</span>
            <span className="text-muted text-[11px]">{t(`compare.try.${s.kind}`)}</span>
          </button>
        ))}
      </div>
      {!canAdd && <div className="text-[11.5px] text-muted" style={{ marginTop: 6 }}>{t("compare.full")}</div>}
    </div>
  );
}
