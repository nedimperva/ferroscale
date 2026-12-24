"use client";

import { useMemo, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import { isClosedProject, type Project } from "@/hooks/useProjects";
import { getDueDateUrgency } from "@/lib/projects/query";
import { ClientLink } from "../customers/client-link";
import { DuePill, SoftFigure } from "../phone/soft";
import { SteelBars } from "../steel-bar";
import type { ProjectActions } from "./project-actions";
import { formatShortDate, projectSections, projectSummary, type ProjectSummary } from "./project-model";
import { dueDisplay, MixBar, ProjectMenu } from "./project-views";

/**
 * Projects on the phone: a card a job in the list, and the card that heads
 * the job's own page. Both lead with the steel the job is made of, drawn, so
 * a job is recognised before its name is read.
 */

/** Late, close, or a plain date; nothing for a closed job or one with no date. */
export function ProjectDue({ project }: { project: Project }) {
  const t = useTranslations("command");
  if (!project.dueDate || isClosedProject(project)) return null;
  const due = dueDisplay(t, project);
  if (!due.flag) {
    return <DuePill tone="none" text={t("projects.dueOn", { date: formatShortDate(project.dueDate) })} />;
  }
  return <DuePill text={due.text} tone={getDueDateUrgency(project.dueDate).status === "overdue" ? "late" : "soon"} />;
}

export function PhoneProjectCard({
  project,
  marginPercent,
  actions,
  onOpen,
  selecting,
  selected,
  onToggleSelect,
}: {
  project: Project;
  marginPercent: number;
  actions: ProjectActions;
  onOpen: () => void;
  /** Picking jobs for the batch bar: a tap marks the card instead of opening it. */
  selecting: boolean;
  selected: boolean;
  onToggleSelect: () => void;
}) {
  const t = useTranslations("command");
  const s = projectSummary(project, marginPercent);
  const sections = useMemo(() => projectSections(project), [project]);
  return (
    <li
      className="fs-pal-group relative list-none"
      style={selected ? { boxShadow: "inset 0 0 0 2px var(--accent)" } : undefined}
    >
      <button
        type="button"
        onClick={selecting ? onToggleSelect : onOpen}
        aria-pressed={selecting ? selected : undefined}
        aria-label={
          selecting
            ? t("projects.selectAria", { name: project.name })
            : t("projects.openAria", { name: project.name })
        }
        className="flex w-full cursor-pointer flex-col gap-3 border-0 bg-transparent px-4 pt-3.5 pb-3.5 text-left text-foreground"
      >
        <span className="flex w-full items-start gap-2.5 pr-9">
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 text-[19px] leading-6 font-semibold">{project.name}</span>
            <span className="block truncate text-[15px] text-muted">
              {[
                project.client?.trim() || t("projects.unassigned"),
                project.category ? t(`projects.categories.${project.category}`) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </span>
          <SteelBars inputs={sections} width={104} height={54} className="mt-0.5" />
        </span>
        {s.isEmpty ? (
          <span className="text-[14px] text-muted">{t("projects.emptyRow")}</span>
        ) : (
          <span className="block w-full">
            <MixBar project={project} height={6} />
          </span>
        )}
        <span className="flex w-full flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-[14px] font-medium whitespace-nowrap text-foreground-secondary">
            {t(`projects.status.${s.status}`)}
          </span>
          <ProjectDue project={project} />
          {!s.isEmpty && (
            <span className="ml-auto flex items-baseline gap-2.5 whitespace-nowrap">
              <span className="font-mono text-[14px] text-muted">
                {fsWeight(s.totalWeightKg)} {fsWeightUnit()}
              </span>
              <span className="font-mono text-[17px] font-semibold">
                {s.currencySymbol} {fsMoney(s.quotedTotal)}
              </span>
            </span>
          )}
        </span>
      </button>
      {selecting ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 right-4 flex h-6 w-6 items-center justify-center rounded-full text-[14px] font-bold"
          style={
            selected
              ? { background: "var(--accent)", color: "var(--accent-contrast)" }
              : { boxShadow: "inset 0 0 0 2px var(--border-strong)" }
          }
        >
          {selected ? "✓" : ""}
        </span>
      ) : (
        <span className="absolute top-2 right-2">
          <ProjectMenu bare project={project} summary={s} actions={actions} onOpen={onOpen} />
        </span>
      )}
    </li>
  );
}

const SPLIT_COLORS = {
  material: "var(--foreground)",
  labour: "var(--foreground-secondary)",
  paint: "var(--border-strong)",
  markup: "var(--accent)",
} as const;

/** Where the net price goes: steel, work, the rest, and what is added on top. */
export function CostSplit({ summary }: { summary: ProjectSummary }) {
  const t = useTranslations("command");
  const parts = [
    { id: "material" as const, label: t("projects.peek.material"), amount: summary.totalCost },
    { id: "labour" as const, label: t("projects.split.labour"), amount: summary.laborCost },
    {
      id: "paint" as const,
      label: t("projects.split.paint"),
      amount: summary.additionalCostsTotal + summary.paintingCost,
    },
    {
      id: "markup" as const,
      label: t("projects.markupMargin"),
      amount: summary.materialQuotedTotal - summary.totalCost,
    },
  ].filter((part) => part.amount > 0);
  const total = parts.reduce((sum, part) => sum + part.amount, 0);
  if (parts.length < 2) return null;
  return (
    <div>
      <div className="flex h-2.5 gap-px overflow-hidden rounded-[5px]" aria-hidden="true">
        {parts.map((part) => (
          <span
            key={part.id}
            style={{ width: `${(part.amount / total) * 100}%`, background: SPLIT_COLORS[part.id] }}
          />
        ))}
      </div>
      <ul className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-0.5 p-0">
        {parts.map((part) => (
          <li key={part.id} className="flex items-center gap-1.5 text-[14px] text-foreground-secondary">
            <span
              aria-hidden="true"
              className="h-2 w-2 flex-shrink-0 rounded-[3px]"
              style={{ background: SPLIT_COLORS[part.id] }}
            />
            {part.label} {Math.round((part.amount / total) * 100)}%
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The card that heads a job's page on the phone. */
export function PhoneProjectHead({
  project,
  summary,
  onOpenCustomer,
  title,
  status,
  menu,
}: {
  project: Project;
  summary: ProjectSummary;
  onOpenCustomer?: (customerId: string) => void;
  /** The name, which edits in place. */
  title: ReactNode;
  status: ReactNode;
  menu: ReactNode;
}) {
  const t = useTranslations("command");
  const sections = useMemo(() => projectSections(project), [project]);
  const price = `${summary.currencySymbol} ${fsMoney(summary.grossTotal)}`;
  return (
    <section aria-label={project.name} className="fs-pal-card px-2 pt-4 pb-2">
      <div className="flex items-start gap-2 px-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0">{title}</div>
          <div className="truncate text-[15px] text-muted">
            <ClientLink project={project} onOpenCustomer={onOpenCustomer} />
            {project.category && ` · ${t(`projects.categories.${project.category}`)}`}
          </div>
        </div>
        {menu}
      </div>
      {sections.length > 0 && (
        <div className="px-2.5 pt-3">
          <SteelBars inputs={sections} width={310} height={88} max={4} align="start" className="max-w-full" />
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-2.5 pt-3.5 pb-3">
        <span
          className="font-mono leading-none fs-display-num whitespace-nowrap"
          style={{
            fontSize: price.length <= 11 ? 40 : 32,
            letterSpacing: -0.8,
            fontWeight: 600,
            color: "var(--accent)",
          }}
          title={t("projects.stats.grandTotalQuote")}
        >
          {/* The same figure the Quote tab leads with: with VAT when the job
              charges it. */}
          {price}
        </span>
        {status}
      </div>
      <div className="flex flex-col gap-3 px-2.5 pb-3 empty:hidden">
        <CostSplit summary={summary} />
        <ProjectDue project={project} />
      </div>
      <div className="flex gap-1.5">
        <SoftFigure
          label={t("projects.stats.weight")}
          value={`${fsWeight(summary.totalWeightKg)} ${fsWeightUnit()}`}
        />
        <SoftFigure label={t("projects.stats.items")} value={String(summary.itemCount)} />
        <SoftFigure label={t("projects.markupMargin")} value={`${summary.marginPercent}%`} />
      </div>
    </section>
  );
}
