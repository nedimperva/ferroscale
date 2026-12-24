"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import type { CommandParserSettings } from "@ferroscale/metal-core";
import { todaysHistory, type HistoryCounts, type HistoryTimes } from "@/lib/command/history";
import { useDayClock } from "@/hooks/useDayClock";
import type { LengthUnit } from "@/lib/calculator/types";
import type { SavedEntry } from "@/hooks/useSaved";
import type { Project } from "@/hooks/useProjects";
import { YourLines } from "../your-lines";
import { SessionToday } from "../session-today";
import { SOFT_QUIET } from "../phone/soft";
import { SheetShell } from "./sheet-shell";
import { PartsView } from "../parts/parts-view";
import { ProjectList } from "../projects/project-list";
import { ProjectDetail } from "../projects/project-detail";
import { ProjectQuote } from "../project-quote";
import { useQuotePrinting } from "../projects/use-quote-printing";
import type { ProjectActions } from "../projects/project-actions";
import { CustomersView } from "../customers/customers-view";
import type { CustomerActions } from "../customers/customer-actions";
import { marginPercentStore } from "@/lib/settings-stores";

/* ──────────────────────────────────────────────────────────────
 *  Library sheet: Tape · Saved · Projects · Customers
 * ────────────────────────────────────────────────────────────── */

type LibraryTab = "session" | "saved" | "projects" | "customers";

interface CommandLibrarySheetProps {
  settings: CommandParserSettings;
  defaultUnit: LengthUnit;
  /** Which metric leads on saved cards — follows the app-wide result mode. */
  mode: "weight" | "price";
  saved: SavedEntry[];
  projects: Project[];
  onClose: () => void;
  onLoadSaved: (entry: SavedEntry) => void;
  onRemoveSaved: (entry: SavedEntry) => void;
  onAddCompareSaved: (entry: SavedEntry) => void;
  onDuplicateSaved: (entry: SavedEntry) => void;
  onTogglePinSaved: (entry: SavedEntry) => void;
  onEditSaved: (entry: SavedEntry) => void;
  onAddPartSaved?: (entry: SavedEntry) => void;
  canAddCurrentLine?: boolean;
  onAddPartsByCommand?: (entry: SavedEntry, command: string) => boolean;
  onRemovePartSaved: (entry: SavedEntry, partId: string) => void;
  onAddSavedToProject: (entry: SavedEntry) => void;
  projectActions: ProjectActions;
  /** Every logged line, newest first. */
  history: string[];
  /** When each line in `history` was logged (epoch ms). */
  historyTimes: HistoryTimes;
  /** How many times each line was logged. */
  historyCounts: HistoryCounts;
  onLoadQuery: (query: string) => void;
  onRemoveTapeEntry: (query: string) => void;
  onClearHistory: () => void;
  /** Clears today's lines only. */
  onClearSession: () => void;
  /** Turns today's lines into a project. */
  onSaveSessionAsProject: () => void;
  /** Open on a named tab (the `>` palette navigates here); null picks one. */
  initialTab?: LibraryTab | null;
}

/**
 * Everything the phone keeps, one page with four tabs beside its Back button.
 * Inside a project or a customer the tabs step aside: Back, and the name of
 * the list next to it, go up to the list instead of closing the page.
 */
export function CommandLibrarySheet({
  settings,
  defaultUnit,
  mode,
  saved,
  projects,
  onClose,
  onLoadSaved,
  onRemoveSaved,
  onAddCompareSaved,
  onDuplicateSaved,
  onTogglePinSaved,
  onEditSaved,
  onAddPartSaved,
  canAddCurrentLine,
  onAddPartsByCommand,
  onRemovePartSaved,
  onAddSavedToProject,
  projectActions,
  history,
  historyTimes,
  historyCounts,
  onLoadQuery,
  onRemoveTapeEntry,
  onClearHistory,
  onClearSession,
  onSaveSessionAsProject,
  initialTab,
}: CommandLibrarySheetProps) {
  const t = useTranslations("command");
  const marginPercent = useSyncExternalStore(
    marginPercentStore.subscribe,
    marginPercentStore.getSnapshot,
    marginPercentStore.getServerSnapshot,
  );
  // Asked for a tab (palette navigation), else the first non-empty section.
  const [tab, setTab] = useState<LibraryTab>(
    initialTab ?? (saved.length === 0 && projects.length > 0 ? "projects" : "saved"),
  );
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [openCustomerId, setOpenCustomerId] = useState<string | null>(null);
  const now = useDayClock();
  const sessionToday = useMemo(
    () => todaysHistory(history, historyTimes, now),
    [history, historyTimes, now],
  );
  const { printing, printQuote } = useQuotePrinting(projectActions.onPrintQuote);

  const openProject = openProjectId
    ? (projects.find((project) => project.id === openProjectId) ?? null)
    : null;
  const customers = projectActions.customers ?? [];
  const openCustomer = openCustomerId
    ? (customers.find((customer) => customer.id === openCustomerId) ?? null)
    : null;

  const goToProject = (projectId: string) => {
    setOpenProjectId(projectId);
    setTab("projects");
  };
  const sheetActions: ProjectActions = {
    ...projectActions,
    onPrintQuote: printQuote,
    onDelete: (id) => {
      projectActions.onDelete(id);
      setOpenProjectId((current) => (current === id ? null : current));
    },
    onOpenCustomer: (customerId) => {
      setOpenCustomerId(customerId);
      setTab("customers");
    },
  };
  const baseCustomerActions = projectActions.customerActions;
  const customerActions: CustomerActions | undefined = baseCustomerActions && {
    ...baseCustomerActions,
    onNewProject: (customerId) =>
      baseCustomerActions.onNewProject(customerId, (project) => goToProject(project.id)),
  };

  const tabs: { id: LibraryTab; label: string }[] = [
    { id: "session", label: t("phone.tape") },
    { id: "saved", label: t("common.saved") },
    { id: "projects", label: t("nav.projects") },
    ...(customerActions ? [{ id: "customers" as const, label: t("nav.customers") }] : []),
  ];
  // The title names the page for a screen reader; the open tab shows it.
  const title =
    tab === "session"
      ? t("history.title")
      : tab === "projects"
        ? t("nav.projects")
        : tab === "customers"
          ? t("nav.customers")
          : t("sheets.library");
  const up =
    tab === "projects" && openProject
      ? { label: t("projects.allProjects"), go: () => setOpenProjectId(null) }
      : tab === "customers" && openCustomer
        ? { label: t("customers.back"), go: () => setOpenCustomerId(null) }
        : null;

  return (
    <SheetShell
      size="full"
      title={title}
      onClose={onClose}
      onBack={up?.go}
      headerAction={
        tab === "projects" && openProject ? (
          <button
            type="button"
            onClick={() => printQuote(openProject)}
            disabled={openProject.calculations.length === 0}
            title={t("quote.print")}
            className={SOFT_QUIET}
            style={{ height: 48, background: "var(--surface-raised)" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9V3h12v6" />
              <path d="M6 18H4a2 2 0 01-2-2v-4a2 2 0 012-2h16a2 2 0 012 2v4a2 2 0 01-2 2h-2" />
              <path d="M6 14h12v7H6z" />
            </svg>
            {t("quote.short")}
          </button>
        ) : undefined
      }
      titleSlot={
        up ? (
          <button
            type="button"
            onClick={up.go}
            className="h-12 max-w-full cursor-pointer truncate border-0 bg-transparent px-1 text-[17px] font-medium text-foreground-secondary"
          >
            {up.label}
          </button>
        ) : (
          <div className="fs-seg" role="tablist" aria-label={t("customers.switchAria")}>
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
              >
                <span>{label}</span>
              </button>
            ))}
          </div>
        )
      }
    >
      {tab === "session" && (
        <>
        <SessionToday
          today={sessionToday}
          settings={settings}
          mode={mode}
          onLoad={onLoadQuery}
          onRemove={onRemoveTapeEntry}
          onClear={onClearSession}
          onSaveAsProject={onSaveSessionAsProject}
        />
        <YourLines
          showRecent={false}
          oftenIn="everything"
          items={history}
          times={historyTimes}
          counts={historyCounts}
          settings={settings}
          mode={mode}
          onLoad={onLoadQuery}
          onRemove={onRemoveTapeEntry}
          onClear={onClearHistory}
        />
        </>
      )}
      {tab === "saved" && (
        <PartsView
          compact
          saved={saved}
          settings={settings}
          defaultUnit={defaultUnit}
          mode={mode}
          actions={{
            onPick: onLoadSaved,
            onAddCompare: onAddCompareSaved,
            onRemove: onRemoveSaved,
            onDuplicate: onDuplicateSaved,
            onTogglePin: onTogglePinSaved,
            onEdit: onEditSaved,
            onAddPart: onAddPartSaved,
            canAddCurrentLine,
            onAddPartsByCommand,
            onRemovePart: onRemovePartSaved,
            onAddToProject: onAddSavedToProject,
          }}
        />
      )}
      {tab === "projects" &&
        (openProject ? (
          <ProjectDetail
            compact
            project={openProject}
            actions={sheetActions}
            marginPercent={marginPercent}
            onBack={() => setOpenProjectId(null)}
          />
        ) : (
          <ProjectList
            compact
            projects={projects}
            marginPercent={marginPercent}
            actions={sheetActions}
            onOpenProject={setOpenProjectId}
          />
        ))}
      {tab === "customers" && customerActions && (
        <CustomersView
          compact
          customers={customers}
          projects={projects}
          marginPercent={marginPercent}
          actions={customerActions}
          selectedId={openCustomerId}
          onSelect={setOpenCustomerId}
          onOpenProject={goToProject}
        />
      )}
      {printing &&
        createPortal(
          <div className="fs-print">
            <ProjectQuote project={printing} marginPercent={marginPercent} />
          </div>,
          document.body,
        )}
    </SheetShell>
  );
}
