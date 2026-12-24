"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { Project } from "@/hooks/useProjects";
import type { PipelineAggregates, ProjectAttention } from "@/lib/projects/query";
import { quoteLineName } from "@/lib/projects/rate-card";
import { ClientLink } from "../customers/client-link";
import { DeskIcon } from "../desktop/desk-atoms";
import { DESK_PRIMARY, DESK_QUIET } from "../phone/soft";
import { SteelBars } from "../steel-bar";
import type { ProjectActions } from "./project-actions";
import { projectSections, projectSummary } from "./project-model";
import { CostSplit, ProjectDue } from "./project-phone";
import { CostLine, money, selectBox, StatusTag } from "./project-views";

/**
 * The desk's list of jobs: one card of rows on the left, and the picked job's
 * steel and quote on the right, so stepping through the list answers "what is
 * this one worth" without opening anything.
 */

/** What wants a look, by name; nothing at all on a quiet day. */
function AttentionChips({ attention }: { attention: ProjectAttention }) {
  const t = useTranslations("command");
  const chips = [
    { n: attention.overdue, label: t("projects.attention.overdue"), late: true },
    { n: attention.dueSoon, label: t("projects.attention.dueSoon"), late: false },
    { n: attention.noMargin, label: t("projects.attention.noMargin"), late: true },
    { n: attention.emptyDrafts, label: t("projects.attention.emptyDrafts"), late: false },
  ].filter((chip) => chip.n > 0);
  if (chips.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 px-3 pt-2 pb-1.5">
      {chips.map((chip) => (
        <span
          key={chip.label}
          className="rounded-[10px] px-2.5 py-1 text-[14px] font-medium"
          style={
            chip.late
              ? { background: "var(--red-surface)", color: "var(--red-text)" }
              : { background: "var(--surface-inset)", color: "var(--foreground-secondary)" }
          }
        >
          {chip.n} {chip.label}
        </span>
      ))}
    </div>
  );
}

/** "4.31 t", or kilograms while the lot is under a tonne. */
export function pipelineWeight(pipeline: PipelineAggregates): string {
  return pipeline.totalWeightKg >= 1000
    ? `${(pipeline.totalWeightKg / 1000).toFixed(2)} t`
    : `${fsWeight(pipeline.totalWeightKg)} kg`;
}

function ProjectRow({
  project,
  marginPercent,
  active,
  checked,
  anyChecked,
  onPick,
  onOpen,
  onToggleSelect,
}: {
  project: Project;
  marginPercent: number;
  active: boolean;
  checked: boolean;
  /** Once one row is ticked, every row shows its box. */
  anyChecked: boolean;
  onPick: () => void;
  onOpen: () => void;
  onToggleSelect: () => void;
}) {
  const t = useTranslations("command");
  const s = projectSummary(project, marginPercent);
  const sections = useMemo(() => projectSections(project), [project]);
  return (
    <div
      className={`group relative rounded-[20px] ${active ? "" : "hover:bg-[var(--surface-inset)]"}`}
      style={active ? { background: "var(--surface-inset)" } : undefined}
    >
      <button
        type="button"
        onClick={onPick}
        onDoubleClick={onOpen}
        aria-pressed={active}
        className="flex min-h-[86px] w-full cursor-pointer items-center gap-3.5 rounded-[20px] border-0 bg-transparent px-3 py-2.5 text-left text-foreground"
      >
        <span
          className="fs-pal-tile flex h-[58px] w-[80px] flex-shrink-0 items-center justify-center"
          style={active ? { background: "var(--border)" } : undefined}
        >
          <SteelBars inputs={sections} width={66} height={42} max={2} align="center" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] font-semibold">{project.name}</span>
          <span className="block truncate text-[15px] text-muted">
            {project.client?.trim() || t("projects.unassigned")} · {t(`projects.status.${s.status}`)}
          </span>
        </span>
        <span className="flex flex-shrink-0 flex-col items-end gap-1">
          <span className="font-mono text-[16px] font-semibold whitespace-nowrap">
            {s.isEmpty ? "—" : money(s, s.quotedTotal)}
          </span>
          <ProjectDue project={project} />
        </span>
      </button>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggleSelect}
        className={`${selectBox} absolute top-3 left-3 transition-opacity ${
          checked || anyChecked ? "opacity-100" : "opacity-0"
        } group-hover:opacity-100 focus-visible:opacity-100`}
        aria-label={t("projects.selectAria", { name: project.name })}
      />
    </div>
  );
}

function QuotePreview({
  project,
  marginPercent,
  actions,
  onOpen,
}: {
  project: Project;
  marginPercent: number;
  actions: ProjectActions;
  onOpen: () => void;
}) {
  const t = useTranslations("command");
  const s = projectSummary(project, marginPercent);
  const sections = useMemo(() => projectSections(project), [project]);
  const markup = Math.round((s.materialQuotedTotal - s.totalCost) * 100) / 100;
  const weight = `${fsWeight(s.totalWeightKg)} ${fsWeightUnit()}`;
  return (
    <section
      aria-label={t("projects.peek.title")}
      className="fs-pal-card flex min-h-0 min-w-0 flex-col gap-4 p-6 lg:overflow-y-auto"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 truncate text-[28px] leading-9 font-semibold text-foreground">{project.name}</h2>
          <div className="text-[15px] text-muted">
            <ClientLink project={project} onOpenCustomer={actions.onOpenCustomer} />
            {" · "}
            {t("projects.itemCount", { count: s.itemCount })}
            {!s.isEmpty && ` · ${weight}`}
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          <ProjectDue project={project} />
          <StatusTag status={s.status} />
        </div>
      </div>

      {s.isEmpty ? (
        <p className="m-0 text-[15px] text-muted">{t("projects.emptyRow")}</p>
      ) : (
        <>
          <div
            className="flex h-[186px] flex-shrink-0 items-end justify-center overflow-hidden rounded-[22px] p-5"
            style={{ background: "var(--surface-inset)" }}
          >
            <SteelBars inputs={sections} width={460} height={146} max={4} align="center" className="max-w-full" />
          </div>
          <CostSplit summary={s} />
          <div className="flex flex-col">
            <CostLine label={t("projects.peek.material")} hint={weight} value={money(s, s.totalCost)} />
            {s.hasLabor && (
              <CostLine label={t("projects.split.labour")} hint={`${s.laborHours} h`} value={money(s, s.laborCost)} />
            )}
            {s.price.lines
              .filter((row) => row.line.unit !== "h" && row.amount !== 0)
              .map((row) => (
                <CostLine key={row.line.id} label={quoteLineName(row.line, t)} value={money(s, row.amount)} />
              ))}
            {s.hasPainting && <CostLine label={t("projects.peek.paint")} value={money(s, s.paintingCost)} />}
            {markup !== 0 && (
              <CostLine label={t("projects.markupMargin")} hint={`${s.marginPercent}%`} value={money(s, markup)} />
            )}
          </div>
        </>
      )}

      <div className="mt-auto flex flex-col gap-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <span className="text-[17px] font-semibold text-foreground">{t("projects.peek.total")}</span>
          <span
            className="fs-display-num font-mono text-[42px] leading-none font-semibold whitespace-nowrap"
            style={{ color: "var(--accent)", letterSpacing: -0.8 }}
          >
            {s.isEmpty ? "—" : money(s, s.quotedTotal)}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpen}
            aria-label={t("projects.openAria", { name: project.name })}
            className={DESK_PRIMARY}
          >
            {t("projects.openProject")}
          </button>
          <button
            type="button"
            disabled={s.isEmpty}
            onClick={() => actions.onPrintQuote(project)}
            className={DESK_QUIET}
          >
            <DeskIcon name="printer" />
            {t("projects.peek.print")}
          </button>
          <button type="button" onClick={() => actions.onDuplicate(project.id)} className={DESK_QUIET}>
            {t("projects.duplicate")}
          </button>
        </div>
      </div>
    </section>
  );
}

export function DeskProjectList({
  projects,
  marginPercent,
  actions,
  onOpenProject,
  attention,
  pipeline,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
}: {
  projects: Project[];
  marginPercent: number;
  actions: ProjectActions;
  onOpenProject: (id: string) => void;
  /** Null among archived jobs, where neither chases anything. */
  attention: ProjectAttention | null;
  pipeline: PipelineAggregates | null;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
}) {
  const t = useTranslations("command");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const picked = projects.find((p) => p.id === pickedId) ?? projects[0];
  if (!picked) return null;
  return (
    <div className="grid min-h-0 flex-1 gap-3 overflow-y-auto lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-1 lg:overflow-hidden">
      <section aria-label={t("nav.projects")} className="fs-pal-card flex min-h-0 min-w-0 flex-col p-2.5">
        {attention && <AttentionChips attention={attention} />}
        <div className="flex min-h-0 flex-1 flex-col gap-0.5 lg:overflow-y-auto">
          {projects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
              marginPercent={marginPercent}
              active={project.id === picked.id}
              checked={selectedIds.has(project.id)}
              anyChecked={selectedIds.size > 0}
              onPick={() => setPickedId(project.id)}
              onOpen={() => onOpenProject(project.id)}
              onToggleSelect={() => onToggleSelect(project.id)}
            />
          ))}
        </div>
        <div className="flex flex-shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-3 pt-3 pb-2 text-[15px] text-muted">
          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={selectedIds.size === projects.length}
              onChange={onToggleSelectAll}
              className={selectBox}
              aria-label={t("projects.selectAll")}
            />
            {pipeline
              ? t("customers.jobsCount", { count: pipeline.activeCount })
              : t("customers.jobsCount", { count: projects.length })}
          </label>
          {pipeline && (
            <>
              <span className="ml-auto font-mono" title={t("projects.pipeline.steel")}>
                {pipelineWeight(pipeline)}
              </span>
              {pipeline.avgMarginPercent !== null && (
                <span className="font-mono">
                  {t("projects.pipeline.margin")} {pipeline.avgMarginPercent.toFixed(1)}%
                </span>
              )}
              <span className="font-mono text-[17px] font-semibold text-foreground" title={t("projects.pipeline.value")}>
                € {fsMoney(pipeline.totalQuotedValue)}
              </span>
            </>
          )}
        </div>
      </section>
      <QuotePreview
        project={picked}
        marginPercent={marginPercent}
        actions={actions}
        onOpen={() => onOpenProject(picked.id)}
      />
    </div>
  );
}
