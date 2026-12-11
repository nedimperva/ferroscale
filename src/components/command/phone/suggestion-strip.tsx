"use client";

import type React from "react";
import { useTranslations } from "next-intl";
import type { CommandSuggestion, CommandSuggestionItem } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { formatCommandHint, formatCommandSuggestionLabel } from "../command-copy";
import { PHONE_OPERATORS, type PhoneOperator } from "./phone-operators";

/**
 * While typing, the next step fills the middle of the screen as a quiet
 * two-column list: plain words on hairlines, no cards or icons, so the eye
 * lands on the options and not their frames. A size still carries its kg/m
 * so two sizes can be told apart without trying both.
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
    <div className="px-4 pt-2 pb-2">
      {sug.hint && (
        <div className="fs-track-label px-1 pb-1 text-[10px] font-bold uppercase text-muted">
          {formatCommandHint(t, sug.hint)}
        </div>
      )}
      <div
        data-suggestion-strip=""
        role="group"
        aria-label={t("aria.suggestionStrip")}
        className="grid grid-cols-2 gap-x-4"
      >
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
                  ArrowRight: 1,
                  ArrowLeft: -1,
                  ArrowDown: 2,
                  ArrowUp: -2,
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
              className="flex items-baseline justify-between gap-2 min-h-[48px] px-1 py-2 text-left rounded-none cursor-pointer bg-transparent border-0 active:bg-[var(--surface-inset)] transition-colors"
              style={{
                borderBottom: "1px solid var(--border-faint)",
                color: "var(--foreground)",
              }}
            >
              <span
                className={`min-w-0 truncate text-[15px] ${mono ? "font-mono" : "font-medium"}`}
              >
                {formatCommandSuggestionLabel(t, it)}
              </span>
              {it.sub && (
                <span className="flex-shrink-0 font-mono text-[11px] text-muted">{it.sub}</span>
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
      className="flex items-stretch h-[40px] flex-shrink-0"
      style={{ background: "var(--surface-raised)" }}
    >
      {PHONE_OPERATORS.map((op, idx) => (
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
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-none cursor-pointer active:opacity-70 transition-opacity border-0 bg-transparent text-foreground"
          style={{ borderLeft: idx === 0 ? undefined : "1px solid var(--border-faint)" }}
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
