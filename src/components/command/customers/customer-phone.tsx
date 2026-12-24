"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsMoney } from "@ferroscale/metal-core";
import type { Customer } from "@/hooks/useCustomers";
import { projectStatus, type Project } from "@/hooks/useProjects";
import { customerStats } from "@/lib/customers/query";
import { projectQuotedValue } from "@/lib/projects/query";
import { projectSections } from "../projects/project-model";
import { ProjectDue } from "../projects/project-phone";
import { SteelTile } from "../steel-bar";

/**
 * Customers on the phone: a card each in the list, and the jobs card on a
 * customer's own page.
 */

/** Two letters from the name, the way a contact list would. */
function initials(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  const letters = words.length > 1 ? `${words[0][0]}${words[1][0]}` : (words[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

export function CustomerMonogram({ name, size = 50 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex flex-shrink-0 items-center justify-center font-semibold text-foreground"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.34),
        background: "var(--border)",
        fontSize: Math.round(size * 0.38),
      }}
    >
      {initials(name)}
    </span>
  );
}

export function PhoneCustomerCards({
  customers,
  projects,
  marginPercent,
  onSelect,
}: {
  customers: Customer[];
  projects: Project[];
  marginPercent: number;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations("command");
  return (
    <ul role="list" className="m-0 flex list-none flex-col gap-2 p-0">
      {customers.map((customer) => {
        const stats = customerStats(customer.id, projects, marginPercent);
        const money = (n: number) => `${CURRENCY_SYMBOLS[stats.currency] ?? "€"} ${fsMoney(n)}`;
        const openShare = stats.lifetimeValue > 0 ? Math.min(1, stats.openValue / stats.lifetimeValue) : 0;
        return (
          <li key={customer.id}>
            <button
              type="button"
              onClick={() => onSelect(customer.id)}
              className="fs-pal-group flex w-full cursor-pointer flex-col gap-3 px-3.5 py-3.5 text-left text-foreground"
              style={{ opacity: customer.archivedAt ? 0.6 : 1 }}
            >
              <span className="flex w-full items-center gap-3">
                <CustomerMonogram name={customer.name} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[19px] leading-6 font-semibold">{customer.name}</span>
                  <span className="block truncate text-[15px] text-muted">
                    {t("customers.jobsCount", { count: stats.jobs.length })}
                    {" · "}
                    {stats.overdueCount > 0 ? (
                      <span className="font-semibold" style={{ color: "var(--red-text)" }}>
                        {t("customers.overdueCount", { count: stats.overdueCount })}
                      </span>
                    ) : stats.openJobs.length > 0 ? (
                      t("customers.openCount", { count: stats.openJobs.length })
                    ) : (
                      t("customers.noOpen")
                    )}
                  </span>
                </span>
                {stats.openValue > 0 && (
                  <span className="flex-shrink-0 text-right whitespace-nowrap">
                    <span className="block font-mono text-[17px] leading-6 font-semibold">{money(stats.openValue)}</span>
                    <span className="block text-[14px] text-muted">{t("customers.openLabel")}</span>
                  </span>
                )}
              </span>
              {stats.lifetimeValue > 0 && (
                <span className="flex w-full items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-1.5 min-w-0 flex-1 overflow-hidden rounded-[3px]"
                    style={{ background: "var(--border)" }}
                  >
                    <span style={{ width: `${openShare * 100}%`, background: "var(--foreground)" }} />
                  </span>
                  <span className="text-[14px] whitespace-nowrap text-muted">
                    {t("customers.lifetimeAmount", { amount: money(stats.lifetimeValue) })}
                  </span>
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function JobRow({
  job,
  value,
  onOpen,
}: {
  job: Project;
  value: string;
  onOpen: () => void;
}) {
  const t = useTranslations("command");
  const heaviest = useMemo(() => projectSections(job)[0], [job]);
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={t("customers.openJob", { name: job.name })}
        className="flex min-h-[58px] w-full cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left text-foreground"
      >
        {heaviest ? (
          <SteelTile input={heaviest} size={46} />
        ) : (
          <span className="fs-pal-tile flex-shrink-0" style={{ width: 52, height: 46 }} aria-hidden="true" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] leading-5 font-semibold">{job.name}</span>
          <span className="flex items-center gap-2 truncate text-[14px] text-muted">
            {t(`projects.status.${projectStatus(job)}`)}
            <ProjectDue project={job} />
          </span>
        </span>
        <span className="flex-shrink-0 font-mono text-[16px] font-medium whitespace-nowrap">{value}</span>
      </button>
    </li>
  );
}

export function PhoneCustomerJobs({
  jobs,
  marginPercent,
  money,
  onOpenProject,
}: {
  jobs: Project[];
  marginPercent: number;
  money: (n: number) => string;
  onOpenProject: (projectId: string) => void;
}) {
  const t = useTranslations("command");
  if (jobs.length === 0) {
    return <p className="m-0 text-[15px] text-muted">{t("customers.noJobs")}</p>;
  }
  return (
    <ul role="list" className="m-0 list-none p-0">
      {jobs.map((job) => (
        <JobRow
          key={job.id}
          job={job}
          value={money(projectQuotedValue(job, marginPercent))}
          onOpen={() => onOpenProject(job.id)}
        />
      ))}
    </ul>
  );
}
