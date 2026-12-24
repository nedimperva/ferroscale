"use client";

import { useTranslations } from "next-intl";
import { useSyncAttention } from "@/hooks/useSyncAttention";
import { DeskIcon } from "./desk-atoms";
import type { DeskView } from "./desktop-props";

/**
 * The workspace rail and the header every view wears. The rail is a card of
 * its own on the ground: an icon over its name, the open one filled, so every
 * destination reads at a glance without hovering.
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
      className="relative flex h-16 w-full flex-shrink-0 flex-col items-center justify-center gap-1.5 rounded-[20px] border-0 cursor-pointer transition-colors hover:text-foreground"
      style={{
        background: active ? "var(--border)" : "transparent",
        color: active ? "var(--foreground)" : "var(--muted)",
      }}
    >
      {icon}
      <span
        aria-hidden="true"
        className={`text-[13px] leading-none ${active ? "font-semibold" : "font-medium"}`}
      >
        {shortLabel}
      </span>
      {count != null && count > 0 && (
        <span
          aria-hidden="true"
          className="absolute text-[13px] font-semibold leading-none"
          style={{ top: 9, left: "calc(50% + 15px)", color: "var(--muted)" }}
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
      className="absolute rounded-full"
      style={{ top: 9, right: 16, width: 8, height: 8, background: "var(--red-interactive)" }}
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
  counts: { saved: number; projects: number; customers: number };
  onNew: () => void;
  onToggleTheme: () => void;
}) {
  const t = useTranslations("command");
  const syncAttention = useSyncAttention();
  return (
    <nav
      aria-label={t("nav.workspace")}
      className="flex w-[78px] flex-shrink-0 flex-col items-center gap-1.5 overflow-y-auto rounded-[28px] px-1.5 pt-4 pb-2 [scrollbar-width:none] lg:w-[92px] lg:px-2"
      style={{ background: "var(--surface-raised)" }}
    >
      {/* The mark. Clicking it starts a new calculation — the same thing ⌘K
          does, in the place people already aim for to get "back to the top". */}
      <button
        type="button"
        onClick={onNew}
        title={t("common.new")}
        aria-label={t("common.new")}
        className="mb-4 flex h-[42px] w-[42px] flex-shrink-0 cursor-pointer items-center justify-center rounded-[14px] border-0 p-0"
        style={{ background: "var(--accent)" }}
      >
        <span aria-hidden="true" className="h-[15px] w-[15px] rounded-[5px]" style={{ background: "var(--accent-contrast)" }} />
      </button>

      <div className="flex w-full flex-col items-center gap-1">
        <RailButton
          active={view === "calc"}
          onClick={() => setView("calc")}
          label={t("nav.calculator")}
          shortLabel={t("railShort.calc")}
          icon={<DeskIcon name="calc" size={19} />}
        />
        <RailButton
          active={view === "saved"}
          onClick={() => setView("saved")}
          label={t("nav.parts")}
          shortLabel={t("railShort.parts")}
          icon={<DeskIcon name="saved" size={19} />}
          count={counts.saved}
        />
        <RailButton
          active={view === "projects"}
          onClick={() => setView("projects")}
          label={t("nav.projects")}
          shortLabel={t("railShort.projects")}
          icon={<DeskIcon name="projects" size={19} />}
          count={counts.projects}
        />
        <RailButton
          active={view === "customers"}
          onClick={() => setView("customers")}
          label={t("nav.customers")}
          shortLabel={t("railShort.customers")}
          icon={<DeskIcon name="customers" size={19} />}
          count={counts.customers}
        />
      </div>

      <div
        className="mt-auto flex w-full flex-col items-center gap-1 pt-2"
      >
        <RailButton
          active={false}
          onClick={onToggleTheme}
          label={t("aria.toggleTheme")}
          shortLabel={t("railShort.theme")}
          icon={
            <>
              <span className="hidden dark:block">
                <DeskIcon name="sun" size={19} />
              </span>
              <span className="block dark:hidden">
                <DeskIcon name="moon" size={19} />
              </span>
            </>
          }
        />
        <RailButton
          active={view === "settings"}
          onClick={() => setView("settings")}
          label={t("nav.settings")}
          shortLabel={t("railShort.settings")}
          icon={<DeskIcon name="settings" size={19} />}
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
 * The top of every non-calculator view: its name, a count or a scope beside
 * it, and its controls pushed right. It wraps on a narrow window.
 */
export function DeskViewHeader({
  title,
  subtitle,
  leading,
  actions,
}: {
  title: React.ReactNode;
  /** Muted line beside the title: a count, a state, a scope. */
  subtitle?: React.ReactNode;
  /** Before the title: the back button on a drill-down. */
  leading?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-11 flex-shrink-0 flex-wrap items-center gap-x-3.5 gap-y-2 pl-1.5">
      {leading}
      <h1 className="fs-title m-0 min-w-0 truncate text-[28px] leading-9 text-foreground">{title}</h1>
      {subtitle && <span className="truncate pt-1 text-[15px] text-muted">{subtitle}</span>}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

/** Back to the list a page was opened from: the chevron and the list's name. */
export function DeskBack({ label, onClick, ariaLabel }: { label: string; onClick: () => void; ariaLabel?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="flex h-11 flex-shrink-0 cursor-pointer items-center gap-2 rounded-[14px] border-0 bg-transparent pr-2 text-[15px] font-medium text-foreground-secondary hover:text-foreground"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      {label}
    </button>
  );
}
