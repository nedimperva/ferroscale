"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS, fsMoney } from "@ferroscale/metal-core";
import type { Customer, CustomerPatch } from "@/hooks/useCustomers";
import { projectStatus, type Project } from "@/hooks/useProjects";
import { customerStats } from "@/lib/customers/query";
import { projectQuotedValue } from "@/lib/projects/query";
import { DeskIcon, SectionLabel } from "../desktop/desk-atoms";
import { STATUS_DOT } from "../projects/project-views";
import { RowMenu } from "../row-menu";
import { SOFT_PRIMARY, SOFT_QUIET, SoftCard, SoftFigure } from "../phone/soft";
import { CustomerMonogram, PhoneCustomerJobs } from "./customer-phone";
import type { CustomerActions } from "./customer-actions";
import { useRateCard } from "../projects/use-rate-card";
import { pricingLabel } from "@/lib/projects/rate-card";

const FIELD_KEYS = ["name", "contact", "phone", "email"] as const;
type FieldKey = (typeof FIELD_KEYS)[number];

const inputStyle: React.CSSProperties = {
  border: "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--foreground)",
};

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
  const money = (n: number) => (n > 0 ? `${symbol} ${fsMoney(n)}` : "—");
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
    { label: t("customers.kpi.lifetime"), value: money(stats.lifetimeValue) },
    { label: t("customers.kpi.jobs"), value: String(stats.jobs.length) },
    { label: t("customers.kpi.open"), value: String(stats.openJobs.length) },
    { label: t("customers.kpi.openValue"), value: money(stats.openValue) },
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

  if (compact) {
    const contactLine = [customer.contact, customer.phone].filter(Boolean).join(" · ");
    const field = "h-[46px] w-full border-0 bg-[var(--surface-inset)] px-3.5 text-foreground placeholder:text-muted";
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
            <SoftFigure label={t("customers.kpi.openValue")} value={money(stats.openValue)} />
            <SoftFigure label={t("customers.kpi.lifetime")} value={money(stats.lifetimeValue)} />
            <SoftFigure label={t("customers.kpi.open")} value={String(stats.openJobs.length)} />
            <SoftFigure label={t("customers.kpi.jobs")} value={String(stats.jobs.length)} />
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
            money={money}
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
            {presetSelect(`${field} cursor-pointer`)}
          </label>
        </SoftCard>

        <SoftCard title={t("customers.details")}>
          <div className="flex flex-col gap-2.5">
            {FIELD_KEYS.map((key) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="text-[14px] text-muted">{fieldLabel[key]}</span>
                {fieldInput(key, field)}
              </label>
            ))}
            <label className="flex flex-col gap-1">
              <span className="text-[14px] text-muted">{t("customers.fields.notes")}</span>
              {notesInput(`${field} h-auto py-2.5`)}
            </label>
          </div>
        </SoftCard>
        <p className="m-0 px-4 text-[14px] text-muted">
          {canDelete ? t("customers.deleteFree") : t("customers.deleteBlocked", { count: stats.jobs.length })}
        </p>
      </div>
    );
  }

  const details = (
    <div>
      <SectionLabel as="h2" className="block mb-1.5">
        {t("customers.details")}
      </SectionLabel>
      {FIELD_KEYS.map((key) => (
        <label key={key} className="block" style={{ marginBottom: 10 }}>
          <span className="block text-[12px] text-foreground-secondary" style={{ marginBottom: 3 }}>
            {fieldLabel[key]}
          </span>
          {fieldInput(key, "w-full text-[14px] placeholder:text-muted-faint", {
            ...inputStyle,
            height: 32,
            padding: "0 9px",
          })}
        </label>
      ))}
      <label className="block">
        <span className="block text-[12px] text-foreground-secondary" style={{ marginBottom: 3 }}>
          {t("customers.fields.notes")}
        </span>
        {notesInput("w-full text-[14px] placeholder:text-muted-faint", {
          ...inputStyle,
          padding: "7px 9px",
          resize: "vertical",
        })}
      </label>
    </div>
  );

  const stepper = (label: string, onClick: () => void, glyph: string) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex items-center justify-center cursor-pointer text-[15px]"
      style={{ ...inputStyle, width: 30, height: 30 }}
    >
      {glyph}
    </button>
  );

  const defaults = (
    <div>
      <SectionLabel as="h2" className="block mb-1.5">
        {t("customers.defaults")}
      </SectionLabel>
      <div className="text-[12px] text-foreground-secondary" style={{ marginBottom: 3 }}>
        {t("customers.margin")}
      </div>
      <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
        {stepper(t("customers.marginDown"), () => actions.onUpdate(customer.id, { marginPercent: Math.max(0, margin - 1) }), "−")}
        <span className="font-mono font-medium text-[15px] text-center" style={{ width: 56 }} aria-live="polite">
          {margin}%
        </span>
        {stepper(t("customers.marginUp"), () => actions.onUpdate(customer.id, { marginPercent: margin + 1 }), "+")}
        {customer.marginPercent === undefined ? (
          <span className="text-[12px] text-muted ml-1">{t("customers.marginShopDefault")}</span>
        ) : (
          <button
            type="button"
            onClick={() => actions.onUpdate(customer.id, { marginPercent: null })}
            className="text-[12px] ml-1 cursor-pointer underline"
            style={{ border: 0, background: "transparent", color: "var(--accent-text)", padding: 0 }}
          >
            {t("customers.marginUseShop")}
          </button>
        )}
      </div>
      <label className="flex flex-col gap-1 mt-3">
        <span className="text-[12px] text-foreground-secondary">{t("customers.preset")}</span>
        {presetSelect("h-8 px-1.5 text-[13px] cursor-pointer", { ...inputStyle, maxWidth: 260 })}
      </label>
    </div>
  );

  const jobs = (
    <div>
      <SectionLabel as="h2" className="block" >
        {t("customers.jobs")}
      </SectionLabel>
      <div style={{ marginTop: 4 }}>
        {stats.jobs.length === 0 ? (
          <div className="text-[13px] text-muted" style={{ padding: "8px 0" }}>
            {t("customers.noJobs")}
          </div>
        ) : (
          <ul role="list">
            {stats.jobs.map((job) => {
              const status = projectStatus(job);
              return (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => onOpenProject(job.id)}
                    aria-label={t("customers.openJob", { name: job.name })}
                    className="flex items-center w-full text-left cursor-pointer hover:bg-[var(--surface-inset)]"
                    style={{
                      gap: 10,
                      padding: "9px 0",
                      border: 0,
                      borderBottom: "1px solid var(--border-faint)",
                      background: "transparent",
                      color: "var(--foreground)",
                    }}
                  >
                    <span aria-hidden="true" style={{ width: 7, height: 7, flex: "none", background: STATUS_DOT[status] }} />
                    <span className="flex-1 min-w-0 font-extrabold text-[13px] truncate">{job.name}</span>
                    <span className="font-mono text-[10px] uppercase text-muted whitespace-nowrap" style={{ letterSpacing: 1.2 }}>
                      {t(`projects.status.${status}`)}
                    </span>
                    <span className="font-mono text-[12px] text-right whitespace-nowrap" style={{ width: 80 }}>
                      {money(projectQuotedValue(job, marginPercent))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div
        className="flex items-center flex-wrap"
        style={{ gap: 12, marginTop: 28, paddingTop: 14, borderTop: "1px solid var(--border-faint)" }}
      >
        <button
          type="button"
          onClick={() => canDelete && actions.onDelete(customer.id)}
          disabled={!canDelete}
          className="text-[12px]"
          style={{
            padding: "7px 12px",
            background: "transparent",
            border: `1px solid ${canDelete ? "var(--red-text)" : "var(--border)"}`,
            color: canDelete ? "var(--red-text)" : "var(--disabled-text)",
            cursor: canDelete ? "pointer" : "not-allowed",
            opacity: canDelete ? 1 : 0.7,
          }}
        >
          {t("customers.delete")}
        </button>
        <span className="text-[12px] text-muted">
          {canDelete ? t("customers.deleteFree") : t("customers.deleteBlocked", { count: stats.jobs.length })}
        </span>
      </div>
    </div>
  );

  return (
    <div className="flex-1 min-w-0 overflow-y-auto" style={{ padding: "24px 32px 32px" }}>
      <div className="flex justify-between gap-4 items-start">
        <div className="min-w-0">
          <div className="fs-title truncate" style={{ fontSize: 30, lineHeight: 1.15 }}>
            {customer.name}
          </div>
          <div className="font-mono text-[11px] uppercase text-muted" style={{ marginTop: 2, letterSpacing: 1.2 }}>
            {archived ? t("customers.statusArchived") : t("customers.statusActive")}
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {!archived && (
            <button
              type="button"
              onClick={() => actions.onNewProject(customer.id)}
              className="inline-flex items-center gap-1.5 text-[13px] cursor-pointer whitespace-nowrap"
              style={{ padding: "8px 14px", border: 0, background: "var(--action)", color: "var(--action-contrast)" }}
            >
              <DeskIcon name="plus" stroke="var(--action-contrast)" />
              {t("customers.newProject")}
            </button>
          )}
          <button
            type="button"
            onClick={() => actions.onSetArchived(customer.id, !archived)}
            className="text-[13px] cursor-pointer whitespace-nowrap"
            style={{ padding: "8px 14px", border: "1px solid var(--border)", background: "transparent", color: "var(--foreground)" }}
          >
            {archived ? t("customers.restore") : t("customers.archive")}
          </button>
        </div>
      </div>

      <div
        className="grid grid-cols-4"
        style={{ borderTop: "1px solid var(--foreground)", borderBottom: "1px solid var(--border-faint)", marginTop: 18 }}
      >
        {kpis.map((kpi, i) => (
          <div
            key={kpi.label}
            style={{
              padding: "10px 14px",
              borderLeft: i > 0 ? "1px solid var(--border-faint)" : "none",
            }}
          >
            <div className="font-mono text-[9px] uppercase text-muted" style={{ letterSpacing: 1.6 }}>
              {kpi.label}
            </div>
            <div className="font-mono font-medium text-[17px]" style={{ marginTop: 3 }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

        <div className="grid" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 36, marginTop: 22 }}>
          {details}
          <div className="flex flex-col" style={{ gap: 24 }}>
            {defaults}
            {jobs}
          </div>
        </div>
    </div>
  );
}
