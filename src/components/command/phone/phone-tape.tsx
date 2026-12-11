"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { cmdParse, fsLength, fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandParseResult } from "@ferroscale/metal-core";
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

function lineFormula(rp: CommandParseResult): string {
  const parts: string[] = [];
  if (rp.lengthM != null) parts.push(`${fsLength(rp.lengthM)} m`);
  parts.push(`× ${rp.realQty}`);
  return parts.join(" ");
}

/**
 * The phone's day roll: the session tape as an adding-machine strip that
 * grows upward from the live line. Reading mode shows every line of today
 * (scrolling once it outgrows the space); typing mode keeps only the newest
 * line so the keyboard has room. The double rule closes the roll with the
 * running total.
 */
export function PhoneTape({
  rows,
  isWeight,
  sym,
  collapsed,
  onLoadLine,
  flashKey,
  afterText,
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
  /** What the tape will read once the live line is added, if there is one. */
  afterText?: string | null;
  /** Opens the whole session. */
  onOpenAll?: () => void;
}) {
  const t = useTranslations("command");
  if (rows.length === 0) return null;

  const sumKg = rows.reduce((s, x) => s + (x.rp.totalKg ?? 0), 0);
  const sumAmount = rows.reduce((s, x) => s + (x.rp.totalAmount ?? 0), 0);
  const kgText = (kg: number) => `${fsWeight(kg)} ${fsWeightUnit()}`;
  const moneyText = (amount: number) => `${sym} ${fsMoney(amount)}`;
  const visible = collapsed ? rows.slice(-1) : rows;

  return (
    <div data-phone-tape="" className="px-5 flex-shrink-0">
      {!collapsed && (
        <div className="flex items-baseline justify-between gap-3 pb-1.5">
          <span className="fs-track-label text-[10px] font-bold uppercase text-muted">
            {t("phone.todaysTape")}
          </span>
          {onOpenAll && (
            <button
              type="button"
              onClick={onOpenAll}
              className="min-h-[32px] p-0 bg-transparent border-0 cursor-pointer text-[12px] font-semibold text-foreground-secondary"
            >
              {t("phone.allLines")}
            </button>
          )}
        </div>
      )}
      <ul className="m-0 p-0 list-none">
        {visible.map(({ q, rp }) => {
          const name = formatCommandParseName(t, rp) ?? rp.name ?? q;
          const primary = isWeight
            ? kgText(rp.totalKg ?? 0)
            : moneyText(rp.totalAmount ?? 0);
          const secondary = isWeight
            ? moneyText(rp.totalAmount ?? 0)
            : kgText(rp.totalKg ?? 0);
          const fresh = flashKey != null && historyKey(q) === flashKey;
          return (
            <li
              key={q}
              className={fresh ? "fs-flash" : undefined}
              style={{ borderTop: "1px solid var(--border-faint)" }}
            >
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onLoadLine(q)}
                aria-label={t("phone.loadLine", { line: q })}
                className={`w-full flex items-center justify-between gap-3 p-0 bg-transparent border-0 text-left cursor-pointer text-foreground active:bg-[var(--surface-inset)] transition-colors ${
                  collapsed ? "min-h-[40px]" : "min-h-[56px]"
                }`}
              >
                {collapsed ? (
                  <>
                    <span className="font-mono text-[12px] text-muted truncate">
                      {name} · {lineFormula(rp)}
                    </span>
                    <span className="font-mono text-[12px] font-bold whitespace-nowrap">
                      {primary}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 text-[15px] font-semibold">
                        <span className="truncate">{name}</span>
                        {fresh && (
                          <span
                            className="fs-track-label font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 flex-shrink-0"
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
                      <span className="block font-mono text-[15px] font-bold">{primary}</span>
                      <span className="block font-mono text-[12px] text-muted mt-0.5">
                        {secondary}
                      </span>
                    </span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <div
        data-tape-total=""
        className={`flex items-baseline justify-between gap-3 font-mono ${
          collapsed ? "pt-2 pb-2" : "pt-2.5 pb-4"
        }`}
        style={{ borderTop: "3px double var(--foreground)" }}
      >
        <span className="text-[11px] font-bold uppercase tracking-[1px] text-muted">
          {t("phone.tapeTotal", { count: rows.length })}
        </span>
        <span className="text-[13px] font-bold text-foreground whitespace-nowrap">
          {isWeight
            ? `${kgText(sumKg)} · ${moneyText(sumAmount)}`
            : `${moneyText(sumAmount)} · ${kgText(sumKg)}`}
        </span>
      </div>
      {afterText && !collapsed && (
        <div className="-mt-2 pb-4 font-mono text-[12px] text-muted text-right">
          {t("phone.afterThisLine", { value: afterText })}
        </div>
      )}
    </div>
  );
}
