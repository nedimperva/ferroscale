"use client";

import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { fsMoney } from "@ferroscale/metal-core";
import type { Project } from "@/hooks/useProjects";
import { createPaintCoat, type PaintCoatKind, type ProjectPaintCoat } from "@/lib/projects/paint";
import {
  effectiveQuoteLines,
  priceProject,
  seedFromPreset,
  type QuoteLine,
  type QuoteOption,
} from "@/lib/projects/pricing";
import { pricingLabel } from "@/lib/projects/rate-card";
import { defaultPaintCoverageStore, defaultPaintPriceStore } from "@/lib/settings-stores";
import { SettingsSwitch } from "../settings/settings-controls";
import type { ProjectActions } from "./project-actions";
import type { projectSummary } from "./project-model";
import { DraftNumber, QUOTE_INPUT, QuoteLinesList } from "./quote-lines";
import { saveLineAsRate, useRateCard } from "./use-rate-card";

/**
 * The quote, built up line by line — and the place every number on top of
 * the steel is entered. The steel and its markup, then the job's cost lines
 * (each charged its own way: per kg, m², hour, metre, piece, fixed or %),
 * the paint to buy by the coat, VAT, and what is paid out against what is
 * kept. Options price the same job other ways, side by side.
 */

type Summary = ReturnType<typeof projectSummary>;

const INPUT = QUOTE_INPUT;
const LABEL = "fs-track-label text-[10px] font-bold text-muted uppercase";

/** One line of the build-up: a label (with its inputs) and what it adds. */
function Line({
  label,
  value,
  children,
  strong,
}: {
  label: ReactNode;
  value: string;
  children?: ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 py-2.5" style={{ borderBottom: "1px solid var(--border-faint)" }}>
      <div className="flex items-baseline justify-between gap-3">
        <span className={`text-[13px] ${strong ? "font-semibold text-foreground" : "text-foreground"}`}>{label}</span>
        <span className="font-mono text-[13px] text-foreground fs-display-num whitespace-nowrap">{value}</span>
      </div>
      {children}
    </div>
  );
}

function PaintEditor({
  project,
  actions,
  summary,
}: {
  project: Project;
  actions: ProjectActions;
  summary: Summary;
}) {
  const t = useTranslations("command");
  const defaultPrice = useSyncExternalStore(
    defaultPaintPriceStore.subscribe,
    defaultPaintPriceStore.getSnapshot,
    defaultPaintPriceStore.getServerSnapshot,
  );
  const defaultCoverage = useSyncExternalStore(
    defaultPaintCoverageStore.subscribe,
    defaultPaintCoverageStore.getSnapshot,
    defaultPaintCoverageStore.getServerSnapshot,
  );
  const coats = project.paintCoats ?? [];
  const { paintBilled, paintCost, lines } = summary.price;
  // Nothing charged by the square metre: the paint would go out unpaid.
  const unpaid = !paintBilled && paintCost > 0 && !lines.some((l) => l.line.unit === "m2" && l.amount > 0);
  const defaults = { pricePerKg: defaultPrice, coverageM2PerKg: defaultCoverage };
  const hasKind = (kind: PaintCoatKind) => coats.some((coat) => coat.kind === kind);
  const setCoats = (next: ProjectPaintCoat[]) => actions.onSetPaintCoats(project.id, next);
  const patch = (id: string, next: Partial<ProjectPaintCoat>) =>
    setCoats(coats.map((coat) => (coat.id === id ? { ...coat, ...next } : coat)));

  const addBtn = (kind: PaintCoatKind, label: string, disabled?: boolean) => (
    <button
      type="button"
      onClick={() => setCoats([...coats, createPaintCoat(kind, defaults)])}
      disabled={disabled}
      className="h-11 sm:h-7 px-2.5 rounded-none text-[12px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-default"
      style={{ border: "1px dashed var(--border-strong)", background: "transparent", color: "var(--foreground-secondary)" }}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-2 pl-3" style={{ borderLeft: "1px solid var(--border)" }}>
      <div className="font-mono text-[11px] text-muted fs-display-num">
        <span>{t("projects.paintSurface")}</span> {summary.totalSurfaceAreaM2.toFixed(2)} m²
      </div>
      {coats.map((coat) => {
        const total = summary.paintCoatTotals.find((c) => c.coat.id === coat.id);
        const title =
          coat.kind === "primer"
            ? t("projects.paintPrimer")
            : coat.kind === "finish"
              ? t("projects.paintFinish")
              : coat.name?.trim() || t("projects.paintCustom");
        return (
          <div key={coat.id} className="flex flex-col gap-1.5 pb-2" style={{ borderBottom: "1px dotted var(--border)" }}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-foreground">{title}</span>
              <span className="flex items-center gap-1">
                {total && (
                  <span className="font-mono text-[11px] text-muted fs-display-num">
                    {total.kg} kg · {fsMoney(total.cost)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setCoats(coats.filter((c) => c.id !== coat.id))}
                  aria-label={t("projects.paintRemove", { name: title })}
                  className="flex h-11 w-8 sm:h-6 items-center justify-center border-0 bg-transparent text-muted hover:text-[var(--red-text)] cursor-pointer"
                >
                  ×
                </button>
              </span>
            </div>
            <div className="flex items-end gap-2">
              {(
                [
                  ["layers", t("projects.paintLayers"), coat.layers, 44, 1, (v: number) => ({ layers: Math.max(1, v || 1) })],
                  ["coverage", t("projects.paintCoverage"), coat.coverageM2PerKg, 56, 0.5, (v: number) => ({ coverageM2PerKg: v || 1 })],
                  ["price", t("projects.paintPrice"), coat.pricePerKg, 64, 1, (v: number) => ({ pricePerKg: v || 0 })],
                ] as const
              ).map(([key, label, value, width, step, toPatch]) => (
                <label key={key} className="flex flex-col gap-0.5">
                  <span className="text-[10px] text-muted">{label}</span>
                  <input
                    type="number"
                    min={0}
                    step={step}
                    value={value}
                    aria-label={`${label} · ${title}`}
                    onChange={(e) => patch(coat.id, toPatch(Number(e.target.value)))}
                    className={INPUT}
                    style={{ width }}
                  />
                </label>
              ))}
            </div>
          </div>
        );
      })}
      <div className="flex flex-wrap gap-1.5">
        {addBtn("primer", t("projects.paintAddPrimer"), hasKind("primer"))}
        {addBtn("finish", t("projects.paintAddFinish"), hasKind("finish"))}
        {addBtn("custom", t("projects.paintAddCustom"))}
      </div>
      {coats.length > 0 && (
        <div className="flex items-center justify-between gap-3 py-1">
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[13px] text-foreground">{t("pricing.paintBilled")}</span>
            <span className="text-[12px] text-muted">
              {t(paintBilled ? "pricing.paintBilledOn" : "pricing.paintBilledOff")}
            </span>
          </span>
          <SettingsSwitch
            on={paintBilled}
            onChange={(on) => actions.onUpdateQuote?.(project.id, { paintBilled: on })}
            ariaLabel={t("pricing.paintBilled")}
          />
        </div>
      )}
      {unpaid && (
        <p className="m-0 text-[12px]" style={{ color: "var(--red-text)" }} data-paint-unpaid="">
          {t("pricing.paintUnpaid")}
        </p>
      )}
    </div>
  );
}

/** Same lines and markup, ignoring ids — "this option is what the job holds now". */
function sameQuote(lines: QuoteLine[], margin: number | undefined, option: QuoteOption): boolean {
  const strip = (list: QuoteLine[]) =>
    JSON.stringify(
      list.map((l) => [l.label, l.unit, l.rate, l.cost, l.qty, l.minCharge, l.addedPct, l.scope]),
    );
  return strip(lines) === strip(option.lines) && (option.marginPercent ?? margin) === margin;
}

function QuoteOptions({
  project,
  actions,
  globalMarginPercent,
  sym,
}: {
  project: Project;
  actions: ProjectActions;
  globalMarginPercent: number;
  sym: string;
}) {
  const t = useTranslations("command");
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const options = project.quoteOptions ?? [];
  const lines = effectiveQuoteLines(project);
  const margin = project.marginPercent;
  const now = priceProject(project, globalMarginPercent);
  const inUse = options.find((o) => sameQuote(lines, margin ?? globalMarginPercent, o));
  const columns = [
    ...options.map((option) => ({
      key: option.id,
      name: option.name,
      option,
      price: priceProject(project, globalMarginPercent, {
        lines: option.lines,
        marginPercent: option.marginPercent,
      }),
      current: option === inUse,
    })),
    ...(inUse ? [] : options.length > 0 ? [{ key: "now", name: t("pricing.options.current"), option: null, price: now, current: true }] : []),
  ];

  const save = () => {
    const label = name.trim() || t("pricing.options.defaultName", { n: options.length + 1 });
    actions.onUpdateQuote?.(project.id, {
      quoteOptions: [
        ...options,
        {
          id: crypto.randomUUID(),
          name: label,
          lines: lines.map((l) => ({ ...l, id: crypto.randomUUID() })),
          marginPercent: margin ?? globalMarginPercent,
        },
      ],
    });
    setName("");
    setNaming(false);
  };

  return (
    <section aria-label={t("pricing.options.title")} className="flex flex-col gap-2" data-quote-options="">
      <div className="flex items-baseline justify-between gap-2">
        <span className={LABEL}>{t("pricing.options.title")}</span>
        {!naming && (
          <button
            type="button"
            onClick={() => setNaming(true)}
            className="h-9 sm:h-7 px-0 border-0 bg-transparent text-[12px] font-semibold text-foreground-secondary cursor-pointer"
          >
            + {t("pricing.options.save")}
          </button>
        )}
      </div>
      {naming && (
        <div className="flex items-center gap-1.5">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") setNaming(false);
            }}
            placeholder={t("pricing.options.namePlaceholder")}
            aria-label={t("pricing.options.namePlaceholder")}
            className={`${INPUT} min-w-0 flex-1 font-sans`}
          />
          <button
            type="button"
            onClick={save}
            className="h-11 sm:h-8 px-3 border-0 text-[12px] font-semibold cursor-pointer"
            style={{ background: "var(--action)", color: "var(--action-contrast)" }}
          >
            {t("common.save")}
          </button>
        </div>
      )}
      {options.length === 0 ? (
        <p className="m-0 text-[11.5px] text-muted leading-snug">{t("pricing.options.empty")}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12px]" data-quote-options-table="">
            <thead>
              <tr>
                <th />
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="text-right font-semibold align-bottom pb-1.5 pl-2"
                    style={{ borderBottom: "1px solid var(--foreground)", minWidth: 76 }}
                  >
                    <span className="block truncate">{col.name}</span>
                    {col.current && (
                      <span className="block font-mono text-[9.5px] font-normal" style={{ color: "var(--accent-text)" }}>
                        {t("pricing.options.inUse")}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono fs-display-num">
              {(
                [
                  ["net", t("pricing.net"), (p: typeof now) => fsMoney(p.netTotal)],
                  ...(now.vatPercent != null
                    ? ([["total", t("pricing.total"), (p: typeof now) => fsMoney(p.grossTotal)]] as const)
                    : []),
                  ["kg", "€/kg", (p: typeof now) => (p.perKg != null ? fsMoney(p.perKg) : "—")],
                  ["kept", t("pricing.kept"), (p: typeof now) => fsMoney(p.kept)],
                ] as const
              ).map(([key, label, value]) => (
                <tr key={key}>
                  <th
                    scope="row"
                    className="text-left font-sans font-normal text-muted py-1.5"
                    style={{ borderBottom: "1px solid var(--border-faint)" }}
                  >
                    {key === "kg" ? `${sym}/kg` : label}
                  </th>
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className="text-right py-1.5 pl-2"
                      style={{ borderBottom: "1px solid var(--border-faint)" }}
                    >
                      {value(col.price)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th />
                {columns.map((col) => (
                  <td key={col.key} className="text-right pt-1 pl-2 font-sans whitespace-nowrap">
                    {col.option && !col.current && (
                      <button
                        type="button"
                        onClick={() =>
                          actions.onUpdateQuote?.(project.id, {
                            quoteLines: col.option!.lines.map((l) => ({ ...l, id: crypto.randomUUID() })),
                            ...(col.option!.marginPercent !== undefined
                              ? { marginPercent: col.option!.marginPercent }
                              : {}),
                          })
                        }
                        className="h-9 sm:h-7 px-0 border-0 bg-transparent text-[12px] font-semibold text-foreground cursor-pointer"
                      >
                        {t("pricing.options.use")}
                      </button>
                    )}
                    {col.option && (
                      <button
                        type="button"
                        onClick={() =>
                          actions.onUpdateQuote?.(project.id, {
                            quoteOptions: options.filter((o) => o.id !== col.option!.id),
                          })
                        }
                        aria-label={t("pricing.options.remove", { name: col.name })}
                        className="h-9 sm:h-7 w-6 border-0 bg-transparent text-muted hover:text-[var(--red-text)] cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function ProjectQuote({
  project,
  actions,
  summary,
  globalMarginPercent,
}: {
  project: Project;
  actions: ProjectActions;
  summary: Summary;
  globalMarginPercent: number;
}) {
  const t = useTranslations("command");
  const { rateCard, presets } = useRateCard();
  const sym = summary.currencySymbol;
  const price = summary.price;
  const marginAmount = price.materialSell - price.materialCost;
  const hasVat = price.vatPercent != null;
  const assemblies = useMemo(() => {
    const names = new Set(project.calculations.map((c) => c.assembly?.trim() ?? ""));
    return names.size > 1 || !names.has("") ? [...names].sort() : [];
  }, [project.calculations]);
  const preset = presets.find((p) => p.id === project.presetId);
  const setLines = (lines: QuoteLine[]) => actions.onUpdateQuote?.(project.id, { quoteLines: lines });

  return (
    <section aria-label={t("projects.stats.grandTotalQuote")} className="flex flex-col" data-project-quote="">
      <span className={LABEL}>{t("projects.stats.grandTotalQuote")}</span>
      <span
        className="font-mono fs-display-num truncate"
        style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.15, letterSpacing: -0.9, color: "var(--accent)", marginTop: 6 }}
        data-quote-total=""
      >
        {sym} {fsMoney(price.grossTotal)}
      </span>
      {price.perKg != null && (
        <span className="font-mono text-[12px] text-muted fs-display-num mt-0.5">
          {hasVat
            ? t("pricing.perKgNet", { value: `${fsMoney(price.perKg)} ${sym}` })
            : t("projects.quote.perKg", { value: `${fsMoney(price.perKg)} ${sym}` })}
        </span>
      )}

      <div className="fs-quote-lines mt-4" style={{ borderTop: "1px solid var(--foreground)" }}>
        <Line label={t("pricing.material")} value={fsMoney(price.materialCost)} />

        <Line
          label={
            <span className="flex items-center gap-2">
              {t("projects.markupMargin")}
              <DraftNumber
                value={project.marginPercent}
                placeholder={String(globalMarginPercent)}
                onCommit={(m) => m !== undefined && actions.onUpdateMeta(project.id, { marginPercent: m })}
                ariaLabel={t("projects.quote.marginAria")}
                width={56}
                step={1}
              />
              <span className="font-mono text-[12px] text-muted">%</span>
            </span>
          }
          value={`+${fsMoney(marginAmount)}`}
        />

        <div className="pt-3 pb-1 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border-faint)" }}>
          <span className="text-[13px] font-semibold text-foreground flex-1">{t("pricing.lines")}</span>
          <label className="flex items-center gap-1.5 text-[11px] text-muted">
            <span>{t("pricing.preset")}</span>
            <select
              value={preset ? preset.id : ""}
              onChange={(e) => {
                const seed = seedFromPreset(e.target.value, presets, rateCard);
                if (!seed) return;
                actions.onUpdateQuote?.(project.id, {
                  quoteLines: seed.lines,
                  ...(seed.markupPercent !== undefined ? { marginPercent: seed.markupPercent } : {}),
                });
              }}
              aria-label={t("pricing.preset")}
              className={`${INPUT} font-sans cursor-pointer max-w-[150px]`}
              style={{ paddingLeft: 4 }}
            >
              <option value="" disabled>
                {t("pricing.presetPick")}
              </option>
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {pricingLabel(p.name, t, "presets")}
                </option>
              ))}
            </select>
          </label>
        </div>
        <QuoteLinesList
          totals={price.lines}
          sym={sym}
          assemblies={assemblies}
          rateCard={rateCard}
          onChangeLines={setLines}
          onSaveRate={(line) => {
            const rateId = saveLineAsRate(line, rateCard);
            if (line.rateId !== rateId) {
              setLines(price.lines.map((row) => (row.line.id === line.id ? { ...row.line, rateId } : row.line)));
            }
          }}
        />

        <Line
          label={t("pricing.paintTitle")}
          value={price.paintBilled && price.paintCost > 0 ? fsMoney(price.paintCost) : price.paintKg > 0 ? `${price.paintKg} kg` : "—"}
        >
          <PaintEditor project={project} actions={actions} summary={summary} />
        </Line>

        {hasVat && (
          <div className="flex items-baseline justify-between gap-3 py-2.5" style={{ borderBottom: "1px solid var(--border-faint)" }}>
            <span className="text-[13px] font-semibold">{t("pricing.net")}</span>
            <span className="font-mono text-[13px] fs-display-num">{fsMoney(price.netTotal)}</span>
          </div>
        )}
        <div className="flex items-center justify-between gap-3 py-2" style={{ borderBottom: "1px solid var(--border-faint)" }}>
          {hasVat ? (
            <span className="flex items-center gap-2 text-[13px]">
              {t("pricing.vat")}
              <DraftNumber
                value={price.vatPercent ?? undefined}
                onCommit={(v) => actions.onUpdateQuote?.(project.id, { vatPercent: v ?? null })}
                ariaLabel={t("pricing.vat")}
                width={52}
              />
              <span className="font-mono text-[12px] text-muted">%</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => actions.onUpdateQuote?.(project.id, { vatPercent: 17 })}
              className="h-9 sm:h-7 px-0 border-0 bg-transparent text-[12px] font-semibold text-foreground-secondary cursor-pointer"
            >
              {t("pricing.addVat")}
            </button>
          )}
          {hasVat && <span className="font-mono text-[13px] fs-display-num">{fsMoney(price.vatAmount)}</span>}
        </div>

        <div
          className="fs-ledger-total flex items-baseline justify-between gap-3 py-3"
          style={{ borderBottom: "3px double var(--foreground)" }}
        >
          <span className="text-[13px] font-semibold">{t("quote.total")}</span>
          <span className="font-mono text-[14px] font-semibold fs-display-num">
            {sym} {fsMoney(price.grossTotal)}
          </span>
        </div>
        {!price.isEmpty && (
          <div className="flex flex-col gap-1 pt-2.5 font-mono text-[12px] fs-display-num" data-quote-kept="">
            <span className="flex justify-between gap-3 text-muted">
              <span className="font-sans">
                {t("pricing.paidOut")} <span className="text-muted-faint">· {t("pricing.paidOutHint")}</span>
              </span>
              <span>{fsMoney(price.paidOut)}</span>
            </span>
            <span className="flex justify-between gap-3" style={{ color: price.kept > 0 ? "var(--foreground)" : "var(--red-text)" }}>
              <span className="font-sans font-semibold">{t("pricing.kept")}</span>
              <span className="font-semibold">{fsMoney(price.kept)}</span>
            </span>
          </div>
        )}
      </div>

      <div className="mt-6">
        <QuoteOptions project={project} actions={actions} globalMarginPercent={globalMarginPercent} sym={sym} />
      </div>
    </section>
  );
}
