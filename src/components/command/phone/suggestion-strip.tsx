"use client";

import type React from "react";
import { useTranslations } from "next-intl";
import type { CommandSuggestion, CommandSuggestionItem } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { formatCommandHint, formatCommandSuggestionLabel } from "../command-copy";
import { PHONE_OPERATORS, type PhoneOperator } from "./phone-operators";

/**
 * While typing, the next step fills the middle of the screen as a palette
 * list: one option to a row, the first one lit because Enter picks it. A size
 * carries its kg/m so two sizes can be told apart without trying both.
 *
 * With the keyboard up there is room for only a few rows, so they are 44px
 * (the smallest comfortable tap) and the lit row is outlined: on the dark
 * palette its fill alone was a shade off the card and read as not lit.
 */
export function PhoneSuggestionGrid({
  sug,
  hideSave,
  firstSuggestionRef,
  onSuggest,
  onExit,
}: {
  sug: CommandSuggestion;
  hideSave: boolean;
  firstSuggestionRef: React.RefObject<HTMLButtonElement | null>;
  onSuggest: (item: CommandSuggestionItem) => void;
  onExit: () => void;
}) {
  const t = useTranslations("command");
  const items = hideSave ? sug.items.filter((it) => it.kind !== "save") : sug.items;
  if (items.length === 0) return null;

  const move = (from: HTMLButtonElement, step: number) => {
    const buttons = Array.from(
      from.closest("[data-suggestion-strip]")?.querySelectorAll("button") ?? [],
    ) as HTMLButtonElement[];
    const next = buttons[buttons.indexOf(from) + step];
    if (next) next.focus();
    else if (step < 0) onExit();
  };

  return (
    <div className="px-3 pt-2 pb-2">
      <div
        data-suggestion-strip=""
        role="group"
        aria-label={t("aria.suggestionStrip")}
        className="fs-pal-card flex flex-col p-1.5"
      >
        {sug.hint && (
          <div className="px-2.5 pt-1.5 pb-1 text-[12px] font-medium text-foreground-secondary">
            {formatCommandHint(t, sug.hint)}
          </div>
        )}
        {items.map((it, i) => {
          const mono = it.kind === "size" || it.kind === "length" || it.kind === "qty";
          return (
            <button
              key={`${it.kind}-${it.ins}-${i}`}
              ref={i === 0 ? firstSuggestionRef : undefined}
              type="button"
              tabIndex={-1}
              // Keep focus inside the native input so the OS keyboard stays open.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                haptic("tap");
                onSuggest(it);
              }}
              onKeyDown={(e) => {
                const steps: Record<string, number> = {
                  ArrowDown: 1,
                  ArrowUp: -1,
                };
                if (e.key in steps) {
                  e.preventDefault();
                  move(e.currentTarget, steps[e.key]);
                  return;
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  onExit();
                }
              }}
              data-first={i === 0 ? "" : undefined}
              className="fs-pal-row fs-pal-control flex items-center justify-between gap-3 min-h-[44px] px-2.5 py-1.5 text-left cursor-pointer border-0"
              style={{
                background: i === 0 ? "var(--surface-inset)" : "transparent",
                boxShadow: i === 0 ? "inset 0 0 0 1px var(--border-strong)" : undefined,
                color: "var(--foreground)",
              }}
            >
              <span
                className={`min-w-0 truncate text-[16px] ${mono ? "font-mono" : "font-medium"}`}
              >
                {formatCommandSuggestionLabel(t, it)}
              </span>
              {it.sub && (
                <span className="flex-shrink-0 font-mono text-[13px] text-foreground-secondary">
                  {it.sub}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const OPERATOR_LABEL: Record<PhoneOperator, string> = {
  "+": "phone.opItem",
  "@": "phone.opPrice",
  x: "phone.opPieces",
  m: "phone.length",
};

const OPERATOR_GLYPH: Record<PhoneOperator, string> = { "+": "+", "@": "@", x: "×", m: "m" };

/**
 * The operators the letter keyboard makes hard to reach, named for what they
 * add, on one row docked right above the input.
 */
export function PhoneOperatorRow({ onOperator }: { onOperator: (op: PhoneOperator) => void }) {
  const t = useTranslations("command");
  return (
    <div
      role="group"
      aria-label={t("phone.operatorsLabel")}
      data-phone-operators=""
      className="flex items-stretch gap-1.5 h-[40px] px-3 pt-1.5 flex-shrink-0"
    >
      {PHONE_OPERATORS.map((op) => (
        <button
          key={op}
          type="button"
          tabIndex={-1}
          aria-label={t("phone.insertOperator", { op })}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            haptic("tap");
            onOperator(op);
          }}
          className="fs-pal-control flex-1 inline-flex items-center justify-center gap-1.5 cursor-pointer active:opacity-70 transition-opacity text-foreground"
          style={{ background: "var(--surface-raised)", border: "1px solid var(--border)" }}
        >
          <span className="font-mono text-[16px] font-bold" aria-hidden="true">
            {OPERATOR_GLYPH[op]}
          </span>
          <span className="text-[12px] text-muted" aria-hidden="true">
            {t(OPERATOR_LABEL[op])}
          </span>
        </button>
      ))}
    </div>
  );
}
