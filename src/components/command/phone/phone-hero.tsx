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
import { SaveControl } from "../save-control";
import type { MassBand } from "../mass-band";
import type { TargetNote } from "../target-note";
import { Chev, MetricStrip } from "./phone-atoms";

const HERO_FONT_WEIGHT = 400;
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
 * Brutally simplified phone answer surface:
 * - No LIVE/WAITING eyebrow or segmented mode box (the secondary metric swaps
 *   weight ↔ price directly on tap).
 * - While typing (`compact === true`), collapses to a single live readout row
 *   + equation line so the answer never crowds the native OS keyboard.
 * - When reading (`compact === false`), opens onto calm paper with the big
 *   figure, secondary strip, and a 3-control footer (Save, + Tape, ···).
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
      ? isWeightText(isW, sym, totalKg, totalAmount)
      : null;

  const profileTitle = line.multi
    ? t("result.assembly", { count: line.items.length })
    : formatCommandParseName(t, p) ?? p.name ?? null;

  const detailLine = (
    <div className="flex items-center gap-2 mt-2 min-h-[18px]">
      {line.multi ? (
        <span className="font-mono text-[12px] text-muted">
          {t("result.assembly", { count: line.items.length })}
        </span>
      ) : p.valid && p.kgm != null ? (
        <span className="font-mono text-[12px] text-muted flex items-center gap-1.5 flex-wrap">
          <span>
            <span className="text-foreground-secondary">{fsKgm(p.kgm)}</span> kg/m ×{" "}
            <span className="text-foreground-secondary">{fsLength(p.lengthM ?? 0)}</span> m ×{" "}
            <span className="text-foreground-secondary">{p.realQty}</span>
            {p.gradeLabel ? ` · ${p.gradeLabel}` : ""}
          </span>
          {p.issues.length > 0 && (
            <InlineIssue
              text={formatCommandIssue(t, p.issues[0])}
              suggestionLabel={
                p.issues[0].suggestion
                  ? t("issues.didYouMean", { suggestion: p.issues[0].suggestion })
                  : null
              }
              onApply={() =>
                setQuery(
                  applyIssueSuggestion(query, p.issues[0].token, p.issues[0].suggestion!),
                )
              }
            />
          )}
          {p.availability && (
            <AvailabilityBadge>
              {formatAvailability(t, p.availability, p.gradeLabel).badge}
            </AvailabilityBadge>
          )}
          {p.stock && (
            <StockBadge
              title={t("stock.detail", { sources: formatStockSources(t, p.stock.sources) })}
            >
              {t("stock.badge")}
            </StockBadge>
          )}
          {targetNote && (
            <TargetBadge>
              {t(
                `target.${targetNote.solvedFor === "qty" ? "solvedQty" : "solvedLength"}`,
                { target: targetNote.target },
              )}
              {targetNote.over ? ` · ${t("target.over", { over: targetNote.over })}` : ""}
            </TargetBadge>
          )}
          {!isW && p.pricing.wastePercent > 0 && (
            <PricingBadge>
              {t("pricingBadge.waste", { percent: p.pricing.wastePercent })}
            </PricingBadge>
          )}
          {!isW && p.pricing.includeVat && (
            <PricingBadge>
              {t("pricingBadge.vat", { percent: p.pricing.vatPercent })}
            </PricingBadge>
          )}
        </span>
      ) : p.issues.length > 0 ? (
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
      )}
    </div>
  );

  // COMPACT TYPING MODE (native keyboard open): single live readout + equation line
  if (compact) {
    return (
      <div
        data-phone-hero="compact"
        data-valid={p.valid ? "true" : "false"}
        className="px-[18px] py-2 flex-shrink-0"
      >
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-1.5 min-w-0">
            {!isW && totalAmount != null && (
              <span
                className="font-mono text-[24px] leading-none"
                style={{ color: "var(--muted)", fontWeight: HERO_FONT_WEIGHT }}
              >
                {sym}
              </span>
            )}
            <span
              className="font-mono leading-[0.9] tracking-[-2px] fs-display-num"
              style={{
                fontSize: 44,
                fontWeight: HERO_FONT_WEIGHT,
                color: heroVal === "—" ? "var(--muted-faint)" : "var(--foreground)",
              }}
            >
              {heroVal}
            </span>
            {isW && totalKg != null && (
              <span className="font-mono text-[18px]" style={{ color: "var(--accent-text)" }}>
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
                className="font-mono text-[14px] font-bold whitespace-nowrap"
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

        {detailLine}
      </div>
    );
  }

  // CALM READING MODE (keyboard closed): full figure, secondary metric strip, 3-control footer
  return (
    <div
      data-phone-hero="full"
      data-valid={p.valid ? "true" : "false"}
      className="px-[18px] pt-2 pb-1 flex-shrink-0"
    >
      {/* Quiet metadata line: profile + grade on left, rate assumption on right */}
      <div className="flex items-baseline justify-between gap-2 mb-1.5 min-h-[16px] font-mono text-[11px] text-muted">
        <span className="truncate">
          {profileTitle ?? ""}
          {!line.multi && p.gradeLabel ? ` · ${p.gradeLabel}` : ""}
        </span>
        {p.valid && (
          <span className="whitespace-nowrap flex-shrink-0">
            @ {fsMoney(p.pricing.unitPrice)}/{p.pricing.priceUnit}
            {!rateIsUserSupplied ? ` ${t("result.defaultRate")}` : ""}
          </span>
        )}
      </div>

      {/* Headline answer (tap → Breakdown, hold → copy) */}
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
        <div className="flex items-baseline gap-2">
          {!isW && totalAmount != null && (
            <span
              className="font-mono text-[30px] leading-none"
              style={{ color: "var(--muted)", fontWeight: HERO_FONT_WEIGHT }}
            >
              {sym}
            </span>
          )}
          <span
            className="font-mono leading-[0.88] tracking-[-2.8px] fs-display-num"
            style={{
              fontSize: 56,
              fontWeight: HERO_FONT_WEIGHT,
              color: heroVal === "—" ? "var(--muted-faint)" : "var(--foreground)",
            }}
          >
            {heroVal}
          </span>
          {isW && totalKg != null && (
            <span className="font-mono text-[20px]" style={{ color: "var(--accent-text)" }}>
              {fsWeightUnit()}
            </span>
          )}
          {band && (
            <span className="fs-track-wide font-mono text-[11px] text-muted self-end pb-2 ml-1">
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

      <MetricStrip
        p={p}
        line={line}
        isWeight={isW}
        sym={sym}
        onSwapMode={() => onSetMode(isW ? "price" : "weight")}
      />

      {detailLine}

      {/* Simplified 3-control footer: primary Save + quick + Tape + ··· overflow */}
      <div className="flex items-stretch gap-1.5 mt-4">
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

function isWeightText(
  isWeight: boolean,
  sym: string,
  totalKg: number,
  totalAmount: number,
): string {
  return isWeight
    ? `${sym} ${fsMoney(totalAmount)}`
    : `${fsWeight(totalKg)} ${fsWeightUnit()}`;
}
