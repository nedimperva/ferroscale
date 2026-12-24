"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { fsMoney, fsWeight } from "@ferroscale/metal-core";
import {
  exportProjectCsv,
  PROJECT_CATEGORIES,
  type Project,
  type ProjectStatus,
} from "@/hooks/useProjects";
import {
  ALL_PROJECTS,
  calculateAttention,
  calculatePipelineAggregates,
  collectProjectClients,
  countProjects,
  filterSortProjects,
  PROJECT_SORTS,
  PROJECT_VIEWS,
  sameBucket,
  type ProjectBucket,
  type ProjectSort,
  type ProjectView,
} from "@/lib/projects/query";
import { EmptyState } from "../empty-state";
import { SearchField } from "../search-field";
import { DeskIcon } from "../desktop/desk-atoms";
import { DeskViewHeader } from "../desktop/desk-rail";
import { SOFT_PILL_ROW, SOFT_PRIMARY } from "../phone/soft";
import type { ProjectActions } from "./project-actions";
import {
  BOARD_STATUSES,
  AttentionStrip,
  ProjectBoard,
  ProjectCards,
  ProjectPeekList,
} from "./project-views";
import { PhoneProjectCard } from "./project-phone";

const VIEW_KEY = "ferroscale-projects-view";

/** The layout is a per-device habit, so it lives in localStorage, not sync. */
function readStoredView(): ProjectView {
  try {
    const v = window.localStorage.getItem(VIEW_KEY);
    return PROJECT_VIEWS.includes(v as ProjectView) ? (v as ProjectView) : "cards";
  } catch {
    return "cards";
  }
}

/**
 * One cell of the pipeline band. The four of them share a rule above and
 * below and a hairline between, the same shape the calculator's glance row
 * uses — four tiles meant four boxes for four numbers that belong together.
 */
function PipelineStatTile({
  label,
  value,
  tone,
  first,
}: {
  label: string;
  value: string;
  tone?: "accent";
  first?: boolean;
}) {
  return (
    <div
      className="min-w-0"
      style={{
        padding: first ? "11px 16px 11px 0" : "11px 16px",
        borderLeft: first ? undefined : "1px solid var(--border-faint)",
      }}
    >
      <div className="font-mono text-[10px] text-muted uppercase truncate" style={{ letterSpacing: 1.6 }}>
        {label}
      </div>
      <div
        className="font-mono mt-1 truncate text-[18px]"
        style={{ color: tone === "accent" ? "var(--accent)" : "var(--foreground)" }}
      >
        {value}
      </div>
    </div>
  );
}

function ClientChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex items-center gap-1.5 rounded-none font-bold text-[12px] cursor-pointer whitespace-nowrap"
      style={{
        padding: "5px 11px",
        border: `1px solid ${active ? "var(--accent-border)" : "var(--border-faint)"}`,
        background: active ? "var(--accent-surface)" : "var(--surface)",
        color: active ? "var(--accent-text)" : "var(--muted)",
      }}
    >
      {label}
      <span className="font-mono text-[10px] text-muted-faint">{count}</span>
    </button>
  );
}

export function ProjectList({
  projects,
  marginPercent,
  actions,
  onOpenProject,
  compact,
}: {
  projects: Project[];
  marginPercent: number;
  actions: ProjectActions;
  onOpenProject: (id: string) => void;
  compact?: boolean;
}) {
  const t = useTranslations("command");
  const [search, setSearch] = useState("");
  const [bucket, setBucket] = useState<ProjectBucket>(ALL_PROJECTS);
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<ProjectSort>("updated");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  /** The phone picks jobs for the batch bar behind a Select pill. */
  const [selecting, setSelecting] = useState(false);
  const [view, setView] = useState<ProjectView>("cards");

  // Read after mount so the server and first client render agree.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView(readStoredView());
  }, []);
  const chooseView = (next: ProjectView) => {
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* private mode: the choice just doesn't stick */
    }
  };

  const counts = useMemo(() => countProjects(projects), [projects]);
  const clients = useMemo(() => collectProjectClients(projects), [projects]);
  const pipeline = useMemo(() => calculatePipelineAggregates(projects, marginPercent), [projects, marginPercent]);
  const attention = useMemo(() => calculateAttention(projects, marginPercent), [projects, marginPercent]);
  
  const visible = useMemo(
    () => filterSortProjects(projects, { search, bucket, category, sort }),
    [projects, search, bucket, category, sort],
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === visible.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visible.map((p) => p.id)));
    }
  };

  const handleBatchArchive = () => {
    if (actions.onBatchArchive && selectedIds.size > 0) {
      actions.onBatchArchive(Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };

  const handleBatchDelete = () => {
    if (actions.onBatchDelete && selectedIds.size > 0) {
      actions.onBatchDelete(Array.from(selectedIds));
      setSelectedIds(new Set());
    }
  };

  const handleBatchExport = () => {
    const selectedProjects = projects.filter((p) => selectedIds.has(p.id));
    for (const p of selectedProjects) {
      exportProjectCsv(p);
    }
  };

  const buckets: Array<{ key: string; label: string; count: number; value: ProjectBucket }> = [
    { key: "all", label: t("projects.allProjects"), count: counts.active, value: ALL_PROJECTS },
    ...clients.map((entry) => ({
      key: `client:${entry.client}`,
      label: entry.client,
      count: entry.count,
      value: { kind: "client", client: entry.client } as ProjectBucket,
    })),
    ...(counts.unassigned > 0
      ? [
          {
            key: "unassigned",
            label: t("projects.unassigned"),
            count: counts.unassigned,
            value: { kind: "unassigned" } as ProjectBucket,
          },
        ]
      : []),
  ];

  const newProjectButton = (
    <button
      type="button"
      onClick={() => actions.onStartNewProject?.({ onCreated: (project) => onOpenProject(project.id) })}
      className={
        compact
          ? SOFT_PRIMARY
          : "inline-flex items-center gap-1.5 text-[12px] cursor-pointer whitespace-nowrap flex-shrink-0"
      }
      style={
        compact
          ? undefined
          : {
              height: 28,
              padding: "0 12px",
              border: "none",
              background: "var(--action)",
              color: "var(--action-contrast)",
            }
      }
    >
      <DeskIcon name="plus" stroke="var(--action-contrast)" />
      {t("library.newProject")}
    </button>
  );

  const batchBar = selectedIds.size > 0 && (
    <div
      className={`flex items-center justify-between gap-3 p-2.5 rounded-xl flex-wrap ${compact ? "" : "mb-3"}`}
      style={{
        background: "var(--accent-surface)",
        border: "1px solid var(--accent-border)",
      }}
    >
      <div className="flex items-center gap-2">
        <span className="font-bold text-xs text-[var(--accent-text)]">
          {t("projects.batch.selected", { count: selectedIds.size })}
        </span>
        <button
          type="button"
          onClick={() => setSelectedIds(new Set())}
          className="text-xs text-muted hover:text-foreground cursor-pointer underline"
        >
          {t("projects.batch.clear")}
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleBatchArchive}
          className="h-9 sm:h-7 px-2.5 rounded-md text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border-faint)] text-foreground cursor-pointer"
        >
          {t("projects.batch.archive")}
        </button>
        <button
          type="button"
          onClick={handleBatchExport}
          className="h-9 sm:h-7 px-2.5 rounded-md text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border-faint)] text-foreground cursor-pointer"
        >
          {t("projects.batch.exportCsv")}
        </button>
        <button
          type="button"
          onClick={handleBatchDelete}
          className="h-9 sm:h-7 px-2.5 rounded-md text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 cursor-pointer"
        >
          {t("projects.batch.delete")}
        </button>
      </div>
    </div>
  );

  const categoryFilterStrip = (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-3 no-scrollbar">
      {["all", ...PROJECT_CATEGORIES].map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => setCategory(cat)}
          className="h-7 px-2.5 rounded-none text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
          style={{
            background: category === cat ? "var(--accent-surface)" : "var(--surface)",
            border: category === cat ? "1px solid var(--accent-border)" : "1px solid var(--border-faint)",
            color: category === cat ? "var(--accent-text)" : "var(--muted)",
          }}
        >
          {t(`projects.categories.${cat}`)}
        </button>
      ))}
    </div>
  );

  const emptyState = search.trim() ? (
    <EmptyState compact title={t("projects.noMatchTitle")} body={t("projects.noMatchBody")} />
  ) : bucket.kind === "archived" ? (
    <EmptyState
      compact
      title={t("projects.emptyArchivedTitle")}
      body={t("projects.emptyArchivedBody")}
    />
  ) : (
    <EmptyState
      compact={compact}
      icon={<DeskIcon name="projects" />}
      title={t("projects.emptyTitle")}
      body={t("projects.empty")}
      action={newProjectButton}
    />
  );

  const sortSelect = (
    <label
      className="flex items-center gap-1.5 px-2.5 flex-shrink-0"
      style={{
        height: 28,
        border: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      <span className="font-mono text-[10px] text-muted uppercase" style={{ letterSpacing: 1.4 }}>
        {t("projects.sortLabel")}
      </span>
      <select
        value={sort}
        onChange={(e) => setSort(e.target.value as ProjectSort)}
        aria-label={t("projects.sortLabel")}
        className="bg-transparent outline-none text-[13px] font-semibold text-foreground cursor-pointer"
      >
        {PROJECT_SORTS.map((value) => (
          <option key={value} value={value}>
            {t(`projects.sort.${value}`)}
          </option>
        ))}
      </select>
    </label>
  );

  const viewSwitch = (
    <div role="group" aria-label={t("projects.view.label")} className="flex" style={{ border: "1px solid var(--border)" }}>
      {PROJECT_VIEWS.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => chooseView(v)}
          aria-pressed={view === v}
          className="text-[12px] cursor-pointer"
          style={{
            height: 26,
            padding: "0 13px",
            border: 0,
            background: view === v ? "var(--action)" : "transparent",
            color: view === v ? "var(--action-contrast)" : "var(--foreground)",
          }}
        >
          {t(`projects.view.${v}`)}
        </button>
      ))}
    </div>
  );

  const boardStatuses: ProjectStatus[] = bucket.kind === "archived" ? ["archived"] : BOARD_STATUSES;

  const deskBody =
    visible.length === 0
      ? emptyState
      : view === "board"
        ? (
            <ProjectBoard
              projects={visible}
              statuses={boardStatuses}
              marginPercent={marginPercent}
              actions={actions}
              onOpenProject={onOpenProject}
            />
          )
        : view === "list"
          ? (
              <>
                {bucket.kind !== "archived" && <AttentionStrip attention={attention} />}
                <ProjectPeekList
                  projects={visible}
                  marginPercent={marginPercent}
                  actions={actions}
                  onOpenProject={onOpenProject}
                  selectedIds={selectedIds}
                  onToggleSelect={toggleSelect}
                  onToggleSelectAll={toggleSelectAll}
                />
              </>
            )
          : (
              <ProjectCards
                projects={visible}
                marginPercent={marginPercent}
                actions={actions}
                onOpenProject={onOpenProject}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
              />
            );

  if (compact) {
    const places = [
      ...buckets,
      ...(counts.archived > 0
        ? [
            {
              key: "archived",
              label: t("projects.archived"),
              count: counts.archived,
              value: { kind: "archived" } as ProjectBucket,
            },
          ]
        : []),
    ];
    const canSelect = visible.length > 0 && (actions.onBatchArchive || actions.onBatchDelete);
    return (
      <div className="flex flex-col gap-2.5 pb-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <SearchField
              compact
              value={search}
              onChange={setSearch}
              placeholder={t("projects.searchPlaceholder")}
              ariaLabel={t("projects.searchAria")}
            />
          </div>
          {newProjectButton}
        </div>
        {projects.length > 0 && (
          <div className={SOFT_PILL_ROW}>
            {places.length > 1 && (
              <select
                className="fs-pill"
                value={places.find((place) => sameBucket(bucket, place.value))?.key ?? "all"}
                onChange={(e) => {
                  const place = places.find((entry) => entry.key === e.target.value);
                  if (place) setBucket(place.value);
                }}
                aria-label={t("projects.clientLabel")}
              >
                {places.map((place) => (
                  <option key={place.key} value={place.key}>
                    {`${place.label} (${place.count})`}
                  </option>
                ))}
              </select>
            )}
            <select
              className="fs-pill"
              value={sort}
              onChange={(e) => setSort(e.target.value as ProjectSort)}
              aria-label={t("projects.sortLabel")}
            >
              {PROJECT_SORTS.map((value) => (
                <option key={value} value={value}>
                  {t(`projects.sort.${value}`)}
                </option>
              ))}
            </select>
            <select
              className="fs-pill"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={t("projects.categoryLabel")}
            >
              {["all", ...PROJECT_CATEGORIES].map((value) => (
                <option key={value} value={value}>
                  {t(`projects.categories.${value}`)}
                </option>
              ))}
            </select>
            {canSelect && (
              <button
                type="button"
                className="fs-pill"
                aria-pressed={selecting}
                onClick={() => {
                  setSelecting(!selecting);
                  setSelectedIds(new Set());
                }}
              >
                {selecting ? t("common.done") : t("saved.select")}
              </button>
            )}
          </div>
        )}
        {batchBar}
        {visible.length === 0 ? (
          emptyState
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {visible.map((project) => (
              <PhoneProjectCard
                key={project.id}
                project={project}
                marginPercent={marginPercent}
                actions={actions}
                onOpen={() => onOpenProject(project.id)}
                selecting={selecting}
                selected={selectedIds.has(project.id)}
                onToggleSelect={() => toggleSelect(project.id)}
              />
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
      <DeskViewHeader
        title={t("nav.projects")}
        subtitle={t("projects.subtitleCounts", {
          active: counts.active,
          archived: counts.archived,
        })}
        actions={
          <>
          <div style={{ width: 220 }}>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder={t("projects.searchPlaceholder")}
              ariaLabel={t("projects.searchAria")}
            />
          </div>
          {viewSwitch}
          {newProjectButton}
          </>
        }
      />

      <div className="flex flex-1 min-h-0">
        <div className="flex-1 min-w-0 overflow-y-auto" style={{ padding: "0 20px 28px" }}>
          <div className="min-w-0">
            {/* Pipeline KPI Summary Strip */}
            {bucket.kind !== "archived" && (
              <div
                className="grid grid-cols-2 sm:grid-cols-4 mb-4"
                style={{
                  borderTop: "1px solid var(--border-faint)",
                  borderBottom: "1px solid var(--border-faint)",
                }}
              >
                <PipelineStatTile
                  first
                  label={t("projects.pipeline.active")}
                  value={t("customers.jobsCount", { count: pipeline.activeCount })}
                />
                <PipelineStatTile
                  label={t("projects.pipeline.steel")}
                  value={
                    pipeline.totalWeightKg >= 1000
                      ? `${(pipeline.totalWeightKg / 1000).toFixed(2)} t`
                      : `${fsWeight(pipeline.totalWeightKg)} kg`
                  }
                />
                <PipelineStatTile
                  label={t("projects.pipeline.value")}
                  value={`€ ${fsMoney(pipeline.totalQuotedValue)}`}
                  tone="accent"
                />
                <PipelineStatTile
                  label={t("projects.pipeline.margin")}
                  value={pipeline.avgMarginPercent === null ? "—" : `${pipeline.avgMarginPercent.toFixed(1)}%`}
                />
              </div>
            )}

            {batchBar}

            <div className="flex flex-wrap items-center gap-1.5" style={{ padding: "4px 0 6px" }}>
              {buckets.map((entry) => (
                <ClientChip
                  key={entry.key}
                  label={entry.label}
                  count={entry.count}
                  active={sameBucket(bucket, entry.value)}
                  onClick={() => setBucket(entry.value)}
                />
              ))}
              {counts.archived > 0 && (
                <ClientChip
                  label={t("projects.archived")}
                  count={counts.archived}
                  active={bucket.kind === "archived"}
                  onClick={() => setBucket({ kind: "archived" })}
                />
              )}
              <span className="flex-1" />
              {sortSelect}
            </div>
            {categoryFilterStrip}
            {deskBody}
          </div>
        </div>
      </div>

    </div>
  );
}
