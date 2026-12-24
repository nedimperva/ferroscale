"use client";

import dynamic from "next/dynamic";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { cmdParse, fsMoney, fsWeight, fsWeightUnit, type CalculationInput } from "@ferroscale/metal-core";
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type Project,
  type ProjectCategory,
  type ProjectStatus,
} from "@/hooks/useProjects";
import { defaultUnitStore, sharedCalcSettingsStore } from "@/lib/settings-stores";
import {
  assemblyLabels,
  projectBillOfMaterial,
  type BomCut,
  type BomLine,
} from "@/lib/projects/bill-of-material";
import { RowMenu } from "../row-menu";
import { DeskIcon } from "../desktop/desk-atoms";
import { DeskBack } from "../desktop/desk-rail";
/**
 * The 1D bar and 2D plate optimisers, their cut maps and their settings are
 * the largest leaf in the app and are reachable only from this one tab. The
 * shell has no code splitting at all, so every byte of them was downloaded
 * before anyone could run their first calculation. Loading them when the tab
 * opens costs a frame there and takes them off the first-load path.
 */
const ProjectCutting = dynamic(
  () => import("./project-cutting").then((m) => m.ProjectCutting),
  { ssr: false },
);
/** The material order and supplier RFQ — a tab of its own, not a chip
 *  inside the cut plan, which is where it used to be and where nobody
 *  looking for "what do I buy" would think to look. */
const ProjectProcurement = dynamic(
  () => import("./project-procurement").then((m) => m.ProjectProcurement),
  { ssr: false },
);
import {
  formatActivity,
  formatRelativeTime,
  formatShortDate,
  projectItemRows,
  projectSections,
  projectSummary,
  toDateInputValue,
  type ProjectItemRow,
} from "./project-model";
import type { ProjectActions } from "./project-actions";
import { InsertAssemblyModal } from "./insert-assembly-modal";
import { ProjectQuote } from "./project-quote";
import { SheetShell } from "../sheets/sheet-shell";
import { ScaleAssemblyModal } from "./scale-assembly-modal";
import { SaveAssemblyToLibraryModal } from "./save-assembly-modal";
import type { SavedPart } from "@/hooks/useSaved";
import { ClientLink } from "../customers/client-link";
import { DESK_GROUND, DESK_PRIMARY, DESK_QUIET, SOFT_PRIMARY, SoftCard, SoftFigure } from "../phone/soft";
import { SteelBars, SteelTile } from "../steel-bar";
import { PhoneProjectHead, ProjectDue } from "./project-phone";
import { findCustomerByName } from "@/lib/customers/query";

function StatusBadge({
  status,
  name,
  onChange,
  compact,
}: {
  status: ProjectStatus;
  name: string;
  onChange: (status: ProjectStatus) => void;
  /** On the phone it stands on a card, not on the ground. */
  compact?: boolean;
}) {
  const t = useTranslations("command");
  return (
    <select
      value={status}
      aria-label={t("projects.statusAria", { name })}
      onChange={(e) => onChange(e.target.value as ProjectStatus)}
      className="fs-pill"
      style={{ backgroundColor: compact ? "var(--surface-inset)" : undefined, color: "var(--foreground)" }}
    >
      {PROJECT_STATUSES.map((value) => (
        <option key={value} value={value}>
          {t(`projects.status.${value}`)}
        </option>
      ))}
    </select>
  );
}

function CategoryBadge({
  category,
  onChange,
}: {
  category?: ProjectCategory;
  onChange: (cat: ProjectCategory | undefined) => void;
}) {
  const t = useTranslations("command");
  return (
    <select
      value={category ?? ""}
      onChange={(e) => onChange((e.target.value as ProjectCategory) || undefined)}
      aria-label={t("projects.categoryLabel")}
      className="fs-pill"
    >
      <option value="">{t("projects.noCategory")}</option>
      {PROJECT_CATEGORIES.map((cat) => (
        <option key={cat} value={cat}>
          {t(`projects.categories.${cat}`)}
        </option>
      ))}
    </select>
  );
}

/** Click-to-edit title. Enter commits, Escape restores what was there. */
function EditableTitle({
  name,
  onRename,
  size = 24,
}: {
  name: string;
  onRename: (name: string) => void;
  size?: number;
}) {
  const t = useTranslations("command");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  const commit = () => {
    setEditing(false);
    if (draft.trim() && draft.trim() !== name) onRename(draft);
  };

  if (editing) {
    return (
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(name);
            setEditing(false);
          }
        }}
        autoFocus
        aria-label={t("common.rename")}
        className="fs-title text-foreground bg-transparent border-0 outline-none min-w-0 w-full"
        style={{ fontSize: size }}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setDraft(name);
        setEditing(true);
      }}
      title={t("common.rename")}
      className="fs-title text-foreground text-left bg-transparent border-0 p-0 cursor-text min-w-0 truncate"
      style={{ fontSize: size }}
    >
      {name}
    </button>
  );
}

function DetailsForm({
  project,
  actions,
  marginPercent,
  onDone,
}: {
  project: Project;
  actions: ProjectActions;
  marginPercent: number;
  onDone: () => void;
}) {
  const t = useTranslations("command");
  const [client, setClient] = useState(project.client ?? "");
  const [dueDate, setDueDate] = useState(toDateInputValue(project.dueDate));
  const [category, setCategory] = useState<string>(project.category ?? "");
  const [margin, setMargin] = useState<string>(
    project.marginPercent !== undefined ? String(project.marginPercent) : "",
  );

  const commit = () => {
    // A name that matches a customer links to it; anything else is linked (or
    // a customer made for it) by name once it is saved.
    const customer = findCustomerByName(actions.customers ?? [], client);
    actions.onUpdateMeta(project.id, {
      client: customer ? customer.name : client,
      customerId: customer?.id,
      dueDate,
      category: (category as ProjectCategory) || undefined,
      marginPercent: margin ? Number(margin) : undefined,
    });
    onDone();
  };

  return (
    <div
      className="fs-pal-card flex flex-shrink-0 flex-wrap items-end gap-3 p-4"
    >
      <label className="flex flex-col gap-1 min-w-0" style={{ flex: "1 1 180px" }}>
        <span className="fs-track-label text-[10px] font-bold text-muted uppercase">
          {t("projects.clientLabel")}
        </span>
        <input
          value={client}
          onChange={(e) => setClient(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          placeholder={t("projects.clientPlaceholder")}
          list={`fs-customers-${project.id}`}
          className="h-11 rounded-button border-0 bg-[var(--surface-inset)] px-3 text-[13px] text-foreground placeholder:text-muted-faint"
        />
        <datalist id={`fs-customers-${project.id}`}>
          {(actions.customers ?? [])
            .filter((c) => !c.archivedAt)
            .map((c) => (
              <option key={c.id} value={c.name} />
            ))}
        </datalist>
      </label>

      <label className="flex flex-col gap-1 min-w-0" style={{ flex: "1 1 160px" }}>
        <span className="fs-track-label text-[10px] font-bold text-muted uppercase">
          {t("projects.categoryLabel")}
        </span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-button border-0 bg-[var(--surface-inset)] px-2.5 text-[13px] text-foreground font-semibold cursor-pointer"
        >
          <option value="">{t("projects.noCategory")}</option>
          {PROJECT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {t(`projects.categories.${cat}`)}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 w-24">
        <span className="fs-track-label text-[10px] font-bold text-muted uppercase">
          {t("projects.markupMargin")} (%)
        </span>
        <input
          type="number"
          min={0}
          max={300}
          step={1}
          value={margin}
          onChange={(e) => setMargin(e.target.value)}
          placeholder={String(marginPercent)}
          className="h-11 rounded-button border-0 bg-[var(--surface-inset)] px-2.5 text-[13px] font-mono text-foreground"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="fs-track-label text-[10px] font-bold text-muted uppercase">
          {t("projects.dueLabel")}
        </span>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="h-11 rounded-button border-0 bg-[var(--surface-inset)] px-3 font-mono text-[13px] text-foreground"
        />
      </label>

      <button
        type="button"
        onClick={commit}
        className={`${DESK_PRIMARY} ml-auto`}
      >
        {t("common.done")}
      </button>
    </div>
  );
}

function QuantityCell({
  row,
  projectId,
  actions,
}: {
  row: ReturnType<typeof projectItemRows>[number];
  projectId: string;
  actions: ProjectActions;
}) {
  const t = useTranslations("command");
  const [draft, setDraft] = useState(String(row.quantity));
  const [seededFrom, setSeededFrom] = useState(row.quantity);
  if (seededFrom !== row.quantity) {
    setSeededFrom(row.quantity);
    setDraft(String(row.quantity));
  }

  if (row.isTemplate) {
    return <span className="font-mono text-[12px] text-foreground-secondary">{row.quantity}</span>;
  }

  const commit = () => {
    const next = Math.max(1, Math.floor(Number(draft) || 0));
    if (next !== row.quantity) actions.onSetItemQuantity(projectId, row.id, next);
    setDraft(String(next));
  };

  return (
    <input
      type="number"
      min={1}
      step={1}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(String(row.quantity));
      }}
      aria-label={t("projects.qtyAria", { name: row.specLabel })}
      className="h-11 sm:h-9 w-[58px] rounded-chip border bg-[var(--surface)] px-2 text-center font-mono text-[12px] font-bold text-foreground"
      style={{ borderColor: draft !== String(row.quantity) ? "var(--accent-border)" : "var(--border-faint)" }}
    />
  );
}

function ItemNote({
  row,
  projectId,
  actions,
}: {
  row: ReturnType<typeof projectItemRows>[number];
  projectId: string;
  actions: ProjectActions;
}) {
  const t = useTranslations("command");
  const [draft, setDraft] = useState(row.note ?? "");
  const [seededFrom, setSeededFrom] = useState(row.note ?? "");
  if (seededFrom !== (row.note ?? "")) {
    setSeededFrom(row.note ?? "");
    setDraft(row.note ?? "");
  }

  return (
    <input
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        if (draft.trim() !== (row.note ?? "")) {
          actions.onSetItemNote(projectId, row.id, draft);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(row.note ?? "");
      }}
      placeholder={t("projects.itemNotePlaceholder")}
      aria-label={t("projects.itemNoteAria", { name: row.specLabel })}
      className="min-w-[6rem] flex-1 border-0 bg-transparent p-0 text-[11px] text-foreground-secondary outline-none placeholder:text-transparent group-hover:placeholder:text-muted-faint focus:placeholder:text-muted-faint"
    />
  );
}

function QuickAddCommandBar({
  projectId,
  actions,
  existingAssemblies,
  targetAssembly,
  onTargetAssemblyChange,
  compact,
}: {
  projectId: string;
  actions: ProjectActions;
  existingAssemblies: string[];
  targetAssembly: string;
  onTargetAssemblyChange: (asm: string) => void;
  /** The phone: docked at the foot of the page, shaped like the command bar. */
  compact?: boolean;
}) {
  const t = useTranslations("command");
  const [query, setQuery] = useState("");
  const [error, setError] = useState(false);

  const preview = useMemo(() => {
    const q = query.trim();
    if (!q) return null;
    try {
      const shared = sharedCalcSettingsStore.getSnapshot();
      return cmdParse(q, {
        pricing: {
          priceBasis: shared.priceBasis,
          priceUnit: shared.priceUnit,
          unitPrice: shared.unitPrice,
          currency: shared.currency,
          wastePercent: shared.wastePercent,
          includeVat: shared.includeVat,
          vatPercent: shared.vatPercent,
        },
        defaultGradeId: shared.defaultGradeId,
        defaultLengthUnit: defaultUnitStore.getSnapshot(),
      });
    } catch {
      return null;
    }
  }, [query]);

  const handleAdd = () => {
    const q = query.trim();
    if (!q) return;
    const ok = actions.onQuickAddItem?.(projectId, q, targetAssembly || undefined);
    if (ok) {
      setQuery("");
      setError(false);
    } else {
      setError(true);
    }
  };

  if (compact) {
    return (
      <div
        className="sticky bottom-0 z-10 -mx-3 mt-auto px-3 pt-2 pb-3"
        style={{ background: "linear-gradient(to top, var(--surface) 78%, transparent)" }}
      >
        <div
          className="fs-pal-card pr-1.5"
          style={{ borderRadius: 22, borderColor: error ? "var(--red-interactive)" : "var(--border)" }}
        >
          <div className="flex min-h-[52px] items-center gap-3 pl-4">
            <span className="flex-shrink-0 text-[24px] leading-none" style={{ color: "var(--accent)" }} aria-hidden="true">
              +
            </span>
            <input
              id="project-quick-add-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (error) setError(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
              }}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              placeholder={t("projects.quickAddPlaceholder")}
              aria-label="Quick add item command"
              className="fs-bare-input h-[50px] min-w-0 flex-1 border-0 bg-transparent p-0 font-mono text-[17px] font-medium text-foreground placeholder:text-muted"
            />
            {query.trim() !== "" && (
              <button type="button" onClick={handleAdd} className={SOFT_PRIMARY} style={{ height: 40 }}>
                {t("common.add")}
              </button>
            )}
          </div>
          {(preview?.calc || (existingAssemblies.length > 0 && query.trim() !== "")) && (
            <div className="flex items-center justify-between gap-3 pb-1.5 pl-4 pr-2">
              {existingAssemblies.length > 0 ? (
                <select
                  value={targetAssembly}
                  onChange={(e) => onTargetAssemblyChange(e.target.value)}
                  aria-label={t("projects.targetAssembly")}
                  className="fs-pill -ml-2"
                  style={{ backgroundColor: "var(--surface-inset)" }}
                >
                  <option value="">{t("projects.generalSection")}</option>
                  {existingAssemblies.map((asm) => (
                    <option key={asm} value={asm}>
                      {asm}
                    </option>
                  ))}
                </select>
              ) : (
                <span />
              )}
              {preview?.calc && (
                <span className="font-mono text-[15px] font-semibold whitespace-nowrap" style={{ color: "var(--accent-text)" }}>
                  {fsWeight(preview.calc.result.totalWeightKg)} {fsWeightUnit()}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    // Docked at the foot of the items card: the rows scroll away above it.
    <div
      className="sticky bottom-0 z-10 mt-auto rounded-b-[26px] px-3 pt-2 pb-3"
      style={{ background: "var(--surface-raised)" }}
    >
      <div
        className="flex min-h-14 flex-wrap items-center gap-2.5 rounded-[20px] py-1.5 pr-2 pl-4"
        style={{
          background: "var(--surface-inset)",
          boxShadow: error ? "inset 0 0 0 1px var(--red-interactive)" : undefined,
        }}
      >
        <span className="flex-shrink-0 text-[24px] leading-none" style={{ color: "var(--accent)" }} aria-hidden="true">
          +
        </span>
        <input
          id="project-quick-add-input"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (error) setError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
          }}
          placeholder={t("projects.quickAddPlaceholder")}
          aria-label="Quick add item command"
          className="h-10 min-w-[180px] flex-1 rounded-md border-0 bg-transparent px-1.5 font-mono text-[16px] text-foreground placeholder:text-muted"
        />
        {preview?.calc && (
          <span className="font-mono text-[15px] font-semibold whitespace-nowrap" style={{ color: "var(--accent-text)" }}>
            {fsWeight(preview.calc.result.totalWeightKg)} {fsWeightUnit()}
          </span>
        )}
        {existingAssemblies.length > 0 && (
          <select
            value={targetAssembly}
            onChange={(e) => onTargetAssemblyChange(e.target.value)}
            aria-label={t("projects.targetAssembly")}
            className="fs-pill"
            style={{ backgroundColor: "var(--border)" }}
          >
            <option value="">{t("projects.generalSection")}</option>
            {existingAssemblies.map((asm) => (
              <option key={asm} value={asm}>
                {asm}
              </option>
            ))}
          </select>
        )}
        <button
          type="button"
          onClick={handleAdd}
          disabled={!query.trim()}
          className={DESK_QUIET}
          style={{ height: 40, background: "var(--border)" }}
        >
          {t("common.add")}
        </button>
      </div>
    </div>
  );
}

function AssemblyPickerModal({
  currentAssembly,
  existingAssemblies,
  onSelect,
  onClose,
}: {
  currentAssembly?: string;
  existingAssemblies: string[];
  onSelect: (assembly?: string) => void;
  onClose: () => void;
}) {
  const t = useTranslations("command");
  const [customName, setCustomName] = useState("");

  const handleCustomSubmit = () => {
    const trimmed = customName.trim();
    if (!trimmed) return;
    onSelect(trimmed);
  };

  return (
    <SheetShell
      title={t("projects.assemblyPickerTitle")}
      onClose={onClose}
      size="compact"
      icon={
        <span className="flex items-center justify-center rounded-chip" style={{ width: 34, height: 34, background: "var(--accent-surface)" }}>
          <DeskIcon name="tag" stroke="var(--accent-text)" />
        </span>
      }
    >
      <div className="space-y-3">
        {/* Existing Assemblies Quick Select Chips */}
        {existingAssemblies.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-muted uppercase tracking-wider">
              {t("projects.existingAssemblies")}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {existingAssemblies.map((asm) => (
                <button
                  key={asm}
                  type="button"
                  onClick={() => onSelect(asm)}
                  className="px-2.5 py-1 rounded-chip text-xs font-semibold border transition-colors cursor-pointer flex items-center gap-1"
                  style={{
                    background: currentAssembly === asm ? "var(--accent-surface)" : "var(--surface-raised)",
                    borderColor: currentAssembly === asm ? "var(--accent-border)" : "var(--border-faint)",
                    color: currentAssembly === asm ? "var(--accent-text)" : "var(--foreground)",
                  }}
                >
                  <DeskIcon name="tag" />
                  <span>{asm}</span>
                  {currentAssembly === asm && <span>✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Create new assembly */}
        <div className="space-y-1.5 pt-1 border-t border-[var(--border-faint)]">
          <div className="text-[10px] font-bold text-muted uppercase tracking-wider">
            + {t("projects.newAssemblyPlaceholder")}
          </div>
          <div className="flex gap-1.5">
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCustomSubmit();
              }}
              autoFocus
              placeholder="e.g. Stringers, Handrail, Base Frame"
              className="flex-1 h-11 sm:h-8 rounded-chip border border-[var(--border-faint)] bg-[var(--surface-inset)] px-2.5 text-xs text-foreground placeholder:text-muted-faint outline-none"
            />
            <button
              type="button"
              onClick={handleCustomSubmit}
              disabled={!customName.trim()}
              className="h-11 sm:h-8 px-3 rounded-chip text-xs font-bold bg-[var(--action)] text-[var(--action-contrast)] disabled:opacity-40 cursor-pointer"
            >
              {t("common.save")}
            </button>
          </div>
        </div>

        {/* Clear assembly */}
        {currentAssembly && (
          <div className="pt-2 border-t border-[var(--border-faint)]">
            <button
              type="button"
              onClick={() => onSelect(undefined)}
              className="w-full h-11 sm:h-8 rounded-chip text-xs font-semibold text-red-500 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 cursor-pointer"
            >
              {t("projects.clearAssembly")}
            </button>
          </div>
        )}
      </div>
    </SheetShell>
  );
}

type DetailTab = "bom" | "assemblies" | "cutting" | "order" | "details";

/** tile · stock/cut · grade · kg · cost · menu: one track list for every
 *  stock line, every cut under it and the total, so the figures stand in
 *  columns all the way down. */
const BOM_ROW = "grid grid-cols-[52px_minmax(0,1fr)_64px_104px_112px_40px] items-center gap-x-3";

/**
 * What to buy for each stock line ("2 × 6m"), keyed like the bill of
 * material. It runs the bar and plate optimisers, which stay off the
 * first-load path (see `ProjectCutting` above), so the column fills in a
 * frame after the page does.
 */
function useStockToBuy(project: Project): Map<string, string> | null {
  const [state, setState] = useState<{ project: Project; byKey: Map<string, string> } | null>(null);
  useEffect(() => {
    let live = true;
    void import("@/lib/projects/cutting").then(({ computeProjectProcurementSummary }) => {
      if (!live) return;
      const order = computeProjectProcurementSummary(project);
      setState({ project, byKey: new Map(order.items.map((item) => [item.groupKey, item.rawStockUnits])) });
    });
    return () => {
      live = false;
    };
  }, [project]);
  return state?.project === project ? state.byKey : null;
}

export function ProjectDetail({
  project,
  actions,
  marginPercent,
  onBack,
  compact,
}: {
  project: Project;
  actions: ProjectActions;
  marginPercent: number;
  onBack: () => void;
  compact?: boolean;
}) {
  const t = useTranslations("command");
  const [editingDetails, setEditingDetails] = useState(false);
  const [detailTab, setDetailTab] = useState<DetailTab>("bom");
  const [notes, setNotes] = useState(project.description ?? "");
  const [pickingAssemblyRow, setPickingAssemblyRow] = useState<(ReturnType<typeof projectItemRows>[number]) | null>(null);
  const [quickAddAssembly, setQuickAddAssembly] = useState<string>("");
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [scalingAssembly, setScalingAssembly] = useState<{ name: string; count: number } | null>(null);
  const [savingTemplateAsm, setSavingTemplateAsm] = useState<{ name: string; items: SavedPart[] } | null>(null);

  const summary = projectSummary(project, marginPercent);
  const rows = useMemo(() => projectItemRows(project), [project]);
  const rowById = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  const bom = useMemo(() => projectBillOfMaterial(project), [project]);
  const asmLabels = useMemo(() => assemblyLabels(bom), [bom]);
  const buyByKey = useStockToBuy(project);
  const sym = summary.currencySymbol;
  const activity = project.activity ?? [];

  const sections = useMemo(() => projectSections(project), [project]);

  // All distinct existing sub-assemblies in the project
  const existingAssemblies = useMemo(() => {
    return Array.from(
      new Set(rows.map((r) => r.assembly?.trim()).filter(Boolean) as string[]),
    );
  }, [rows]);

  // Group rows by sub-assembly
  const assemblyGroups = useMemo(() => {
    const groups = new Map<string, typeof rows>();
    for (const row of rows) {
      const asm = row.assembly?.trim() || "";
      if (!groups.has(asm)) groups.set(asm, []);
      groups.get(asm)!.push(row);
    }
    return Array.from(groups.entries());
  }, [rows]);

  const hasMultipleAssemblies =
    assemblyGroups.length > 1 || (assemblyGroups.length === 1 && assemblyGroups[0][0] !== "");

  // On the phone the quote can't sit beside the table, so it is the second
  // tab — where it is seen without scrolling the strip.
  const tabs: { id: DetailTab; label: string }[] = compact
    ? [
        { id: "bom", label: t("projects.tabs.items") },
        { id: "details", label: t("projects.tabs.quote") },
        { id: "cutting", label: t("projects.tabs.cutting") },
        { id: "order", label: t("projects.tabs.order") },
        { id: "assemblies", label: t("projects.tabs.assemblies") },
      ]
    : [
        { id: "bom", label: t("projects.tabs.bom") },
        { id: "assemblies", label: t("projects.tabs.assemblies") },
        { id: "cutting", label: t("projects.tabs.cutting") },
        { id: "order", label: t("projects.tabs.order") },
      ];

  const menuItems = [
    {
      id: "details",
      label: t("projects.editDetails"),
      onSelect: () => setEditingDetails((v) => !v),
    },
    {
      id: "duplicate",
      label: t("projects.duplicate"),
      onSelect: () => actions.onDuplicate(project.id),
    },
    {
      id: "archive",
      label: summary.status === "archived" ? t("common.unarchive") : t("common.archive"),
      onSelect: () =>
        actions.onUpdateMeta(project.id, {
          status: summary.status === "archived" ? "draft" : "archived",
        }),
    },
    {
      id: "delete",
      label: t("common.delete"),
      danger: true,
      onSelect: () => actions.onDelete(project.id),
    },
  ];

  const rowMenu = { soft: true, bare: true, size: 36 };

  const renderItemRow = (row: (typeof rows)[number]) => {
    // Every row here sits under its assembly's heading, so the row doesn't
    // repeat the name; moving it to another assembly is in its menu.
    const name = (
      <div className="flex min-w-0 flex-1 items-baseline gap-3">
        <button
          type="button"
          onClick={() => actions.onOpenItem(row.calc.input)}
          title={t("projects.openInBar")}
          className="min-w-0 max-w-[60%] flex-shrink-0 truncate rounded-md border-0 bg-transparent p-0 text-left text-[16px] font-semibold text-foreground cursor-pointer"
        >
          {row.specLabel}
        </button>
        <ItemNote row={row} projectId={project.id} actions={actions} />
      </div>
    );

    const menu = (
      <RowMenu
        {...rowMenu}
        ariaLabel={row.specLabel}
        items={[
          {
            id: "open",
            label: t("projects.openInBar"),
            onSelect: () => actions.onOpenItem(row.calc.input),
          },
          {
            id: "assembly",
            label: t("projects.setAssembly"),
            onSelect: () => setPickingAssemblyRow(row),
          },
          {
            id: "remove",
            label: t("projects.removeFromProject"),
            danger: true,
            onSelect: () => actions.onRemoveItem(project.id, row.id),
          },
        ]}
      />
    );

    if (compact) {
      return (
        <div key={row.id} className="group flex items-center gap-3 py-1.5 pr-2 pl-2.5">
          <SteelTile input={row.calc.input} size={42} />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
              <button
                type="button"
                onClick={() => actions.onOpenItem(row.calc.input)}
                title={t("projects.openInBar")}
                className="min-w-0 max-w-full truncate border-0 bg-transparent p-0 text-left text-[16px] font-semibold text-foreground cursor-pointer"
              >
                {row.specLabel}
              </button>
              <ItemNote row={row} projectId={project.id} actions={actions} />
            </div>
            <div className="font-mono text-[14px] text-muted">
              {[row.gradeLabel, row.lengthLabel].filter((part) => part !== "—").join(" · ")}
              {" · "}
              {fsWeight(row.weightKg)} {fsWeightUnit()} · {sym} {fsMoney(row.amount)}
            </div>
          </div>
          <QuantityCell row={row} projectId={project.id} actions={actions} />
          {menu}
        </div>
      );
    }

    return (
      <div
        key={row.id}
        className="group flex min-h-[58px] items-center gap-3 rounded-2xl py-1.5 pr-1.5 pl-2 hover:bg-[var(--surface-inset)] transition-colors"
      >
        <SteelTile input={row.calc.input} size={42} />
        <div className="min-w-0 flex-1">
          {name}
          <span className="block truncate font-mono text-[14px] text-muted">
            {[row.gradeLabel, row.lengthLabel].filter((part) => part !== "—").join(" · ")}
          </span>
        </div>
        <QuantityCell row={row} projectId={project.id} actions={actions} />
        <span className="w-[104px] text-right font-mono text-[15px] font-semibold text-foreground">
          {fsWeight(row.weightKg)} {fsWeightUnit()}
        </span>
        <span className="w-[112px] text-right font-mono text-[15px] text-foreground-secondary">
          {sym} {fsMoney(row.amount)}
        </span>
        {menu}
      </div>
    );
  };

  const itemsTable = (
    <div
      className={compact ? "fs-pal-group" : "px-1.5 pb-2"}
    >
      {rows.length === 0 ? (
        <div className="px-4 py-5 text-[15px] text-muted">
          {t("projects.emptyRow")}
        </div>
      ) : hasMultipleAssemblies ? (
        assemblyGroups.map(([asmName, asmRows]) => {
          const asmWeight = asmRows.reduce((s, r) => s + r.weightKg, 0);
          const asmCost = asmRows.reduce((s, r) => s + r.amount, 0);
          const saveAsTemplate = () => {
            const parts: SavedPart[] = asmRows.map((r) => ({
              id: crypto.randomUUID(),
              // The row's note is the part's name — one field, not two.
              name: r.calc.note?.trim() || r.calc.result.profileLabel,
              input: r.calc.input,
              result: r.calc.result,
              normalizedProfile: r.calc.normalizedProfile,
            }));
            setSavingTemplateAsm({ name: asmName, items: parts });
          };

          // Add / Scale / Save as three labelled chips forced a horizontal
          // scroller inside a vertical one on the phone. Same three actions,
          // one menu there; inline on the workspace where there is room.
          const groupActions = [
            ...(asmName
              ? [
                  {
                    id: "add",
                    label: t("projects.addToThisAssembly", { name: asmName }),
                    onSelect: () => setQuickAddAssembly(asmName),
                  },
                ]
              : []),
            {
              id: "scale",
              label: t("assembly.scaleTitle"),
              onSelect: () => setScalingAssembly({ name: asmName, count: asmRows.length }),
            },
            ...(asmRows.length > 0
              ? [
                  {
                    id: "save",
                    label: t("assembly.saveHint"),
                    onSelect: saveAsTemplate,
                  },
                ]
              : []),
          ];

          const groupChip = (
            label: string,
            icon: string,
            onClick: () => void,
            title: string,
          ) => (
            <button
              type="button"
              onClick={onClick}
              title={title}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-[var(--surface-inset)] px-3 text-[14px] font-medium text-foreground hover:bg-[var(--border)]"
            >
              <DeskIcon name={icon} />
              <span>{label}</span>
            </button>
          );

          return (
            <div
              key={`asm-${asmName || "main"}`}
              className={compact ? "border-t first:border-t-0 border-[var(--border-faint)]" : "pt-2 first:pt-0"}
            >
              <div
                className={
                  compact
                    ? "flex items-center gap-2.5 pt-3 pr-2 pl-4"
                    : "group/asm flex min-h-[44px] items-center gap-2.5 pr-1.5 pl-2.5"
                }
              >
                {compact ? (
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[17px] font-semibold text-foreground truncate">
                      {asmName || t("projects.generalSection")}{" "}
                      <span className="font-mono font-medium text-muted">{asmRows.length}</span>
                    </span>
                    <span className="font-mono text-[14px] text-muted fs-display-num truncate">
                      {fsWeight(asmWeight)} {fsWeightUnit()} · {sym} {fsMoney(asmCost)}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="text-[17px] font-semibold text-foreground">
                      {asmName || t("projects.generalSection")}
                    </span>
                    <span className="text-[14px] whitespace-nowrap text-muted">
                      {t("projects.itemCount", { count: asmRows.length })}
                    </span>
                    {/* The same three actions sit in this heading's menu, so on every
                        heading at once they were noise; they show where you point. */}
                    <div className="flex items-center gap-1.5 opacity-0 transition-opacity group-hover/asm:opacity-100 focus-within:opacity-100">
                      {asmName &&
                        groupChip(
                          t("common.add"),
                          "plus",
                          () => setQuickAddAssembly(asmName),
                          t("projects.addToThisAssembly", { name: asmName }),
                        )}
                      {groupChip(
                        t("assembly.scaleButton"),
                        "bolt",
                        () => setScalingAssembly({ name: asmName, count: asmRows.length }),
                        t("assembly.scaleTitle"),
                      )}
                      {asmRows.length > 0 &&
                        groupChip(
                          t("assembly.saveButton"),
                          "bookmark",
                          saveAsTemplate,
                          t("assembly.saveHint"),
                        )}
                    </div>
                    <span className="flex-1" />
                    <span className="font-mono text-[15px] font-semibold whitespace-nowrap text-foreground-secondary fs-display-num">
                      {fsWeight(asmWeight)} {fsWeightUnit()}
                    </span>
                    <span
                      className="w-[112px] text-right font-mono text-[15px] font-semibold whitespace-nowrap fs-display-num"
                    >
                      {sym} {fsMoney(asmCost)}
                    </span>
                  </>
                )}

                <div className="flex-shrink-0">
                  <RowMenu
                    {...rowMenu}
                    ariaLabel={asmName || t("projects.generalSection")}
                    items={groupActions}
                  />
                </div>
              </div>
              {asmRows.map(renderItemRow)}
            </div>
          );
        })
      ) : (
        rows.map(renderItemRow)
      )}
    </div>
  );

  const cutMenu = (cut: BomCut, row: ProjectItemRow | undefined, input: CalculationInput) => (
    <RowMenu
      {...rowMenu}
      ariaLabel={row?.specLabel ?? cut.cut}
      items={[
        { id: "open", label: t("projects.openInBar"), onSelect: () => actions.onOpenItem(input) },
        ...(row
          ? [{ id: "assembly", label: t("projects.setAssembly"), onSelect: () => setPickingAssemblyRow(row) }]
          : []),
        {
          id: "remove",
          label: t("projects.removeFromProject"),
          danger: true,
          onSelect: () => actions.onRemoveItem(project.id, cut.calc.id),
        },
      ]}
    />
  );

  /** One cut under its stock line: the length (opens it in the bar), the
   *  assembly it belongs to, its note, and the piece count you can edit. A
   *  part of an inserted assembly edits through that assembly, so its count
   *  is read-only here. */
  const renderCut = (cut: BomCut, showAssembly: boolean, cutsInLine: number) => {
    const row = rowById.get(cut.calc.id);
    const isPart = cut.partIndex !== undefined;
    const input = isPart ? cut.calc.templateParts![cut.partIndex!].input : cut.calc.input;
    const editable = row && !isPart ? row : null;

    if (compact) {
      return (
        <li key={cut.key} className="group flex min-h-[46px] items-center gap-2 pr-2 pl-[70px]">
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2.5">
            <button
              type="button"
              onClick={() => actions.onOpenItem(input)}
              title={t("projects.openInBar")}
              className="border-0 bg-transparent p-0 text-left font-mono text-[16px] text-foreground cursor-pointer"
            >
              {!editable && <span className="text-foreground-secondary">{cut.pieces} × </span>}
              {cut.cut}
            </button>
            {showAssembly && cut.assembly && (
              <button
                type="button"
                onClick={() => row && setPickingAssemblyRow(row)}
                title={t("projects.assemblyPickerTitle")}
                className="border-0 bg-transparent p-0 text-[14px] text-muted cursor-pointer"
              >
                {cut.assembly}
              </button>
            )}
            {editable && <ItemNote row={editable} projectId={project.id} actions={actions} />}
          </span>
          {cutsInLine > 1 && (
            <span className="font-mono text-[14px] whitespace-nowrap text-muted">
              {fsWeight(cut.weightKg)} {fsWeightUnit()}
            </span>
          )}
          {editable && (
            <span className="flex items-center gap-1.5 text-muted">
              <span aria-hidden="true">×</span>
              <QuantityCell row={editable} projectId={project.id} actions={actions} />
            </span>
          )}
          {cutMenu(cut, row, input)}
        </li>
      );
    }

    return (
      <li key={cut.key} className={`group ${BOM_ROW} min-h-[44px] rounded-2xl hover:bg-[var(--surface-inset)]`}>
        <span />
        <span className="flex min-w-0 items-center gap-3">
          {editable ? (
            <QuantityCell row={editable} projectId={project.id} actions={actions} />
          ) : (
            <span className="w-[58px] text-center font-mono text-[15px] text-foreground-secondary">{cut.pieces}</span>
          )}
          <button
            type="button"
            onClick={() => actions.onOpenItem(input)}
            title={t("projects.openInBar")}
            className="flex-shrink-0 rounded-md border-0 bg-transparent p-0 text-left font-mono text-[15px] font-medium text-foreground cursor-pointer hover:underline"
          >
            {cut.cut}
          </button>
          {showAssembly && cut.assembly && (
            <button
              type="button"
              onClick={() => row && setPickingAssemblyRow(row)}
              title={t("projects.assemblyPickerTitle")}
              className="min-w-0 truncate rounded-md border-0 bg-transparent p-0 text-[14px] text-muted hover:text-foreground cursor-pointer"
            >
              {cut.assembly}
            </button>
          )}
          {editable && <ItemNote row={editable} projectId={project.id} actions={actions} />}
        </span>
        <span />
        {/* A line cut one way weighs what its cut weighs; say it once. */}
        <span className="text-right font-mono text-[14px] text-muted">
          {cutsInLine > 1 && `${fsWeight(cut.weightKg)} ${fsWeightUnit()}`}
        </span>
        <span className="text-right font-mono text-[14px] text-muted">
          {cutsInLine > 1 && `${sym} ${fsMoney(cut.amount)}`}
        </span>
        <span className="flex justify-end">{cutMenu(cut, row, input)}</span>
      </li>
    );
  };

  const lineQty = (line: BomLine) =>
    line.kind === "2d_plate" ? `${line.areaM2.toFixed(2)} m²` : `${line.lengthM.toFixed(2)} m`;
  const cutCount = bom.reduce((n, line) => n + line.cuts.length, 0);
  const totalPieces = bom.reduce((n, line) => n + line.pieces, 0);
  const NUM = "text-right font-mono text-[16px] font-semibold whitespace-nowrap fs-display-num";
  /** What a stock line is drawn from: its first cut. */
  const lineInput = (line: BomLine) => {
    const first = line.cuts[0];
    return first.partIndex !== undefined ? first.calc.templateParts![first.partIndex].input : first.calc.input;
  };

  /** The same bill of material on the phone: one card, a drawn tile per line
   *  of stock with its cuts under it, and the total on a tray at the foot. */
  const phoneBom =
    rows.length === 0 ? (
      <div className="fs-pal-group px-4 py-5 text-[15px] text-muted">{t("projects.emptyRow")}</div>
    ) : (
      <section aria-label={t("projects.tabs.bom")} className="fs-pal-group pt-1.5">
        <ol className="m-0 list-none p-0">
          {bom.map((line) => {
            const buy = buyByKey?.get(line.key);
            return (
              <li
                key={line.key}
                aria-label={t("projects.bom.lineAria", { name: line.name, count: line.cuts.length })}
                className="pt-1.5"
              >
                <div className="flex items-center gap-3 pr-4 pl-2.5">
                  <SteelTile input={lineInput(line)} size={46} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] leading-5 font-semibold text-foreground">{line.name}</span>
                    <span className="block font-mono text-[14px] text-muted">
                      {[line.gradeLabel, buy ? t("projects.bom.buy", { units: buy }) : lineQty(line), asmLabels.line.get(line.key)]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <span className="flex-shrink-0 text-right font-mono whitespace-nowrap">
                    <span className="block text-[16px] font-semibold text-foreground">
                      {fsWeight(line.weightKg)} {fsWeightUnit()}
                    </span>
                    <span className="block text-[14px] text-muted">
                      {sym} {fsMoney(line.amount)}
                    </span>
                  </span>
                </div>
                <ol className="m-0 list-none p-0">
                  {line.cuts.map((cut) => renderCut(cut, asmLabels.perCut.has(line.key), line.cuts.length))}
                </ol>
              </li>
            );
          })}
        </ol>
        <div
          className="m-1.5 flex items-baseline justify-between gap-3 rounded-[18px] px-3.5 py-3"
          style={{ background: "var(--surface-inset)" }}
        >
          <span className="min-w-0">
            <span className="block text-[16px] font-semibold">{t("projects.bom.total")}</span>
            <span className="block text-[14px] text-muted">
              {t("projects.bom.summary", { lines: bom.length, cuts: cutCount })}
            </span>
          </span>
          <span className="text-right font-mono text-[17px] font-semibold whitespace-nowrap">
            {sym} {fsMoney(summary.totalCost)}
          </span>
        </div>
      </section>
    );

  /** The bill of material: one line per stock bought, its cuts beneath. */
  const bomTable =
    rows.length === 0 ? (
      <div className="px-4 py-5 text-[15px] text-muted">{t("projects.emptyRow")}</div>
    ) : (
      <section aria-label={t("projects.tabs.bom")} className="flex flex-col px-3.5 pb-2">
        <ol className="m-0 list-none p-0">
          {bom.map((line) => {
            const buy = buyByKey?.get(line.key);
            return (
              <li
                key={line.key}
                aria-label={t("projects.bom.lineAria", { name: line.name, count: line.cuts.length })}
                className="pb-2"
              >
                <div className={`${BOM_ROW} min-h-[60px]`}>
                  <SteelTile input={lineInput(line)} size={46} />
                  <span className="min-w-0">
                    <span className="block truncate text-[17px] leading-5 font-semibold text-foreground">{line.name}</span>
                    <span className="block truncate font-mono text-[14px] text-muted">
                      {[
                        `${line.pieces} ${t("result.pcs")}`,
                        lineQty(line),
                        buy ? t("projects.bom.buy", { units: buy }) : null,
                        asmLabels.line.get(line.key),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <span className="truncate font-mono text-[15px] text-muted">{line.gradeLabel}</span>
                  <span className={NUM}>
                    {fsWeight(line.weightKg)} {fsWeightUnit()}
                  </span>
                  <span className="text-right font-mono text-[16px] whitespace-nowrap text-foreground-secondary">
                    {sym} {fsMoney(line.amount)}
                  </span>
                  <span />
                </div>
                <ol className="m-0 flex list-none flex-col p-0">
                  {line.cuts.map((cut) => renderCut(cut, asmLabels.perCut.has(line.key), line.cuts.length))}
                </ol>
              </li>
            );
          })}
        </ol>
        <div className={`${BOM_ROW} min-h-[48px]`}>
          <span className="col-span-3 min-w-0 truncate">
            <span className="text-[16px] font-semibold">{t("projects.bom.total")}</span>
            <span className="ml-3 text-[14px] text-muted">
              {t("projects.bom.summary", { lines: bom.length, cuts: cutCount })} · {totalPieces} {t("result.pcs")}
            </span>
          </span>
          <span className={NUM}>
            {fsWeight(summary.totalWeightKg)} {fsWeightUnit()}
          </span>
          <span className={NUM}>
            {sym} {fsMoney(summary.totalCost)}
          </span>
          <span />
        </div>
      </section>
    );

  const assemblyWeights = hasMultipleAssemblies
    ? assemblyGroups.map(([name, asmRows]) => ({
        name: name || t("projects.generalSection"),
        kg: asmRows.reduce((n, r) => n + r.weightKg, 0),
      }))
    : [];
  const heaviest = Math.max(1, ...assemblyWeights.map((a) => a.kg));

  const quoteSheet = (
    <ProjectQuote
      project={project}
      actions={actions}
      summary={summary}
      globalMarginPercent={marginPercent}
    />
  );
  const assemblyBars = (
    <>
      {assemblyWeights.map((asm) => (
        <div
          key={asm.name}
          className="grid items-center gap-2.5"
          style={{ gridTemplateColumns: "minmax(0, 7rem) minmax(0, 1fr) 4.5rem", height: 28 }}
        >
          <span className="truncate text-[12.5px]">{asm.name}</span>
          <span className="block h-1.5 rounded-full" style={{ background: "var(--surface-inset)" }}>
            <span
              className="block h-1.5 rounded-full"
              style={{ width: `${(asm.kg / heaviest) * 100}%`, background: "var(--foreground-secondary)" }}
            />
          </span>
          <span className="text-right font-mono text-[12px] fs-display-num">{fsWeight(asm.kg)}</span>
        </div>
      ))}
    </>
  );
  const notesField = (
    <textarea
      id={`project-notes-${project.id}`}
      value={notes}
      onChange={(e) => setNotes(e.target.value)}
      onBlur={() => actions.onUpdateNotes(project.id, notes)}
      placeholder={t("projects.notesPlaceholder")}
      aria-label={t("projects.notesLabel")}
      rows={compact ? 3 : 4}
      className={`block w-full resize-y rounded-md px-3 py-2 text-[14px] leading-relaxed ${
        compact ? "border border-border bg-[var(--surface)]" : "border-0 bg-[var(--surface-inset)]"
      } text-foreground placeholder:text-muted-faint outline-none`}
    />
  );
  const activityLog =
    activity.length === 0 ? (
      <p className="text-[12px] text-muted-faint">{t("projects.activity.empty")}</p>
    ) : (
      <ul className="m-0 flex list-none flex-col p-0">
        {activity.slice(0, 12).map((entry) => (
          <li
            key={entry.id}
            className="flex items-baseline justify-between gap-3 py-1.5 text-[12px]"
            style={compact ? { borderBottom: "1px solid var(--border-faint)" } : undefined}
          >
            <span className="leading-snug text-foreground-secondary">{formatActivity(entry, t)}</span>
            <span className="flex-shrink-0 font-mono text-[11px] text-muted-faint">
              {formatRelativeTime(entry.at, t)}
            </span>
          </li>
        ))}
      </ul>
    );

  /** The phone's Quote tab: the quote, then what else the job carries, a card each. */
  const phoneRail = (
    <>
      <div className="fs-pal-group px-4 py-4">{quoteSheet}</div>
      {assemblyWeights.length > 0 && (
        <SoftCard title={t("projects.quote.weightByAssembly")}>{assemblyBars}</SoftCard>
      )}
      <SoftCard title={t("projects.notesLabel")}>{notesField}</SoftCard>
      <SoftCard title={t("projects.activityLabel")}>{activityLog}</SoftCard>
    </>
  );

  const rail = (
    <>
      <div className="fs-pal-card flex-shrink-0 p-5">{quoteSheet}</div>
      {assemblyWeights.length > 0 && (
        <SoftCard title={t("projects.quote.weightByAssembly")}>{assemblyBars}</SoftCard>
      )}
      <SoftCard title={t("projects.notesLabel")}>{notesField}</SoftCard>
      <SoftCard
        title={t("projects.activityLabel")}
        action={
          <span className="text-[14px] text-muted">
            {t("projects.createdOn", { date: formatShortDate(project.createdAt) })}
          </span>
        }
      >
        {activityLog}
      </SoftCard>
    </>
  );

  const activeTab: DetailTab = !compact && detailTab === "details" ? "bom" : detailTab;
  const withRail = activeTab === "bom" || activeTab === "assemblies";

  const facts = [
    { key: "weight", label: t("projects.stats.weight"), value: `${fsWeight(summary.totalWeightKg)} ${fsWeightUnit()}` },
    { key: "items", label: t("projects.stats.items"), value: t("projects.itemCount", { count: summary.itemCount }) },
    { key: "lines", label: t("projects.stats.stockLines"), value: String(bom.length) },
    { key: "surface", label: t("projects.stats.surface"), value: `${summary.totalSurfaceAreaM2.toFixed(1)} m²` },
  ];

  const modals = (
    <>
      {/* Interactive Sub-Assembly Picker Modal */}
      {pickingAssemblyRow && (
        <AssemblyPickerModal
          currentAssembly={pickingAssemblyRow.assembly}
          existingAssemblies={existingAssemblies}
          onSelect={(asm) => {
            actions.onSetItemAssembly?.(project.id, pickingAssemblyRow.id, asm);
            setPickingAssemblyRow(null);
          }}
          onClose={() => setPickingAssemblyRow(null)}
        />
      )}

      {/* Drop a library assembly into this project */}
      {showTemplateModal && (
        <InsertAssemblyModal
          assemblies={actions.libraryAssemblies ?? []}
          onInsert={(entry, mult, asmName) => {
            actions.onInsertAssembly?.(project.id, entry, mult, asmName);
          }}
          onClose={() => setShowTemplateModal(false)}
        />
      )}

      {/* In-Place Sub-Assembly Scaling Modal */}
      {scalingAssembly && (
        <ScaleAssemblyModal
          assemblyName={scalingAssembly.name}
          itemCount={scalingAssembly.count}
          onScale={(mult) => {
            actions.onScaleSubAssembly?.(project.id, scalingAssembly.name, mult);
          }}
          onClose={() => setScalingAssembly(null)}
        />
      )}

      {/* Save this sub-assembly back into the library */}
      {savingTemplateAsm && (
        <SaveAssemblyToLibraryModal
          assemblyName={savingTemplateAsm.name}
          items={savingTemplateAsm.items}
          onSave={(name, description, category) => {
            actions.onSaveAssemblyToLibrary?.(name, savingTemplateAsm.items, description, category);
          }}
          onClose={() => setSavingTemplateAsm(null)}
        />
      )}
    </>
  );

  if (compact) {
    return (
      <div className="flex min-h-full flex-col gap-2">
        <PhoneProjectHead
          project={project}
          summary={summary}
          onOpenCustomer={actions.onOpenCustomer}
          title={<EditableTitle name={project.name} onRename={(name) => actions.onRename(project.id, name)} />}
          status={
            <StatusBadge
              compact
              status={summary.status}
              name={project.name}
              onChange={(status) => actions.onUpdateMeta(project.id, { status })}
            />
          }
          menu={
            <RowMenu
              soft
              size={44}
              ariaLabel={t("common.more")}
              items={[
                { id: "insert", label: t("assembly.insertTitle"), onSelect: () => setShowTemplateModal(true) },
                ...menuItems,
              ]}
            />
          }
        />

        {editingDetails && (
          <DetailsForm
            project={project}
            actions={actions}
            marginPercent={marginPercent}
            onDone={() => setEditingDetails(false)}
          />
        )}

        <div role="tablist" aria-label={project.name} className="fs-seg flex-shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setDetailTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "cutting" ? (
          <div className="pb-4">
            <ProjectCutting project={project} compact />
          </div>
        ) : activeTab === "order" ? (
          <div className="pb-4">
            <ProjectProcurement project={project} compact />
          </div>
        ) : activeTab === "details" ? (
          <div className="flex flex-col gap-2 pb-4">{phoneRail}</div>
        ) : (
          <>
            {activeTab === "assemblies" ? itemsTable : phoneBom}
            <QuickAddCommandBar
              compact
              projectId={project.id}
              actions={actions}
              existingAssemblies={existingAssemblies}
              targetAssembly={quickAddAssembly}
              onTargetAssemblyChange={setQuickAddAssembly}
            />
          </>
        )}

        {modals}
      </div>
    );
  }

  const tabStrip = (
    <div role="tablist" aria-label={project.name} className="fs-seg max-w-full flex-shrink-0 self-start">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => setDetailTab(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div className="flex min-h-11 flex-shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
        <DeskBack label={t("projects.backToProjects")} onClick={onBack} />
        <div className="flex min-w-0 items-baseline gap-3">
          <EditableTitle size={28} name={project.name} onRename={(name) => actions.onRename(project.id, name)} />
          {project.client?.trim() && (
            <span className="truncate text-[16px] text-muted">
              <ClientLink project={project} onOpenCustomer={actions.onOpenCustomer} />
            </span>
          )}
        </div>
        <StatusBadge
          status={summary.status}
          name={project.name}
          onChange={(status) => actions.onUpdateMeta(project.id, { status })}
        />
        <CategoryBadge
          category={project.category}
          onChange={(cat) => actions.onUpdateMeta(project.id, { category: cat })}
        />
        <ProjectDue project={project} />
        <div className="ml-auto flex flex-shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowTemplateModal(true)}
            title={t("assembly.insertTitle")}
            className={DESK_GROUND}
          >
            <DeskIcon name="layers" />
            {t("assembly.addButton")}
          </button>
          <button
            type="button"
            onClick={() => actions.onPrintQuote(project)}
            disabled={summary.isEmpty}
            title={t("quote.print")}
            className={DESK_GROUND}
          >
            <DeskIcon name="printer" />
            {t("quote.short")}
          </button>
          <button
            type="button"
            onClick={() => {
              const input = document.getElementById("project-quick-add-input");
              if (input) {
                input.focus();
                input.scrollIntoView({ behavior: "smooth", block: "center" });
              } else {
                actions.onAddItem(project.id);
              }
            }}
            className={DESK_PRIMARY}
          >
            <DeskIcon name="plus" stroke="var(--action-contrast)" />
            {t("projects.addItem")}
          </button>
          <RowMenu soft size={44} items={menuItems} ariaLabel={project.name} />
        </div>
      </div>

      {editingDetails && (
        <DetailsForm
          project={project}
          actions={actions}
          marginPercent={marginPercent}
          onDone={() => setEditingDetails(false)}
        />
      )}

      {/* Two columns that scroll on their own, so the quote stays in view
          beside a long list; one column under 1024px. */}
      <div
        className={`flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto ${
          withRail ? "lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-1 lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_420px]" : ""
        }`}
      >
        <div className={`flex min-h-0 min-w-0 flex-shrink-0 flex-col gap-3 ${withRail ? "lg:overflow-y-auto" : ""}`}>
          <section
            aria-label={project.name}
            className="fs-pal-card flex flex-shrink-0 flex-wrap items-end justify-between gap-4 p-5"
          >
            {sections.length > 0 && (
              <SteelBars inputs={sections} width={330} height={116} max={4} align="start" className="max-w-full" />
            )}
            <div className="flex min-w-[300px] flex-1 gap-2 xl:max-w-[460px]">
              {facts.map((fact) => (
                <SoftFigure key={fact.key} label={fact.label} value={fact.value} />
              ))}
            </div>
          </section>

          {activeTab === "cutting" || activeTab === "order" ? (
            // These two bring cards of their own, so they stand on the ground.
            <>
              {tabStrip}
              <div className="w-full min-w-0 pb-4">
                {activeTab === "cutting" ? (
                  <ProjectCutting project={project} />
                ) : (
                  <ProjectProcurement project={project} />
                )}
              </div>
            </>
          ) : (
            <div className="fs-pal-card flex flex-1 flex-col">
              <div className="flex p-3.5 pb-2">{tabStrip}</div>
              {activeTab === "assemblies" ? itemsTable : bomTable}
              <QuickAddCommandBar
                projectId={project.id}
                actions={actions}
                existingAssemblies={existingAssemblies}
                targetAssembly={quickAddAssembly}
                onTargetAssemblyChange={setQuickAddAssembly}
              />
            </div>
          )}
        </div>

        {withRail && (
          <aside className="flex min-h-0 min-w-0 flex-shrink-0 flex-col gap-3 lg:overflow-y-auto">{rail}</aside>
        )}
      </div>

      {modals}
    </div>
  );
}
