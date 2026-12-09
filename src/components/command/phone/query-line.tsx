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
 * Bottom-docked native mobile command bar: one real `<input>` so iOS/Android
 * provide native cursor, text selection, paste, and keyboard ergonomics without
 * a custom keypad or chip-surgery hacks.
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
  onLog,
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
  onLog: () => void;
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
      className="flex-shrink-0 px-3 pt-2"
      style={{
        background: "var(--surface)",
        // Flush above the OS keyboard when open; clear the home indicator when closed.
        paddingBottom: keyboardOpen ? 8 : "max(8px, env(safe-area-inset-bottom, 8px))",
      }}
    >
      <div
        data-query-line=""
        className="flex items-center gap-2 h-[48px] px-3 rounded-none"
        style={{
          border: "1.5px solid var(--foreground)",
          background: "var(--background)",
        }}
      >
        <span
          className="flex items-center justify-center font-mono text-base font-bold flex-shrink-0"
          style={{ color: "var(--accent)" }}
          aria-hidden="true"
        >
          {p.alias ? (
            <CommandGlyph fam={p.alias.fam} alias={p.alias.alias} size={18} />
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
                // Commit and dismiss the OS keyboard to reveal full reading view.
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
          className="flex-1 min-w-0 bg-transparent border-0 outline-none font-mono text-[16px] font-medium text-foreground placeholder:text-muted-faint"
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
            className="w-8 h-8 flex items-center justify-center font-mono text-[16px] leading-none flex-shrink-0 cursor-pointer text-muted hover:text-foreground"
          >
            ×
          </button>
        )}

        {isTyping ? (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              haptic("tap");
              inputRef.current?.blur();
            }}
            className="h-8 px-2.5 rounded-none font-mono text-[11px] font-bold uppercase tracking-wider flex-shrink-0 cursor-pointer"
            style={{
              background: "var(--action)",
              color: "var(--action-contrast)",
            }}
          >
            {t("common.done")}
          </button>
        ) : p.valid ? (
          <button
            type="button"
            onClick={() => {
              haptic("tap");
              onLog();
            }}
            aria-label={t("aria.addToSession")}
            className="w-8 h-8 rounded-none font-mono text-[15px] font-bold flex items-center justify-center flex-shrink-0 cursor-pointer"
            style={{
              background: "var(--accent)",
              color: "var(--accent-contrast)",
            }}
          >
            ↵
          </button>
        ) : null}
      </div>
    </div>
  );
}
