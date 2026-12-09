"use client";

import type React from "react";
import { useTranslations } from "next-intl";
import type { CommandSuggestion, CommandSuggestionItem } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { CommandGlyph } from "../command-glyph";
import { formatCommandSuggestionLabel } from "../command-copy";
import { PHONE_OPERATORS, type PhoneOperator } from "./phone-operators";

const deckBg = "var(--surface)";

/**
 * Single-row mobile accessory rail docked directly above the bottom command
 * bar: stage-aware suggestion chips on the left, four pinned metal operators
 * (`x`, `m`, `@`, `+`) on the right so users rarely have to toggle the native
 * phone keyboard to its symbols layer.
 */
export function PhoneSuggestionStrip({
  sug,
  activeAlias,
  hideSave,
  firstSuggestionRef,
  onSuggest,
  onOperator,
  onExit,
}: {
  sug: CommandSuggestion;
  activeAlias: string | undefined;
  hideSave: boolean;
  firstSuggestionRef: React.RefObject<HTMLButtonElement | null>;
  onSuggest: (item: CommandSuggestionItem) => void;
  onOperator: (op: PhoneOperator) => void;
  onExit: () => void;
}) {
  const t = useTranslations("command");
  const items = hideSave ? sug.items.filter((it) => it.kind !== "save") : sug.items;

  return (
    <div
      className="flex items-center flex-shrink-0"
      style={{
        background: deckBg,
        borderBottom: "1px solid var(--border-faint)",
      }}
    >
      {/* Left: single sideways-scrolling chip strip */}
      <div className="relative flex-1 min-w-0">
        <div
          data-suggestion-strip=""
          className="flex items-center gap-1.5 pl-3 pr-5 py-1.5 [scrollbar-width:none]"
          style={{ overflowX: "auto", overflowY: "hidden" }}
          role="group"
          aria-label={t("aria.suggestionStrip")}
          tabIndex={0}
        >
          {items.map((it, i) => (
            <button
              key={i}
              ref={i === 0 ? firstSuggestionRef : undefined}
              type="button"
              tabIndex={-1}
              // Keep focus inside the native <input> so the OS keyboard stays open.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                haptic("tap");
                onSuggest(it);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const dir = e.key === "ArrowRight" ? 1 : -1;
                  const buttons = Array.from(
                    e.currentTarget.parentElement?.querySelectorAll("button") ?? [],
                  ) as HTMLButtonElement[];
                  const idx = buttons.indexOf(e.currentTarget as HTMLButtonElement);
                  const next = buttons[idx + dir];
                  if (next) {
                    next.focus();
                  } else if (dir === -1) {
                    onExit();
                  }
                  return;
                }
                if (e.key === "ArrowUp" || e.key === "Escape") {
                  e.preventDefault();
                  onExit();
                }
              }}
              className="fs-pop flex-shrink-0 inline-flex items-center gap-1.5 h-[34px] px-2.5 rounded-none font-bold active:bg-[var(--surface-inset)] transition-colors cursor-pointer"
              style={{
                border: it.kind === "save" ? "none" : "1px solid var(--border)",
                background: it.kind === "save" ? "var(--action)" : "var(--background)",
                color: it.kind === "save" ? "var(--action-contrast)" : "var(--foreground)",
              }}
            >
              {it.fam && (
                <span
                  className="flex flex-shrink-0"
                  style={{ color: "var(--foreground-secondary)" }}
                >
                  <CommandGlyph
                    fam={it.fam}
                    alias={it.kind === "profile" ? it.ins : activeAlias}
                    size={14}
                  />
                </span>
              )}
              <span
                className={`text-[12.5px] font-bold whitespace-nowrap ${
                  it.kind === "size" || it.kind === "length" || it.kind === "qty"
                    ? "font-mono"
                    : ""
                }`}
              >
                {formatCommandSuggestionLabel(t, it)}
              </span>
            </button>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-5"
          style={{
            background: `linear-gradient(to right, transparent, ${deckBg})`,
          }}
        />
      </div>

      {/* Right: 4 pinned metal operators so users stay on the letter keyboard */}
      <div
        role="group"
        aria-label={t("phone.operatorsLabel")}
        data-phone-operators=""
        className="flex items-center gap-1 pl-1.5 pr-3 py-1.5 flex-shrink-0"
        style={{ borderLeft: "1px solid var(--border-faint)", background: deckBg }}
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
            className="w-[30px] h-[34px] rounded-none font-mono text-[13px] font-bold flex items-center justify-center cursor-pointer active:opacity-75 transition-opacity"
            style={{
              border: "1px solid var(--accent-border)",
              background: "var(--accent-surface)",
              color: "var(--accent-text)",
            }}
          >
            {op}
          </button>
        ))}
      </div>
    </div>
  );
}
