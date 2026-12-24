"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, cmdParse, fsLength, fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandParserSettings } from "@ferroscale/metal-core";
import { formatCommandParseName } from "./command-copy";
import { SteelTile } from "./steel-bar";

/**
 * Today's session on the phone's Tape tab: each line drawn, with its length ×
 * pieces and figure, the total on a tray at the foot, and the two things done
 * with a session — make it a project, or clear it. Older days stay in Your
 * lines below; Clear only empties today.
 */
export function SessionToday({
  today,
  settings,
  mode,
  onLoad,
  onRemove,
  onClear,
  onSaveAsProject,
}: {
  today: string[];
  settings: CommandParserSettings;
  mode: "weight" | "price";
  onLoad: (query: string) => void;
  onRemove: (query: string) => void;
  onClear: () => void;
  onSaveAsProject: () => void;
}) {
  const t = useTranslations("command");
  const sym = CURRENCY_SYMBOLS[settings.pricing.currency] ?? "€";
  const rows = useMemo(
    () =>
      today
        .map((q) => ({ q, rp: cmdParse(q, settings) }))
        .filter((row) => row.rp.valid),
    [today, settings],
  );
  const totalKg = rows.reduce((sum, r) => sum + (r.rp.totalKg ?? 0), 0);
  const totalAmount = rows.reduce((sum, r) => sum + (r.rp.totalAmount ?? 0), 0);
  const figure = (kg: number | null, amount: number | null) =>
    mode === "weight"
      ? `${fsWeight(kg ?? 0)} ${fsWeightUnit()}`
      : `${sym} ${fsMoney(amount ?? 0)}`;

  const headButton =
    "min-h-[44px] cursor-pointer border-0 bg-transparent p-0 text-[15px] font-medium";
  return (
    <section aria-label={t("history.today")} className="pb-5">
      <div className="flex min-h-[44px] items-center gap-4 px-2">
        <h3 className="m-0 text-[17px] font-semibold text-foreground">{t("history.today")}</h3>
        {rows.length > 0 && (
          <>
            <button
              type="button"
              onClick={onSaveAsProject}
              className={`${headButton} ml-auto`}
              style={{ color: "var(--accent-text)" }}
            >
              {t("desktop.saveSessionAsProjectShort")}
            </button>
            <button type="button" onClick={onClear} className={`${headButton} text-muted`}>
              <span className="inline-block lowercase first-letter:uppercase">{t("common.clear")}</span>
            </button>
          </>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="fs-pal-group px-4 py-5 text-[15px] text-muted">{t("history.nothingToday")}</div>
      ) : (
        <div className="fs-pal-group pt-1.5">
          {rows.map(({ q, rp }) => (
            <div key={q} className="flex items-center pr-1.5">
              <button
                type="button"
                onClick={() => onLoad(q)}
                className="flex min-h-[60px] min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent py-0 pr-1 pl-2.5 text-left text-foreground"
              >
                {rp.calc && <SteelTile input={rp.calc.input} size={42} />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] leading-5 font-medium">
                    {formatCommandParseName(t, rp)}
                  </span>
                  <span className="block font-mono text-[14px] text-muted">
                    {fsLength(rp.lengthM ?? 0)} m × {rp.realQty}
                  </span>
                </span>
                <span className="font-mono text-[16px] font-medium whitespace-nowrap">
                  {figure(rp.totalKg, rp.totalAmount)}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemove(q)}
                aria-label={t("desktop.removeFromTapeAria", { name: formatCommandParseName(t, rp) ?? q })}
                className="flex h-11 w-10 flex-shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent text-[20px] leading-none text-muted"
              >
                ×
              </button>
            </div>
          ))}
          <div
            className="m-1.5 flex items-baseline justify-between gap-3 rounded-[18px] px-3.5 py-3"
            style={{ background: "var(--surface-inset)" }}
          >
            <span className="text-[15px] text-muted">
              {t("phone.tapeTotal", { count: rows.length })}
            </span>
            <span
              className="font-mono text-[18px] font-semibold whitespace-nowrap"
              style={{ color: "var(--accent-text)" }}
            >
              {figure(totalKg, totalAmount)}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
