"use client";

import type React from "react";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import {
  fsKgm,
  fsLength,
  fsMoney,
  fsWeight,
  fsWeightUnit,
} from "@ferroscale/metal-core";
import type { CommandLine, CommandParseResult } from "@ferroscale/metal-core";
import {
  applyIssueSuggestion,
  formatAvailability,
  formatCommandIssue,
  formatCommandParseName,
  formatStockSources,
} from "../command-copy";
import {
  AvailabilityBadge,
  InlineIssue,
  PricingBadge,
  StockBadge,
  TargetBadge,
} from "../command-atoms";
import type { MassBand } from "../mass-band";
import type { TargetNote } from "../target-note";
import { CommandGlyph } from "../command-glyph";

// JetBrains Mono at medium 500 carries authoritative instrument weight at
// display scale without looking heavy or reflowing during count-up.
const HERO_FONT_WEIGHT = 500;
const LONG_PRESS_MS = 500;

/**
 * A tap on the figure opens the breakdown; holding it copies the answer. The
 * click that ends a long press is swallowed so it doesn't open the sheet too.
 */
function useLongPress(onLongPress: () => void) {
  const timer = useRef<number | null>(null);
  const fired = useRef(false);
  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return {
    onPointerDown: () => {
      fired.current = false;
      cancel();
      timer.current = window.setTimeout(() => {
        fired.current = true;
        timer.current = null;
        onLongPress();
      }, LONG_PRESS_MS);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    consumeLongPress: () => {
      const was = fired.current;
      fired.current = false;
      return was;
    },
  };
}

/**
 * The phone's answer as the first row of the command palette: a card with
 * what it is, the figure in the accent, the other metric and the formula.
 * - Reading (`compact === false`): name, grade and length with Save beside
 *   them, the figure (tap for the full breakdown, hold to copy), the swap to
 *   the other metric and the formula. The breakdown is the list under it.
 * - Typing (`compact === true`): one row of what it is and the figure, so the
 *   OS keyboard has room.
 * Adding to the tape and every other action live on the command bar.
 */
export function PhoneHero({
  p,
  line,
  query,
  setQuery,
  mode,
  onSetMode,
  sym,
  heroVal,
  band,
  rateIsUserSupplied,
  targetNote,
  compact,
  onOpenResult,
  projectName,
  saved,
  onPrimarySave,
  onCopyAnswer,
  actions,
}: {
  p: CommandParseResult;
  line: CommandLine;
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  mode: "weight" | "price";
  onSetMode: (mode: "weight" | "price") => void;
  sym: string;
  heroVal: string;
  band: MassBand | null;
  rateIsUserSupplied: boolean;
  targetNote: TargetNote | null;
  /** True while the native keyboard / input is focused — tightens the slab. */
  compact: boolean;
  onOpenResult: () => void;
  projectName: string | null;
  saved: boolean;
  onPrimarySave: () => void;
  onCopyAnswer: () => void;
  /** The ··· actions menu, beside Save in the card's header. */
  actions?: React.ReactNode;
}) {
  const t = useTranslations("command");
  const isW = mode === "weight";
  const { consumeLongPress, ...pressHandlers } = useLongPress(() => {
    if (p.valid) onCopyAnswer();
  });

  const totalKg = line.multi ? line.totalKg : p.totalKg;
  const totalAmount = line.multi ? line.totalAmount : p.totalAmount;
  const secondaryText =
    p.valid && totalKg != null && totalAmount != null
      ? isW
        ? `${sym} ${fsMoney(totalAmount)}`
        : `${fsWeight(totalKg)} ${fsWeightUnit()}`
      : null;

  const profileTitle = line.multi
    ? t("result.assembly", { count: line.items.length })
    : formatCommandParseName(t, p) ?? p.name ?? null;

  const assemblyNames = line.multi
    ? line.items
        .map((item) => formatCommandParseName(t, item.parse) ?? item.parse.name)
        .filter(Boolean)
        .join(" + ")
    : null;

  const statusOrBadges = (
    <>
      {p.valid && p.issues.length > 0 && (
        <InlineIssue
          text={formatCommandIssue(t, p.issues[0])}
          suggestionLabel={
            p.issues[0].suggestion
              ? t("issues.didYouMean", { suggestion: p.issues[0].suggestion })
              : null
          }
          onApply={() =>
            setQuery(applyIssueSuggestion(query, p.issues[0].token, p.issues[0].suggestion!))
          }
        />
      )}
      {p.valid && p.availability && (
        <AvailabilityBadge>
          {formatAvailability(t, p.availability, p.gradeLabel).badge}
        </AvailabilityBadge>
      )}
      {p.valid && p.stock && (
        <StockBadge
          title={t("stock.detail", { sources: formatStockSources(t, p.stock.sources) })}
        >
          {t("stock.badge")}
        </StockBadge>
      )}
      {p.valid && targetNote && (
        <TargetBadge>
          {t(
            `target.${targetNote.solvedFor === "qty" ? "solvedQty" : "solvedLength"}`,
            { target: targetNote.target },
          )}
          {targetNote.over ? ` · ${t("target.over", { over: targetNote.over })}` : ""}
        </TargetBadge>
      )}
      {p.valid && !isW && p.pricing.wastePercent > 0 && (
        <PricingBadge>
          {t("pricingBadge.waste", { percent: p.pricing.wastePercent })}
        </PricingBadge>
      )}
      {p.valid && !isW && p.pricing.includeVat && (
        <PricingBadge>
          {t("pricingBadge.vat", { percent: p.pricing.vatPercent })}
        </PricingBadge>
      )}
    </>
  );

  const hasBadges =
    p.valid &&
    (p.issues.length > 0 ||
      Boolean(p.availability) ||
      Boolean(p.stock) ||
      Boolean(targetNote) ||
      (!isW && (p.pricing.wastePercent > 0 || p.pricing.includeVat)));

  const invalidLine = !p.valid ? (
    p.issues.length > 0 ? (
      <span
        className="fs-drop font-mono text-[12px] flex items-center gap-2 flex-wrap"
        style={{ color: "var(--amber-text)" }}
        role="status"
      >
        <span>{formatCommandIssue(t, p.issues[0])}</span>
        {p.issues[0].suggestion && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              setQuery(
                applyIssueSuggestion(query, p.issues[0].token, p.issues[0].suggestion!),
              )
            }
            className="rounded-none font-bold cursor-pointer"
            style={{
              padding: "2px 9px",
              background: "var(--accent-surface)",
              color: "var(--accent-text)",
              border: "1px solid var(--accent-border)",
            }}
          >
            {t("issues.didYouMean", { suggestion: p.issues[0].suggestion })}
          </button>
        )}
      </span>
    ) : (
      <span className="font-mono text-[12px] text-muted">
        {p.alias
          ? p.hasSize
            ? t("hint.addLength")
            : t("hint.addSize")
          : t("hint.startProfile")}
      </span>
    )
  ) : null;

  const formula =
    p.valid && p.kgm != null && !line.multi
      ? `${fsKgm(p.kgm)} kg/m × ${fsLength(p.lengthM ?? 0)} m × ${p.realQty}`
      : null;

  // The figure takes the width it has: a long number steps down a size
  // instead of running under the drawing.
  const digits = heroVal.length + (!isW ? 1 : 0);
  const figureSize = (base: number) =>
    digits <= 6 ? base : digits <= 8 ? Math.round(base * 0.8) : Math.round(base * 0.64);

  const figure = (size: "lg" | "sm") => {
    const px = figureSize(size === "lg" ? 58 : 30);
    return (
      <span className="flex items-baseline gap-1.5 min-w-0 whitespace-nowrap">
        {!isW && totalAmount != null && (
          <span
            className="font-mono leading-none"
            style={{
              color: "var(--muted)",
              fontWeight: HERO_FONT_WEIGHT,
              fontSize: Math.round(px * 0.42),
            }}
          >
            {sym}
          </span>
        )}
        <span
          className="font-mono leading-[0.9] fs-display-num"
          style={{
            fontSize: px,
            letterSpacing: size === "lg" ? -2.4 : -1.2,
            fontWeight: HERO_FONT_WEIGHT,
            color: heroVal === "—" ? "var(--muted-faint)" : "var(--accent)",
          }}
        >
          {heroVal}
        </span>
        {isW && totalKg != null && (
          <span
            className="font-mono font-bold"
            style={{ color: "var(--muted)", fontSize: size === "lg" ? 18 : 13 }}
          >
            {fsWeightUnit()}
          </span>
        )}
      </span>
    );
  };

  const swap = secondaryText && (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onSetMode(isW ? "price" : "weight")}
      aria-label={t("preview.swapMetric", {
        metric: (isW ? t("settings.price") : t("settings.weight")).toLowerCase(),
      })}
      className="inline-flex items-baseline gap-1.5 p-0 m-0 bg-transparent border-0 cursor-pointer flex-shrink-0 min-h-[32px]"
    >
      <span
        className="font-mono text-[15px] font-bold whitespace-nowrap"
        style={{
          color: "var(--foreground-secondary)",
          borderBottom: "1px dashed var(--border-strong)",
          paddingBottom: 1,
        }}
      >
        {secondaryText}
      </span>
      <span className="font-mono text-[12px] text-muted" aria-hidden="true">
        ⇄
      </span>
    </button>
  );

  const glyphTile = (box: number) => (
    <span
      className="fs-pal-tile flex items-center justify-center flex-shrink-0"
      style={{ width: box, height: box, color: "var(--foreground)" }}
      aria-hidden="true"
    >
      {p.alias ? (
        <CommandGlyph fam={p.alias.fam} alias={p.alias.alias} size={Math.round(box * 0.56)} />
      ) : (
        <span className="font-mono text-[15px] text-muted">›</span>
      )}
    </span>
  );

  // TYPING MODE (keyboard open): the answer as the first row of the list.
  if (compact) {
    return (
      <div
        data-phone-hero="compact"
        data-valid={p.valid ? "true" : "false"}
        className="fs-pal-card mx-3 px-3 py-2.5 flex items-center gap-3 flex-shrink-0"
      >
        {glyphTile(34)}
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-semibold text-foreground truncate">
            {profileTitle ?? t("status.waiting")}
          </div>
          <div className="mt-0.5 font-mono text-[11px] truncate">
            {p.valid ? (
              <span className="text-foreground-secondary">{formula ?? assemblyNames}</span>
            ) : (
              invalidLine
            )}
          </div>
        </div>
        {p.valid && <div className="flex-shrink-0">{figure("sm")}</div>}
      </div>
    );
  }

  const spec = !line.multi && p.valid
    ? [p.gradeLabel, p.lengthRaw != null ? `${fsLength(p.lengthM ?? 0)} m × ${p.realQty}` : null]
        .filter(Boolean)
        .join(" · ")
    : assemblyNames;

  // READING MODE (keyboard closed): the answer card. The breakdown is one tap
  // away (the figure or Breakdown); the screen under it is today's tape.
  return (
    <div
      data-phone-hero="full"
      data-valid={p.valid ? "true" : "false"}
      className="fs-pal-card mx-3 px-4 pt-3 pb-3.5 flex-shrink-0"
    >
      <div className="flex items-center gap-3">
        {glyphTile(36)}
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-semibold text-foreground truncate">
            {profileTitle ?? t("status.waiting")}
          </span>
          {spec && <span className="block text-[12px] text-muted truncate">{spec}</span>}
        </span>
        <span className="flex-shrink-0 -mr-2 flex items-center gap-1">
          <PhoneSaveButton
            projectName={projectName}
            saved={saved}
            disabled={!p.calc}
            onPrimary={onPrimarySave}
          />
          {actions}
        </span>
      </div>

      {p.valid ? (
        <>
          <button
            type="button"
            {...pressHandlers}
            onClick={() => {
              if (consumeLongPress()) return;
              onOpenResult();
            }}
            aria-haspopup="dialog"
            aria-label={`${t("aria.openBreakdown")}. ${t("aria.holdToCopy")}`}
            className="mt-3 block max-w-full text-left p-0 m-0 bg-transparent border-0 select-none cursor-pointer"
            style={{ WebkitTouchCallout: "none" }}
          >
            {figure("lg")}
          </button>
          {/* The formula gets its own line and wraps: squeezed beside the
              swap and Breakdown it was cut off mid-number on a phone. Ink,
              not blueprint blue — that colour is for the drawing's
              dimensions. */}
          <div
            className="mt-2 font-mono text-[12px] text-foreground-secondary"
            style={{ lineHeight: 1.45, overflowWrap: "anywhere" }}
          >
            {formula ?? null}
            {band ? <span className="text-muted"> · {band.percentLabel}</span> : null}
            {/* The rate only matters when the answer is a price. */}
            {!isW && (
              <span className="text-muted">
                {` · @ ${fsMoney(p.pricing.unitPrice)}/${p.pricing.priceUnit}${
                  !rateIsUserSupplied ? ` ${t("result.defaultRate")}` : ""
                }`}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-3 min-w-0">
            {swap}
            <button
              type="button"
              data-phone-breakdown=""
              onClick={onOpenResult}
              aria-haspopup="dialog"
              className="fs-pal-control ml-auto flex-shrink-0 min-h-[32px] px-2 -mr-2 bg-transparent border-0 cursor-pointer text-[12px] font-medium text-muted hover:text-foreground"
            >
              {t("palette.breakdown")} →
            </button>
          </div>
          {hasBadges && (
            <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">
              {statusOrBadges}
            </div>
          )}
        </>
      ) : (
        <div className="mt-3 min-h-[60px]">
          <div
            className="font-mono leading-none fs-display-num"
            style={{ fontSize: 44, fontWeight: HERO_FONT_WEIGHT, color: "var(--muted-faint)" }}
          >
            —
          </div>
          <div className="mt-2 min-h-[18px]">{invalidLine}</div>
        </div>
      )}
    </div>
  );
}

/**
 * Save as a quiet button in the slab's header. Same words and behaviour as
 * SaveControl's primary; its "Save somewhere else" half lives in the ··· menu.
 */
function PhoneSaveButton({
  projectName,
  saved,
  disabled,
  onPrimary,
}: {
  projectName: string | null;
  saved: boolean;
  disabled: boolean;
  onPrimary: () => void;
}) {
  const t = useTranslations("command");
  const filing = projectName != null;
  const label = filing
    ? t("save.toProject", { project: projectName })
    : saved
      ? t("common.saved")
      : t("save.toLibrary");
  return (
    <button
      type="button"
      onClick={onPrimary}
      disabled={disabled}
      title={label}
      aria-pressed={filing ? undefined : saved}
      className="inline-flex items-center gap-1.5 h-10 px-2.5 max-w-[150px] font-semibold text-[13px] whitespace-nowrap cursor-pointer disabled:cursor-default disabled:opacity-40 bg-transparent border-0 active:bg-[var(--surface-inset)]"
      style={{ color: saved ? "var(--accent)" : "var(--foreground-secondary)" }}
    >
      <svg
        className="flex-shrink-0"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill={saved && !filing ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {filing ? (
          <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
        ) : (
          <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
        )}
      </svg>
      <span className="truncate">{label}</span>
    </button>
  );
}
