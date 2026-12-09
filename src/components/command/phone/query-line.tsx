"use client";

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

/**
 * Bottom-docked full-width native mobile command bar:
 * - Zero box-inside-box borders and zero inner focus ring (a crisp 3px
 *   terracotta left edge marks active focus).
 * - No DONE or ↵ buttons crammed inside the text field (the OS keyboard
 *   already provides Done/Return, and Reading mode carries + Tape), leaving
 *   ~320px of uninterrupted width for typing real multi-token lines.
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
  inputRef: React.RefObject<HTMLInputElement | null>;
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
  const placeholderExample = useRotatingExample(
    placeholderExamples(locale),
    placeholderShown,
  );

  return (
    <div
      data-query-line=""
      className="flex-shrink-0 flex items-center gap-2.5 pl-3.5 pr-2"
      style={{
        minHeight: 50,
        background: "var(--surface)",
        borderTop: isTyping
          ? "1.5px solid var(--foreground)"
          : "1px solid var(--border-faint)",
        borderLeft: isTyping
          ? "3px solid var(--accent)"
          : "3px solid transparent",
        // Sit flush above the OS keyboard when open; clear the home indicator when closed.
        paddingBottom: keyboardOpen ? 0 : "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <span
        className="flex items-center justify-center font-mono text-[17px] font-bold flex-shrink-0"
        style={{ color: "var(--accent)" }}
        aria-hidden="true"
      >
        {p.alias ? (
          <CommandGlyph fam={p.alias.fam} alias={p.alias.alias} size={17} />
        ) : (
          "›"
        )}
      </span>

      <input
        ref={inputRef}
        type="text"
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
        onChange={(e) => setQuery(e.target.value)}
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
        className="fs-bare-input flex-1 min-w-0 h-[48px] bg-transparent border-0 font-mono text-[16px] font-medium text-foreground placeholder:text-muted-faint"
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
          className="w-9 h-9 flex items-center justify-center font-mono text-[18px] leading-none flex-shrink-0 cursor-pointer text-muted hover:text-foreground active:bg-[var(--surface-inset)] transition-colors"
        >
          ×
        </button>
      )}
    </div>
  );
}
