"use client";

import { useTranslations } from "next-intl";
import { useSyncAttention } from "@/hooks/useSyncAttention";
import { DeskIcon } from "./desk-atoms";
import type { DeskView } from "./desktop-props";

/**
 * The workspace rail and the header bar every view wears — Swiss Precision
 * edition: 66px wide with crisp mono micro-labels and a 2.5px forge-terracotta
 * active edge so every destination reads at a glance without hovering.
 */

function RailButton({
  active,
  onClick,
  label,
  shortLabel,
  icon,
  count,
  alert,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  /** Badge for how many rows the view holds. Hidden at zero. */
  count?: number;
  /** Something behind this button needs the user — read aloud and dotted. */
  alert?: string | null;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={alert ? `${label} — ${alert}` : label}
      aria-label={
        alert ? `${label}, ${alert}` : count != null && count > 0 ? `${label} ${count}` : label
      }
      aria-current={active ? "page" : undefined}
      className="relative flex w-full flex-col items-center justify-center gap-1 py-2 cursor-pointer transition-colors hover:text-foreground"
      style={{
        border: 0,
        borderLeft: active ? "2.5px solid var(--accent)" : "2.5px solid transparent",
        background: active ? "var(--accent-surface)" : "transparent",
        color: active ? "var(--accent-text)" : "var(--muted)",
      }}
    >
      {icon}
      <span
        aria-hidden="true"
        className="font-mono text-[9.5px] font-semibold tracking-wide leading-none"
      >
        {shortLabel}
      </span>
      {count != null && count > 0 && (
        <span
          aria-hidden="true"
          className="absolute font-mono text-[9.5px] font-bold leading-none"
          style={{ top: 5, right: 6, color: active ? "var(--accent-text)" : "var(--muted)" }}
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
      {alert && <AlertDot />}
    </button>
  );
}

/** The one mark sync makes outside Settings: it needs the user. */
export function AlertDot() {
  return (
    <span
      aria-hidden="true"
      className="absolute"
      style={{ top: 6, right: 6, width: 6, height: 6, background: "var(--red-interactive)" }}
    />
  );
}

export function DeskRail({
  view,
  setView,
  counts,
  onNew,
  onToggleTheme,
}: {
  view: DeskView;
  setView: (v: DeskView) => void;
  counts: { saved: number; projects: number; customers: number; compare: number };
  onNew: () => void;
  onToggleTheme: () => void;
}) {
  const t = useTranslations("command");
  const syncAttention = useSyncAttention();
  return (
    <nav
      aria-label={t("nav.workspace")}
      className="flex flex-col items-center flex-shrink-0"
      style={{
        width: 66,
        padding: "14px 0 10px",
        borderRight: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      {/* The mark. Clicking it starts a new calculation — the same thing ⌘K
          does, in the place people already aim for to get "back to the top". */}
      <button
        type="button"
        onClick={onNew}
        title={t("common.new")}
        aria-label={t("common.new")}
        className="cursor-pointer flex items-center justify-center"
        style={{
          width: 28,
          height: 28,
          border: 0,
          background: "transparent",
          padding: 0,
          marginBottom: 16,
        }}
      >
        <span
          aria-hidden="true"
          className="flex items-center justify-center"
          style={{ width: 24, height: 24, background: "var(--accent)" }}
        >
          <span style={{ width: 9, height: 9, background: "var(--accent-contrast)" }} />
        </span>
      </button>

      <div className="flex w-full flex-col items-center gap-0.5">
        <RailButton
          active={view === "calc"}
          onClick={() => setView("calc")}
          label={t("nav.calculator")}
          shortLabel={t("railShort.calc")}
          icon={<DeskIcon name="calc" size={16} />}
        />
        <RailButton
          active={view === "saved"}
          onClick={() => setView("saved")}
          label={t("nav.parts")}
          shortLabel={t("railShort.parts")}
          icon={<DeskIcon name="saved" size={16} />}
          count={counts.saved}
        />
        <RailButton
          active={view === "projects"}
          onClick={() => setView("projects")}
          label={t("nav.projects")}
          shortLabel={t("railShort.projects")}
          icon={<DeskIcon name="projects" size={16} />}
          count={counts.projects}
        />
        <RailButton
          active={view === "customers"}
          onClick={() => setView("customers")}
          label={t("nav.customers")}
          shortLabel={t("railShort.customers")}
          icon={<DeskIcon name="customers" size={16} />}
          count={counts.customers}
        />
        <RailButton
          active={view === "compare"}
          onClick={() => setView("compare")}
          label={t("nav.compare")}
          shortLabel={t("railShort.compare")}
          icon={<DeskIcon name="compare" size={16} />}
          count={counts.compare}
        />
      </div>

      <div
        className="mt-auto flex w-full flex-col items-center gap-0.5 pt-2"
        style={{ borderTop: "1px solid var(--border-faint)" }}
      >
        <RailButton
          active={false}
          onClick={onToggleTheme}
          label={t("aria.toggleTheme")}
          shortLabel={t("railShort.theme")}
          icon={
            <>
              <span className="hidden dark:block">
                <DeskIcon name="sun" size={16} />
              </span>
              <span className="block dark:hidden">
                <DeskIcon name="moon" size={16} />
              </span>
            </>
          }
        />
        <RailButton
          active={view === "settings"}
          onClick={() => setView("settings")}
          label={t("nav.settings")}
          shortLabel={t("railShort.settings")}
          icon={<DeskIcon name="settings" size={16} />}
          alert={
            syncAttention === "reconnect"
              ? t("sync.attentionReconnect")
              : syncAttention === "passphrase"
                ? t("sync.attentionPassphrase")
                : null
          }
        />
      </div>
    </nav>
  );
}

/**
 * The 42px bar at the top of every non-calculator view: serif name, mono
 * standfirst, actions pushed right.
 */
export function DeskViewHeader({
  title,
  subtitle,
  leading,
  actions,
}: {
  title: React.ReactNode;
  /** Tracked mono line beside the title — a count, a state, a scope. */
  subtitle?: React.ReactNode;
  /** Before the title: the back button on a drill-down. */
  leading?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center flex-shrink-0"
      style={{
        height: 44,
        gap: 14,
        padding: "0 20px",
        borderBottom: "1px solid var(--border)",
        background: "var(--surface)",
      }}
    >
      {leading}
      <h1 className="fs-title text-[20px] text-foreground whitespace-nowrap">{title}</h1>
      {subtitle && (
        <span
          className="font-mono text-[11px] uppercase text-muted truncate"
          style={{ letterSpacing: 1.4 }}
        >
          {subtitle}
        </span>
      )}
      {actions && <div className="ml-auto flex items-center gap-2.5">{actions}</div>}
    </div>
  );
}
