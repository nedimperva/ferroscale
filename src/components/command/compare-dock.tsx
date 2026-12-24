"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsKgm, fsLength, fsMoney, fsWeight } from "@ferroscale/metal-core";
import type { CommandCalc } from "@ferroscale/metal-core";
import type { CompareItem } from "@/hooks/useCompare";
import { fingerprint } from "@/lib/calculator/fingerprint";
import { normalizeProfileSnapshot } from "@/lib/profiles/normalize";
import {
  buildCompare,
  compareSuggestions,
  compareVerdict,
  holdsUp,
  type CompareColumn,
  type CompareSection,
  type CompareSuggestion,
} from "@/lib/command/compare";
import { compareDockHiddenStore } from "@/lib/settings-stores";
import { CommandGlyph } from "./command-glyph";
import { familyForInput } from "./command-copy";

/**
 * Compare, docked at the foot of the breakdown. There is no page or tab for
 * it: the line in the bar is the base, and every pinned size is a card that
 * reads against it. Pin a line (⌘↵, or the button here), change the bar, and
 * the pinned one stays put to weigh the new line against. "Use in bar" swaps
 * a card into the bar and leaves the line it replaced pinned in its place.
 */

/** The id the bar's own line carries while it stands in as the base. */
export const LIVE_COMPARE_ID = "live-line";

export interface CompareUse {
  /** What the card was read against: the bar's line, or the first pin. */
  base: CompareItem;
  /** The card was weighed at the base's length × pieces, not as typed. */
  atBaseRun: boolean;
}

/** Everything the dock does, as one bag: the shell owns compare. */
export interface CompareActions {
  items: CompareItem[];
  canAdd: boolean;
  /** Pin a calculation: the dock pins the one the breakdown shows. */
  onPin: (calc: CommandCalc) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  /** Swap a card into the bar; `itemIndex` is the assembly item it replaces. */
  onUse: (candidate: CompareItem, use: CompareUse, itemIndex: number) => void;
  onAddSize: (base: CompareItem, profileId: string, sizeId: string) => void;
}

export interface CompareDockProps {
  /** The calculation the breakdown shows: the item picked, on an assembly. */
  live: CommandCalc | null | undefined;
  /** Which item of the line that is. */
  itemIndex: number;
  /** The line holds several items: the base is named, not "your line". */
  assembly?: boolean;
  actions: CompareActions;
  /** "rail" beside the desk answer; "sheet" in the phone's breakdown. */
  variant: "rail" | "sheet";
}

function pct(fraction: number | null | undefined): string | null {
  if (fraction == null || !Number.isFinite(fraction)) return null;
  const value = Math.round(fraction * 100);
  if (value === 0) return "±0%";
  return `${value > 0 ? "+" : "−"}${Math.abs(value)}%`;
}

const runOf = (lengthM: number, qty: number) => `${fsLength(lengthM)} m × ${qty}`;

export function CompareDock({ live, itemIndex, assembly = false, actions, variant }: CompareDockProps) {
  const { items, canAdd, onRemove, onClear, onAddSize } = actions;
  const t = useTranslations("command");
  const sheet = variant === "sheet";
  const hidden = useSyncExternalStore(
    compareDockHiddenStore.subscribe,
    compareDockHiddenStore.getSnapshot,
    compareDockHiddenStore.getServerSnapshot,
  );
  const [sameRun, setSameRun] = useState(true);

  const liveItem = useMemo<CompareItem | null>(
    () =>
      live
        ? {
            id: LIVE_COMPARE_ID,
            timestamp: "",
            input: live.input,
            result: live.result,
            normalizedProfile: normalizeProfileSnapshot(live.input),
          }
        : null,
    [live],
  );

  const base = liveItem ?? items[0];
  if (!base) return null;
  const baseFp = fingerprint(base.result);
  const basePinned = items.some((item) => fingerprint(item.result) === baseFp);
  // The bar's line is the base, so a pin of the very same line is not drawn
  // twice; with the bar empty the first pin stands in.
  const others = items.filter((item) => fingerprint(item.result) !== baseFp);
  const list = [base, ...others];
  const cols = buildCompare(list, sameRun);
  const baseCol = cols[0];
  const suggestions = canAdd ? compareSuggestions(list) : [];
  const baseName = baseCol.name;
  // "Your line" only when the base is the whole line in the bar; an
  // assembly's item is named, since the line is more than that one piece.
  const isLive = base.id === LIVE_COMPARE_ID && !assembly;

  // Nothing pinned yet: one quiet row, so Compare can be found from here.
  if (others.length === 0) {
    const lighter = suggestions.filter((s) => s.kind === "lighter");
    const offer = basePinned ? suggestions : lighter;
    return (
      <DockFrame sheet={sheet}>
        <div className="flex flex-wrap items-center" style={{ gap: "8px 10px" }}>
          <DockLabel>{t("nav.compare")}</DockLabel>
          {basePinned ? (
            <span className="text-[12.5px] text-muted" style={{ lineHeight: 1.45 }}>
              {t("compare.dock.pinnedOnly", { name: baseName })}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => live && actions.onPin(live)}
              disabled={!canAdd}
              className="inline-flex items-baseline text-[12.5px] font-semibold text-foreground bg-transparent cursor-pointer disabled:cursor-default disabled:opacity-50"
              style={{ gap: 8, padding: "5px 10px", border: "1px solid var(--border)" }}
            >
              {t("compare.dock.pin", { name: baseName })}
              {!sheet && <span className="font-mono text-[10.5px] text-muted">⌘↵</span>}
            </button>
          )}
          {offer.map((s) => (
            <SuggestionButton key={`${s.profileId}:${s.sizeId}`} s={s} onAdd={() => onAddSize(base, s.profileId, s.sizeId)} />
          ))}
        </div>
        {!basePinned && (
          <p className="m-0 text-[12px] text-muted" style={{ marginTop: 6, lineHeight: 1.45 }}>
            {t("compare.dock.pinHint")}
          </p>
        )}
      </DockFrame>
    );
  }

  const verdict = compareVerdict(cols);
  const sectionsToCompare = cols.filter((c) => c.section != null).length > 1;
  const runDiffers = others.some(
    (item) =>
      item.result.lengthMm > 0 &&
      (Math.abs(item.result.lengthMm - base.result.lengthMm) > 1e-6 ||
        Math.max(1, item.result.quantity || 1) !== Math.max(1, base.result.quantity || 1)),
  );
  const sym = CURRENCY_SYMBOLS[base.result.currency] ?? "€";
  // Every silhouette at one scale, the base's drawn faintly behind each, so a
  // deeper or a slimmer section reads before any number does.
  const drawn = cols.filter((c) => c.section?.shape);
  const maxDepth = Math.max(0, ...drawn.map((c) => c.section!.depthMm));
  const maxWidth = Math.max(0, ...drawn.map((c) => c.section!.widthMm));
  const box = sheet ? 46 : 54;
  const scale = maxDepth > 0 ? Math.min(box / maxDepth, box / Math.max(1, maxWidth)) : 0;
  const against = !sameRun
    ? isLive
      ? t("compare.dock.againstTypedLive")
      : t("compare.dock.againstTyped", { name: baseName })
    : isLive
      ? t("compare.dock.againstLive", { run: runOf(baseCol.lengthM, baseCol.qty) })
      : t("compare.dock.against", { name: baseName, run: runOf(baseCol.lengthM, baseCol.qty) });

  return (
    <DockFrame sheet={sheet}>
      <div className="flex flex-wrap items-center" style={{ gap: "6px 10px" }}>
        <DockLabel>{`${t("nav.compare")} · ${others.length}`}</DockLabel>
        <span className="font-mono text-[11px] text-muted min-w-0">{against}</span>
        <span className="flex-1" />
        {runDiffers && !hidden && (
          <div role="group" aria-label={t("compare.weighedAt")} className="flex">
            {([true, false] as const).map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={sameRun === value}
                onClick={() => setSameRun(value)}
                className="text-[11.5px] font-semibold cursor-pointer"
                style={{
                  padding: "3px 9px",
                  border: `1px solid ${sameRun === value ? "var(--foreground)" : "var(--border)"}`,
                  background: sameRun === value ? "var(--foreground)" : "transparent",
                  color: sameRun === value ? "var(--background)" : "var(--foreground)",
                }}
              >
                {value ? t("compare.sameRun") : t("compare.asTyped")}
              </button>
            ))}
          </div>
        )}
        <DockTextButton onClick={() => compareDockHiddenStore.set(!hidden)} ariaExpanded={!hidden}>
          {hidden ? t("compare.dock.show") : t("compare.dock.hide")}
        </DockTextButton>
        {!hidden && <DockTextButton onClick={onClear}>{t("compare.dock.clear")}</DockTextButton>}
      </div>

      {!hidden && (
        <>
          {verdict ? (
            <p className="m-0 text-[13px] text-foreground" style={{ marginTop: 8, lineHeight: 1.5 }}>
              <span className="font-semibold">
                {t("compare.dock.verdict", { name: verdict.column.name, lighter: verdict.lighterPct })}
              </span>{" "}
              {verdict.weakAxisWarning && t("compare.dock.weakAxis", { welZ: `−${Math.abs(verdict.welZPct)}%` })}{" "}
              <span className="text-muted">{t("compare.verdictNote")}</span>
            </p>
          ) : (
            sectionsToCompare &&
            baseCol.section && (
              <p className="m-0 text-[12.5px] text-muted" style={{ marginTop: 8, lineHeight: 1.5 }}>
                {t("compare.verdictNone", { base: baseName })}
              </p>
            )
          )}

          <ul
            className={`m-0 p-0 list-none flex ${sheet ? "overflow-x-auto snap-x" : "flex-wrap"}`}
            style={{ marginTop: 10, gap: 10, paddingBottom: sheet ? 4 : 0 }}
            aria-label={t("nav.compare")}
          >
            {cols.slice(1).map((col) => (
              <li key={col.item.id} className={sheet ? "snap-start flex-shrink-0" : "flex-shrink-0"}>
                <CompareCard
                  col={col}
                  baseCol={baseCol}
                  isLive={isLive}
                  scale={scale}
                  sym={sym}
                  sheet={sheet}
                  onRemove={() => onRemove(col.item.id)}
                  onUse={() => actions.onUse(col.item, { base, atBaseRun: col.rescaled }, itemIndex)}
                />
              </li>
            ))}
            {(suggestions.length > 0 || !canAdd) && (
              <li className={sheet ? "snap-start flex-shrink-0" : "flex-shrink-0"}>
                <div
                  className="flex flex-col h-full"
                  style={{
                    width: sheet ? 190 : 200,
                    gap: 8,
                    padding: "12px 14px",
                    border: "1px dashed var(--border-strong)",
                    borderRadius: sheet ? 18 : "var(--radius-md)",
                  }}
                >
                  <span className="text-[12.5px] font-semibold text-foreground">
                    {t("compare.tryTitle", { name: baseName })}
                  </span>
                  {suggestions.map((s) => (
                    <SuggestionButton
                      key={`${s.profileId}:${s.sizeId}`}
                      s={s}
                      block
                      onAdd={() => onAddSize(base, s.profileId, s.sizeId)}
                    />
                  ))}
                  {!canAdd && <span className="text-[11.5px] text-muted">{t("compare.full")}</span>}
                  {canAdd && !sheet && (
                    <span className="font-mono text-[10.5px] text-muted" style={{ marginTop: "auto" }}>
                      {t("compare.dock.pinKeyHint")}
                    </span>
                  )}
                </div>
              </li>
            )}
          </ul>
        </>
      )}
    </DockFrame>
  );
}

function DockFrame({ sheet, children }: { sheet: boolean; children: React.ReactNode }) {
  const t = useTranslations("command");
  return (
    <section
      aria-label={t("nav.compare")}
      data-testid="compare-dock"
      className="flex-shrink-0"
      style={
        sheet
          ? { marginTop: 10, padding: 16, borderRadius: 24, background: "var(--surface-raised)" }
          : { marginTop: 24, paddingTop: 12, borderTop: "2px solid var(--foreground)" }
      }
    >
      {children}
    </section>
  );
}

function DockLabel({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="m-0 fs-track-label font-mono text-[10.5px] font-bold uppercase text-foreground" style={{ letterSpacing: 1.6 }}>
      {children}
    </h2>
  );
}

function DockTextButton({
  onClick,
  ariaExpanded,
  children,
}: {
  onClick: () => void;
  ariaExpanded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={ariaExpanded}
      className="text-[12px] font-semibold text-muted bg-transparent cursor-pointer hover:text-foreground"
      style={{ padding: "3px 9px", border: "1px solid var(--border)" }}
    >
      {children}
    </button>
  );
}

function SuggestionButton({
  s,
  block = false,
  onAdd,
}: {
  s: CompareSuggestion;
  block?: boolean;
  onAdd: () => void;
}) {
  const t = useTranslations("command");
  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={t("compare.dock.addAria", { name: s.label })}
      className={`${block ? "flex w-full" : "inline-flex"} items-baseline text-left text-[12.5px] text-foreground cursor-pointer hover:border-[var(--border-strong)]`}
      style={{
        gap: 6,
        padding: "5px 10px",
        border: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      <span className="font-bold whitespace-nowrap">+ {s.label}</span>
      <span className="text-muted text-[11px]">{t(`compare.try.${s.kind}`)}</span>
    </button>
  );
}

function CompareCard({
  col,
  baseCol,
  isLive,
  scale,
  sym,
  sheet,
  onRemove,
  onUse,
}: {
  col: CompareColumn;
  baseCol: CompareColumn;
  isLive: boolean;
  scale: number;
  sym: string;
  sheet: boolean;
  onRemove: () => void;
  onUse: () => void;
}) {
  const t = useTranslations("command");
  const holds = holdsUp(col);
  const fam = familyForInput(col.item.input);
  const kgDelta = pct(col.delta.kg);
  // Priced per kg, the money moves with the weight: say it once.
  const moneyDelta = pct(col.delta.amount) === kgDelta ? null : pct(col.delta.amount);
  const strength: Array<{ id: string; label: string; value: string | null; warn?: boolean }> = col.section
    ? [
        { id: "iy", label: t("result.secIy"), value: pct(col.delta.iy) },
        { id: "welY", label: t("result.secWelY"), value: pct(col.delta.welY) },
        {
          id: "welZ",
          label: t("compare.dock.welZ"),
          value: pct(col.delta.welZ),
          warn: (col.delta.welZ ?? 0) <= -0.2,
        },
      ]
    : [];

  return (
    <article
      aria-label={col.name}
      className="flex flex-col h-full"
      style={{
        width: sheet ? 216 : 236,
        gap: 8,
        padding: "12px 14px",
        background: sheet ? "var(--surface-inset)" : "var(--surface-raised)",
        border: sheet ? 0 : "1px solid var(--border-faint)",
        borderRadius: sheet ? 18 : "var(--radius-md)",
      }}
    >
      <div className="flex items-end" style={{ gap: 10 }}>
        <div className="flex items-end justify-center flex-shrink-0" style={{ minWidth: 28, height: sheet ? 46 : 54 }}>
          {col.section?.shape && scale > 0 ? (
            <Silhouette section={col.section} base={baseCol.section} scale={scale} />
          ) : (
            fam && (
              <span className="text-foreground">
                <CommandGlyph fam={fam} alias={col.item.input.profileId} size={22} />
              </span>
            )
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14.5px] font-extrabold text-foreground break-words" style={{ lineHeight: 1.2 }}>
            {col.name}
          </div>
          <div className="font-mono text-[11px] text-muted">
            {col.kgm != null ? `${fsKgm(col.kgm)} kg/m` : runOf(col.lengthM, col.qty)}
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label={t("compare.removeAria", { name: col.name })}
          title={t("common.remove")}
          className="self-start flex-shrink-0 border-0 bg-transparent cursor-pointer text-muted hover:text-foreground p-0"
          style={{ width: 22, height: 22, lineHeight: "20px", fontSize: 16 }}
        >
          ×
        </button>
      </div>

      <div>
        <div className="flex items-baseline" style={{ gap: 8 }}>
          <span className="font-mono text-[20px]" style={{ color: "var(--accent)", letterSpacing: -0.4 }}>
            {kgDelta ?? "—"}
          </span>
          <span className="text-[11.5px] text-muted">
            {isLive ? t("compare.dock.weightVsLine") : t("compare.dock.weightVs", { name: baseCol.name })}
          </span>
        </div>
        <div className="font-mono text-[12px] text-foreground-secondary" style={{ marginTop: 2 }}>
          {fsWeight(col.totalKg)} kg
          {col.amount > 0 && (
            <>
              {" · "}
              <span className="whitespace-nowrap">
                {sym} {fsMoney(col.amount)}
                {moneyDelta && <span className="text-muted"> {moneyDelta}</span>}
              </span>
            </>
          )}
        </div>
        {col.rescaled && (
          <div className="font-mono text-[10.5px] text-muted-faint" style={{ marginTop: 2 }}>
            {t("compare.typed", {
              run: runOf(col.item.result.lengthMm / 1000, col.item.result.quantity),
            })}
          </div>
        )}
      </div>

      {strength.length > 0 && (
        <dl className="m-0 flex flex-col" style={{ gap: 2 }}>
          {strength.map((row) => (
            <div key={row.id} className="flex justify-between text-[12px]">
              <dt className="text-muted">{row.label}</dt>
              <dd
                className="m-0 font-mono"
                style={{ color: row.warn ? "var(--amber-text)" : "var(--foreground-secondary)" }}
              >
                {row.value ?? "—"}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex items-center justify-between" style={{ marginTop: "auto", gap: 8 }}>
        {holds == null ? (
          <span />
        ) : (
          <span
            title={holds ? t("compare.dock.holdsTitle") : t("compare.dock.weakTitle")}
            className="font-mono text-[10px] font-bold whitespace-nowrap"
            style={{
              letterSpacing: 1,
              padding: "2px 6px",
              color: holds ? "var(--foreground)" : "var(--muted)",
              border: holds ? "1px solid var(--foreground)" : "1px dashed var(--border-strong)",
            }}
          >
            {holds ? t("compare.dock.holds") : t("compare.dock.weak")}
          </span>
        )}
        <button
          type="button"
          onClick={onUse}
          aria-label={t("compare.dock.useAria", { name: col.name })}
          className="text-[12px] font-semibold text-foreground cursor-pointer hover:border-[var(--border-strong)]"
          style={{ padding: "4px 10px", border: "1px solid var(--border)", background: "var(--surface)" }}
        >
          {t("compare.dock.use")}
        </button>
      </div>
    </article>
  );
}

/** I/H or U outline, mm × scale, inside the base's envelope drawn dashed. */
function Silhouette({
  section,
  base,
  scale,
}: {
  section: CompareSection;
  base: CompareSection | null;
  scale: number;
}) {
  const showBase = base?.shape != null;
  const w = Math.max(section.widthMm, showBase ? base!.widthMm : 0) * scale;
  const h = Math.max(section.depthMm, showBase ? base!.depthMm : 0) * scale;
  const path = (s: CompareSection) => {
    const b = s.widthMm * scale;
    const d = s.depthMm * scale;
    // Hairline sections still read: no plate thinner than a pixel.
    const tw = Math.max(1, s.webMm * scale);
    const tf = Math.max(1, s.flangeMm * scale);
    const x0 = (w - b) / 2;
    const y0 = h - d;
    const pts =
      s.shape === "U"
        ? [[0, 0], [b, 0], [b, tf], [tw, tf], [tw, d - tf], [b, d - tf], [b, d], [0, d]]
        : [
            [0, 0], [b, 0], [b, tf], [(b + tw) / 2, tf], [(b + tw) / 2, d - tf], [b, d - tf], [b, d],
            [0, d], [0, d - tf], [(b - tw) / 2, d - tf], [(b - tw) / 2, tf], [0, tf],
          ];
    return `M${pts.map(([x, y]) => `${(x0 + x).toFixed(2)},${(y0 + y).toFixed(2)}`).join("L")}Z`;
  };
  return (
    <svg width={Math.ceil(w) + 2} height={Math.ceil(h) + 2} viewBox={`-1 -1 ${Math.ceil(w) + 2} ${Math.ceil(h) + 2}`} aria-hidden>
      {showBase && (
        // Only the base's depth × width: its outline over the card's would
        // put two webs side by side. The box says deeper, wider or smaller.
        <rect
          x={(w - base!.widthMm * scale) / 2 + 0.5}
          y={h - base!.depthMm * scale + 0.5}
          width={Math.max(0, base!.widthMm * scale - 1)}
          height={Math.max(0, base!.depthMm * scale - 1)}
          fill="none"
          stroke="var(--muted-faint)"
          strokeWidth={1}
          strokeDasharray="3 2"
        />
      )}
      <path d={path(section)} fill="var(--foreground)" />
    </svg>
  );
}
