"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsMoney } from "@ferroscale/metal-core";
import type { Customer } from "@/hooks/useCustomers";
import { isClosedProject, projectStatus, type Project } from "@/hooks/useProjects";
import { customerStats } from "@/lib/customers/query";
import { projectQuotedValue } from "@/lib/projects/query";
import { DeskIcon } from "../desktop/desk-atoms";
import { projectSections } from "../projects/project-model";
import { ProjectDue } from "../projects/project-phone";
import { SteelBars } from "../steel-bar";
import { CustomerMonogram } from "./customer-phone";

/** As many of a customer's jobs as fit beside their name. */
const JOBS_IN_ROW = 3;
/** The second and third tile wait for a window wide enough to read them in. */
const TILE_SHOWN = ["flex", "hidden lg:flex", "hidden xl:flex"];

function JobTile({
  job,
  value,
  onOpen,
  shown,
}: {
  job: Project;
  value: string;
  onOpen: () => void;
  shown: string;
}) {
  const t = useTranslations("command");
  const sections = useMemo(() => projectSections(job), [job]);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t("customers.openJob", { name: job.name })}
      className={`${shown} min-w-0 max-w-[280px] flex-1 basis-0 cursor-pointer items-center gap-3 rounded-[20px] border-0 bg-[var(--surface-inset)] px-3.5 py-3 text-left text-foreground hover:bg-[var(--border)]`}
    >
      <SteelBars inputs={sections} width={68} height={48} max={2} align="center" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold">{job.name}</span>
        <span className="block truncate font-mono text-[15px] text-foreground-secondary">{value}</span>
        <span className="flex min-h-[24px] items-center">
          {job.dueDate && !isClosedProject(job) ? (
            <ProjectDue project={job} />
          ) : (
            <span className="truncate text-[14px] text-muted">{t(`projects.status.${projectStatus(job)}`)}</span>
          )}
        </span>
      </span>
    </button>
  );
}

/**
 * The customers, a card each: who they are on the left, the jobs you are most
 * likely to want next beside them, and what they are worth on the right. The
 * name opens the customer; a job opens the job.
 */
export function CustomerRows({
  customers,
  projects,
  marginPercent,
  onSelect,
  onOpenProject,
  onNewProject,
}: {
  customers: Customer[];
  projects: Project[];
  marginPercent: number;
  onSelect: (id: string) => void;
  onOpenProject: (projectId: string) => void;
  onNewProject: (customerId: string) => void;
}) {
  const t = useTranslations("command");
  return (
    <ul role="list" className="m-0 flex list-none flex-col gap-3 p-0">
      {customers.map((customer) => {
        const stats = customerStats(customer.id, projects, marginPercent);
        const symbol = CURRENCY_SYMBOLS[stats.currency] ?? "€";
        const money = (n: number) => (n > 0 ? `${symbol} ${fsMoney(n)}` : "—");
        const status =
          stats.overdueCount > 0
            ? { text: t("customers.overdueCount", { count: stats.overdueCount }), late: true }
            : stats.openJobs.length > 0
              ? { text: t("customers.openCount", { count: stats.openJobs.length }), late: false }
              : { text: t("customers.noOpen"), late: false };
        // Open jobs first, then the rest, newest first within each.
        const open = new Set(stats.openJobs.map((job) => job.id));
        const jobs = [...stats.openJobs, ...stats.jobs.filter((job) => !open.has(job.id))].slice(0, JOBS_IN_ROW);
        return (
          <li
            key={customer.id}
            className="fs-pal-card flex min-h-[116px] items-center gap-3 p-3"
            style={{ opacity: customer.archivedAt ? 0.6 : 1 }}
          >
            <button
              type="button"
              onClick={() => onSelect(customer.id)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 self-stretch rounded-[20px] border-0 bg-transparent px-2 text-left text-foreground hover:bg-[var(--surface-inset)] md:w-[250px] md:flex-none"
            >
              <CustomerMonogram name={customer.name} size={56} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[19px] leading-6 font-semibold">{customer.name}</span>
                <span className="block truncate text-[15px] text-muted">
                  <span>{t("customers.jobsCount", { count: stats.jobs.length })}</span>
                  {" · "}
                  <span style={status.late ? { color: "var(--red-text)", fontWeight: 600 } : undefined}>
                    {status.text}
                  </span>
                </span>
              </span>
            </button>
            <div className="hidden min-w-0 flex-1 items-stretch gap-2 self-stretch md:flex">
              {jobs.map((job, i) => (
                <JobTile
                  key={job.id}
                  job={job}
                  value={money(projectQuotedValue(job, marginPercent))}
                  onOpen={() => onOpenProject(job.id)}
                  shown={TILE_SHOWN[i]}
                />
              ))}
              {!customer.archivedAt && (
                <button
                  type="button"
                  onClick={() => onNewProject(customer.id)}
                  aria-label={t("customers.newProjectFor", { name: customer.name })}
                  title={t("customers.newProject")}
                  className="flex w-[50px] flex-shrink-0 cursor-pointer items-center justify-center rounded-[20px] bg-transparent text-foreground-secondary hover:bg-[var(--surface-inset)]"
                  style={{ border: "2px dashed var(--border)" }}
                >
                  <DeskIcon name="plus" size={18} />
                </button>
              )}
            </div>
            <span className="flex-shrink-0 px-2 text-right whitespace-nowrap">
              <span
                className="block font-mono text-[20px] leading-7 font-semibold"
                style={{ color: stats.openValue > 0 ? "var(--accent)" : "var(--muted)" }}
                title={t("customers.kpi.openValue")}
              >
                {money(stats.openValue)}
              </span>
              {stats.lifetimeValue > 0 && (
                <span className="block text-[14px] text-muted">
                  {t("customers.lifetimeAmount", { amount: money(stats.lifetimeValue) })}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Active / Archived — a place you go, like the archived bucket on Projects. */
export function CustomerFilterChips({
  archived,
  onChange,
  compact = false,
}: {
  archived: boolean;
  onChange: (archived: boolean) => void;
  compact?: boolean;
}) {
  const t = useTranslations("command");
  return (
    <div className={compact ? "flex gap-1.5" : "fs-seg"} role="group" aria-label={t("customers.filterAria")}>
      <button
        type="button"
        aria-pressed={!archived}
        onClick={() => onChange(false)}
        className={compact ? "fs-pill" : undefined}
      >
        {t("customers.filterActive")}
      </button>
      <button
        type="button"
        aria-pressed={archived}
        onClick={() => onChange(true)}
        className={compact ? "fs-pill" : undefined}
      >
        {t("customers.filterArchived")}
      </button>
    </div>
  );
}
