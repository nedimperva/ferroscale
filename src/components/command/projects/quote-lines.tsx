"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { fsMoney, fsWeight } from "@ferroscale/metal-core";
import {
  COST_UNITS,
  JOB_QTY_UNITS,
  PERCENT_UNITS,
  lineFromRate,
  type CostUnit,
  type QuoteLine,
  type QuoteLineTotal,
  type RateCardEntry,
} from "@/lib/projects/pricing";
import { pricingLabel, quoteLineName } from "@/lib/projects/rate-card";

/**
 * The job's cost lines: each a row that says what it charges and how
 * ("1,708.07 kg × 0.75"), opening in place to change its unit, rate, what
 * you pay, a minimum, the added weight or which assemblies it counts.
 */

export const QUOTE_INPUT =
  "h-11 sm:h-8 rounded-none border border-border bg-[var(--surface)] px-2 font-mono text-[12px] text-foreground fs-display-num outline-none focus:border-[var(--border-strong)]";
const SMALL_LABEL = "text-[10.5px] text-muted";

/** A number input that holds its own draft and commits on blur or Enter. */
export function DraftNumber({
  value,
  placeholder,
  onCommit,
  ariaLabel,
  width,
  step,
  min = 0,
}: {
  value: number | undefined;
  placeholder?: string;
  onCommit: (value: number | undefined) => void;
  ariaLabel: string;
  width: number | string;
  step?: number;
  min?: number;
}) {
  const shown = value !== undefined ? String(value) : "";
  const [draft, setDraft] = useState(shown);
  const [seededFrom, setSeededFrom] = useState(shown);
  if (seededFrom !== shown) {
    setSeededFrom(shown);
    setDraft(shown);
  }
  const commit = () => {
    const trimmed = draft.trim().replace(",", ".");
    const parsed = Number(trimmed);
    const next = trimmed === "" || !Number.isFinite(parsed) ? undefined : Math.max(min, parsed);
    if (next !== value) onCommit(next);
    setDraft(next !== undefined ? String(next) : "");
  };
  return (
    <input
      type="text"
      inputMode="decimal"
      value={draft}
      placeholder={placeholder}
      aria-label={ariaLabel}
      data-step={step}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(shown);
      }}
      className={QUOTE_INPUT}
      style={{ width }}
    />
  );
}

type T = ReturnType<typeof useTranslations>;

export function qtyText(unit: CostUnit, qty: number): string {
  switch (unit) {
    case "kg":
      return `${fsWeight(qty)} kg`;
    case "m2":
      return `${qty.toFixed(2)} m²`;
    case "h":
      return `${Number(qty.toFixed(2))} h`;
    case "m":
      return `${Number(qty.toFixed(2))} m`;
    case "pc":
      return `${Math.round(qty)} pc`;
    case "fixed":
      return `${Number(qty.toFixed(2))} ×`;
    default:
      return fsMoney(qty);
  }
}

/** "1,708.07 kg × 0.75", "5 % × 2,049.68", "" for one fixed amount. */
export function lineFormula(total: QuoteLineTotal): string {
  const { line, qty } = total;
  if (PERCENT_UNITS.includes(line.unit)) return `${line.rate} % × ${fsMoney(qty)}`;
  if (line.unit === "fixed") return qty === 1 ? "" : `${qtyText("fixed", qty)} ${fsMoney(line.rate)}`;
  return `${qtyText(line.unit, qty)} × ${fsMoney(line.rate)}`;
}

function unitChip(on: boolean): React.CSSProperties {
  return {
    padding: "0 10px",
    height: 30,
    border: `1px solid ${on ? "var(--foreground)" : "var(--border)"}`,
    background: on ? "var(--foreground)" : "var(--surface-raised)",
    color: on ? "var(--background)" : "var(--foreground)",
    fontWeight: on ? 600 : 400,
  };
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 min-w-0">
      <span className={SMALL_LABEL}>{label}</span>
      {children}
      {hint && <span className="text-[10.5px] text-muted-faint leading-snug">{hint}</span>}
    </label>
  );
}

/** One cost line, open for editing. */
function LineEditor({
  total,
  sym,
  assemblies,
  onChange,
  onRemove,
  onSaveRate,
  onDone,
}: {
  total: QuoteLineTotal;
  sym: string;
  /** The job's assembly names ("" = items in none); scope chips show when there are any. */
  assemblies: string[];
  onChange: (next: QuoteLine) => void;
  onRemove: () => void;
  onSaveRate: () => void;
  onDone: () => void;
}) {
  const t = useTranslations("command");
  const { line } = total;
  const [labelDraft, setLabelDraft] = useState(line.label.startsWith("@") ? pricingLabel(line.label, t) : line.label);
  const [savedRate, setSavedRate] = useState(false);
  const patch = (next: Partial<QuoteLine>) => onChange({ ...line, ...next });
  const pct = PERCENT_UNITS.includes(line.unit);
  const fromJob = JOB_QTY_UNITS.includes(line.unit);
  const unitShort = t(`pricing.unitShort.${line.unit}`);
  const scope = line.scope ?? [];

  return (
    <div
      className="flex flex-col gap-3 p-3 mt-1"
      style={{ background: "var(--surface-raised)", border: "1px solid var(--border)" }}
      data-quote-line-editor=""
    >
      <Field label={t("pricing.edit.name")}>
        <input
          value={labelDraft}
          onChange={(e) => setLabelDraft(e.target.value)}
          onBlur={() => {
            const next = labelDraft.trim();
            if (next !== pricingLabel(line.label, t)) patch({ label: next });
          }}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          placeholder={t(`pricing.unitDefault.${line.unit}`)}
          aria-label={t("pricing.edit.name")}
          className={`${QUOTE_INPUT} w-full font-sans`}
        />
      </Field>

      <div className="flex flex-col gap-1">
        <span className={SMALL_LABEL}>{t("pricing.edit.unit")}</span>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("pricing.edit.unit")}>
          {COST_UNITS.map((unit) => (
            <button
              key={unit}
              type="button"
              role="radio"
              aria-checked={line.unit === unit}
              onClick={() =>
                patch({
                  unit,
                  qty: unit === "h" ? (line.qty ?? 0) : unit === "fixed" ? (line.qty ?? 1) : undefined,
                  addedPct: unit === "kg" ? line.addedPct : undefined,
                  cost: PERCENT_UNITS.includes(unit) ? undefined : line.cost,
                  minCharge: PERCENT_UNITS.includes(unit) ? undefined : line.minCharge,
                })
              }
              className="text-[12px] cursor-pointer whitespace-nowrap"
              style={unitChip(line.unit === unit)}
            >
              {t(`pricing.units.${unit}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Field label={pct ? t("pricing.edit.percent") : t("pricing.edit.rate")}>
          <span className="flex items-center gap-1">
            <DraftNumber
              value={line.rate}
              onCommit={(v) => patch({ rate: v ?? 0 })}
              ariaLabel={t("pricing.edit.rate")}
              width="100%"
              min={pct ? -100 : 0}
            />
            <span className="font-mono text-[11px] text-muted whitespace-nowrap">
              {pct ? "%" : `${sym}${unitShort}`}
            </span>
          </span>
        </Field>
        {!pct && (
          <Field label={t("pricing.edit.cost")}>
            <span className="flex items-center gap-1">
              <DraftNumber
                value={line.cost}
                placeholder="—"
                onCommit={(v) => patch({ cost: v })}
                ariaLabel={t("pricing.edit.cost")}
                width="100%"
              />
              <span className="font-mono text-[11px] text-muted whitespace-nowrap">
                {sym}
                {unitShort}
              </span>
            </span>
          </Field>
        )}
        {!pct && (
          <Field
            label={
              line.unit === "h"
                ? t("pricing.edit.qtyHours")
                : line.unit === "fixed"
                  ? t("pricing.edit.qtyCount")
                  : t("pricing.edit.qty")
            }
            hint={
              fromJob && total.jobQty != null
                ? t("pricing.edit.qtyFromJob", { value: qtyText(line.unit, total.jobQty) })
                : undefined
            }
          >
            <DraftNumber
              value={line.qty}
              placeholder={fromJob && total.jobQty != null ? String(total.jobQty) : "0"}
              onCommit={(v) => patch({ qty: v })}
              ariaLabel={t("pricing.edit.qty")}
              width="100%"
            />
          </Field>
        )}
        {!pct && (
          <Field label={t("pricing.edit.minCharge")}>
            <span className="flex items-center gap-1">
              <DraftNumber
                value={line.minCharge}
                placeholder="—"
                onCommit={(v) => patch({ minCharge: v })}
                ariaLabel={t("pricing.edit.minCharge")}
                width="100%"
              />
              <span className="font-mono text-[11px] text-muted">{sym}</span>
            </span>
          </Field>
        )}
        {line.unit === "kg" && (
          <Field label={t("pricing.edit.addedPct")} hint={t("pricing.edit.addedPctHint")}>
            <span className="flex items-center gap-1">
              <DraftNumber
                value={line.addedPct}
                placeholder="0"
                onCommit={(v) => patch({ addedPct: v })}
                ariaLabel={t("pricing.edit.addedPct")}
                width="100%"
              />
              <span className="font-mono text-[11px] text-muted">%</span>
            </span>
          </Field>
        )}
      </div>
      {!pct && <span className="text-[10.5px] text-muted-faint -mt-1">{t("pricing.edit.costHint")}</span>}

      {line.unit !== "h" && line.unit !== "fixed" && line.unit !== "pctAll" && assemblies.length > 1 && (
        <div className="flex flex-col gap-1">
          <span className={SMALL_LABEL}>{t("pricing.edit.scope")}</span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={scope.length === 0}
              onClick={() => patch({ scope: undefined })}
              className="text-[12px] cursor-pointer"
              style={unitChip(scope.length === 0)}
            >
              {t("pricing.edit.scopeAll")}
            </button>
            {assemblies.map((name) => {
              const on = scope.includes(name);
              return (
                <button
                  key={name || "-"}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    const next = on ? scope.filter((s) => s !== name) : [...scope, name];
                    patch({ scope: next.length > 0 ? next : undefined });
                  }}
                  className="text-[12px] cursor-pointer"
                  style={unitChip(on)}
                >
                  {name || t("pricing.edit.scopeNone")}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1" style={{ borderTop: "1px solid var(--border-faint)" }}>
        <button
          type="button"
          onClick={onRemove}
          className="h-9 px-0 border-0 bg-transparent text-[12px] font-medium cursor-pointer"
          style={{ color: "var(--red-text)" }}
        >
          {t("pricing.edit.remove")}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => {
            onSaveRate();
            setSavedRate(true);
          }}
          className="h-9 px-0 border-0 bg-transparent text-[12px] font-medium text-foreground-secondary cursor-pointer"
        >
          {savedRate ? t("pricing.edit.savedRate") : t("pricing.edit.saveRate")}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="h-9 px-3 border-0 text-[12px] font-semibold cursor-pointer"
          style={{ background: "var(--action)", color: "var(--action-contrast)" }}
        >
          {t("pricing.edit.done")}
        </button>
      </div>
    </div>
  );
}

/** The list of cost lines with its add menu. */
export function QuoteLinesList({
  totals,
  sym,
  assemblies,
  rateCard,
  onChangeLines,
  onSaveRate,
}: {
  totals: QuoteLineTotal[];
  sym: string;
  assemblies: string[];
  rateCard: RateCardEntry[];
  onChangeLines: (lines: QuoteLine[]) => void;
  onSaveRate: (line: QuoteLine) => void;
}) {
  const t = useTranslations("command");
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const lines = totals.map((row) => row.line);

  const replace = (id: string, next: QuoteLine) =>
    onChangeLines(lines.map((line) => (line.id === id ? next : line)));
  const add = (line: QuoteLine) => {
    onChangeLines([...lines, line]);
    setAdding(false);
    setOpenId(line.id);
  };

  return (
    <div className="flex flex-col" data-quote-lines="">
      {totals.map((row) => {
        const open = openId === row.line.id;
        const formula = lineFormula(row);
        const extras = [
          row.minApplied ? t("pricing.minApplied", { amount: fsMoney(row.line.minCharge ?? 0) }) : null,
          row.paidOut > 0 ? t("pricing.youPayLine", { amount: fsMoney(row.paidOut) }) : null,
          row.line.scope?.length
            ? row.line.scope.map((s) => s || t("pricing.edit.scopeNone")).join(", ")
            : null,
        ].filter(Boolean);
        const unrated = row.line.rate === 0;
        return (
          <div key={row.line.id} className="py-2" style={{ borderBottom: "1px solid var(--border-faint)" }}>
            <button
              type="button"
              onClick={() => setOpenId(open ? null : row.line.id)}
              aria-expanded={open}
              className="w-full flex items-baseline gap-3 p-0 border-0 bg-transparent text-left cursor-pointer"
            >
              <span className="flex-1 min-w-0">
                <span className="flex items-baseline gap-2">
                  <span className="text-[13px] text-foreground truncate">{quoteLineName(row.line, t)}</span>
                  <span className="font-mono text-[10px] text-muted uppercase flex-shrink-0">
                    {t(`pricing.units.${row.line.unit}`)}
                  </span>
                </span>
                <span className="block font-mono text-[11px] text-muted mt-0.5 truncate">
                  {unrated ? t("pricing.noRate") : formula}
                  {extras.length > 0 ? ` · ${extras.join(" · ")}` : ""}
                </span>
              </span>
              <span className="font-mono text-[13px] text-foreground fs-display-num whitespace-nowrap">
                {fsMoney(row.amount)}
              </span>
            </button>
            {open && (
              <LineEditor
                total={row}
                sym={sym}
                assemblies={assemblies}
                onChange={(next) => replace(row.line.id, next)}
                onRemove={() => {
                  onChangeLines(lines.filter((line) => line.id !== row.line.id));
                  setOpenId(null);
                }}
                onSaveRate={() => onSaveRate(row.line)}
                onDone={() => setOpenId(null)}
              />
            )}
          </div>
        );
      })}

      {adding ? (
        <div
          className="mt-2 flex flex-col"
          style={{ border: "1px solid var(--border)", background: "var(--surface-raised)" }}
          role="menu"
          aria-label={t("pricing.addLine")}
        >
          {rateCard.map((rate) => (
            <button
              key={rate.id}
              type="button"
              role="menuitem"
              onClick={() => add(lineFromRate(rate))}
              className="fs-pal-row flex items-baseline gap-2 min-h-[40px] px-3 border-0 bg-transparent text-left cursor-pointer"
              style={{ borderBottom: "1px solid var(--border-faint)" }}
            >
              <span className="flex-1 min-w-0 truncate text-[13px] text-foreground">{pricingLabel(rate.label, t)}</span>
              <span className="font-mono text-[11px] text-muted whitespace-nowrap">
                {rate.rate === 0
                  ? t(`pricing.units.${rate.unit}`)
                  : PERCENT_UNITS.includes(rate.unit)
                    ? `${rate.rate} %`
                    : `${fsMoney(rate.rate)} ${sym}${t(`pricing.unitShort.${rate.unit}`)}`}
              </span>
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={() =>
              add({ id: crypto.randomUUID(), label: "", unit: "fixed", rate: 0, qty: 1 })
            }
            className="fs-pal-row min-h-[40px] px-3 border-0 bg-transparent text-left text-[13px] text-foreground-secondary cursor-pointer"
          >
            {t("pricing.customLine")}
          </button>
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="min-h-[36px] px-3 border-0 bg-transparent text-left text-[12px] text-muted cursor-pointer"
            style={{ borderTop: "1px solid var(--border-faint)" }}
          >
            {t("common.cancel")}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          data-quote-add-line=""
          className="mt-2 h-11 sm:h-8 self-start px-3 text-[12px] font-semibold cursor-pointer"
          style={{ border: "1px dashed var(--border-strong)", background: "transparent", color: "var(--foreground-secondary)" }}
        >
          + {t("pricing.addLine")}
        </button>
      )}
    </div>
  );
}

export type { T };
