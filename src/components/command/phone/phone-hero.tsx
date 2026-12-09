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
import {
  findSteppableLength,
  nudgeItemLength,
  nudgeItemQty,
} from "../command-nudge";
import { ProfileDrawing } from "../profile-drawing";
import { RowMenu } from "../row-menu";
import { SaveControl } from "../save-control";
import type { MassBand } from "../mass-band";
import type { TargetNote } from "../target-note";
import { Chev } from "./phone-atoms";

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
 * Swiss Precision phone answer surface:
 * - While typing (`compact === true`), collapses to a single datum-ruled paper
 *   strip with the live figure and secondary metric so the OS keyboard has room.
 * - When reading (`compact === false`), presents an elevated spec-sheet card
 *   with a live blueprint cross-section specimen, Instrument Serif profile
 *   title, one-thumb length/qty steppers, 3-cell hairline telemetry strip, and
 *   a 3-control footer (Save, + Tape, ···).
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
  onLogToSession,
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
  /** True while the native keyboard / input is focused — tightens the hero. */
  compact: boolean;
  onOpenResult: () => void;
  projectName: string | null;
  saved: boolean;
  onPrimarySave: () => void;
  onOpenDestinations: () => void;
  onLogToSession: () => void;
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

  const totalRunM = line.multi
    ? line.items.reduce(
        (sum, item) => sum + (item.parse.valid ? (item.parse.lengthM ?? 0) * item.parse.realQty : 0),
        0,
      )
    : p.valid && p.lengthM != null
      ? p.lengthM * p.realQty
      : null;

  const steppableLength =
    p.valid && !line.multi ? findSteppableLength(query, line.activeIndex) : null;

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
      <span className="font-mono text-[12px] text-muted-faint">
        {p.alias
          ? p.hasSize
            ? t("hint.addLength")
            : t("hint.addSize")
          : t("hint.startProfile")}
      </span>
    )
  ) : null;

  // COMPACT TYPING MODE (native keyboard open): single datum-ruled live strip
  if (compact) {
    return (
      <div
        data-phone-hero="compact"
        data-valid={p.valid ? "true" : "false"}
        className="px-3.5 py-2 flex-shrink-0"
      >
        <div
          className="fs-datum-rule px-3.5 py-3"
          style={{
            background: "var(--surface)",
            borderLeft: "1px solid var(--border)",
            borderRight: "1px solid var(--border)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-1.5 min-w-0">
              {!isW && totalAmount != null && (
                <span
                  className="font-mono text-[22px] leading-none"
                  style={{ color: "var(--muted)", fontWeight: HERO_FONT_WEIGHT }}
                >
                  {sym}
                </span>
              )}
              <span
                className="font-mono leading-[0.9] tracking-[-2px] fs-display-num"
                style={{
                  fontSize: 42,
                  fontWeight: HERO_FONT_WEIGHT,
                  color: heroVal === "—" ? "var(--muted-faint)" : "var(--foreground)",
                }}
              >
                {heroVal}
              </span>
              {isW && totalKg != null && (
                <span
                  className="font-mono text-[17px] font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  {fsWeightUnit()}
                </span>
              )}
            </div>

            {secondaryText && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onSetMode(isW ? "price" : "weight")}
                aria-label={t("preview.swapMetric", {
                  metric: (isW ? t("settings.price") : t("settings.weight")).toLowerCase(),
                })}
                className="inline-flex items-baseline gap-1 p-0 m-0 bg-transparent border-0 cursor-pointer flex-shrink-0"
              >
                <span
                  className="font-mono text-[13.5px] font-bold whitespace-nowrap"
                  style={{
                    color: "var(--foreground-secondary)",
                    borderBottom: "1px dashed var(--border-strong)",
                    paddingBottom: 1,
                  }}
                >
                  {secondaryText}
                </span>
                <span className="font-mono text-[11px] text-muted-faint" aria-hidden="true">
                  ⇄
                </span>
              </button>
            )}
          </div>

          <div
            className="mt-2 pt-2 flex items-center justify-between gap-2 font-mono text-[11.5px] text-muted"
            style={{ borderTop: "1px solid var(--border-faint)" }}
          >
            {line.multi ? (
              <span className="truncate">{profileTitle}</span>
            ) : p.valid && p.kgm != null ? (
              <>
                <span className="truncate">
                  {profileTitle ? `${profileTitle} · ` : ""}
                  {fsKgm(p.kgm)} kg/m × {fsLength(p.lengthM ?? 0)}m × {p.realQty}
                </span>
                {p.perPieceKg != null && (
                  <span
                    className="whitespace-nowrap flex-shrink-0"
                    style={{ color: "var(--blueprint)" }}
                  >
                    {fsWeight(p.perPieceKg)} {fsWeightUnit()}
                    {t("preview.perPieceSuffix")}
                  </span>
                )}
              </>
            ) : (
              invalidLine
            )}
          </div>
        </div>
      </div>
    );
  }

  // CALM READING MODE (keyboard closed): elevated Swiss spec-sheet card
  return (
    <div
      data-phone-hero="full"
      data-valid={p.valid ? "true" : "false"}
      className="px-3.5 py-2 flex-shrink-0"
    >
      <div
        className="fs-datum-rule"
        style={{
          background: "var(--surface)",
          borderLeft: "1px solid var(--border)",
          borderRight: "1px solid var(--border)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {/* TOP SPECIMEN ROW: Instrument Serif profile title + live blueprint cross-section */}
        {(p.valid || profileTitle) && (
          <div
            className="flex items-stretch"
            style={{ borderBottom: "1px solid var(--border-faint)" }}
          >
            <div className="flex-1 min-w-0 px-3.5 py-3 flex flex-col justify-between">
              <div className="font-mono text-[10px] uppercase tracking-[1px] text-muted truncate">
                {!line.multi && p.gradeLabel ? `${p.gradeLabel} · ` : ""}
                {p.valid
                  ? `@ ${fsMoney(p.pricing.unitPrice)}/${p.pricing.priceUnit}${
                      !rateIsUserSupplied ? ` ${t("result.defaultRate")}` : ""
                    }`
                  : t("status.waiting")}
              </div>
              <div className="fs-title text-[26px] leading-[1.06] text-foreground truncate mt-0.5">
                {profileTitle ?? "—"}
              </div>
              {line.multi && assemblyNames ? (
                <div
                  className="font-mono text-[11px] truncate mt-1.5"
                  style={{ color: "var(--blueprint)" }}
                >
                  {assemblyNames}
                </div>
              ) : p.valid && p.kgm != null ? (
                <div
                  className="font-mono text-[11px] truncate mt-1.5"
                  style={{ color: "var(--blueprint)" }}
                >
                  {fsKgm(p.kgm)} kg/m × {fsLength(p.lengthM ?? 0)} m × {p.realQty}
                </div>
              ) : null}
            </div>

            {!line.multi && p.valid && (
              <button
                type="button"
                onClick={onOpenResult}
                aria-label={t("aria.openBreakdown")}
                className="w-[86px] flex-shrink-0 fs-draft-mat flex items-center justify-center p-2 cursor-pointer border-0"
                style={{ borderLeft: "1px solid var(--border-faint)" }}
              >
                <ProfileDrawing p={p} variant="thumb" className="w-full" />
              </button>
            )}
          </div>
        )}

        {/* ANSWER BAND */}
        <div className="px-3.5 pt-3.5 pb-3">
          <button
            type="button"
            disabled={!p.valid}
            {...pressHandlers}
            onClick={() => {
              if (consumeLongPress()) return;
              if (p.valid) onOpenResult();
            }}
            aria-haspopup="dialog"
            aria-label={
              p.valid ? `${t("aria.openBreakdown")}. ${t("aria.holdToCopy")}` : undefined
            }
            className="block w-full text-left p-0 m-0 bg-transparent border-0 select-none"
            style={{ cursor: p.valid ? "pointer" : "default", WebkitTouchCallout: "none" }}
          >
            <div className="flex items-baseline gap-1.5">
              {!isW && totalAmount != null && (
                <span
                  className="font-mono text-[28px] leading-none"
                  style={{ color: "var(--muted)", fontWeight: HERO_FONT_WEIGHT }}
                >
                  {sym}
                </span>
              )}
              <span
                className="font-mono leading-[0.88] tracking-[-2.4px] fs-display-num"
                style={{
                  fontSize: 52,
                  fontWeight: HERO_FONT_WEIGHT,
                  color: heroVal === "—" ? "var(--muted-faint)" : "var(--foreground)",
                }}
              >
                {heroVal}
              </span>
              {isW && totalKg != null && (
                <span
                  className="font-mono text-[19px] font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  {fsWeightUnit()}
                </span>
              )}
              {band && (
                <span className="fs-track-wide font-mono text-[11px] text-muted self-end pb-1.5 ml-1">
                  {band.percentLabel}
                </span>
              )}
              {p.valid && (
                <span className="ml-auto self-center inline-flex items-center gap-1.5 text-muted-faint">
                  <span className="fs-track-wide font-mono text-[9.5px] font-bold uppercase">
                    {t("preview.breakdown")}
                  </span>
                  <Chev />
                </span>
              )}
            </div>
          </button>

          {/* Secondary metric swap + one-thumb inline length/qty steppers */}
          <div
            className="flex items-center justify-between gap-2 mt-3 pt-2.5"
            style={{ borderTop: "1px solid var(--border-faint)" }}
          >
            <button
              type="button"
              onClick={() => onSetMode(isW ? "price" : "weight")}
              disabled={!p.valid}
              aria-label={
                p.valid
                  ? t("preview.swapMetric", {
                      metric: (isW ? t("settings.price") : t("settings.weight")).toLowerCase(),
                    })
                  : undefined
              }
              className="inline-flex items-baseline gap-1.5 p-0 m-0 bg-transparent border-0 text-left cursor-pointer disabled:cursor-default flex-shrink-0"
            >
              <span
                className="font-mono text-[14.5px] font-bold whitespace-nowrap"
                style={{
                  color: p.valid ? "var(--foreground)" : "var(--muted-faint)",
                  borderBottom: p.valid ? "1px dashed var(--border-strong)" : undefined,
                  paddingBottom: 1,
                }}
              >
                {secondaryText ?? "—"}
              </span>
              {p.valid && (
                <span className="font-mono text-[11px] text-muted-faint" aria-hidden="true">
                  ⇄
                </span>
              )}
            </button>

            {p.valid && !line.multi && (
              <div className="flex items-center gap-1.5 font-mono text-[11px] flex-shrink-0">
                {steppableLength && (
                  <div
                    className="inline-flex items-stretch"
                    style={{
                      border: "1px solid var(--border)",
                      background: "var(--surface-raised)",
                    }}
                  >
                    <button
                      type="button"
                      aria-label={t("desktop.nudgeLengthDown")}
                      onClick={() => {
                        haptic("tap");
                        const next = nudgeItemLength(query, line.activeIndex, -1);
                        if (next) setQuery(next);
                      }}
                      className="px-2 py-1 text-muted hover:text-foreground cursor-pointer border-0 bg-transparent"
                    >
                      −
                    </button>
                    <span
                      className="px-1.5 py-1 font-bold text-foreground select-none"
                      style={{
                        borderLeft: "1px solid var(--border-faint)",
                        borderRight: "1px solid var(--border-faint)",
                      }}
                    >
                      {steppableLength.token}
                    </span>
                    <button
                      type="button"
                      aria-label={t("desktop.nudgeLengthUp")}
                      onClick={() => {
                        haptic("tap");
                        const next = nudgeItemLength(query, line.activeIndex, 1);
                        if (next) setQuery(next);
                      }}
                      className="px-2 py-1 text-muted hover:text-foreground cursor-pointer border-0 bg-transparent"
                    >
                      +
                    </button>
                  </div>
                )}

                <div
                  className="inline-flex items-stretch"
                  style={{
                    border: "1px solid var(--border)",
                    background: "var(--surface-raised)",
                  }}
                >
                  <button
                    type="button"
                    aria-label={t("desktop.nudgeQtyDown")}
                    disabled={p.realQty <= 1}
                    onClick={() => {
                      haptic("tap");
                      const next = nudgeItemQty(query, line.activeIndex, p.realQty, -1);
                      if (next) setQuery(next);
                    }}
                    className="px-2 py-1 text-muted hover:text-foreground cursor-pointer disabled:opacity-35 disabled:cursor-default border-0 bg-transparent"
                  >
                    −
                  </button>
                  <span
                    className="px-1.5 py-1 font-bold text-foreground select-none"
                    style={{
                      borderLeft: "1px solid var(--border-faint)",
                      borderRight: "1px solid var(--border-faint)",
                    }}
                  >
                    ×{p.realQty}
                  </span>
                  <button
                    type="button"
                    aria-label={t("desktop.nudgeQtyUp")}
                    onClick={() => {
                      haptic("tap");
                      const next = nudgeItemQty(query, line.activeIndex, p.realQty, 1);
                      if (next) setQuery(next);
                    }}
                    className="px-2 py-1 text-muted hover:text-foreground cursor-pointer border-0 bg-transparent"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
          </div>

          {!p.valid && <div className="mt-2 min-h-[18px]">{invalidLine}</div>}

          {hasBadges && (
            <div className="flex items-center gap-1.5 flex-wrap mt-2.5">{statusOrBadges}</div>
          )}
        </div>

        {/* 3-CELL HAIRLINE TELEMETRY STRIP */}
        {p.valid && (
          <div
            data-telemetry-strip=""
            className="grid grid-cols-3 font-mono"
            style={{
              borderTop: "1px solid var(--border)",
              background: "var(--surface-raised)",
            }}
          >
            {line.multi ? (
              <>
                <div className="px-3 py-2">
                  <div className="text-[9.5px] uppercase tracking-wider text-muted">
                    {t("telemetry.parts")}
                  </div>
                  <div className="text-[12.5px] font-bold text-foreground mt-0.5">
                    {line.items.length}
                  </div>
                </div>
                <div
                  className="px-3 py-2"
                  style={{ borderLeft: "1px solid var(--border-faint)" }}
                >
                  <div className="text-[9.5px] uppercase tracking-wider text-muted">
                    {t("telemetry.totalRun")}
                  </div>
                  <div className="text-[12.5px] font-bold text-foreground mt-0.5">
                    {totalRunM != null ? `${fsLength(totalRunM)} m` : "—"}
                  </div>
                </div>
                <div
                  className="px-3 py-2"
                  style={{ borderLeft: "1px solid var(--border-faint)" }}
                >
                  <div className="text-[9.5px] uppercase tracking-wider text-muted">
                    {isW ? t("settings.price") : t("settings.weight")}
                  </div>
                  <div className="text-[12.5px] font-bold text-foreground mt-0.5 truncate">
                    {secondaryText ?? "—"}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="px-3 py-2">
                  <div className="text-[9.5px] uppercase tracking-wider text-muted">
                    {t("telemetry.linear")}
                  </div>
                  <div className="text-[12.5px] font-bold text-foreground mt-0.5">
                    {p.kgm != null ? fsKgm(p.kgm) : "—"}{" "}
                    <span className="text-[10px] font-normal text-muted">kg/m</span>
                  </div>
                </div>
                <div
                  className="px-3 py-2"
                  style={{ borderLeft: "1px solid var(--border-faint)" }}
                >
                  <div className="text-[9.5px] uppercase tracking-wider text-muted">
                    {t("telemetry.perPiece")}
                  </div>
                  <div className="text-[12.5px] font-bold text-foreground mt-0.5">
                    {p.perPieceKg != null ? fsWeight(p.perPieceKg) : "—"}{" "}
                    <span className="text-[10px] font-normal text-muted">{fsWeightUnit()}</span>
                  </div>
                </div>
                <div
                  className="px-3 py-2"
                  style={{ borderLeft: "1px solid var(--border-faint)" }}
                >
                  <div className="text-[9.5px] uppercase tracking-wider text-muted">
                    {t("telemetry.totalRun")}
                  </div>
                  <div className="text-[12.5px] font-bold text-foreground mt-0.5">
                    {totalRunM != null ? fsLength(totalRunM) : "—"}{" "}
                    <span className="text-[10px] font-normal text-muted">m</span>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Simplified 3-control footer: primary Save + quick + Tape + ··· overflow */}
      <div className="flex items-stretch gap-1.5 mt-3">
        <div className="flex-1 min-w-0">
          <SaveControl
            compact
            projectName={projectName}
            saved={saved}
            disabled={!p.calc}
            onPrimary={onPrimarySave}
            onOpenPicker={onOpenDestinations}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            haptic("tap");
            onLogToSession();
          }}
          disabled={!p.valid}
          aria-label={t("aria.addToSession")}
          className="h-[44px] px-3 rounded-button font-mono text-[12px] font-bold whitespace-nowrap flex-shrink-0 cursor-pointer disabled:cursor-default active:bg-[var(--surface-inset)] transition-colors"
          style={{
            border: "1px solid var(--border)",
            background: "var(--surface)",
            color: "var(--foreground)",
            opacity: p.valid ? 1 : 0.4,
          }}
        >
          {t("phone.addToTape")}
        </button>
        <RowMenu
          size={44}
          ariaLabel={t("common.more")}
          items={[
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
      </div>
    </div>
  );
}
