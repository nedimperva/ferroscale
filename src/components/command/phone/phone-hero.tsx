"use client";

import type React from "react";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import {
  cmdAppendLineItem,
  fsKgm,
  fsLength,
  fsMoney,
  fsWeight,
  fsWeightUnit,
} from "@ferroscale/metal-core";
import type { CommandLine, CommandParseResult } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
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
import { RowMenu } from "../row-menu";
import type { MassBand } from "../mass-band";
import type { TargetNote } from "../target-note";
import { CommandGlyph } from "../command-glyph";
import { ProfileDrawing } from "../profile-drawing";
import { findSteppableLength, nudgeItemLength, nudgeItemQty } from "../command-nudge";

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
 * The phone's answer, shown like the readout on a scale: a dark slab at the top
 * of the screen, so the number is the first thing the eye lands on and never
 * sits at the foot of an empty page.
 * - Reading (`compact === false`): name and grade with Save and ··· beside
 *   them, the drawing of the section beside the figure, the price swap, the
 *   formula, and − / + steppers for the length and the pieces.
 * - Typing (`compact === true`): one row of what it is and the figure, so the
 *   OS keyboard has room.
 * Adding to the tape lives on the input bar, not here: the slab only answers.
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
  onOpenDestinations,
  onCompare,
  onShare,
  onNew,
  onCopyAnswer,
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
  onOpenDestinations: () => void;
  onCompare: () => void;
  onShare: () => void;
  onNew: () => void;
  onCopyAnswer: () => void;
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

  const drawing = (box: number) => (
    <span
      className="flex items-center justify-center flex-shrink-0"
      style={{ width: box, height: box, color: "var(--accent)" }}
      aria-hidden="true"
    >
      {p.valid ? (
        <ProfileDrawing p={p} variant="thumb" />
      ) : p.alias ? (
        <CommandGlyph fam={p.alias.fam} alias={p.alias.alias} size={Math.round(box * 0.55)} />
      ) : null}
    </span>
  );

  // TYPING MODE (keyboard open): one row of what it is and the figure.
  if (compact) {
    return (
      <div
        data-phone-hero="compact"
        data-valid={p.valid ? "true" : "false"}
        className="dark fs-display mx-3 px-3.5 py-2.5 flex items-center gap-3 flex-shrink-0"
      >
        {drawing(36)}
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-semibold text-foreground truncate">
            {profileTitle ?? t("status.waiting")}
          </div>
          <div className="mt-0.5 font-mono text-[11px] truncate">
            {p.valid ? (
              <span style={{ color: "var(--blueprint)" }}>{formula ?? assemblyNames}</span>
            ) : (
              invalidLine
            )}
          </div>
        </div>
        {p.valid && <div className="flex-shrink-0">{figure("sm")}</div>}
      </div>
    );
  }

  const lengthStep = !line.multi ? findSteppableLength(query, line.activeIndex) : null;

  // READING MODE (keyboard closed): the whole readout.
  return (
    <div
      data-phone-hero="full"
      data-valid={p.valid ? "true" : "false"}
      className="dark fs-display mx-3 px-4 pt-2.5 pb-3 flex-shrink-0"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="min-w-0 flex items-baseline gap-2">
          <span className="text-[15px] font-semibold text-foreground truncate">
            {profileTitle ?? t("status.waiting")}
          </span>
          {p.valid && !line.multi && p.gradeLabel && (
            <span className="font-mono text-[11px] text-muted whitespace-nowrap">
              {p.gradeLabel}
            </span>
          )}
        </span>
        <span className="flex items-center gap-1 flex-shrink-0 -mr-2">
          <PhoneSaveButton
            projectName={projectName}
            saved={saved}
            disabled={!p.calc}
            onPrimary={onPrimarySave}
          />
          <RowMenu
            size={40}
            ariaLabel={t("common.more")}
            items={[
              {
                id: "save-elsewhere",
                label: t("save.elsewhere"),
                onSelect: onOpenDestinations,
                disabled: !p.calc,
              },
              {
                id: "compare",
                label: t("nav.compare"),
                onSelect: onCompare,
                disabled: !p.calc,
              },
              {
                id: "share",
                label: t("common.shareLink"),
                onSelect: onShare,
                disabled: !p.valid,
              },
              {
                id: "add-item",
                label: t("phone.addAnotherItem"),
                onSelect: () => {
                  haptic("tap");
                  setQuery((q) => cmdAppendLineItem(q));
                },
                disabled: !p.valid,
              },
              {
                id: "new",
                label: t("common.newCalculation"),
                onSelect: onNew,
              },
            ]}
          />
        </span>
      </div>

      {p.valid ? (
        <>
          <div className="flex items-center gap-3 mt-2">
            {drawing(64)}
            <div className="flex-1 min-w-0">
              <button
                type="button"
                {...pressHandlers}
                onClick={() => {
                  if (consumeLongPress()) return;
                  onOpenResult();
                }}
                aria-haspopup="dialog"
                aria-label={`${t("aria.openBreakdown")}. ${t("aria.holdToCopy")}`}
                className="block max-w-full text-left p-0 m-0 bg-transparent border-0 select-none cursor-pointer"
                style={{ WebkitTouchCallout: "none" }}
              >
                {figure("lg")}
              </button>
              <div className="mt-1.5">{swap}</div>
            </div>
          </div>

          <div
            className="mt-2 font-mono text-[12px] truncate"
            style={{ color: "var(--blueprint)" }}
          >
            {formula ?? assemblyNames}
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
          {hasBadges && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">
              {statusOrBadges}
            </div>
          )}

          {!line.multi && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Stepper
                label={t("phone.length")}
                value={`${fsLength(p.lengthM ?? 0)} m`}
                downLabel={t("desktop.nudgeLengthDown")}
                upLabel={t("desktop.nudgeLengthUp")}
                disabled={!lengthStep}
                onStep={(dir) => {
                  const next = nudgeItemLength(query, line.activeIndex, dir);
                  if (next) setQuery(next);
                }}
              />
              <Stepper
                label={t("phone.pieces")}
                value={`× ${p.realQty}`}
                downLabel={t("desktop.nudgeQtyDown")}
                upLabel={t("desktop.nudgeQtyUp")}
                downDisabled={p.realQty <= 1}
                onStep={(dir) => {
                  const next = nudgeItemQty(query, line.activeIndex, p.realQty, dir);
                  if (next) setQuery(next);
                }}
              />
            </div>
          )}

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted">{t("phone.holdHint")}</span>
            <button
              type="button"
              data-phone-breakdown=""
              aria-haspopup="dialog"
              onClick={() => {
                haptic("tap");
                onOpenResult();
              }}
              className="inline-flex items-center gap-1 h-9 px-3 -mr-1 rounded-none cursor-pointer text-[13px] font-semibold active:opacity-70 transition-opacity bg-transparent"
              style={{ border: "1px solid var(--border)", color: "var(--foreground)" }}
            >
              {t("phone.seeBreakdown")}
              <span aria-hidden="true" className="font-mono text-muted">
                →
              </span>
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-3 mt-2 min-h-[64px]">
          {drawing(64)}
          <div className="flex-1 min-w-0">
            <div
              className="font-mono leading-none fs-display-num"
              style={{ fontSize: 44, fontWeight: HERO_FONT_WEIGHT, color: "var(--muted-faint)" }}
            >
              —
            </div>
            <div className="mt-2 min-h-[18px]">{invalidLine}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * One − value + stepper. 44px targets: these are what a thumb reaches for
 * when the length or the count is one off.
 */
function Stepper({
  label,
  value,
  downLabel,
  upLabel,
  onStep,
  disabled,
  downDisabled,
}: {
  label: string;
  value: string;
  downLabel: string;
  upLabel: string;
  onStep: (dir: 1 | -1) => void;
  disabled?: boolean;
  downDisabled?: boolean;
}) {
  const btn =
    "w-11 h-11 flex items-center justify-center font-mono text-[20px] leading-none bg-transparent border-0 cursor-pointer text-foreground active:bg-[var(--surface-inset)] disabled:cursor-default disabled:opacity-35 transition-colors";
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center justify-between"
      style={{ border: "1px solid var(--border)" }}
    >
      <button
        type="button"
        aria-label={downLabel}
        disabled={disabled || downDisabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          haptic("tap");
          onStep(-1);
        }}
        className={btn}
      >
        −
      </button>
      <span className="font-mono text-[14px] font-bold text-foreground whitespace-nowrap">
        {value}
      </span>
      <button
        type="button"
        aria-label={upLabel}
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          haptic("tap");
          onStep(1);
        }}
        className={btn}
      >
        +
      </button>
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
