"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { fsMoney } from "@ferroscale/metal-core";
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
import { DESK_PRIMARY, SOFT_PILL_ROW, SOFT_PRIMARY, SoftFigure } from "../phone/soft";
import type { ProjectActions } from "./project-actions";
import { DeskProjectList, pipelineWeight } from "./project-desk";
import { BOARD_STATUSES, ProjectBoard, ProjectCards } from "./project-views";
import { PhoneProjectCard } from "./project-phone";

/** Second version: the list became the view the page opens on. */
const VIEW_KEY = "ferroscale-projects-view-2";

/** The layout is a per-device habit, so it lives in localStorage, not sync. */
function readStoredView(): ProjectView {
  try {
    const v = window.localStorage.getItem(VIEW_KEY);
    return PROJECT_VIEWS.includes(v as ProjectView) ? (v as ProjectView) : "list";
  } catch {
    return "list";
  }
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
  const [view, setView] = useState<ProjectView>("list");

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
      className={compact ? SOFT_PRIMARY : DESK_PRIMARY}
    >
      <DeskIcon name="plus" stroke="var(--action-contrast)" />
      {t("library.newProject")}
    </button>
  );

  const batchBar = selectedIds.size > 0 && (
    <div
      className="flex flex-shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl p-2.5 pl-4"
      style={{ background: "var(--accent-surface)" }}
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
          className="h-10 px-3.5 rounded-md text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border-faint)] text-foreground cursor-pointer"
        >
          {t("projects.batch.archive")}
        </button>
        <button
          type="button"
          onClick={handleBatchExport}
          className="h-10 px-3.5 rounded-md text-xs font-semibold bg-[var(--surface)] hover:bg-[var(--surface-raised)] border border-[var(--border-faint)] text-foreground cursor-pointer"
        >
          {t("projects.batch.exportCsv")}
        </button>
        <button
          type="button"
          onClick={handleBatchDelete}
          className="h-10 px-3.5 rounded-md text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 cursor-pointer"
        >
          {t("projects.batch.delete")}
        </button>
      </div>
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
  );

  const categorySelect = (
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
  );

  const viewSwitch = (
    <div role="group" aria-label={t("projects.view.label")} className="fs-seg">
      {PROJECT_VIEWS.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => chooseView(v)}
          aria-pressed={view === v}
          aria-label={t(`projects.view.${v}`)}
          title={t(`projects.view.${v}`)}
          className="flex items-center justify-center"
        >
          <DeskIcon name={v} size={18} />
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
              <DeskProjectList
                projects={visible}
                marginPercent={marginPercent}
                actions={actions}
                onOpenProject={onOpenProject}
                attention={bucket.kind === "archived" ? null : attention}
                pipeline={bucket.kind === "archived" ? null : pipeline}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onToggleSelectAll={toggleSelectAll}
              />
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
            {sortSelect}
            {categorySelect}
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

  const showKpis = view !== "list" && bucket.kind !== "archived" && projects.length > 0;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <DeskViewHeader
        title={t("nav.projects")}
        subtitle={t("projects.subtitleCounts", {
          active: counts.active,
          archived: counts.archived,
        })}
        actions={
          <>
            <div className="w-[260px]">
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

      {projects.length > 0 && (
        <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
          {buckets.map((entry) => (
            <button
              key={entry.key}
              type="button"
              className="fs-pill"
              onClick={() => setBucket(entry.value)}
              aria-pressed={sameBucket(bucket, entry.value)}
            >
              {entry.label} <span className="opacity-60">{entry.count}</span>
            </button>
          ))}
          <span className="flex-1" />
          {counts.archived > 0 && (
            <button
              type="button"
              className="fs-pill"
              onClick={() => setBucket({ kind: "archived" })}
              aria-pressed={bucket.kind === "archived"}
            >
              {t("projects.archived")} <span className="opacity-60">{counts.archived}</span>
            </button>
          )}
          {categorySelect}
          {sortSelect}
        </div>
      )}

      {batchBar}

      {showKpis && (
        <div className="flex flex-shrink-0 flex-wrap gap-2 rounded-[24px] p-2" style={{ background: "var(--surface-raised)" }}>
          <SoftFigure
            label={t("projects.pipeline.active")}
            value={t("customers.jobsCount", { count: pipeline.activeCount })}
          />
          <SoftFigure label={t("projects.pipeline.steel")} value={pipelineWeight(pipeline)} />
          <SoftFigure label={t("projects.pipeline.value")} value={`€ ${fsMoney(pipeline.totalQuotedValue)}`} />
          <SoftFigure
            label={t("projects.pipeline.margin")}
            value={pipeline.avgMarginPercent === null ? "—" : `${pipeline.avgMarginPercent.toFixed(1)}%`}
          />
        </div>
      )}

      {/* The list fills the window and scrolls inside its cards; the other
          two are as long as their jobs, and scroll as one. */}
      {view === "list" && visible.length > 0 ? (
        deskBody
      ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">{deskBody}</div>
      )}
    </div>
  );
}
