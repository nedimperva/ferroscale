"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { cmdParse, fsLength, fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandParseResult } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { historyKey } from "@/lib/command/history";
import { formatCommandParseName } from "../command-copy";

type ParserSettings = Parameters<typeof cmdParse>[1];

export interface PhoneTapeRow {
  q: string;
  rp: CommandParseResult;
}

/** Today's valid tape lines, oldest first, so the newest sits nearest the live line. */
export function usePhoneTapeRows(sessionToday: string[], parserSettings: ParserSettings) {
  return useMemo<PhoneTapeRow[]>(
    () =>
      sessionToday
        .map((q) => ({ q, rp: cmdParse(q, parserSettings) }))
        .filter((x) => x.rp.valid)
        .reverse(),
    [sessionToday, parserSettings],
  );
}

export function lineFormula(rp: CommandParseResult): string {
  const parts: string[] = [];
  if (rp.lengthM != null) parts.push(`${fsLength(rp.lengthM)} m`);
  parts.push(`× ${rp.realQty}`);
  return parts.join(" ");
}

/** The line in the bar, shown at the foot of the tape until it is added. */
export interface PhoneTapePending {
  name: string;
  /** Length × pieces, or the parts of a multi-item line. */
  detail: string;
  totalKg: number;
  totalAmount: number;
}

/**
 * The phone's main screen under the answer: today's tape as a palette list.
 * Logged lines are numbered, oldest first; the line in the bar waits at the
 * foot in the accent, and the footer says what the tape totals once it is
 * added. Typing mode keeps only the newest line so the keyboard has room.
 */
export function PhoneTape({
  rows,
  isWeight,
  sym,
  collapsed,
  onLoadLine,
  flashKey,
  pending,
  onAdd,
  onOpenAll,
}: {
  rows: PhoneTapeRow[];
  isWeight: boolean;
  sym: string;
  /** Typing mode: only the newest line and the total. */
  collapsed: boolean;
  onLoadLine: (q: string) => void;
  /** The line that has just been added: it flashes once and says New. */
  flashKey?: string | null;
  /** The finished line in the bar, not on the tape yet. */
  pending?: PhoneTapePending | null;
  /** Put the waiting line on the tape: the Add button on that line. */
  onAdd?: () => void;
  /** Opens the whole session. */
  onOpenAll?: () => void;
}) {
  const t = useTranslations("command");
  const waiting = !collapsed && pending ? pending : null;
  if (rows.length === 0 && !waiting) return null;

  const sumKg =
    rows.reduce((s, x) => s + (x.rp.totalKg ?? 0), 0) + (waiting?.totalKg ?? 0);
  const sumAmount =
    rows.reduce((s, x) => s + (x.rp.totalAmount ?? 0), 0) + (waiting?.totalAmount ?? 0);
  const kgText = (kg: number) => `${fsWeight(kg)} ${fsWeightUnit()}`;
  const moneyText = (amount: number) => `${sym} ${fsMoney(amount)}`;
  const visible = collapsed ? rows.slice(-1) : rows;
  const count = rows.length + (waiting ? 1 : 0);
  const primaryOf = (x: { totalKg: number | null; totalAmount: number | null }) =>
    isWeight ? kgText(x.totalKg ?? 0) : moneyText(x.totalAmount ?? 0);
  const secondaryOf = (x: { totalKg: number | null; totalAmount: number | null }) =>
    isWeight ? moneyText(x.totalAmount ?? 0) : kgText(x.totalKg ?? 0);
  const numberCell = (n: number, accent = false) => (
    <span
      aria-hidden="true"
      className="w-5 flex-shrink-0 font-mono text-[11px]"
      style={{ color: accent ? "var(--accent-text)" : "var(--muted-faint)" }}
    >
      {n}
    </span>
  );

  return (
    <div data-phone-tape="" className="px-3 flex-shrink-0">
      {!collapsed && (
        <div className="flex items-baseline justify-between gap-3 px-1 pb-1.5">
          <span className="text-[12px] font-medium text-muted">{t("phone.todaysTape")}</span>
          {onOpenAll && rows.length > 0 && (
            <button
              type="button"
              onClick={onOpenAll}
              className="min-h-[32px] p-0 bg-transparent border-0 cursor-pointer text-[12px] font-medium text-foreground-secondary"
            >
              {t("phone.allLines")}
            </button>
          )}
        </div>
      )}
      <div className={collapsed ? undefined : "fs-pal-group"}>
        <ul className="m-0 p-0 list-none">
          {visible.map(({ q, rp }, i) => {
            const name = formatCommandParseName(t, rp) ?? rp.name ?? q;
            const fresh = flashKey != null && historyKey(q) === flashKey;
            return (
              <li
                key={q}
                className={fresh ? "fs-flash" : undefined}
                style={i > 0 || collapsed ? { borderTop: "1px solid var(--border-faint)" } : undefined}
              >
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onLoadLine(q)}
                  aria-label={t("phone.loadLine", { line: q })}
                  className={`fs-pal-row w-full flex items-center gap-2.5 bg-transparent border-0 text-left cursor-pointer text-foreground ${
                    collapsed ? "min-h-[40px] px-2" : "min-h-[54px] px-3.5"
                  }`}
                >
                  {collapsed ? (
                    <>
                      <span className="flex-1 min-w-0 font-mono text-[12px] text-muted truncate">
                        {name} · {lineFormula(rp)}
                      </span>
                      <span className="font-mono text-[12px] font-semibold whitespace-nowrap">
                        {primaryOf(rp)}
                      </span>
                    </>
                  ) : (
                    <>
                      {numberCell(i + 1)}
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center gap-2 text-[14px] font-medium">
                          <span className="truncate">{name}</span>
                          {fresh && (
                            <span
                              className="fs-pal-pill font-mono text-[10px] font-semibold px-1.5 py-0.5 flex-shrink-0"
                              style={{
                                color: "var(--accent-text)",
                                border: "1px solid var(--accent-border)",
                              }}
                            >
                              {t("phone.newRow")}
                            </span>
                          )}
                        </span>
                        <span className="block font-mono text-[12px] text-muted mt-0.5">
                          {lineFormula(rp)}
                        </span>
                      </span>
                      <span className="text-right flex-shrink-0">
                        <span className="block font-mono text-[14px] font-medium">{primaryOf(rp)}</span>
                        <span className="block font-mono text-[11px] text-muted mt-0.5">
                          {secondaryOf(rp)}
                        </span>
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
          {waiting && (
            <li
              data-tape-pending=""
              className="flex items-center gap-2.5 min-h-[56px] pl-3.5 pr-2"
              style={{
                background: "var(--surface-inset)",
                borderTop: rows.length > 0 ? "1px solid var(--border-faint)" : undefined,
              }}
            >
              {numberCell(rows.length + 1, true)}
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium truncate">
                  {waiting.name}
                </span>
                <span className="block font-mono text-[12px] text-muted mt-0.5 truncate">
                  <span style={{ color: "var(--accent)" }}>{primaryOf(waiting)}</span>
                  {" · "}
                  {waiting.detail}
                  {onAdd ? null : ` · ${t("palette.addToPut")}`}
                </span>
              </span>
              {onAdd && (
                <button
                  type="button"
                  data-tape-add=""
                  onClick={() => {
                    haptic("tap");
                    onAdd();
                  }}
                  aria-label={t("aria.addToSession")}
                  className="fs-pal-control inline-flex items-center gap-1.5 h-10 px-3.5 flex-shrink-0 font-semibold text-[15px] whitespace-nowrap cursor-pointer border-0 transition-opacity active:opacity-85"
                  style={{ background: "var(--action)", color: "var(--action-contrast)" }}
                >
                  <span className="font-mono text-[17px] leading-none" aria-hidden="true">
                    +
                  </span>
                  {t("phone.add")}
                </button>
              )}
            </li>
          )}
        </ul>
        <div
          data-tape-total=""
          className={`flex items-baseline justify-between gap-3 ${
            collapsed ? "pt-2 pb-2 px-2" : "py-3 px-3.5"
          }`}
          style={{ borderTop: "1px solid var(--border)" }}
        >
          <span className="text-[12px] text-muted">
            {waiting
              ? t("palette.totalAfterAdd", { count })
              : t("phone.tapeTotal", { count })}
          </span>
          <span className="text-right font-mono whitespace-nowrap">
            <span className="block text-[15px] font-semibold text-foreground">
              {isWeight ? kgText(sumKg) : moneyText(sumAmount)}
            </span>
            {!collapsed && (
              <span className="block text-[11px] text-muted mt-0.5">
                {isWeight ? moneyText(sumAmount) : kgText(sumKg)}
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
