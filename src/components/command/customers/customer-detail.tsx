"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsMoney } from "@ferroscale/metal-core";
import type { Customer, CustomerPatch } from "@/hooks/useCustomers";
import type { Project } from "@/hooks/useProjects";
import { customerStats } from "@/lib/customers/query";
import { DeskIcon } from "../desktop/desk-atoms";
import { projectSections, projectSummary } from "../projects/project-model";
import { ProjectDue } from "../projects/project-phone";
import { MixBar, money, StatusTag, weightText } from "../projects/project-views";
import { SteelBars } from "../steel-bar";
import { RowMenu } from "../row-menu";
import { DESK_PRIMARY, DESK_QUIET, SOFT_PRIMARY, SOFT_QUIET, SoftCard, SoftFigure } from "../phone/soft";
import { CustomerMonogram, PhoneCustomerJobs } from "./customer-phone";
import type { CustomerActions } from "./customer-actions";
import { useRateCard } from "../projects/use-rate-card";
import { pricingLabel } from "@/lib/projects/rate-card";

const FIELD_KEYS = ["name", "contact", "phone", "email"] as const;
type FieldKey = (typeof FIELD_KEYS)[number];

/**
 * One customer: who they are, what they are worth, the defaults their new
 * quotes start from, and every job they have had. Fields save on blur, not on
 * every keystroke — a rename rewrites the client on each of their jobs, and
 * that should happen once, not once per letter.
 *
 * Keyed by customer id by the caller, so switching customers resets the
 * drafts instead of carrying one customer's half-typed phone to the next.
 */
export function CustomerDetail({
  customer,
  projects,
  marginPercent,
  actions,
  onOpenProject,
  compact = false,
}: {
  customer: Customer;
  projects: Project[];
  marginPercent: number;
  actions: CustomerActions;
  onOpenProject: (projectId: string) => void;
  compact?: boolean;
}) {
  const t = useTranslations("command");
  const { presets, defaultPresetId } = useRateCard();
  const stats = customerStats(customer.id, projects, marginPercent);
  const symbol = CURRENCY_SYMBOLS[stats.currency] ?? "€";
  const amount = (n: number) => (n > 0 ? `${symbol} ${fsMoney(n)}` : "—");
  const archived = Boolean(customer.archivedAt);
  const canDelete = stats.jobs.length === 0;
  const margin = customer.marginPercent ?? marginPercent;

  const [drafts, setDrafts] = useState<Record<FieldKey | "notes", string>>({
    name: customer.name,
    contact: customer.contact ?? "",
    phone: customer.phone ?? "",
    email: customer.email ?? "",
    notes: customer.notes ?? "",
  });

  const commit = (key: FieldKey | "notes") => {
    const value = drafts[key].trim();
    const current = (key === "name" ? customer.name : customer[key]) ?? "";
    if (value === current) return;
    if (key === "name" && !value) {
      setDrafts((d) => ({ ...d, name: customer.name }));
      return;
    }
    actions.onUpdate(customer.id, { [key]: value } as CustomerPatch);
  };

  const fieldLabel: Record<FieldKey, string> = {
    name: t("customers.fields.name"),
    contact: t("customers.fields.contact"),
    phone: t("customers.fields.phone"),
    email: t("customers.fields.email"),
  };
  const fieldPlaceholder: Record<FieldKey, string> = {
    name: t("customers.fields.namePlaceholder"),
    contact: t("customers.fields.contactPlaceholder"),
    phone: t("customers.fields.phonePlaceholder"),
    email: t("customers.fields.emailPlaceholder"),
  };
  const fieldType: Record<FieldKey, string> = { name: "text", contact: "text", phone: "tel", email: "email" };

  const kpis = [
    { label: t("customers.kpi.openValue"), value: amount(stats.openValue) },
    { label: t("customers.kpi.lifetime"), value: amount(stats.lifetimeValue) },
    { label: t("customers.kpi.open"), value: String(stats.openJobs.length) },
    { label: t("customers.kpi.jobs"), value: t("customers.jobsCount", { count: stats.jobs.length }) },
  ];

  const fieldInput = (key: FieldKey, className: string, style?: React.CSSProperties) => (
    <input
      type={fieldType[key]}
      value={drafts[key]}
      onChange={(e) => setDrafts((d) => ({ ...d, [key]: e.target.value }))}
      onBlur={() => commit(key)}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      placeholder={fieldPlaceholder[key]}
      className={className}
      style={style}
    />
  );
  const notesInput = (className: string, style?: React.CSSProperties) => (
    <textarea
      value={drafts.notes}
      onChange={(e) => setDrafts((d) => ({ ...d, notes: e.target.value }))}
      onBlur={() => commit("notes")}
      rows={3}
      placeholder={t("customers.fields.notesPlaceholder")}
      className={className}
      style={style}
    />
  );
  const shopPreset = presets.find((p) => p.id === defaultPresetId);
  const presetSelect = (className: string, style?: React.CSSProperties) => (
    <select
      value={customer.presetId ?? ""}
      onChange={(e) => actions.onUpdate(customer.id, { presetId: e.target.value || null })}
      aria-label={t("customers.preset")}
      className={className}
      style={style}
      data-customer-preset=""
    >
      <option value="">
        {t("customers.presetShop", {
          name: shopPreset ? pricingLabel(shopPreset.name, t, "presets") : t("rates.defaultPresetNone"),
        })}
      </option>
      {presets.map((p) => (
        <option key={p.id} value={p.id}>
          {pricingLabel(p.name, t, "presets")}
        </option>
      ))}
    </select>
  );

  const contactLine = [customer.contact, customer.phone].filter(Boolean).join(" · ");

  if (compact) {
    const phoneField = "h-[46px] w-full border-0 bg-[var(--surface-inset)] px-3.5 text-foreground placeholder:text-muted";
    return (
      <div className="flex flex-col gap-2 pb-4">
        <section aria-label={customer.name} className="fs-pal-card px-2 pt-3.5 pb-2">
          <div className="flex items-center gap-3 px-2">
            <CustomerMonogram name={customer.name} size={56} />
            <div className="min-w-0 flex-1">
              <h2 className="fs-title m-0 line-clamp-2 text-[24px] leading-7">{customer.name}</h2>
              <div className="truncate text-[15px] text-muted">
                {archived ? t("customers.statusArchived") : contactLine || t("customers.statusActive")}
              </div>
            </div>
            <RowMenu
              soft
              size={44}
              ariaLabel={t("common.more")}
              items={[
                {
                  id: "archive",
                  label: archived ? t("customers.restore") : t("customers.archive"),
                  onSelect: () => actions.onSetArchived(customer.id, !archived),
                },
                {
                  id: "delete",
                  label: t("customers.delete"),
                  danger: true,
                  disabled: !canDelete,
                  onSelect: () => actions.onDelete(customer.id),
                },
              ]}
            />
          </div>
          <div className="mt-3.5 grid grid-cols-2 gap-1.5">
            {kpis.map((kpi) => (
              <SoftFigure key={kpi.label} label={kpi.label} value={kpi.value} />
            ))}
          </div>
        </section>

        <SoftCard
          title={t("customers.jobs")}
          action={
            !archived && (
              <button
                type="button"
                onClick={() => actions.onNewProject(customer.id)}
                className={SOFT_PRIMARY}
                style={{ height: 40, marginRight: -4 }}
              >
                <DeskIcon name="plus" stroke="var(--action-contrast)" />
                {t("customers.newProject")}
              </button>
            )
          }
        >
          <PhoneCustomerJobs
            jobs={stats.jobs}
            marginPercent={marginPercent}
            money={amount}
            onOpenProject={onOpenProject}
          />
        </SoftCard>

        <SoftCard title={t("customers.defaults")}>
          <div className="flex min-h-[48px] items-center gap-2">
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] text-foreground">{t("customers.margin")}</span>
              {customer.marginPercent === undefined ? (
                <span className="block text-[14px] text-muted">{t("customers.marginShopDefault")}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => actions.onUpdate(customer.id, { marginPercent: null })}
                  className="cursor-pointer border-0 bg-transparent p-0 text-[14px] font-medium"
                  style={{ color: "var(--accent-text)" }}
                >
                  {t("customers.marginUseShop")}
                </button>
              )}
            </span>
            <button
              type="button"
              onClick={() => actions.onUpdate(customer.id, { marginPercent: Math.max(0, margin - 1) })}
              aria-label={t("customers.marginDown")}
              className={SOFT_QUIET}
              style={{ width: 44, padding: 0, fontSize: 20 }}
            >
              −
            </button>
            <span className="w-12 text-center font-mono text-[17px] font-semibold" aria-live="polite">
              {margin}%
            </span>
            <button
              type="button"
              onClick={() => actions.onUpdate(customer.id, { marginPercent: margin + 1 })}
              aria-label={t("customers.marginUp")}
              className={SOFT_QUIET}
              style={{ width: 44, padding: 0, fontSize: 20 }}
            >
              +
            </button>
          </div>
          <label className="mt-2 flex flex-col gap-1.5">
            <span className="text-[14px] text-muted">{t("customers.preset")}</span>
            {presetSelect(`${phoneField} cursor-pointer`)}
          </label>
        </SoftCard>

        <SoftCard title={t("customers.details")}>
          <div className="flex flex-col gap-2.5">
            {FIELD_KEYS.map((key) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="text-[14px] text-muted">{fieldLabel[key]}</span>
                {fieldInput(key, phoneField)}
              </label>
            ))}
            <label className="flex flex-col gap-1">
              <span className="text-[14px] text-muted">{t("customers.fields.notes")}</span>
              {notesInput(`${phoneField} h-auto py-2.5`)}
            </label>
          </div>
        </SoftCard>
        <p className="m-0 px-4 text-[14px] text-muted">
          {canDelete ? t("customers.deleteFree") : t("customers.deleteBlocked", { count: stats.jobs.length })}
        </p>
      </div>
    );
  }

  const field = "w-full border-0 bg-transparent p-0 text-[16px] font-medium text-foreground placeholder:text-muted";
  const tray = "block rounded-2xl bg-[var(--surface-inset)] px-3.5 pt-2 pb-2.5";
  const stepper = (label: string, onClick: () => void, glyph: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={DESK_QUIET}
      style={{ width: 40, height: 40, padding: 0, fontSize: 20 }}
    >
      {glyph}
    </button>
  );

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto">
      <section aria-label={customer.name} className="fs-pal-card flex-shrink-0 p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <CustomerMonogram name={customer.name} size={64} />
          <div className="min-w-[200px] flex-1">
            <h1 className="fs-title m-0 truncate text-[28px] leading-9">{customer.name}</h1>
            <div className="truncate text-[15px] text-muted">
              {archived ? t("customers.statusArchived") : contactLine || t("customers.statusActive")}
            </div>
          </div>
          <div className="flex flex-shrink-0 gap-2">
            {!archived && (
              <button type="button" onClick={() => actions.onNewProject(customer.id)} className={DESK_PRIMARY}>
                <DeskIcon name="plus" stroke="var(--action-contrast)" />
                {t("customers.newProject")}
              </button>
            )}
            <button
              type="button"
              onClick={() => actions.onSetArchived(customer.id, !archived)}
              className={DESK_QUIET}
            >
              {archived ? t("customers.restore") : t("customers.archive")}
            </button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <SoftFigure key={kpi.label} label={kpi.label} value={kpi.value} />
          ))}
        </div>
      </section>

      <section aria-label={t("customers.jobs")} className="flex-shrink-0">
        {stats.jobs.length === 0 ? (
          <p className="fs-pal-card m-0 px-5 py-4 text-[15px] text-muted">{t("customers.noJobs")}</p>
        ) : (
          <ul
            role="list"
            className="m-0 grid list-none gap-3 p-0"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))" }}
          >
            {stats.jobs.map((job) => (
              <CustomerJobCard
                key={job.id}
                job={job}
                marginPercent={marginPercent}
                onOpen={() => onOpenProject(job.id)}
              />
            ))}
          </ul>
        )}
      </section>

      <div className="grid flex-shrink-0 gap-3 lg:grid-cols-3">
        <SoftCard title={t("customers.details")}>
          <div className="flex flex-col gap-2">
            {FIELD_KEYS.map((key) => (
              <label key={key} className={tray}>
                <span className="block text-[14px] text-muted">{fieldLabel[key]}</span>
                {fieldInput(key, field)}
              </label>
            ))}
          </div>
        </SoftCard>
        <SoftCard title={t("customers.fields.notes")}>
          <label className={tray}>
            <span className="sr-only">{t("customers.fields.notes")}</span>
            {notesInput(`${field} block min-h-[150px] resize-y leading-relaxed`)}
          </label>
        </SoftCard>
        <SoftCard title={t("customers.defaults")}>
          <div className="flex min-h-[52px] items-center gap-2">
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] text-foreground">{t("customers.margin")}</span>
              {customer.marginPercent === undefined ? (
                <span className="block text-[14px] text-muted">{t("customers.marginShopDefault")}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => actions.onUpdate(customer.id, { marginPercent: null })}
                  className="cursor-pointer rounded-md border-0 bg-transparent p-0 text-[14px] font-medium"
                  style={{ color: "var(--accent-text)" }}
                >
                  {t("customers.marginUseShop")}
                </button>
              )}
            </span>
            {stepper(
              t("customers.marginDown"),
              () => actions.onUpdate(customer.id, { marginPercent: Math.max(0, margin - 1) }),
              "−",
            )}
            <span className="w-12 text-center font-mono text-[17px] font-semibold" aria-live="polite">
              {margin}%
            </span>
            {stepper(t("customers.marginUp"), () => actions.onUpdate(customer.id, { marginPercent: margin + 1 }), "+")}
          </div>
          <label className="mt-2 flex flex-col gap-1.5">
            <span className="text-[14px] text-muted">{t("customers.preset")}</span>
            {presetSelect("fs-pill w-full", { maxWidth: "none" })}
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={() => canDelete && actions.onDelete(customer.id)}
              disabled={!canDelete}
              className={DESK_QUIET}
              style={{ height: 40, color: canDelete ? "var(--red-text)" : undefined }}
            >
              {t("customers.delete")}
            </button>
            <span className="text-[14px] text-muted">
              {canDelete ? t("customers.deleteFree") : t("customers.deleteBlocked", { count: stats.jobs.length })}
            </span>
          </div>
        </SoftCard>
      </div>
    </div>
  );
}

/** One of the customer's jobs, led by the steel it is made of. */
function CustomerJobCard({
  job,
  marginPercent,
  onOpen,
}: {
  job: Project;
  marginPercent: number;
  onOpen: () => void;
}) {
  const t = useTranslations("command");
  const s = projectSummary(job, marginPercent);
  const sections = useMemo(() => projectSections(job), [job]);
  return (
    <li className="flex">
      <button
        type="button"
        onClick={onOpen}
        aria-label={t("customers.openJob", { name: job.name })}
        className="fs-pal-card flex w-full min-w-0 cursor-pointer flex-col p-5 text-left text-foreground hover:bg-[var(--surface-inset)]"
      >
        <span className="flex h-[84px] w-full items-start justify-between gap-3">
          <span className="flex h-full min-w-0 flex-1 items-end overflow-hidden">
            <SteelBars inputs={sections} width={190} height={84} align="start" className="max-w-full" />
          </span>
          <StatusTag status={s.status} />
        </span>
        <span className="mt-3.5 block w-full truncate text-[19px] leading-6 font-semibold">{job.name}</span>
        <span className="flex min-h-[26px] w-full items-center justify-between gap-3">
          <span className="font-mono text-[15px] text-muted">
            {s.isEmpty ? t("projects.itemCount", { count: 0 }) : weightText(s)}
          </span>
          <ProjectDue project={job} />
        </span>
        <span className="mt-3 block font-mono text-[24px] leading-7 font-semibold">
          {s.isEmpty ? "—" : money(s, s.quotedTotal)}
        </span>
        <span className="mt-3 block w-full">
          <MixBar project={job} height={6} />
        </span>
      </button>
    </li>
  );
}
