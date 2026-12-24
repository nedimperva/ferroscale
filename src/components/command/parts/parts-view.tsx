"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandParserSettings } from "@ferroscale/metal-core";
import type { LengthUnit } from "@/lib/calculator/types";
import { isAssemblyEntry as isAssembly, type SavedEntry } from "@/hooks/useSaved";
import { collectSavedTags, filterSortSaved, SAVED_SORTS, type SavedSort } from "@/lib/saved/query";
import { buildSavedCardModel, type SavedCardModel } from "../saved/saved-model";
import { PinIcon, SavedCard, SavedThumb, type SavedCardActions } from "../saved/saved-card";
import {
  SavedBulkBar,
  SavedToolbar,
  type SavedDensity,
  type SavedToolbarState,
} from "../saved/saved-toolbar";
import { EmptyState } from "../empty-state";
import { RowMenu } from "../row-menu";
import { DeskIcon, Kbd } from "../desktop/desk-atoms";
import { DeskViewHeader } from "../desktop/desk-rail";
import { SOFT_PILL_ROW } from "../phone/soft";
import { PartTile } from "./part-tile";

/**
 * Parts (2e) — what "Saved" becomes once it has a job.
 *
 * Saved was a pile of past results sorted by when you happened to press Save.
 * The things people actually re-run are specs (a section at a grade) and
 * assemblies (a gate frame, a railing bay), and the useful question about one
 * is "how often do I reach for this", not "when did I bookmark it". So the
 * surface leads with the pinned few and leads every row with Use.
 *
 * Parts and assemblies are one list, narrowed by a chip rather than split
 * across tabs: an entry crosses that line the moment a second part is added,
 * and a tab split meant the thing you had just worked on kept leaving the
 * list you were looking at. History is not here — it is the calculator's
 * session tape, which already lists it with the same remove and clear.
 *
 * Nothing about the data changed: `pinned`, `useCount`, `lastUsedAt` and
 * multi-part entries were all already there and mostly unsurfaced.
 */

export type PartsFilter = "all" | "parts" | "assemblies";

export interface PartsActions {
  onPick: (entry: SavedEntry) => void;
  onAddCompare: (entry: SavedEntry) => void;
  onRemove: (entry: SavedEntry) => void;
  onRemoveMany?: (entries: SavedEntry[]) => void;
  onDuplicate: (entry: SavedEntry) => void;
  onTogglePin: (entry: SavedEntry) => void;
  onEdit: (entry: SavedEntry) => void;
  onAddPart?: (entry: SavedEntry) => void;
  /** Whether the bar holds a line for `onAddPart` to fold in. */
  canAddCurrentLine?: boolean;
  /** Append parts to an entry from a typed cut. False when it does not parse. */
  onAddPartsByCommand?: (entry: SavedEntry, command: string) => boolean;
  onRemovePart: (entry: SavedEntry, partId: string) => void;
  /** Put this part (or the whole assembly) into a project. */
  onAddToProject: (entry: SavedEntry) => void;
  onNew?: () => void;
}



function FilterChip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-none cursor-pointer whitespace-nowrap font-bold text-[13px]"
      style={{
        height: 32,
        padding: "0 13px",
        border: `1px solid ${active ? "var(--action)" : "var(--border)"}`,
        background: active ? "var(--action)" : "transparent",
        color: active ? "var(--action-contrast)" : "var(--muted)",
      }}
    >
      {label}
      <span className="font-mono text-[11px] font-semibold" style={{ opacity: 0.75 }}>
        {count}
      </span>
    </button>
  );
}

function PinnedCard({
  model,
  onUse,
  onUnpin,
}: {
  model: SavedCardModel;
  onUse: () => void;
  onUnpin: () => void;
}) {
  const t = useTranslations("command");
  const { entry } = model;
  return (
    <div
      className="flex flex-col gap-2 rounded-none min-w-0"
      style={{
        padding: "12px 14px",
        border: "1px solid var(--accent-border)",
        background: "var(--surface)",
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onUnpin}
          aria-label={t("saved.unpin")}
          title={t("saved.unpin")}
          className="flex flex-shrink-0 border-0 bg-transparent p-0 cursor-pointer"
          style={{ color: "var(--accent)" }}
        >
          <PinIcon filled />
        </button>
        <span className="flex-1 min-w-0 font-extrabold text-[15px] text-foreground truncate">
          {entry.name.trim() || model.specLabel}
        </span>
      </div>
      <div className="font-mono text-[11px] text-muted truncate">
        {[model.parsed?.gradeLabel ?? entry.result.gradeLabel, model.kgm != null ? `${model.kgm.toFixed(2)} kg/m` : null]
          .filter(Boolean)
          .join(" · ")}
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[12px] text-muted-faint flex-1 min-w-0 truncate">
          {t("saved.usedCount", { count: entry.useCount })}
        </span>
        <button
          type="button"
          onClick={onUse}
          className="rounded-none font-bold text-[12px] cursor-pointer flex-shrink-0"
          style={{
            padding: "5px 13px",
            border: "1px solid var(--accent-border)",
            background: "var(--accent-surface)",
            color: "var(--accent-text)",
          }}
        >
          {t("parts.use")}
        </button>
      </div>
    </div>
  );
}

function PartsRow({
  model,
  actions,
}: {
  model: SavedCardModel;
  actions: PartsActions;
}) {
  const t = useTranslations("command");
  const { entry } = model;
  const assembly = isAssembly(entry);

  const useButton = (
    <button
      type="button"
      onClick={() => actions.onPick(entry)}
      aria-label={t("parts.useAria", { name: entry.name })}
      className="rounded-none font-bold text-[12px] cursor-pointer flex-shrink-0"
      style={{
        padding: "6px 13px",
        border: "1px solid var(--border-faint)",
        background: "var(--surface-raised)",
        color: "var(--foreground)",
      }}
    >
      {t("parts.use")}
    </button>
  );

  // Adding to a project used to live only in the row menu and a hover-only
  // icon row, which a touch screen never reveals. It is the second thing
  // anyone does with a saved part, so it gets a button of its own.
  const projectButton = (
    <button
      type="button"
      onClick={() => actions.onAddToProject(entry)}
      aria-label={t("parts.addToProjectAria", { name: entry.name })}
      className="text-[12px] cursor-pointer flex-shrink-0 flex items-center gap-1.5"
      style={{
        padding: "5px 11px",
        border: "1px solid var(--border)",
        background: "transparent",
        color: "var(--foreground-secondary)",
      }}
    >
      <DeskIcon name="projects" />
      <span>{t("parts.project")}</span>
    </button>
  );

  const editButton = (
    <button
      type="button"
      onClick={() => actions.onEdit(entry)}
      aria-label={t("parts.editAria", { name: entry.name })}
      title={t("saved.edit")}
      className="text-[12px] cursor-pointer flex-shrink-0 flex items-center gap-1.5"
      style={{
        padding: "5px 11px",
        border: "1px solid var(--border)",
        background: "transparent",
        color: "var(--foreground-secondary)",
      }}
    >
      <DeskIcon name="pencil" />
      <span>{t("saved.edit")}</span>
    </button>
  );

  const menu = (
    <RowMenu
      // Not the entry's name: the row's own button already answers to that,
      // so a screen reader heard two identical controls side by side.
      ariaLabel={t("parts.moreAria", { name: entry.name })}
      items={[
        {
          id: "pin",
          label: entry.pinned ? t("saved.unpin") : t("saved.pin"),
          onSelect: () => actions.onTogglePin(entry),
        },
        { id: "compare", label: t("saved.addToCompare"), onSelect: () => actions.onAddCompare(entry) },
        { id: "duplicate", label: t("saved.duplicate"), onSelect: () => actions.onDuplicate(entry) },
        ...(actions.onAddPart && actions.canAddCurrentLine
          ? [{ id: "addPart", label: t("saved.addPart"), onSelect: () => actions.onAddPart?.(entry) }]
          : []),
        {
          id: "remove",
          label: t("common.delete"),
          danger: true,
          onSelect: () => actions.onRemove(entry),
        },
      ]}
    />
  );

  const name = (
    <button
      type="button"
      onClick={() => actions.onPick(entry)}
      aria-label={t("saved.openAria", { name: entry.name })}
      className="flex flex-1 min-w-0 items-center gap-2 border-0 bg-transparent p-0 text-left cursor-pointer"
    >
      <SavedThumb model={model} size={28} />
      {entry.pinned && (
        <span className="flex flex-shrink-0" style={{ color: "var(--accent)" }}>
          <PinIcon filled />
        </span>
      )}
      <span className="min-w-0 truncate font-bold text-[14px] text-foreground">
        {entry.name.trim() || model.specLabel}
      </span>
      {assembly && (
        <span
          className="font-mono text-[10px] font-bold rounded-none flex-shrink-0 whitespace-nowrap"
          style={{
            padding: "2px 8px",
            background: "var(--accent-surface)",
            color: "var(--accent-text)",
          }}
        >
          {t("parts.assemblyBadge", { count: entry.parts.length })}
        </span>
      )}
      {/* The row shows no money, so without this a re-priced entry would look
          identical to one whose rate never moved — the exact confusion the
          card view was built to end. */}
      {model.repriced && (
        <span
          title={t("saved.repricedHint")}
          className="font-mono text-[11px] flex-shrink-0 whitespace-nowrap"
          style={{ color: "var(--muted-faint)" }}
        >
          {t("saved.repriced", {
            amount: `${model.currencySymbol} ${fsMoney(model.storedAmount)}`,
          })}
        </span>
      )}
    </button>
  );

  // Per-metre is a property of a section cut to a length. An assembly has no
  // single section, and a plate has no length, so both report total mass
  // instead — with the unit spelled out, since the column header no longer
  // describes them.
  // An assembly's "spec" is the sections it is made of, not the first part's
  // command line — that read as if the whole thing were one RHS.
  const specText = assembly
    ? model.parts.map((part) => part.specLabel.split(" ")[0]).join(" + ")
    : model.query || model.specLabel;

  const totalText =
    model.totalKg != null ? `${fsWeight(model.totalKg)} ${fsWeightUnit()}` : "—";

  return (
    <div
      role="row"
      className="flex items-center gap-3 border-b border-border-faint"
      style={{ padding: "10px 0" }}
    >
      {/* The cell wrapper carries the table role — putting it on the button
          itself would strip its implicit button role and hide it from every
          getByRole("button") lookup. */}
      <div role="cell" className="flex flex-1 min-w-0">
        {name}
      </div>
      <span
        role="cell"
        className="font-mono text-[12px] text-muted-faint truncate"
        style={{ width: 190 }}
      >
        {specText}
      </span>
      <span
        role="cell"
        className="font-mono text-[13px] text-right flex-shrink-0"
        style={{ width: 96, color: "var(--foreground)" }}
      >
        {totalText}
      </span>
      <span
        role="cell"
        className="font-mono text-[12px] text-muted text-right flex-shrink-0"
        style={{ width: 56 }}
      >
        {t("parts.usedTimes", { count: entry.useCount })}
      </span>
      <div role="cell" className="flex items-center gap-2 flex-shrink-0">
        {useButton}
        {projectButton}
        {editButton}
        {menu}
      </div>
    </div>
  );
}

export function PartsView({
  saved,
  settings,
  defaultUnit,
  mode,
  actions,
  compact,
}: {
  saved: SavedEntry[];
  settings: CommandParserSettings;
  defaultUnit: LengthUnit;
  mode: "weight" | "price";
  actions: PartsActions;
  compact?: boolean;
}) {
  const t = useTranslations("command");
  // Everything is listed together; the chip narrows it. Opening on "all"
  // means a save is always visible, whichever kind it turned out to be.
  const [filter, setFilter] = useState<PartsFilter>("all");
  const [query, setQuery] = useState<SavedToolbarState>({
    search: "",
    sort: "used" as SavedSort,
    tags: [],
  });
  // 2e's list is a table; the card grid stays a click away because it is the
  // only place an assembly's parts and a re-priced total are visible.
  const [density, setDensity] = useState<SavedDensity>("table");
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const parts = useMemo(() => saved.filter((entry) => !isAssembly(entry)), [saved]);
  const assemblies = useMemo(() => saved.filter(isAssembly), [saved]);
  const scope = useMemo(() => {
    if (filter === "parts") return parts;
    if (filter === "assemblies") return assemblies;
    return saved;
  }, [filter, saved, parts, assemblies]);

  const tags = useMemo(() => collectSavedTags(scope), [scope]);
  const visible = useMemo(() => filterSortSaved(scope, query), [scope, query]);
  const models = useMemo(
    () => visible.map((entry) => buildSavedCardModel(entry, settings, defaultUnit)),
    [visible, settings, defaultUnit],
  );
  const pinnedModels = useMemo(
    () => models.filter((model) => model.entry.pinned).slice(0, 4),
    [models],
  );

  const selectedEntries = useMemo(
    () => saved.filter((entry) => selected.includes(entry.id)),
    [saved, selected],
  );

  const stopSelecting = () => {
    setSelecting(false);
    setSelected([]);
  };

  const cardActions = (entry: SavedEntry): SavedCardActions => ({
    onOpen: () => actions.onPick(entry),
    onCompare: () => actions.onAddCompare(entry),
    onAddToProject: () => actions.onAddToProject(entry),
    onDuplicate: () => actions.onDuplicate(entry),
    onTogglePin: () => actions.onTogglePin(entry),
    onEdit: () => actions.onEdit(entry),
    onAddPart: actions.onAddPart ? () => actions.onAddPart?.(entry) : undefined,
    canAddCurrentLine: actions.canAddCurrentLine,
    onAddPartsByCommand: actions.onAddPartsByCommand
      ? (command: string) => actions.onAddPartsByCommand?.(entry, command) ?? false
      : undefined,
    onRemovePart: (partId: string) => actions.onRemovePart(entry, partId),
    onRemove: () => actions.onRemove(entry),
    selected: selecting ? selected.includes(entry.id) : undefined,
    onToggleSelect: selecting
      ? () =>
          setSelected((current) =>
            current.includes(entry.id)
              ? current.filter((id) => id !== entry.id)
              : [...current, entry.id],
          )
      : undefined,
  });

  const filters = (
    <div className="flex items-center gap-1.5 flex-wrap">
      <FilterChip
        active={filter === "all"}
        label={t("parts.filters.all")}
        count={saved.length}
        onClick={() => setFilter("all")}
      />
      <FilterChip
        active={filter === "parts"}
        label={t("parts.filters.parts")}
        count={parts.length}
        onClick={() => setFilter("parts")}
      />
      <FilterChip
        active={filter === "assemblies"}
        label={t("parts.filters.assemblies")}
        count={assemblies.length}
        onClick={() => setFilter("assemblies")}
      />
    </div>
  );

  const emptyScope = scope.length === 0;
  const filtering = query.search.trim() !== "" || query.tags.length > 0;

  const noMatch = (
    <EmptyState
      compact
      title={t("saved.noMatchTitle")}
      body={t("saved.noMatchBody")}
      action={
        <button
          type="button"
          onClick={() => setQuery({ search: "", sort: query.sort, tags: [] })}
          className="rounded-none px-3.5 h-9 text-[13px] font-bold cursor-pointer"
          style={{
            border: "1px solid var(--border-faint)",
            background: "var(--surface)",
            color: "var(--foreground)",
          }}
        >
          {t("saved.clearFilters")}
        </button>
      }
    />
  );

  // Pinned first on the phone too, without a shelf of their own: the list is
  // tiles already, and the bookmark on each says which they are.
  const phoneModels = [
    ...models.filter((model) => model.entry.pinned),
    ...models.filter((model) => !model.entry.pinned),
  ];
  const phoneList = (
    <div className="flex flex-col gap-2.5 pb-4">
      <SavedToolbar
        compact
        state={query}
        onChange={(patch) => setQuery((current) => ({ ...current, ...patch }))}
        availableTags={tags}
      />
      <div className={SOFT_PILL_ROW}>
        {(
          [
            ["all", saved.length],
            ["parts", parts.length],
            ["assemblies", assemblies.length],
          ] as const
        ).map(([id, count]) => (
          <button
            key={id}
            type="button"
            className="fs-pill"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {t(`parts.filters.${id}`)} {count}
          </button>
        ))}
        <select
          className="fs-pill"
          value={query.sort}
          onChange={(e) => setQuery((current) => ({ ...current, sort: e.target.value as SavedSort }))}
          aria-label={t("saved.sortLabel")}
        >
          {SAVED_SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {t(`saved.sort.${sort}`)}
            </option>
          ))}
        </select>
      </div>
      {tags.length > 0 && (
        <div className={SOFT_PILL_ROW}>
          {tags.map((tag) => {
            const on = query.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                className="fs-pill"
                aria-pressed={on}
                onClick={() =>
                  setQuery((current) => ({
                    ...current,
                    tags: on ? current.tags.filter((x) => x !== tag) : [...current.tags, tag],
                  }))
                }
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}
      {models.length === 0 ? (
        noMatch
      ) : (
        <ul
          className="m-0 grid list-none grid-cols-2 gap-2 p-0"
          aria-label={t(`parts.section.${filter}`)}
        >
          {phoneModels.map((model) => (
            <PartTile key={model.entry.id} model={model} actions={actions} />
          ))}
        </ul>
      )}
    </div>
  );

  const list = emptyScope ? (
    <EmptyState
      compact={compact}
      icon={<DeskIcon name="saved" />}
      title={filter === "all" ? t("parts.emptyPartsTitle") : t("parts.emptyFilterTitle")}
      body={filter === "all" ? t("parts.emptyPartsBody") : t("parts.emptyFilterBody")}
      action={
        filter !== "all" ? (
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="inline-flex items-center gap-2 rounded-button font-bold text-[13px] cursor-pointer"
            style={{
              padding: "9px 15px",
              border: "1px solid var(--accent-border)",
              background: "var(--accent-surface)",
              color: "var(--accent-text)",
            }}
          >
            {t("parts.showAll")}
            <span className="font-mono text-[11px]">{saved.length}</span>
          </button>
        ) : (
          actions.onNew && (
            <button
              type="button"
              onClick={actions.onNew}
              className="inline-flex items-center gap-2 rounded-button font-bold text-[13px] cursor-pointer"
              style={{
                padding: "9px 15px",
                border: "1px solid var(--border-faint)",
                background: "var(--surface)",
                color: "var(--foreground)",
              }}
            >
              <Kbd>⌘K</Kbd>
              {t("common.newCalculation")}
            </button>
          )
        )
      }
    />
  ) : compact ? (
    phoneList
  ) : (
    <div className="flex flex-col gap-3">
      <SavedToolbar
        state={query}
        onChange={(patch) => setQuery((current) => ({ ...current, ...patch }))}
        availableTags={tags}
        density={density}
        onSetDensity={setDensity}
        selecting={selecting}
        onToggleSelecting={
          !actions.onRemoveMany
            ? undefined
            : () => (selecting ? stopSelecting() : setSelecting(true))
        }
      />

      {selecting && selected.length > 0 && actions.onRemoveMany && (
        <SavedBulkBar
          count={selected.length}
          onCompare={() => {
            for (const entry of selectedEntries) actions.onAddCompare(entry);
            stopSelecting();
          }}
          onDelete={() => {
            actions.onRemoveMany?.(selectedEntries);
            stopSelecting();
          }}
          onClear={stopSelecting}
        />
      )}

      {filters}

      {!filtering && pinnedModels.length > 0 && (
        <section>
          <div className="fs-track-label text-[10px] font-bold text-muted uppercase mb-2 px-1">
            {t("parts.pinnedLabel")}
          </div>
          <div
            className="grid gap-2.5"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))",
            }}
          >
            {pinnedModels.map((model) => (
              <PinnedCard
                key={model.entry.id}
                model={model}
                onUse={() => actions.onPick(model.entry)}
                onUnpin={() => actions.onTogglePin(model.entry)}
              />
            ))}
            <div
              className="flex items-center justify-center rounded-none text-center text-[12px] text-muted-faint"
              style={{ padding: "16px 14px", border: "1px dashed var(--border-strong)", minHeight: 92 }}
            >
              {t("parts.pinPlaceholder")}
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="fs-track-label text-[10px] font-bold text-muted uppercase mb-2 px-1">
          {t(`parts.section.${filter}`)}
        </div>
        {models.length === 0 ? (
          noMatch
        ) : density === "grid" ? (
          <div
            className="grid gap-3"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              alignItems: "start",
            }}
          >
            {models.map((model) => (
              <SavedCard
                key={model.entry.id}
                model={model}
                mode={mode}
                actions={cardActions(model.entry)}
              />
            ))}
          </div>
        ) : (
          <div
            role="table"
            aria-label={t(`parts.section.${filter}`)}
          >
              <div
                role="row"
                className="flex items-center gap-3 font-mono text-[10px] text-muted uppercase"
                style={{
                  padding: "9px 0",
                  letterSpacing: 1.4,
                  borderBottom: "1px solid var(--border-faint)",
                }}
              >
                <span role="columnheader" className="flex-1 min-w-0">{t("parts.columns.name")}</span>
                <span role="columnheader" style={{ width: 190 }}>{t("parts.columns.spec")}</span>
                <span role="columnheader" style={{ width: 96 }} className="text-right">
                  {t("parts.columns.total")}
                </span>
                <span role="columnheader" style={{ width: 56 }} className="text-right">
                  {t("parts.columns.used")}
                </span>
                <span role="columnheader" style={{ width: 108 }} aria-label={t("common.more")} />
              </div>
            {models.map((model) => (
              <PartsRow
                key={model.entry.id}
                model={model}
                actions={actions}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );

  if (compact) return list;

  return (
    <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
      {/* The paragraph that used to sit under the title is a tooltip's worth
          of copy on a screen whose own rows explain it better. What survives
          is the count, which is the thing you actually check on arrival. */}
      <DeskViewHeader
        title={t("nav.parts")}
        subtitle={t("parts.headerCount", { parts: parts.length, assemblies: assemblies.length })}
      />
      <div className="flex-1 overflow-y-auto" style={{ padding: "18px 20px 28px" }}>
        <div className="min-w-0">{list}</div>
      </div>
    </div>
  );
}
