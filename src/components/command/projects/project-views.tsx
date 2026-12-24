"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { Project, ProjectStatus } from "@/hooks/useProjects";
import { isClosedProject } from "@/hooks/useProjects";
import { getDueDateUrgency } from "@/lib/projects/query";
import { computeProjectProcurementSummary } from "@/lib/projects/cutting";
import { quoteLineName } from "@/lib/projects/rate-card";
import { RowMenu } from "../row-menu";
import { SteelBars } from "../steel-bar";
import { formatRelativeTime, projectMix, projectSections, projectSummary, type ProjectSummary } from "./project-model";
import type { ProjectActions } from "./project-actions";

/**
 * Two of the three ways the wide workspace can lay the same list out: cards
 * (what a job is made of) and a board (where it stands). The third, the list
 * with its quote beside it, is in project-desk.tsx. All three read one
 * `ProjectSummary` per project and share one menu, so a number means the same
 * thing in each.
 */

/** The columns of an active board, left to right: a job's life in order. */
export const BOARD_STATUSES: ProjectStatus[] = ["draft", "quoted", "progress", "hold", "done"];

export const STATUS_DOT: Record<ProjectStatus, string> = {
  draft: "var(--border)",
  quoted: "var(--border-strong)",
  progress: "var(--accent)",
  hold: "var(--accent-text)",
  done: "var(--green-text, var(--foreground))",
  archived: "var(--foreground-secondary)",
};

const MIX_COLORS = ["var(--foreground)", "var(--foreground-secondary)", "var(--border-strong)", "var(--border)"];

type CommandT = ReturnType<typeof useTranslations>;

export function money(s: ProjectSummary, n: number): string {
  return `${s.currencySymbol} ${fsMoney(n)}`;
}

export function weightText(s: ProjectSummary): string {
  return s.isEmpty ? "—" : `${fsWeight(s.totalWeightKg)} ${fsWeightUnit()}`;
}

/** Due label and the one colour it earns: red when late, terracotta when close. */
export function dueDisplay(t: CommandT, project: Project) {
  const urgency = getDueDateUrgency(project.dueDate);
  const closed = isClosedProject(project);
  if (closed || urgency.status === "none") {
    return { text: project.dueDate && !closed ? project.dueDate : "—", color: "var(--muted)", flag: false };
  }
  if (urgency.status === "overdue") {
    return { text: t("projects.urgency.overdue", { days: Math.abs(urgency.daysDiff) }), color: "var(--red-text)", flag: true };
  }
  if (urgency.status === "today") {
    return { text: t("projects.urgency.today"), color: "var(--accent-text)", flag: true };
  }
  if (urgency.status === "soon") {
    return { text: t("projects.urgency.soon", { days: urgency.daysDiff }), color: "var(--accent-text)", flag: true };
  }
  return { text: project.dueDate ?? "—", color: "var(--muted)", flag: false };
}

export function ProjectMenu({
  project,
  summary,
  actions,
  onOpen,
  moveTo,
  bare,
}: {
  project: Project;
  summary: ProjectSummary;
  actions: ProjectActions;
  onOpen: () => void;
  /** Board only: the keyboard route for what dragging does. */
  moveTo?: ProjectStatus[];
  /** On a card: a trigger with no fill. */
  bare?: boolean;
}) {
  const t = useTranslations("command");
  return (
    <RowMenu
      soft
      bare={bare}
      size={40}
      ariaLabel={project.name}
      items={[
        { id: "open", label: t("common.open"), onSelect: onOpen },
        ...(moveTo ?? []).map((status) => ({
          id: `move-${status}`,
          label: t("projects.board.moveTo", { status: t(`projects.status.${status}`) }),
          onSelect: () => actions.onUpdateMeta(project.id, { status }),
        })),
        {
          id: "quote",
          label: t("quote.short"),
          disabled: summary.isEmpty,
          onSelect: () => actions.onPrintQuote(project),
        },
        { id: "duplicate", label: t("projects.duplicate"), onSelect: () => actions.onDuplicate(project.id) },
        {
          id: "archive",
          label: summary.status === "archived" ? t("common.unarchive") : t("common.archive"),
          onSelect: () =>
            actions.onUpdateMeta(project.id, {
              status: summary.status === "archived" ? "draft" : "archived",
            }),
        },
        { id: "delete", label: t("common.delete"), danger: true, onSelect: () => actions.onDelete(project.id) },
      ]}
    />
  );
}

export function MixBar({ project, height, showLabels }: { project: Project; height: number; showLabels?: boolean }) {
  const t = useTranslations("command");
  const mix = useMemo(() => projectMix(project, t("projects.mixOther")), [project, t]);
  if (mix.length === 0) {
    return <div style={{ height, background: "var(--surface-inset)" }} aria-hidden />;
  }
  return (
    <>
      <div className="fs-mix flex" style={{ height, gap: 1 }} aria-hidden>
        {mix.map((m, i) => (
          <div key={m.label} style={{ height, width: `${m.pct}%`, background: MIX_COLORS[i] }} />
        ))}
      </div>
      {showLabels && (
        <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-0.5 text-[13px] text-muted">
          {mix.map((m) => (
            <span key={m.label}>
              {m.label} {m.pct}%
            </span>
          ))}
        </div>
      )}
    </>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="min-w-0">
      <div className="truncate text-[13px] text-muted">{label}</div>
      <div className="truncate font-mono text-[14px] font-medium" style={{ color: color ?? "var(--foreground)" }}>
        {value}
      </div>
    </div>
  );
}

/** Where a job stands, in a quiet pill. */
export function StatusTag({ status }: { status: ProjectStatus }) {
  const t = useTranslations("command");
  return (
    <span
      className="inline-flex h-8 flex-shrink-0 items-center rounded-full px-3.5 text-[14px] font-medium whitespace-nowrap text-foreground"
      style={{ background: "var(--surface-inset)" }}
    >
      {t(`projects.status.${status}`)}
    </span>
  );
}

/**
 * Red only when nothing is left once the steel and the work sent out are
 * paid; a job with no markup on the steel but paid services is grey, not
 * an alarm.
 */
function marginColor(s: ProjectSummary): string {
  if (s.isEmpty) return "var(--foreground)";
  if (s.price.kept <= 0) return "var(--red-text)";
  return s.marginPercent <= 0 ? "var(--muted)" : "var(--foreground)";
}

export const selectBox = "accent-[var(--accent)] cursor-pointer";

/** One line of a cost build-up: what, how much of it, and the figure. */
export function CostLine({ label, hint, value }: { label: string; hint?: string; value: string }) {
  return (
    <div className="flex items-baseline gap-3 py-1.5 text-[15px]">
      <span className="min-w-0 truncate text-foreground-secondary">{label}</span>
      {hint && <span className="truncate text-[14px] text-muted">{hint}</span>}
      <span className="ml-auto font-mono font-medium whitespace-nowrap">{value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Cards                                                              */
/* ------------------------------------------------------------------ */

function ProjectCard({
  project,
  marginPercent,
  actions,
  onOpen,
  selected,
  onToggleSelect,
}: {
  project: Project;
  marginPercent: number;
  actions: ProjectActions;
  onOpen: () => void;
  selected: boolean;
  onToggleSelect: () => void;
}) {
  const t = useTranslations("command");
  const s = projectSummary(project, marginPercent);
  const due = dueDisplay(t, project);
  // Yield is the cut-list result for the whole job: only a job with bars or
  // plates to cut has one.
  const yieldPercent = useMemo(() => computeProjectProcurementSummary(project).globalYieldPercent, [project]);
  const belowDefault = !s.isEmpty && project.marginPercent !== undefined && project.marginPercent < marginPercent;
  const sections = useMemo(() => projectSections(project), [project]);
  // The checkbox stays out of the way until the card is in play.
  const reveal = `transition-opacity ${selected ? "opacity-100" : "opacity-0"} group-hover:opacity-100 focus-visible:opacity-100`;
  return (
    <article
      className="fs-pal-card group relative flex flex-col p-5"
      style={selected ? { boxShadow: "inset 0 0 0 2px var(--accent)" } : undefined}
    >
      <div className="flex items-start gap-1.5">
        <div className="flex h-[74px] min-w-0 flex-1 items-end overflow-hidden">
          <SteelBars inputs={sections} width={220} height={74} align="start" className="max-w-full" />
        </div>
        <input
          type="checkbox"
          checked={selected}
          onChange={onToggleSelect}
          className={`${selectBox} ${reveal} mt-3 mr-1.5`}
          aria-label={t("projects.selectAria", { name: project.name })}
        />
        <StatusTag status={s.status} />
        <div className="-mt-1 -mr-2.5">
          <ProjectMenu bare project={project} summary={s} actions={actions} onOpen={onOpen} />
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        aria-label={t("projects.openAria", { name: project.name })}
        className="mt-3 w-full min-w-0 rounded-lg border-0 bg-transparent p-0 text-left cursor-pointer"
      >
        <span className="block truncate text-[20px] leading-[1.25] font-semibold">{project.name}</span>
        <span className="block truncate text-[15px] text-muted">
          {[
            project.client?.trim() || t("projects.unassigned"),
            project.category ? t(`projects.categories.${project.category}`) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <span className="mt-2.5 block font-mono text-[26px] leading-none font-semibold" style={{ color: "var(--accent)" }}>
          {s.isEmpty ? "—" : money(s, s.quotedTotal)}
        </span>
      </button>

      <div className="mt-3.5">
        <MixBar project={project} height={8} showLabels />
      </div>

      <div className="mt-3.5 grid grid-cols-4 gap-2 rounded-2xl px-3 py-2.5" style={{ background: "var(--surface-inset)" }}>
        <Stat label={t("projects.stats.weight")} value={weightText(s)} />
        <Stat
          label={t("projects.stats.margin")}
          value={s.isEmpty ? "—" : `${s.marginPercent}%`}
          color={marginColor(s)}
        />
        <Stat label={t("projects.stats.yield")} value={yieldPercent > 0 ? `${Math.round(yieldPercent)}%` : "—"} />
        <Stat label={t("projects.stats.due")} value={due.text} color={due.color} />
      </div>

      {!s.isEmpty && (
        <div className="mt-2.5">
          <CostLine label={t("projects.peek.material")} value={money(s, s.materialQuotedTotal)} />
          {s.hasLabor && (
            <CostLine label={t("projects.peek.labour", { hours: s.laborHours })} value={money(s, s.laborCost)} />
          )}
          {s.price.lines
            .filter((row) => row.line.unit !== "h" && row.amount !== 0)
            .map((row) => (
              <CostLine key={row.line.id} label={quoteLineName(row.line, t)} value={money(s, row.amount)} />
            ))}
          {s.hasPainting && <CostLine label={t("projects.peek.paint")} value={money(s, s.paintingCost)} />}
          {belowDefault && (
            <CostLine
              label={t("projects.card.marginBelow", { margin: s.marginPercent, default: marginPercent })}
              value={t("projects.card.included")}
            />
          )}
        </div>
      )}

      <div className="mt-auto pt-2.5 text-[14px] text-muted">
        {s.isEmpty
          ? t("projects.emptyRow")
          : `${t("projects.itemCount", { count: s.itemCount })} · ${t("projects.updatedAgo", { ago: formatRelativeTime(project.updatedAt, t) })}`}
      </div>
    </article>
  );
}

export function ProjectCards(props: {
  projects: Project[];
  marginPercent: number;
  actions: ProjectActions;
  onOpenProject: (id: string) => void;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(360px, 100%), 1fr))" }}>
      {props.projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          marginPercent={props.marginPercent}
          actions={props.actions}
          onOpen={() => props.onOpenProject(project.id)}
          selected={props.selectedIds.has(project.id)}
          onToggleSelect={() => props.onToggleSelect(project.id)}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Board                                                              */
/* ------------------------------------------------------------------ */

function BoardCard({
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
  const due = dueDisplay(t, project);
  const moveTo = BOARD_STATUSES.filter((status) => status !== s.status);
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", project.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className="fs-pal-card cursor-grab p-4"
      style={{ borderRadius: 20 }}
    >
      <div className="flex items-start gap-1">
        <button
          type="button"
          onClick={onOpen}
          aria-label={t("projects.openAria", { name: project.name })}
          className="min-w-0 flex-1 rounded-lg border-0 bg-transparent p-0 text-left cursor-pointer"
        >
          <span className="block truncate text-[17px] leading-[1.25] font-semibold">{project.name}</span>
          <span className="block truncate text-[14px] text-muted">
            {project.client?.trim() || t("projects.unassigned")}
          </span>
          <span className="mt-1.5 block font-mono text-[17px] font-semibold whitespace-nowrap" style={{ color: "var(--accent)" }}>
            {s.isEmpty ? "—" : money(s, s.quotedTotal)}
          </span>
        </button>
        <div className="-mt-2 -mr-2.5">
          <ProjectMenu bare project={project} summary={s} actions={actions} onOpen={onOpen} moveTo={moveTo} />
        </div>
      </div>
      <div className="mt-2.5">
        <MixBar project={project} height={6} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1.5">
        <Stat label={t("projects.stats.weight")} value={weightText(s)} />
        <Stat label={t("projects.stats.margin")} value={s.isEmpty ? "—" : `${s.marginPercent}%`} color={marginColor(s)} />
        <Stat label={t("projects.stats.items")} value={s.isEmpty ? "—" : String(s.itemCount)} />
        <Stat label={t("projects.stats.due")} value={due.text} color={due.color} />
      </div>
    </div>
  );
}

export function ProjectBoard({
  projects,
  statuses,
  marginPercent,
  actions,
  onOpenProject,
}: {
  projects: Project[];
  statuses: ProjectStatus[];
  marginPercent: number;
  actions: ProjectActions;
  onOpenProject: (id: string) => void;
}) {
  const t = useTranslations("command");
  const [over, setOver] = useState<ProjectStatus | null>(null);
  const columns = useMemo(
    () =>
      statuses.map((status) => {
        const cards = projects.filter((p) => projectSummary(p, marginPercent).status === status);
        const total = cards.reduce((sum, p) => sum + projectSummary(p, marginPercent).quotedTotal, 0);
        const symbol = cards[0] ? projectSummary(cards[0], marginPercent).currencySymbol : "€";
        return { status, cards, total, symbol };
      }),
    [projects, statuses, marginPercent],
  );

  return (
    <div className="flex min-h-[360px] flex-1 gap-3 overflow-x-auto pb-1">
      {columns.map((col) => (
        <div
          key={col.status}
          onDragOver={(e) => {
            e.preventDefault();
            if (over !== col.status) setOver(col.status);
          }}
          onDragLeave={() => setOver((cur) => (cur === col.status ? null : cur))}
          onDrop={(e) => {
            e.preventDefault();
            setOver(null);
            const id = e.dataTransfer.getData("text/plain");
            if (id) actions.onUpdateMeta(id, { status: col.status });
          }}
          className="flex min-w-[240px] flex-[1_0_240px] flex-col gap-2 rounded-[24px] p-1.5"
          style={{ background: over === col.status ? "var(--accent-surface)" : undefined }}
        >
          <div className="flex items-baseline justify-between gap-2 px-2.5 py-1.5">
            <span className="flex items-center gap-2 text-[15px] font-semibold">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: STATUS_DOT[col.status] }} />
              {t(`projects.status.${col.status}`)}
              <span className="font-medium text-muted">{col.cards.length}</span>
            </span>
            <span className="font-mono text-[14px] text-muted">
              {col.cards.length ? `${col.symbol} ${fsMoney(col.total)}` : "—"}
            </span>
          </div>
          {col.cards.map((project) => (
            <BoardCard
              key={project.id}
              project={project}
              marginPercent={marginPercent}
              actions={actions}
              onOpen={() => onOpenProject(project.id)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
