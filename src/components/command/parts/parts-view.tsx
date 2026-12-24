"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { CommandParserSettings } from "@ferroscale/metal-core";
import type { LengthUnit } from "@/lib/calculator/types";
import { isAssemblyEntry as isAssembly, type SavedEntry } from "@/hooks/useSaved";
import { collectSavedTags, filterSortSaved, SAVED_SORTS, type SavedSort } from "@/lib/saved/query";
import { buildSavedCardModel } from "../saved/saved-model";
import { SavedBulkBar, type SavedDensity, type SavedToolbarState } from "../saved/saved-toolbar";
import { EmptyState } from "../empty-state";
import { SearchField } from "../search-field";
import { DeskIcon, Kbd } from "../desktop/desk-atoms";
import { DeskViewHeader } from "../desktop/desk-rail";
import { DESK_GROUND, SOFT_PILL_ROW } from "../phone/soft";
import { PartDeskTile, PartDetailCard, PartsRow } from "./part-desk";
import { PartTile } from "./part-tile";

/**
 * Parts (2e) — what "Saved" becomes once it has a job.
 *
 * Saved was a pile of past results sorted by when you happened to press Save.
 * The things people actually re-run are specs (a section at a grade) and
 * assemblies (a gate frame, a railing bay), and the useful question about one
 * is "how often do I reach for this", not "when did I bookmark it". So the
 * surface leads with the pinned few, and Use is the first thing on each.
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
  // Drawn tiles beside the open part; the compact table is a click away.
  const [density, setDensity] = useState<SavedDensity>("grid");
  const [pickedId, setPickedId] = useState<string | null>(null);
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
  // Pinned first; the bookmark on each says which they are.
  const models = useMemo(
    () =>
      [...visible.filter((entry) => entry.pinned), ...visible.filter((entry) => !entry.pinned)].map((entry) =>
        buildSavedCardModel(entry, settings, defaultUnit),
      ),
    [visible, settings, defaultUnit],
  );
  const picked = models.find((model) => model.entry.id === pickedId) ?? models[0];

  const selectedEntries = useMemo(
    () => saved.filter((entry) => selected.includes(entry.id)),
    [saved, selected],
  );

  const stopSelecting = () => {
    setSelecting(false);
    setSelected([]);
  };

  const toggleSelect = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  const emptyScope = scope.length === 0;

  const noMatch = (
    <EmptyState
      compact
      title={t("saved.noMatchTitle")}
      body={t("saved.noMatchBody")}
      action={
        <button
          type="button"
          onClick={() => setQuery({ search: "", sort: query.sort, tags: [] })}
          className={DESK_GROUND}
        >
          {t("saved.clearFilters")}
        </button>
      }
    />
  );

  const searchField = (
    <SearchField
      compact={compact}
      value={query.search}
      onChange={(search) => setQuery((current) => ({ ...current, search }))}
      placeholder={t("saved.searchPlaceholder")}
      ariaLabel={t("saved.searchPlaceholder")}
    />
  );
  const filterPills = (
    [
      ["all", saved.length],
      ["parts", parts.length],
      ["assemblies", assemblies.length],
    ] as const
  ).map(([id, count]) => (
    <button key={id} type="button" className="fs-pill" aria-pressed={filter === id} onClick={() => setFilter(id)}>
      {t(`parts.filters.${id}`)} {count}
    </button>
  ));
  const tagPills = tags.map((tag) => {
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
  });
  const sortSelect = (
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
  );

  const phoneList = (
    <div className="flex flex-col gap-2.5 pb-4">
      {searchField}
      <div className={SOFT_PILL_ROW}>
        {filterPills}
        {sortSelect}
      </div>
      {tags.length > 0 && <div className={SOFT_PILL_ROW}>{tagPills}</div>}
      {models.length === 0 ? (
        noMatch
      ) : (
        <ul
          className="m-0 grid list-none grid-cols-2 gap-2 p-0"
          aria-label={t(`parts.section.${filter}`)}
        >
          {models.map((model) => (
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
            className={DESK_GROUND}
          >
            {t("parts.showAll")}
            <span className="text-muted">{saved.length}</span>
          </button>
        ) : (
          actions.onNew && (
            <button
              type="button"
              onClick={actions.onNew}
              className={DESK_GROUND}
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
  ) : models.length === 0 ? (
    noMatch
  ) : density === "grid" ? (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-1 lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_420px]">
      <ul
        className="m-0 grid min-h-0 flex-shrink-0 list-none content-start gap-3 p-0 lg:overflow-y-auto"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(200px, 100%), 1fr))" }}
        aria-label={t(`parts.section.${filter}`)}
      >
        {models.map((model) => (
          <PartDeskTile
            key={model.entry.id}
            model={model}
            mode={mode}
            active={model.entry.id === picked.entry.id}
            onPick={() => setPickedId(model.entry.id)}
            onUse={() => actions.onPick(model.entry)}
            selecting={selecting}
            checked={selected.includes(model.entry.id)}
            onToggleSelect={() => toggleSelect(model.entry.id)}
          />
        ))}
      </ul>
      {/* Narrow windows have no room beside the wall, so the open part leads. */}
      <div className="order-first min-h-0 min-w-0 flex-shrink-0 lg:order-none">
        <PartDetailCard key={picked.entry.id} model={picked} actions={actions} />
      </div>
    </div>
  ) : (
    <div className="fs-pal-card min-h-0 flex-1 overflow-y-auto p-2.5">
      <div role="table" aria-label={t(`parts.section.${filter}`)}>
        <div role="row" className="flex items-center gap-3 px-2 pt-1 pb-2 text-[14px] text-muted">
          <span role="columnheader" className="min-w-0 flex-1">
            {t("parts.columns.name")}
          </span>
          <span role="columnheader" className="hidden w-[190px] lg:block">
            {t("parts.columns.spec")}
          </span>
          <span role="columnheader" className="w-[104px] text-right">
            {t("parts.columns.total")}
          </span>
          <span role="columnheader" className="w-[44px] text-right">
            {t("parts.columns.used")}
          </span>
          <span role="columnheader" className="w-[270px] flex-shrink-0" aria-label={t("common.more")} />
        </div>
        {models.map((model) => (
          <PartsRow key={model.entry.id} model={model} actions={actions} />
        ))}
      </div>
    </div>
  );

  if (compact) return list;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <DeskViewHeader
        title={t("nav.parts")}
        subtitle={t("parts.headerCount", { parts: parts.length, assemblies: assemblies.length })}
        actions={
          saved.length > 0 && (
            <>
              <div className="w-[260px]">{searchField}</div>
              <div role="group" aria-label={t("projects.view.label")} className="fs-seg">
                {(["grid", "table"] as const).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => {
                      setDensity(kind);
                      stopSelecting();
                    }}
                    aria-pressed={density === kind}
                    title={t(`saved.view.${kind}`)}
                    aria-label={t(`saved.view.${kind}`)}
                    className="flex items-center justify-center"
                  >
                    <DeskIcon name={kind === "grid" ? "cards" : "list"} size={18} />
                  </button>
                ))}
              </div>
              {actions.onRemoveMany && density === "grid" && (
                <button
                  type="button"
                  onClick={() => (selecting ? stopSelecting() : setSelecting(true))}
                  aria-pressed={selecting}
                  className={DESK_GROUND}
                >
                  {selecting ? t("common.done") : t("saved.select")}
                </button>
              )}
            </>
          )
        }
      />

      {saved.length > 0 && (
        <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
          {filterPills}
          {tags.length > 0 && <span className="w-2" />}
          {tagPills}
          <span className="flex-1" />
          {sortSelect}
        </div>
      )}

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

      {list}
    </div>
  );
}
