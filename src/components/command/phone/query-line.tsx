"use client";

import { useLayoutEffect, useRef } from "react";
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

/** 1 row = 24px line + 26px vertical padding = 50px; cap at 4 rows (122px). */
const MIN_TEXTAREA_HEIGHT = 50;
const MAX_TEXTAREA_HEIGHT = 122;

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
}) {
  const locale = useLocale();
  const t = useTranslations("command");
  const placeholderShown = query.trim() === "";
  const valueAtBlur = useRef("");
  const placeholderExample = useRotatingExample(
    placeholderExamples(locale),
    placeholderShown,
  );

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
      // The bar holds only the input: Add is on the waiting line in today's
      // tape and ··· is on the answer card, so a long line never wraps around
      // buttons.
      className={`flex-shrink-0 pt-2 ${isTyping ? "px-2" : "px-3"}`}
      style={{
        // Sit flush above the OS keyboard when open; clear the home indicator when closed.
        paddingBottom: keyboardOpen ? 6 : "calc(10px + env(safe-area-inset-bottom, 0px))",
      }}
    >
    <div
      data-query-line=""
      className={`fs-pal-card flex items-start gap-3 pr-1.5 ${isTyping ? "pl-4" : "pl-2"}`}
      style={{
        minHeight: 52,
        borderRadius: 22,
        background: "var(--surface-raised)",
        borderColor: isTyping ? "var(--accent)" : "transparent",
        transition: "border-color var(--motion-fast) ease",
      }}
    >
      {/* The profile on an accent tile: the one filled thing on the screen, so
          the eye lands where the next line starts. It steps aside while
          typing, when the field needs the width and the answer card above
          already draws the profile. */}
      {!isTyping && (
      <span
        className="flex items-center justify-center font-mono text-[19px] font-bold flex-shrink-0 mt-[7px]"
        style={{
          width: 36,
          height: 36,
          borderRadius: 14,
          background: "var(--accent)",
          color: "var(--accent-contrast)",
        }}
        aria-hidden="true"
      >
        {p.alias ? (
          <CommandGlyph fam={p.alias.fam} alias={p.alias.alias} size={19} />
        ) : (
          "›"
        )}
      </span>
      )}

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
        onFocus={(e) => {
          onFocusChange(true);
          // A line that arrived while the bar was closed (a tape row, a part,
          // a share link) opens with the caret at its end, where the next
          // token goes, not wherever the tap landed in it.
          if (e.currentTarget.value !== valueAtBlur.current) {
            const el = e.currentTarget;
            requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length));
          }
        }}
        onBlur={(e) => {
          valueAtBlur.current = e.currentTarget.value;
          onFocusChange(false);
        }}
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
        className="fs-bare-input flex-1 min-w-0 bg-transparent border-0 resize-none font-mono text-[17px] leading-[24px] py-[13px] font-medium text-foreground placeholder:text-muted-faint"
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
          className="fs-pal-control w-10 h-10 mt-[5px] flex items-center justify-center font-mono text-[18px] leading-none flex-shrink-0 cursor-pointer text-muted hover:text-foreground active:bg-[var(--surface-inset)] transition-colors"
        >
          ×
        </button>
      )}

    </div>
    </div>
  );
}
