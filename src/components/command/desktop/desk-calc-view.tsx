"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  COMMAND_GRADES,
  cmdAppendLineItem,
  cmdParse,
  cmdClassifyToken,
  cmdPasteIntoLine,
  findAliasByPrefix,
} from "@ferroscale/metal-core";
import {
  fsKgm,
  fsLength,
  fsMoney,
  fsWeight,
  fsWeightUnit,
  getMaterialGradeById,
} from "@ferroscale/metal-core";
import { useCountUp, markExternalValueChange } from "@/hooks/useCountUp";
import type { CommandLine, CommandParseResult } from "@ferroscale/metal-core";
import { BreakdownLedger } from "../breakdown-ledger";
import { CommandGlyph } from "../command-glyph";
import { CURRENCIES, EXAMPLE_QUERY, KIND_BG, UNIT_OPTIONS, placeholderExamples } from "../command-constants";
import {
  applyIssueSuggestion,
  computeGhost,
  formatAvailability,
  formatStockSources,
  formatCommandHint,
  formatCommandIssue,
  issueForToken,
  formatCommandParseName,
  formatCommandSuggestionLabel,
} from "../command-copy";
import { GhostField } from "../ghost-field";
import { resolveCommandKey } from "../command-keys";
import { CommandKeyHints } from "../command-key-hints";
import { groupedSuggestions } from "../suggestion-groups";
import type { CommandDesktopProps } from "./desktop-props";
import { CloseIcon, DeskIcon, DeskTokenChip } from "./desk-atoms";
import { AvailabilityBadge, PricingBadge, StockBadge, TargetBadge, InlineIssue } from "../command-atoms";
import { commandTargetNote } from "../target-note";
import { massBand } from "../mass-band";
import { ProfileDiscoveryTiles } from "../profile-discovery-tiles";
import { SaveControl } from "../save-control";
import { DESK_PRIMARY, DESK_QUIET } from "../phone/soft";
import { SteelBars, SteelTile } from "../steel-bar";
import { useRotatingExample } from "@/hooks/useRotatingExample";
import {
  editLineToken,
  lineChipPrefix,
  lineChips,
  lineExpandedIndex,
  pullLastChip,
  removeLineItem,
  removeLineToken,
  replaceLineToken,
} from "../line-edit";
import { commandStageProgress } from "../command-nudge";
import { InlineTokenEditor } from "../inline-token-editor";
import { CompareDock } from "../compare-dock";
import { YourLines } from "../your-lines";
import { massTolerancePercentStore } from "@/lib/settings-stores";
import { useExpandedItem } from "../use-expanded-item";

type DeskCalcViewProps = CommandDesktopProps & {
  inputRef: React.RefObject<HTMLInputElement | null>;
};

const QUICK_GRADE_IDS = [
  "steel-s235jr",
  "steel-s355jr",
  "stainless-304",
  "stainless-316",
  "al-6060",
  "al-6082",
] as const;

export function DeskCalcView({
  compact,
  query,
  setQuery,
  p,
  line,
  sug,
  sym,
  mode,
  onSetMode,
  rateIsUserSupplied,
  parserSettings,
  shared,
  onUpdateShared,
  defaultUnit,
  onSetDefaultUnit,
  sessionTape,
  history,
  historyTimes,
  historyCounts,
  onRemoveTapeEntry,
  onClearTape,
  onClearHistory,
  onSaveSessionAsProject,
  onSave,
  onPrimarySave,
  onOpenDestinations,
  currentProjectName,
  currentSaved,
  onOpenHelp,
  onLogSession,
  onCopySummary,
  onCopyAnswer,
  onShareLink,
  onNew,
  onSuggest,
  onCompareCurrent,
  compare,
  inputRef,
}: DeskCalcViewProps) {
  const locale = useLocale();
  const t = useTranslations("command");
  const isW = mode === "weight";
  const targetNote = commandTargetNote(p);
  // What every untyped line already assumes, stated once in the header rather
  // than repeated as a badge on each result: currency, length unit, grade.
  const settingsSummary = [
    shared.currency,
    defaultUnit,
    getMaterialGradeById(shared.defaultGradeId)?.label ?? null,
  ]
    .filter(Boolean)
    .join(" · ");
  const firstSuggestionRef = useRef<HTMLButtonElement | null>(null);
  // ↑/↓ recall through the whole history; draft holds the in-progress query so
  // ↓ past the newest entry restores it.
  const historyIdxRef = useRef(-1);
  const draftRef = useRef("");

  // Chips are grouped per `+`-joined item; the trailing piece (no whitespace
  // after it) is still being typed and lives in the real input.
  const chips = useMemo(() => lineChips(query), [query]);
  const partial = chips.partial;
  const chipCount = chips.groups.reduce((n, group) => n + group.tokens.length, 0);
  const chipPrefix = useMemo(() => lineChipPrefix(query), [query]);
  const placeholderShown = chipCount === 0 && !partial;
  const placeholderExample = useRotatingExample(placeholderExamples(locale), placeholderShown);
  // Faint completion after the caret (profile letters / recent-query prefix).
  const ghost = useMemo(() => computeGhost(partial, sug), [partial, sug]);
  // Which `+` item the glance row and the breakdown describe. Picked from
  // the assembly list in the right rail, not repeated under the hero.
  const [picked, setPicked] = useState(line.activeIndex);
  const [pickedSeed, setPickedSeed] = useState(line.raw);
  if (pickedSeed !== line.raw) {
    setPickedSeed(line.raw);
    setPicked(line.activeIndex);
  }
  const pickedValid = line.multi && !!line.items[picked]?.parse.valid;
  const focusParse: CommandParseResult = pickedValid ? line.items[picked].parse : p;
  const focusIndex = pickedValid ? picked : line.activeIndex;
  // ⌘↵ pins what the breakdown shows: on an assembly, the item picked.
  const pinFocus = () => {
    if (focusParse.calc) compare.onPin(focusParse.calc);
    else onCompareCurrent();
  };
  const leadAlias =
    focusParse.alias ?? (partial ? findAliasByPrefix(partial.toLowerCase()) : null);

  const focusInputAtEnd = useCallback(() => {
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }, [inputRef]);

  const massTolerancePercent = useSyncExternalStore(
    massTolerancePercentStore.subscribe,
    massTolerancePercentStore.getSnapshot,
    massTolerancePercentStore.getServerSnapshot,
  );

  const [moreOpen, setMoreOpen] = useState(false);
  const [defaultsOpen, setDefaultsOpen] = useState(false);
  /** The tape shows today's session, or every logged line by day. */
  const [showHistory, setShowHistory] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const defaultsMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const handleDown = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      setMoreOpen(false);
      focusInputAtEnd();
    };
    window.addEventListener("mousedown", handleDown);
    // Capture, so Esc closes the menu and never reaches the bar, where it
    // would clear the line.
    window.addEventListener("keydown", handleKey, true);
    // Land on the first action, so ⌘J then ↓/↵ works without the mouse.
    const raf = requestAnimationFrame(() => {
      moreMenuRef.current?.querySelector<HTMLButtonElement>("[data-palette-action]")?.focus();
    });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("keydown", handleKey, true);
    };
  }, [moreOpen, focusInputAtEnd]);

  function runPaletteAction(id: "tape" | "compare" | "item" | "share" | "new") {
    setMoreOpen(false);
    if (id === "tape") onLogSession();
    else if (id === "compare") pinFocus();
    else if (id === "share") onShareLink();
    else if (id === "new") onNew();
    else {
      setQuery((q) => cmdAppendLineItem(q));
      focusInputAtEnd();
    }
  }

  // ⌘J (Ctrl+J) opens the actions for the finished line. ⌘K stays
  // "new calculation", which people and the tests already rely on.
  const lineValid = p.valid;
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      if (e.key.toLowerCase() !== "j") return;
      e.preventDefault();
      if (!lineValid) return;
      setMoreOpen((v) => !v);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lineValid]);

  useEffect(() => {
    if (!defaultsOpen) return;
    const handleDown = (e: MouseEvent) => {
      if (defaultsMenuRef.current && !defaultsMenuRef.current.contains(e.target as Node)) {
        setDefaultsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDefaultsOpen(false);
    };
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("keydown", handleKey);
    };
  }, [defaultsOpen]);

  /**
   * Same rule as the phone: only the item being typed is spelled out as
   * chips. Finished `+` items collapse to one grey chip so "+ another item"
   * does not flood the bar. Tap a grey chip to open that item.
   */
  const { expandedItem, setExpandedItem, lockExpanded } = useExpandedItem(query);
  const expandedIndex = lineExpandedIndex(chips.groups, expandedItem);

  const keepExpanded = (item: number, next: string) => {
    lockExpanded(item, next);
    setQuery(next);
    focusInputAtEnd();
  };
  const removeTokenAt = (item: number, idx: number) => {
    keepExpanded(item, removeLineToken(query, item, idx));
  };
  // A token of the last item goes back under the caret. An earlier item has
  // no caret to give it, so its token is edited where it stands.
  const [editing, setEditing] = useState<{ item: number; idx: number; tok: string } | null>(null);
  const editTokenAt = (item: number, idx: number) => {
    if (item < chips.groups.length - 1) {
      setEditing({ item, idx, tok: chips.groups[item].tokens[idx] });
      return;
    }
    keepExpanded(item, editLineToken(query, item, idx));
  };
  const commitEdit = (item: number, idx: number, next: string) => {
    setEditing(null);
    keepExpanded(
      item,
      next === "" ? removeLineToken(query, item, idx) : replaceLineToken(query, item, idx, next),
    );
  };
  const removeItem = (item: number) => {
    setEditing(null);
    setExpandedItem(null);
    setQuery(removeLineItem(query, item));
    focusInputAtEnd();
  };
  const collapsedItemLabel = (group: (typeof chips.groups)[number]) =>
    line.items[group.item]?.parse.name ||
    group.tokens[0] ||
    partial ||
    String(group.item + 1);

  // Hero metric counts up when the query settles (see useCountUp). Weight
  // always counts up in exact kilograms (no tonne conversion).
  // A multi-item line's hero is the line, not the item under the caret — the
  // sum is the number the user came for.
  const heroTarget = line.multi
    ? (isW ? line.totalKg : line.totalAmount) ?? null
    : (isW ? p.totalKg : p.totalAmount) ?? null;
  const heroAnim = useCountUp(heroTarget, isW ? "w-kg" : "price");
  // The steel beside the figure: every finished item of the line.
  const drawnInputs = useMemo(
    () => line.items.flatMap((item) => (item.parse.valid && item.parse.calc ? [item.parse.calc.input] : [])),
    [line.items],
  );
  // The band belongs to the weight, so it only shows when weight is the hero.
  const band = isW ? massBand(heroTarget, massTolerancePercent) : null;
  const heroVal =
    heroAnim == null
      ? "—"
      : heroAnim.toLocaleString("en-US", {
          minimumFractionDigits: isW ? 0 : 2,
          maximumFractionDigits: 2,
        });

  const secondaryMetricVal = useMemo(() => {
    const kg = line.multi ? line.totalKg : p.totalKg;
    const amt = line.multi ? line.totalAmount : p.totalAmount;
    if (isW) {
      return amt != null ? `${sym} ${fsMoney(amt)}` : null;
    }
    return kg != null ? `${fsWeight(kg)} ${fsWeightUnit()}` : null;
  }, [isW, line.multi, line.totalAmount, line.totalKg, p.totalAmount, p.totalKg, sym]);

  const stageProgress = commandStageProgress(p);
  const quickGrades = useMemo(
    () =>
      QUICK_GRADE_IDS.map((id) => COMMAND_GRADES.find((g) => g.id === id)).filter(
        (g): g is (typeof COMMAND_GRADES)[number] => Boolean(g),
      ),
    [],
  );

  // Parse every tape line — the Σ footer is a promise about the whole session,
  // so it must never silently cover only what happens to be on screen.
  const validTape = useMemo(
    () =>
      sessionTape
        .map((q) => ({ q, rp: cmdParse(q, parserSettings) }))
        .filter(
          (x) => x.rp.valid && x.rp.totalKg != null && x.rp.totalAmount != null,
        ),
    [sessionTape, parserSettings],
  );
  // The list itself shows only the newest few; totals stay whole-tape.
  const tapeRows = useMemo(() => validTape.slice(0, 6), [validTape]);
  const sumKg = validTape.reduce((s, x) => s + (x.rp.totalKg ?? 0), 0);
  const sumAmount = validTape.reduce((s, x) => s + (x.rp.totalAmount ?? 0), 0);

  // Docked suggestion strip — lives right beneath the full-width command bar
  // inside the unified Command Deck whenever the bar is active.
  const suggestionStrip = query.trim() !== "" && (
    <div className="mt-2.5 px-1">
      <div className="flex items-center gap-3 flex-wrap mb-1.5">
        <h2 className="m-0 text-[14px] font-medium text-muted">
          {formatCommandHint(t, sug.hint)}
        </h2>
        <span className="ml-auto">
          <CommandKeyHints
            valid={p.valid}
            hasGhost={!!ghost}
            suggestionCount={sug.items.length}
            historyLength={history.length}
            onOpenHelp={onOpenHelp}
          />
        </span>
      </div>
      <div data-suggestion-strip="" className="flex gap-x-[7px] gap-y-1.5 flex-wrap items-center">
        {groupedSuggestions(sug.items).map((group) => (
          <div key={group.group ?? "all"} className="flex items-center gap-[7px] flex-wrap">
            {group.group && (
              <span
                className="text-[14px] text-muted"
              >
                {t(`suggest.group.${group.group}`)}
              </span>
            )}
            {group.items.map(({ item: it, index: i }) => (
              <button
                key={i}
                ref={i === 0 ? firstSuggestionRef : undefined}
                type="button"
                // Chips stay out of the Tab order — keep typing flow unbroken.
                // ArrowDown from the input opens this list explicitly.
                tabIndex={-1}
                onClick={() => {
                  onSuggest(it);
                  focusInputAtEnd();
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
                      focusInputAtEnd();
                    }
                    return;
                  }
                  if (e.key === "ArrowUp" || e.key === "Escape") {
                    e.preventDefault();
                    focusInputAtEnd();
                  }
                }}
                className={`fs-pop flex min-h-10 items-center gap-2 rounded-full border-0 cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 focus:ring-offset-[var(--background)] ${
                  it.kind === "save" ? "" : "hover:bg-[var(--surface-inset)]"
                }`}
                style={{
                  padding: it.sub ? "4px 16px" : "7px 16px",
                  background: it.kind === "save" ? "var(--action)" : "var(--surface-raised)",
                  color: it.kind === "save" ? "var(--action-contrast)" : "var(--foreground)",
                }}
              >
                {it.fam && (
                  <span className="flex" style={{ color: "var(--foreground-secondary)" }}>
                    <CommandGlyph
                      fam={it.fam}
                      alias={it.kind === "profile" ? it.ins : focusParse.alias?.alias}
                      size={16}
                    />
                  </span>
                )}
                <span className="flex flex-col items-start" style={{ lineHeight: 1.15 }}>
                  <span
                    className={`text-[15px] font-medium ${
                      it.kind === "size" || it.kind === "length" || it.kind === "qty"
                        ? "font-mono"
                        : ""
                    }`}
                  >
                    {formatCommandSuggestionLabel(t, it)}
                  </span>
                  {it.sub && (
                    <span className="text-[13px] text-muted">{it.sub}</span>
                  )}
                </span>
                {/* The ⌥-digit that picks this chip, so the shortcut is
                    learnable by looking rather than by being told. */}
                {i < 9 && it.kind !== "save" && (
                  <span
                    className="font-mono text-[13px]"
                    style={{ color: "var(--muted-faint)" }}
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const discoveryTiles = query.trim() === "" && (
    <div className={compact ? "mt-2" : "flex-shrink-0"}>
      <ProfileDiscoveryTiles
        onSelectProfile={(prefix) => {
          setQuery(prefix);
          focusInputAtEnd();
        }}
        onTryDemo={() => {
          setQuery(EXAMPLE_QUERY);
          focusInputAtEnd();
        }}
        compact={compact}
      />
    </div>
  );

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      {/* The calculator opens straight on the unified Command Deck rather than
          spending 42px on a title bar; keep an accessible h1 for the page outline. */}
      <h1 className="sr-only">{t("nav.calculator")}</h1>

      {/* ───────── unified command deck — full width ───────── */}
      <div
        data-command-deck=""
        className="flex-shrink-0"
      >
        {/* A quiet edge, not an accent glow: the accent is kept for the
            section's own tile and for the answer a few centimetres below. */}
        {/* A div, not a label: a label with no `for` labels its first
            labelable descendant, which is the first chip — so a click on the
            bar's empty space used to edit that chip. */}
        <div
          onMouseDown={(e) => {
            if ((e.target as HTMLElement).closest("button, input, [data-defaults-popover]")) return;
            e.preventDefault();
            focusInputAtEnd();
          }}
          className="relative flex min-h-[68px] flex-wrap items-center gap-2 rounded-[26px] py-2.5 pr-2.5 pl-2.5 cursor-text"
          style={{ border: "1px solid var(--border)", background: "var(--surface-raised)" }}
        >
          {/* Quiet 2px stage-progress rail along the bottom edge of the command bar */}
          {stageProgress > 0 && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-7 bottom-[-1px] h-[2px]">
              <span
                className="block h-full rounded-full transition-[width] duration-150"
                style={{ width: `${(stageProgress / 4) * 100}%`, background: "var(--accent)" }}
              />
            </span>
          )}
          <span
            className="mr-1 flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-[17px] text-[22px] font-semibold"
            style={{ background: "var(--accent)", color: "var(--accent-contrast)" }}
            aria-hidden="true"
          >
            {leadAlias ? (
              <CommandGlyph fam={leadAlias.fam} alias={leadAlias.alias} size={24} />
            ) : (
              "›"
            )}
          </span>
          {chips.groups.map((group) => (
            <Fragment key={group.item}>
              {group.item > 0 &&
                (group.item === chips.groups.length - 1 && group.tokens.length === 0 && !partial ? (
                  // A `+` nothing has been typed after yet: say how to take it back.
                  <button
                    type="button"
                    onClick={() => removeItem(group.item)}
                    aria-label={t("query.removeEmptyItem")}
                    title={t("query.removeEmptyItem")}
                    className="inline-flex items-center gap-1 font-mono text-[17px] font-bold px-1 cursor-pointer hover:text-foreground"
                    style={{ color: "var(--muted-faint)" }}
                  >
                    +<span className="text-[12px]">×</span>
                  </button>
                ) : (
                  <span
                    className="font-mono text-[17px] font-bold px-0.5"
                    style={{ color: "var(--muted-faint)" }}
                    aria-hidden="true"
                  >
                    +
                  </span>
                ))}
              {group.item === expandedIndex ? (
                group.tokens.map((tok, i) =>
                  editing && editing.item === group.item && editing.idx === i && editing.tok === tok ? (
                    <InlineTokenEditor
                      key={`edit-${tok}-${i}`}
                      tok={tok}
                      kindClass={tokenClass(tok)}
                      onCommit={(next) => commitEdit(group.item, i, next)}
                      onCancel={() => {
                        setEditing(null);
                        focusInputAtEnd();
                      }}
                      className="h-11 rounded-[14px] px-3.5 text-[18px]"
                    />
                  ) : (
                  <DeskTokenChip
                    key={`${tok}-${i}`}
                    tok={tok}
                    kindClass={tokenClass(tok)}
                    shadowed={line.items[group.item]?.parse.shadowedTokenIndexes.includes(i)}
                    note={(() => {
                      const issue = issueForToken(line.items[group.item]?.parse.issues ?? [], tok);
                      return issue ? formatCommandIssue(t, issue) : null;
                    })()}
                    onEdit={() => editTokenAt(group.item, i)}
                    onRemove={() => removeTokenAt(group.item, i)}
                  />
                  ),
                )
              ) : group.tokens.length === 0 ? null : (
                <span
                  className="inline-flex h-11 flex-shrink-0 items-stretch overflow-hidden rounded-[14px] font-mono text-[16px] font-medium whitespace-nowrap"
                  style={{ background: "var(--surface-inset)", color: "var(--foreground-secondary)" }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedItem(group.item)}
                    aria-label={t("query.expandItem", {
                      index: group.item + 1,
                      name: collapsedItemLabel(group),
                    })}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ padding: "0 4px 0 12px" }}
                  >
                    <span className="text-[13px] text-muted-faint">{group.item + 1}</span>
                    {collapsedItemLabel(group)}
                    <span className="text-[13px] text-muted-faint">▸</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(group.item)}
                    aria-label={t("query.removeItem", {
                      index: group.item + 1,
                      name: collapsedItemLabel(group),
                    })}
                    className="flex items-center justify-center w-6 text-[14px] leading-none cursor-pointer hover:bg-[rgba(0,0,0,0.08)] dark:hover:bg-[rgba(255,255,255,0.12)]"
                  >
                    ×
                  </button>
                </span>
              )}
            </Fragment>
          ))}
          <GhostField
            ref={inputRef}
            type="text"
            onPaste={(e) => {
              // A cut list pasted from a sheet or an email is one part per row
              // — which is one item per row here, so it becomes the line the
              // user would have typed instead of an unparseable blob.
              // Appended, not substituted: throwing away a line the user
              // had already typed would be a destructive edit with no undo.
              const next = cmdPasteIntoLine(query, e.clipboardData.getData("text"));
              if (!next) return;
              e.preventDefault();
              setQuery(next);
              focusInputAtEnd();
            }}
            ghost={ghost}
            value={partial}
            onChange={(e) => {
              historyIdxRef.current = -1;
              setQuery(chipPrefix + e.target.value);
            }}
            onKeyDown={(e) => {
              const action = resolveCommandKey({
                key: e.key,
                code: e.code,
                metaKey: e.metaKey,
                ctrlKey: e.ctrlKey,
                altKey: e.altKey,
                shiftKey: e.shiftKey,
                partial,
                hasGhost: !!ghost,
                valid: p.valid,
                caretAtEnd:
                  e.currentTarget.selectionStart === e.currentTarget.value.length,
                caretAtStart: e.currentTarget.selectionStart === 0,
                caretCollapsed:
                  e.currentTarget.selectionStart === e.currentTarget.selectionEnd,
                suggestionCount: sug.items.length,
                chipCount,
                historyLength: history.length,
                browsingHistory: historyIdxRef.current >= 0,
              });
              if (!action) return;
              e.preventDefault();
              switch (action.type) {
                case "advance": {
                  // One rule: take what's pending, else log the finished line.
                  const pending = sug.items.find((it) => it.kind !== "save");
                  if (!p.valid && pending) {
                    onSuggest(pending);
                  } else if (p.valid) {
                    onLogSession();
                  }
                  return;
                }
                case "acceptGhost":
                  onSuggest(sug.items[0]);
                  return;
                case "insertSuggestion":
                  onSuggest(sug.items[action.index]);
                  focusInputAtEnd();
                  return;
                case "save":
                  onSave();
                  return;
                case "compare":
                  pinFocus();
                  return;
                case "help":
                  onOpenHelp();
                  return;
                case "clear":
                  onNew();
                  return;
                case "historyPrev": {
                  if (historyIdxRef.current === -1) draftRef.current = query;
                  historyIdxRef.current = Math.min(
                    historyIdxRef.current + 1,
                    history.length - 1,
                  );
                  setQuery(history[historyIdxRef.current] + " ");
                  markExternalValueChange();
                  focusInputAtEnd();
                  return;
                }
                case "historyNext": {
                  const nextIdx = historyIdxRef.current - 1;
                  historyIdxRef.current = nextIdx;
                  setQuery(nextIdx < 0 ? draftRef.current : history[nextIdx] + " ");
                  markExternalValueChange();
                  focusInputAtEnd();
                  return;
                }
                case "focusChips":
                  firstSuggestionRef.current?.focus();
                  return;
                case "editLastChip":
                  setQuery(pullLastChip(query));
                  focusInputAtEnd();
                  return;
              }
            }}
            autoFocus
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholderShown ? t("query.placeholderExample", { example: placeholderExample }) : ""}
            aria-label={t("query.aria")}
            wrapperClassName="flex-1 min-w-[120px]"
            inputClassName="fs-bare-input bg-transparent font-mono text-[18px] font-medium text-foreground placeholder:text-muted-faint"
            mirrorClassName="font-mono text-[18px] font-medium"
            // The command-line box carries the permanent accent glow; the
            // global :focus-visible ring on the inner input is just noise.
            style={{ outline: "none" }}
          />
          <div className="ml-auto flex items-center gap-1.5 flex-shrink-0">
            {query !== "" && (
              <button
                type="button"
                onClick={onNew}
                className="h-11 cursor-pointer rounded-2xl border-0 bg-transparent px-3 text-[15px] font-medium text-muted hover:text-foreground"
              >
                <span className="fs-calm">{t("common.clear")}</span>
              </button>
            )}

            {/* Quick defaults popover — currency, default length unit, default grade */}
            <div ref={defaultsMenuRef} className="relative" data-defaults-popover="">
              <button
                type="button"
                onClick={() => setDefaultsOpen((v) => !v)}
                aria-expanded={defaultsOpen}
                aria-haspopup="dialog"
                aria-label={t("desktop.defaultsAria")}
                title={t("desktop.defaultsAria")}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl border-0 px-4 text-[15px] font-medium whitespace-nowrap text-foreground-secondary hover:text-foreground"
                style={{ background: defaultsOpen ? "var(--border)" : "var(--surface-inset)" }}
              >
                <span>{settingsSummary}</span>
                <span aria-hidden="true" className="text-[13px] text-muted">▾</span>
              </button>
              {defaultsOpen && (
                <div
                  role="dialog"
                  aria-label={t("desktop.defaultsAria")}
                  className="fs-pal-card absolute right-0 top-full z-30 mt-2 flex w-[340px] flex-col gap-3.5 p-4"
                  style={{ borderRadius: 24, boxShadow: MENU_SHADOW }}
                >
                  <div>
                    <div className="mb-1.5 text-[14px] text-muted">
                      {t("desktop.defaultsCurrency")}
                    </div>
                    <div className="fs-seg">
                      {CURRENCIES.map((cur) => {
                        const active = shared.currency === cur;
                        return (
                          <button
                            key={cur}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onUpdateShared({ currency: cur })}
                            style={{ padding: "0 6px" }}
                          >
                            {cur}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 text-[14px] text-muted">
                      {t("desktop.defaultsUnit")}
                    </div>
                    <div className="fs-seg">
                      {UNIT_OPTIONS.map((unit) => {
                        const active = defaultUnit === unit;
                        return (
                          <button
                            key={unit}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onSetDefaultUnit(unit)}
                            style={{ padding: "0 6px" }}
                          >
                            {unit}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <div className="mb-1.5 text-[14px] text-muted">
                      {t("desktop.defaultsGrade")}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {quickGrades.map((grade) => {
                        const active = shared.defaultGradeId === grade.id;
                        return (
                          <button
                            key={grade.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onUpdateShared({ defaultGradeId: grade.id })}
                            className="fs-pill"
                            style={{ height: 36 }}
                          >
                            {grade.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {p.valid && (
              <button
                type="button"
                onClick={() => {
                  onLogSession();
                  focusInputAtEnd();
                }}
                title={t("aria.addToSession")}
                aria-label={t("aria.addToSession")}
                className={DESK_PRIMARY}
              >
                {t("common.add")}
                <span aria-hidden="true">↵</span>
              </button>
            )}
          </div>
        </div>

        {/* Docked suggestion strip directly below the command bar (full width) */}
        {suggestionStrip}
      </div>

      {/* ───────── dashboard grid ─────────
          Three cards on the ground: the answer, the session under it, and
          the breakdown beside both. */}
      <div
        className={`flex min-h-0 flex-1 gap-3 ${compact ? "flex-col overflow-y-auto" : ""}`}
      >
        <div
          className={`relative flex min-w-0 flex-col gap-3 ${compact ? "flex-shrink-0" : "min-h-0"} ${
            // The empty screen's shapes can be taller than a laptop's window.
            !compact && query.trim() === "" ? "overflow-y-auto" : ""
          }`}
          style={compact ? undefined : { flex: ANSWER_FLEX, minWidth: ANSWER_MIN }}
        >
          {discoveryTiles}

          {/* THE ANSWER: the figure beside the bar it weighs. Tapping the paired
              secondary readout swaps weight and price. */}
          {query.trim() !== "" && (
          <div
            data-palette-answer=""
            className="flex-shrink-0 flex flex-col fs-pal-card"
            style={{ overflow: "visible" }}
          >
            <div className="px-5 pt-5 pb-3">
              {/* The section, and whether the line has an answer yet */}
              <div className="flex items-baseline justify-between gap-3 mb-2">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <h2 className="fs-title m-0 text-[26px] leading-8 text-foreground truncate">
                    {line.multi
                      ? t("result.assembly", { count: line.items.length })
                      : formatCommandParseName(t, p) ?? p.name ?? "—"}
                  </h2>
                  {!line.multi && p.gradeLabel && (
                    <span className="font-mono text-[15px] text-muted whitespace-nowrap flex-shrink-0">
                      {p.gradeLabel}
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-[6px] flex-shrink-0">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: p.valid ? "var(--accent)" : "var(--muted-faint)" }}
                  />
                  <span
                    className="fs-calm text-[15px] font-medium"
                    style={{
                      color: p.valid ? "var(--accent-text)" : "var(--muted-faint)",
                    }}
                  >
                    {p.valid ? t("status.live") : t("status.waiting")}
                  </span>
                </span>
              </div>

              {/* The figure, and the steel itself beside it */}
              <div className="flex min-h-[112px] items-end justify-between gap-4">
                <button
                  type="button"
                  onClick={onCopyAnswer}
                  disabled={!p.valid}
                  title={p.valid ? t("aria.clickToCopy") : undefined}
                  aria-label={p.valid ? `${heroVal} — ${t("aria.clickToCopy")}` : undefined}
                  className="flex flex-shrink-0 items-baseline gap-2 p-0 pb-1 m-0 bg-transparent border-0 text-left"
                  style={{ cursor: p.valid ? "copy" : "default", color: "inherit" }}
                >
                  {!isW && p.totalAmount != null && (
                    <span
                      className="font-mono leading-none"
                      style={{ fontSize: 30, fontWeight: 500, color: "var(--muted)" }}
                    >
                      {sym}
                    </span>
                  )}
                  <span
                    className="font-mono fs-display-num"
                    style={{
                      fontSize: compact ? "clamp(46px, 10vw, 68px)" : "clamp(46px, 4.8vw, 80px)",
                      fontWeight: 600,
                      lineHeight: 0.88,
                      letterSpacing: "-0.03em",
                      color: heroVal === "—" ? "var(--muted-faint)" : "var(--accent)",
                    }}
                  >
                    {heroVal}
                  </span>
                  {isW && p.totalKg != null && (
                    <span
                      className="font-mono text-[24px] font-medium text-muted"
                    >
                      {fsWeightUnit()}
                    </span>
                  )}
                </button>

                {drawnInputs.length > 0 && (
                  <span className="flex min-w-0 flex-1 justify-end">
                    <SteelBars inputs={drawnInputs} width={210} height={112} align="end" className="max-w-full !flex-shrink min-w-0" />
                  </span>
                )}
              </div>

              <div className="mt-3 flex min-h-[28px] flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-mono text-[15px] text-foreground-secondary">
                  {band && `${band.percentLabel} · ${band.rangeLabel}`}
                </span>
                {p.valid && secondaryMetricVal && (
                  <button
                    type="button"
                    onClick={() => onSetMode(isW ? "price" : "weight")}
                    aria-label={t("preview.swapMetric", {
                      metric: (isW ? t("settings.price") : t("settings.weight")).toLowerCase(),
                    })}
                    title={t("preview.swapMetric", {
                      metric: (isW ? t("settings.price") : t("settings.weight")).toLowerCase(),
                    })}
                    className="inline-flex cursor-pointer items-baseline gap-2 rounded-md border-0 bg-transparent p-0 text-foreground hover:text-[var(--accent-text)]"
                  >
                    <span className="font-mono text-[20px] font-semibold whitespace-nowrap">{secondaryMetricVal}</span>
                    <span aria-hidden="true" className="text-[16px] text-muted">
                      ⇄
                    </span>
                  </button>
                )}
              </div>

              {/* Descriptive equation / issue / hint line */}
              <div className="mt-1.5 min-h-[22px]">
                {line.multi ? (
                  <span className="font-mono text-[15px] text-muted">
                    {t("result.assembly", { count: line.items.length })}
                  </span>
                ) : p.valid && p.kgm != null ? (
                  <span className="font-mono text-[15px] text-muted flex items-center gap-1.5 flex-wrap">
                    <span>
                      <span className="text-foreground-secondary">{fsKgm(p.kgm)}</span> kg/m ×{" "}
                      <span className="text-foreground-secondary">{fsLength(p.lengthM ?? 0)}</span> m ×{" "}
                      <span className="text-foreground-secondary">{p.realQty}</span>
                      {p.gradeLabel ? ` · ${p.gradeLabel}` : ""}
                      {!rateIsUserSupplied
                        ? ` · @ ${fsMoney(p.pricing.unitPrice)}/${p.pricing.priceUnit} ${t("result.defaultRate")}`
                        : ""}
                    </span>
                    {p.issues.length > 0 && (
                      <InlineIssue
                        text={formatCommandIssue(t, p.issues[0])}
                        suggestionLabel={
                          p.issues[0].suggestion
                            ? t("issues.didYouMean", { suggestion: p.issues[0].suggestion })
                            : null
                        }
                        onApply={() => {
                          setQuery(
                            applyIssueSuggestion(query, p.issues[0].token, p.issues[0].suggestion!),
                          );
                          focusInputAtEnd();
                        }}
                      />
                    )}
                    {p.availability && (
                      <AvailabilityBadge>
                        {formatAvailability(t, p.availability, p.gradeLabel).badge}
                      </AvailabilityBadge>
                    )}
                    {p.stock && (
                      <StockBadge title={t("stock.detail", { sources: formatStockSources(t, p.stock.sources) })}>
                        {t("stock.badge")}
                      </StockBadge>
                    )}
                    {targetNote && (
                      <TargetBadge>
                        {t(
                          `target.${targetNote.solvedFor === "qty" ? "solvedQty" : "solvedLength"}`,
                          { target: targetNote.target },
                        )}
                        {targetNote.over ? ` · ${t("target.over", { over: targetNote.over })}` : ""}
                      </TargetBadge>
                    )}
                    {!isW && p.pricing.wastePercent > 0 && (
                      <PricingBadge>
                        {t("pricingBadge.waste", { percent: p.pricing.wastePercent })}
                      </PricingBadge>
                    )}
                    {!isW && p.pricing.includeVat && (
                      <PricingBadge>
                        {t("pricingBadge.vat", { percent: p.pricing.vatPercent })}
                      </PricingBadge>
                    )}
                  </span>
                ) : p.issues.length > 0 ? (
                  <span
                    className="fs-drop font-mono text-[15px] flex items-center gap-2 flex-wrap"
                    style={{ color: "var(--amber-text)" }}
                    role="status"
                  >
                    <span>{formatCommandIssue(t, p.issues[0])}</span>
                    {p.issues[0].suggestion && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery(
                            applyIssueSuggestion(query, p.issues[0].token, p.issues[0].suggestion!),
                          );
                          focusInputAtEnd();
                        }}
                        className="rounded-none font-bold cursor-pointer"
                        style={{
                          padding: "2px 9px",
                          background: "var(--accent-surface)",
                          color: "var(--accent-text)",
                          border: "1px solid var(--accent-border)",
                        }}
                      >
                        {t("issues.didYouMean", { suggestion: p.issues[0].suggestion })}
                      </button>
                    )}
                  </span>
                ) : (
                  <span className="font-mono text-[15px] text-muted-faint">
                    {p.alias
                      ? p.hasSize
                        ? t("hint.addLength")
                        : t("hint.addSize")
                      : t("hint.startProfile")}
                  </span>
                )}
              </div>
            </div>

            {/* The kg/m · per piece · total run strip and the −/+ steppers
                were here. The equation line above already reads kg/m × m × n,
                each of those is a chip in the bar that edits in place, and the
                breakdown beside has the rest, so the answer card says it once,
                like the phone's. */}
            {/* ACTION STRIP — the two everyday actions, then every action
                in one palette list (⌘J). */}
            <div
              className="flex items-center gap-1.5 px-4 pt-1 pb-4"
            >
              <SaveControl
                projectName={currentProjectName}
                saved={currentSaved}
                disabled={!p.valid}
                onPrimary={onPrimarySave}
                onOpenPicker={onOpenDestinations}
              />

              <button
                type="button"
                onClick={onCopySummary}
                disabled={!p.valid}
                title={t("common.copySummary")}
                aria-label={t("common.copySummary")}
                className={DESK_QUIET}
                style={{ padding: "0 14px" }}
              >
                <DeskIcon name="copy" stroke="currentColor" />
                {/* With a project open the save button carries its name and
                    needs the room. */}
                {!currentProjectName && t("common.copySummary")}
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuery((q) => cmdAppendLineItem(q));
                  focusInputAtEnd();
                }}
                disabled={!p.valid}
                title={t("desktop.addAnotherItem")}
                aria-label={t("desktop.addAnotherItem")}
                className={DESK_QUIET}
                style={{ width: 44, padding: 0, fontSize: 20 }}
              >
                +
              </button>

              <div ref={moreMenuRef} className="relative ml-auto flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  disabled={!p.valid}
                  title={`${t("common.more")} (⌘J)`}
                  aria-label={t("common.more")}
                  aria-expanded={moreOpen}
                  aria-keyshortcuts="Meta+J Control+J"
                  className={DESK_QUIET}
                  style={{ padding: "0 14px", ...(moreOpen ? { background: "var(--border)" } : null) }}
                >
                  <span aria-hidden="true">{t("palette.actions")}</span>
                  <kbd
                    aria-hidden="true"
                    className="font-mono text-[14px] text-muted"
                  >
                    ⌘J
                  </kbd>
                </button>
                {moreOpen && (
                  <div
                    data-palette-actions=""
                    className="fs-pal-card absolute right-0 bottom-full mb-2 flex flex-col p-1.5 z-20 min-w-[260px]"
                    style={{ borderRadius: 22, boxShadow: MENU_SHADOW }}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                      e.preventDefault();
                      const items = Array.from(
                        e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-palette-action]"),
                      );
                      const at = items.indexOf(document.activeElement as HTMLButtonElement);
                      const step = e.key === "ArrowDown" ? 1 : -1;
                      items[(at + step + items.length) % items.length]?.focus();
                    }}
                  >
                    <span
                      className="px-2.5 pt-1.5 pb-1 text-[14px] text-muted"
                    >
                      {t("palette.actions")}
                    </span>
                    {(
                      [
                        { id: "tape", glyph: "↵", label: t("palette.addToTape"), keys: "↵" },
                        { id: "compare", glyph: null, label: t("common.compare"), keys: "⌘↵" },
                        { id: "item", glyph: "+", label: t("desktop.anotherItem"), keys: null },
                        { id: "share", glyph: null, label: t("common.shareLink"), keys: null },
                        { id: "new", glyph: "⌫", label: t("help.shortcut.new"), keys: "⌘K" },
                      ] as const
                    ).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        data-palette-action={a.id}
                        onClick={() => runPaletteAction(a.id)}
                        className="fs-pal-row fs-pal-control flex items-center gap-2.5 px-2.5 py-2 text-[15px] text-left text-[var(--foreground)] border-0 bg-transparent cursor-pointer"
                      >
                        <span
                          aria-hidden="true"
                          className="fs-pal-tile inline-flex items-center justify-center flex-shrink-0 text-muted"
                          style={{ width: 32, height: 32 }}
                        >
                          {a.id === "compare" ? (
                            <DeskIcon name="compare" />
                          ) : a.id === "share" ? (
                            <DeskIcon name="link" stroke="currentColor" />
                          ) : (
                            <span className="font-mono text-sm leading-none">{a.glyph}</span>
                          )}
                        </span>
                        <span className="flex-1">{a.label}</span>
                        {a.keys && (
                          <kbd
                            aria-hidden="true"
                            className="font-mono text-[14px] text-muted"
                          >
                            {a.keys}
                          </kbd>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          )}

          {/* EMPTY WAITING STATUS — keeps status discoverable even on pristine screen */}
          {query.trim() === "" && (
            <span className="sr-only">{t("status.waiting")}</span>
          )}

          {/* THE SESSION: today's lines, and what they come to. */}
          <div
            className={`fs-pal-card flex flex-col overflow-hidden ${compact ? "flex-shrink-0" : "min-h-[150px] flex-1"}`}
          >
            <div
              className="flex flex-shrink-0 flex-wrap items-baseline gap-x-3.5 gap-y-0.5 px-5 pt-4 pb-1.5"
            >
              <h2 className="m-0 text-[18px] font-semibold text-foreground">{t("desktop.session")}</h2>
              <button
                type="button"
                onClick={() => setShowHistory(true)}
                aria-haspopup="dialog"
                className="ml-auto cursor-pointer rounded-md border-0 bg-transparent p-0 text-[15px] font-medium text-foreground-secondary hover:text-foreground"
              >
                {t("desktop.history")}
              </button>
              {tapeRows.length > 0 && (
                <button
                  type="button"
                  onClick={onSaveSessionAsProject}
                  className="cursor-pointer rounded-md border-0 bg-transparent p-0 text-[15px] font-medium"
                  style={{ color: "var(--accent-text)" }}
                >
                  {t("desktop.saveSessionAsProject")}
                </button>
              )}
              {tapeRows.length > 0 && (
                <button
                  type="button"
                  onClick={onClearTape}
                  className="cursor-pointer rounded-md border-0 bg-transparent p-0 text-[15px] font-medium text-muted hover:text-foreground"
                >
                  <span className="fs-calm">{t("common.clear")}</span>
                </button>
              )}
            </div>
            {tapeRows.length === 0 ? (
              <div
                className="min-h-0 flex-1 px-5 pt-1 pb-5 text-[15px] text-muted"
              >
                {t("desktop.emptyTape")}
              </div>
            ) : (
              <>
                <div className={`px-2 ${compact ? "" : "flex-1 min-h-0 overflow-y-auto"}`}>
                  {tapeRows.map(({ q, rp }, i) => (
                    <div
                      key={`${q}-${i}`}
                      className="fs-rise group flex min-h-[58px] items-center gap-2 rounded-2xl px-3 hover:bg-[var(--surface-inset)] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setQuery(q + " ");
                          markExternalValueChange();
                          focusInputAtEnd();
                        }}
                        className="flex-1 min-w-0 flex items-center gap-3 border-0 cursor-pointer text-left bg-transparent p-0"
                      >
                        {rp.calc && <SteelTile input={rp.calc.input} size={40} />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[16px] font-semibold text-foreground">
                            {formatCommandParseName(t, rp)}
                          </span>
                          <span className="block truncate font-mono text-[14px] text-muted">
                            {fsLength(rp.lengthM ?? 0)} m × {rp.realQty}
                          </span>
                        </span>
                        <span className="min-w-[82px] flex-shrink-0 text-right font-mono text-[16px] font-semibold whitespace-nowrap text-foreground">
                          {fsWeight(rp.totalKg!)} {fsWeightUnit()}
                        </span>
                        <span className="min-w-[88px] flex-shrink-0 text-right font-mono text-[16px] whitespace-nowrap text-foreground-secondary">
                          {sym} {fsMoney(rp.totalAmount!)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveTapeEntry(q)}
                        title={t("desktop.removeFromTape")}
                        aria-label={t("desktop.removeFromTapeAria", {
                          name: formatCommandParseName(t, rp) ?? q,
                        })}
                        className="flex h-6 w-6 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[var(--border)] text-muted opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  ))}
                </div>
                <div
                  className="m-2 mt-1 flex flex-shrink-0 items-baseline gap-3 rounded-[18px] px-3 py-3.5"
                  style={{ background: "var(--surface-inset)" }}
                >
                  <span className="min-w-0 flex-1 truncate text-[15px] text-muted">
                    {t("desktop.runningTotal", { count: validTape.length })}
                  </span>
                  <span
                    className="min-w-[82px] flex-shrink-0 text-right font-mono text-[18px] font-semibold whitespace-nowrap"
                    style={{ color: "var(--accent)" }}
                  >
                    {fsWeight(sumKg)} {fsWeightUnit()}
                  </span>
                  <span className="min-w-[88px] flex-shrink-0 text-right font-mono text-[17px] font-semibold whitespace-nowrap text-foreground">
                    {sym} {fsMoney(sumAmount)}
                  </span>
                  {/* As wide as a row's × button, so the columns stay aligned. */}
                  <span className="w-5 flex-shrink-0" />
                </div>
              </>
            )}
          </div>

          {/* HISTORY — every logged line by day, over the whole answer column:
              the tape's own slot is a few rows tall on a laptop screen. */}
          {showHistory && (
            <div
              role="dialog"
              aria-label={t("history.title")}
              className="absolute inset-0 z-10 flex flex-col"
              style={{ background: "var(--screen)" }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setShowHistory(false);
                }
              }}
            >
              <div
                className="mb-2 flex flex-shrink-0 items-baseline gap-2.5 px-2 pt-1"
              >
                <h2 className="m-0 text-[18px] font-semibold text-foreground">{t("desktop.history")}</h2>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setShowHistory(false)}
                  className="ml-auto cursor-pointer rounded-md border-0 bg-transparent p-0 text-[15px] font-medium text-foreground-secondary hover:text-foreground"
                >
                  {t("desktop.backToSession")}
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto pb-4">
                <YourLines
                  compact
                  startInAll
                  oftenIn="everything"
                  items={history}
                  times={historyTimes}
                  counts={historyCounts}
                  settings={parserSettings}
                  mode={mode}
                  onClear={onClearHistory}
                  onLoad={(q) => {
                    setShowHistory(false);
                    setQuery(q + " ");
                    markExternalValueChange();
                    focusInputAtEnd();
                  }}
                  onRemove={onRemoveTapeEntry}
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: the breakdown. It takes the larger share, because the drawing,
            the ledger with its basis column and the bill of material all want
            the width, but both columns give way together as the window
            narrows. */}
        <div
          className={`fs-pal-card flex flex-col p-6 ${compact ? "flex-shrink-0" : "min-h-0 min-w-0 overflow-y-auto"}`}
          style={compact ? undefined : { flex: SHEET_FLEX }}
        >
          <DeskBreakdown
            p={focusParse}
            line={line}
            metric={mode}
            picked={picked}
            onPick={setPicked}
            query={query}
            setQuery={setQuery}
            onLoadExample={(example) => {
              setQuery(`${example} `);
              markExternalValueChange();
              focusInputAtEnd();
            }}
          />
          {/* Compare lives at the foot of the breakdown: the line above is
              the base, the pins read against it. No tab, no page. */}
          <CompareDock
            live={focusParse.calc}
            itemIndex={focusIndex}
            assembly={line.multi}
            actions={compare}
            variant="rail"
          />
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── breakdown rail ───────────────────────── */

// The answer column and the breakdown share the width 1 : 1.6 from a zero
// basis, so both shrink in proportion. The answer column keeps a floor for
// the figure and the session's rows.
const ANSWER_FLEX = "1 1 0";
const ANSWER_MIN = 320;
const SHEET_FLEX = "1.6 1 0";

const MENU_SHADOW = "0 18px 40px -16px rgba(16,17,20,0.45), 0 2px 6px rgba(16,17,20,0.12)";

/** A token on its own quiet tile. Only what needs reading twice is tinted: a
 *  word the parser did not take, and a target it solved for. */
function tokenClass(tok: string): string {
  const kind = cmdClassifyToken(tok);
  return kind === "unknown" || kind === "target" ? KIND_BG[kind] : "bg-[var(--surface-inset)] text-foreground";
}

const SYNTAX_EXAMPLES: { query: string; descKey: string }[] = [
  { query: "hea120 6m x2 s235", descKey: "desktop.syntaxBeam" },
  { query: "rhs 80x40x3 4.5m @2.4/kg", descKey: "desktop.syntaxTube" },
  { query: "plt 1000x2000x10 304", descKey: "desktop.syntaxPlate" },
  { query: "hea120 6m + ipe160 4m", descKey: "desktop.syntaxAssembly" },
  { query: "ipe180 6m =500kg", descKey: "desktop.syntaxTarget" },
];

/** The rail: the phone's weight and cost ledgers, with the part drawn above. */
function DeskBreakdown({
  p,
  line,
  picked,
  onPick,
  metric,
  query,
  setQuery,
  onLoadExample,
}: {
  p: CommandParseResult;
  line: CommandLine;
  picked: number;
  onPick: (index: number) => void;
  metric: "weight" | "price";
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  onLoadExample: (example: string) => void;
}) {
  const t = useTranslations("command");
  if (!p.valid && !line.multi) {
    if (query.trim() === "") {
      return (
        <div className="flex flex-1 flex-col justify-center max-w-[520px] mx-auto w-full py-4">
          <span className="text-[15px] text-muted">
            {t("desktop.syntaxTitle")}
          </span>
          <h2 className="fs-title m-0 mt-1.5 text-[24px] leading-tight text-foreground">
            {t("desktop.syntaxHeadline")}
          </h2>
          <div className="mt-4 flex flex-col gap-1.5">
            {SYNTAX_EXAMPLES.map((row) => (
              <button
                key={row.query}
                type="button"
                onClick={() => onLoadExample(row.query)}
                className="flex cursor-pointer flex-col items-start gap-0.5 rounded-[18px] border-0 bg-[var(--surface-inset)] px-4 py-3 text-left hover:bg-[var(--border)] transition-colors"
              >
                <span
                  className="font-mono text-[16px] font-semibold"
                  style={{ color: "var(--accent-text)" }}
                >
                  {row.query}
                </span>
                <span className="text-[14px] text-muted">{t(row.descKey)}</span>
              </button>
            ))}
          </div>
        </div>
      );
    }
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center gap-2 text-center"
        style={{ padding: "18px 0 14px" }}
      >
        <span className="text-muted-faint">
          <CommandGlyph fam="beam" size={26} />
        </span>
        <span className="text-[15px] text-muted">
          {t("desktop.breakdownEmpty")}
        </span>
      </div>
    );
  }
  return (
    <BreakdownLedger
      p={p}
      line={line}
      picked={picked}
      onPick={onPick}
      metric={metric}
      variant="rail"
      query={query}
      setQuery={setQuery}
    />
  );
}
