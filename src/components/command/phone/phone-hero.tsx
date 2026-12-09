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
 * The live line: the calculation being typed, sitting at the foot of the
 * day's tape right above the input.
 * - Typing (`compact === true`): the figure, the swap and one line of what it
 *   is, so the OS keyboard has room.
 * - Reading: name, figure, formula, and one primary action, Add to tape, with
 *   Save beside it and everything else in the ··· menu.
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
  tapeAfterText,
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
  /** "Tape after this line" figure, or null when the tape is empty. */
  tapeAfterText: string | null;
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
      <span className="font-mono text-[12px] text-muted-faint">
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

  const figure = (size: "lg" | "sm") => (
    <span className="flex items-baseline gap-1.5 min-w-0">
      {!isW && totalAmount != null && (
        <span
          className="font-mono leading-none"
          style={{
            color: "var(--muted)",
            fontWeight: HERO_FONT_WEIGHT,
            fontSize: size === "lg" ? 22 : 20,
          }}
        >
          {sym}
        </span>
      )}
      <span
        className="font-mono leading-[0.9] fs-display-num"
        style={{
          fontSize: size === "lg" ? 48 : 42,
          letterSpacing: size === "lg" ? -2.4 : -2,
          fontWeight: HERO_FONT_WEIGHT,
          color: heroVal === "—" ? "var(--muted-faint)" : "var(--foreground)",
        }}
      >
        {heroVal}
      </span>
      {isW && totalKg != null && (
        <span
          className="font-mono font-bold"
          style={{ color: "var(--accent-text)", fontSize: size === "lg" ? 18 : 16 }}
        >
          {fsWeightUnit()}
        </span>
      )}
    </span>
  );

  const swap = secondaryText && (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => onSetMode(isW ? "price" : "weight")}
      aria-label={t("preview.swapMetric", {
        metric: (isW ? t("settings.price") : t("settings.weight")).toLowerCase(),
      })}
      className="inline-flex items-baseline gap-1 p-0 m-0 bg-transparent border-0 cursor-pointer flex-shrink-0 min-h-[32px]"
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
  );

  const surface = {
    background: "var(--surface-raised)",
    borderTop: "1px solid var(--border)",
  } as const;

  // TYPING MODE (keyboard open): figure, swap, and one line of what it is.
  if (compact) {
    return (
      <div
        data-phone-hero="compact"
        data-valid={p.valid ? "true" : "false"}
        className="px-5 pt-3.5 pb-3 flex-shrink-0"
        style={surface}
      >
        {p.valid ? (
          <>
            <div className="flex items-baseline justify-between gap-3">
              {figure("sm")}
              {swap}
            </div>
            <div className="mt-2 font-mono text-[12px] text-muted truncate">
              {profileTitle}
              {formula ? " · " : ""}
              {formula && <span style={{ color: "var(--blueprint)" }}>{formula}</span>}
              {line.multi && assemblyNames ? (
                <span style={{ color: "var(--blueprint)" }}> · {assemblyNames}</span>
              ) : null}
            </div>
          </>
        ) : (
          <div className="min-h-[20px]">{invalidLine}</div>
        )}
      </div>
    );
  }

  // READING MODE (keyboard closed): the live line at the foot of the tape.
  return (
    <div
      data-phone-hero="full"
      data-valid={p.valid ? "true" : "false"}
      className="px-5 pt-4 pb-3.5 flex-shrink-0"
      style={surface}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-semibold text-foreground truncate min-w-0">
          {profileTitle ?? t("status.waiting")}
        </span>
        {p.valid && (
          <button
            type="button"
            onClick={onOpenResult}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-1 p-0 bg-transparent border-0 cursor-pointer text-muted flex-shrink-0 min-h-[32px]"
          >
            <span className="fs-track-wide font-mono text-[10px] font-bold uppercase">
              {t("preview.breakdown")}
            </span>
            <Chev />
          </button>
        )}
      </div>

      {p.valid ? (
        <>
          <div className="flex items-baseline justify-between gap-3 mt-2">
            <button
              type="button"
              {...pressHandlers}
              onClick={() => {
                if (consumeLongPress()) return;
                onOpenResult();
              }}
              aria-haspopup="dialog"
              aria-label={`${t("aria.openBreakdown")}. ${t("aria.holdToCopy")}`}
              className="block text-left p-0 m-0 bg-transparent border-0 select-none cursor-pointer min-w-0"
              style={{ WebkitTouchCallout: "none" }}
            >
              {figure("lg")}
            </button>
            {swap}
          </div>
          {/* One fixed-height row: badges share it with the formula instead of
              wrapping below, so the actions under it never move. */}
          <div className="mt-2 flex items-center gap-2 min-h-[24px]">
            <div
              className="flex-1 min-w-0 font-mono text-[12px] truncate"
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
              <div className="flex items-center gap-1.5 flex-nowrap flex-shrink min-w-0 max-w-[62%] overflow-x-auto [scrollbar-width:none]">
                {statusOrBadges}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="mt-2 min-h-[18px]">{invalidLine}</div>
      )}

      <div className="flex items-stretch gap-2 mt-3.5">
        <button
          type="button"
          onClick={() => {
            haptic("tap");
            onLogToSession();
          }}
          disabled={!p.valid}
          aria-label={t("aria.addToSession")}
          className="flex-1 min-w-0 h-[48px] px-3 font-semibold text-[15px] whitespace-nowrap cursor-pointer disabled:cursor-default border-0 transition-opacity active:opacity-85"
          style={{
            background: p.valid ? "var(--accent)" : "var(--border)",
            color: p.valid ? "var(--accent-contrast)" : "var(--muted)",
          }}
        >
          {t("phone.addToTapeAction")}
        </button>
        <PhoneSaveButton
          projectName={projectName}
          saved={saved}
          disabled={!p.calc}
          onPrimary={onPrimarySave}
        />
        <RowMenu
          size={48}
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
      </div>

      {p.valid && tapeAfterText && (
        <div className="mt-2.5 font-mono text-[12px] text-muted">
          {t("phone.afterThisLine", { value: tapeAfterText })}
        </div>
      )}
    </div>
  );
}

/**
 * Save as a quiet outlined button beside the one primary action (Add to
 * tape). Same words and behaviour as SaveControl's primary; its "Save
 * somewhere else" half lives in the row's ··· menu.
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
      className="inline-flex items-center gap-1.5 h-[48px] px-3.5 max-w-[132px] font-semibold text-[14px] whitespace-nowrap cursor-pointer disabled:cursor-default disabled:opacity-40"
      style={{
        border: "1px solid var(--border-strong)",
        background: "var(--surface)",
        color: "var(--foreground)",
      }}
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
