"use client";

import { useLayoutEffect } from "react";
import type React from "react";
import { useLocale, useTranslations } from "next-intl";
import { cmdPasteIntoLine } from "@ferroscale/metal-core";
import type {
  CommandParseResult,
  CommandSuggestion,
  CommandSuggestionItem,
} from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { useRotatingExample } from "@/hooks/useRotatingExample";
import { CommandGlyph } from "../command-glyph";
import { placeholderExamples } from "../command-constants";

/** 1 row = 22px line + 26px vertical padding = 48px; cap at 4 rows (114px). */
const MIN_TEXTAREA_HEIGHT = 48;
const MAX_TEXTAREA_HEIGHT = 114;

/**
 * Bottom-docked full-width native mobile command bar:
 * - Auto-growing `<textarea rows={1}>` so short commands stay a crisp 1 row,
 *   while long or multi-item lines wrap naturally onto 2–4 visible rows instead
 *   of scrolling out of sight horizontally.
 * - One rounded bar, like a launcher's input; its edge takes the accent while
 *   typing, and there is no inner focus ring.
 * - Pressing Enter commits/dismisses rather than inserting a raw newline.
 */
export function PhoneQueryLine({
  inputRef,
  query,
  setQuery,
  p,
  sug,
  isTyping,
  keyboardOpen,
  onFocusChange,
  onSuggest,
  onClear,
  onAdd,
  actions,
}: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  p: CommandParseResult;
  sug: CommandSuggestion;
  isTyping: boolean;
  /** True when the OS keyboard is physically open (visualViewport shrunk). */
  keyboardOpen: boolean;
  onFocusChange: (focused: boolean) => void;
  onSuggest: (item: CommandSuggestionItem) => void;
  onClear: () => void;
  /**
   * Put the line on the tape. Shown while reading, on its own row under the
   * input so the line keeps the full width, in ink:
   * the answer above is the one terracotta thing on screen, and the button
   * that acts on it should not compete with it. Hidden while typing so the
   * input has the width.
   */
  onAdd: () => void;
  /** The ··· actions menu, beside Add on the row under the input while reading. */
  actions?: React.ReactNode;
}) {
  const locale = useLocale();
  const t = useTranslations("command");
  const placeholderShown = query.trim() === "";
  const placeholderExample = useRotatingExample(
    placeholderExamples(locale),
    placeholderShown,
  );

  const showActions = !isTyping && query.trim() !== "";

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "0px";
    const next = Math.min(Math.max(el.scrollHeight, MIN_TEXTAREA_HEIGHT), MAX_TEXTAREA_HEIGHT);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > MAX_TEXTAREA_HEIGHT ? "auto" : "hidden";
  }, [query, inputRef]);

  return (
    <div
      // Tighter sides while typing, so the field keeps its width for the line.
      className={`flex-shrink-0 pt-2 ${isTyping ? "px-2" : "px-3"}`}
      style={{
        // Sit flush above the OS keyboard when open; clear the home indicator when closed.
        paddingBottom: keyboardOpen ? 6 : "calc(10px + env(safe-area-inset-bottom, 0px))",
      }}
    >
    <div
      data-query-bar=""
      className="fs-pal-card flex flex-col"
      style={{
        minHeight: 50,
        borderRadius: 16,
        background: "var(--surface-raised)",
        borderColor: isTyping ? "var(--accent)" : "var(--border)",
        transition: "border-color var(--motion-fast) ease",
      }}
    >
    {/* The input row has the whole width of the bar: Add and ··· sit on a row
        of their own under it, so a long line never wraps around them. */}
    <div
      data-query-line=""
      className={`flex items-start gap-2 pr-1.5 ${isTyping ? "pl-3" : "pl-3.5"}`}
    >
      <span
        className="flex items-center justify-center font-mono text-[17px] font-bold flex-shrink-0 mt-[14px]"
        style={{ color: "var(--accent)", height: 20 }}
        aria-hidden="true"
      >
        {p.alias ? (
          <CommandGlyph fam={p.alias.fam} alias={p.alias.alias} size={17} />
        ) : (
          "›"
        )}
      </span>

      <textarea
        ref={inputRef}
        rows={1}
        value={query}
        aria-label={t("query.aria")}
        placeholder={t("query.placeholderPhone", { example: placeholderExample })}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
        onFocus={() => onFocusChange(true)}
        onBlur={() => onFocusChange(false)}
        onChange={(e) => {
          // Collapse any stray newline injected by voice/IME into a space.
          setQuery(e.target.value.replace(/\r?\n/g, " "));
        }}
        onPaste={(e) => {
          const next = cmdPasteIntoLine(query, e.clipboardData.getData("text"));
          if (!next) return;
          e.preventDefault();
          setQuery(next);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (p.valid) {
              e.currentTarget.blur();
              return;
            }
            const first = sug.items.find((it) => it.kind !== "save");
            if (first) {
              onSuggest(first);
            } else {
              e.currentTarget.blur();
            }
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        className="fs-bare-input flex-1 min-w-0 bg-transparent border-0 resize-none font-mono text-[16px] leading-[22px] py-[13px] font-medium text-foreground placeholder:text-muted-faint"
        style={{ height: MIN_TEXTAREA_HEIGHT }}
      />

      {query !== "" && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            haptic("tap");
            onClear();
          }}
          aria-label={t("common.clear")}
          className="fs-pal-control w-9 h-9 mt-[6px] flex items-center justify-center font-mono text-[18px] leading-none flex-shrink-0 cursor-pointer text-muted hover:text-foreground active:bg-[var(--surface-inset)] transition-colors"
        >
          ×
        </button>
      )}

    </div>

      {showActions && (
        <div
          data-query-actions=""
          className="flex items-center justify-end gap-2 px-1.5 pt-1.5 pb-1.5"
          style={{ borderTop: "1px solid var(--border-faint)" }}
        >
          {actions}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            haptic("tap");
            onAdd();
          }}
          disabled={!p.valid}
          aria-label={t("aria.addToSession")}
          className="fs-pal-control inline-flex items-center gap-1.5 h-10 px-4 flex-shrink-0 font-semibold text-[15px] whitespace-nowrap cursor-pointer border-0 disabled:cursor-default transition-opacity active:opacity-85"
          style={{
            background: p.valid ? "var(--action)" : "var(--border)",
            color: p.valid ? "var(--action-contrast)" : "var(--muted)",
          }}
        >
          <span className="font-mono text-[17px] leading-none" aria-hidden="true">
            +
          </span>
          {t("phone.add")}
        </button>
        </div>
      )}
    </div>
    </div>
  );
}
