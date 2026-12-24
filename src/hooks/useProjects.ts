"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CalculationInput, CalculationResult, CurrencyCode } from "@/lib/calculator/types";
import type { NormalizedProfileSnapshot } from "@/lib/profiles/normalize";
import { normalizeProfileSnapshot } from "@/lib/profiles/normalize";
import { fingerprint } from "@/lib/calculator/fingerprint";
import { subscribeCollectionsReplaced } from "@/lib/sync/external-changes";
import { calculateMetal } from "@/lib/calculator/engine";
import {
  isActiveSyncEntity,
  loadProjects,
  markEntityDeleted,
  persistProjects,
} from "@/lib/sync/collections";
import {
  projectSurfaceM2,
  paintCoatsPatch,
  totalPaint,
  type ProjectPaintCoat,
} from "@/lib/projects/paint";
import type { SavedEntry } from "@/hooks/useSaved";
import {
  quoteLinesPatch,
  seedFromPreset,
  type QuoteLine,
  type QuoteOption,
} from "@/lib/projects/pricing";
import {
  defaultPresetIdStore,
  jobPresetsStore,
  quoteVatPercentStore,
  rateCardStore,
} from "@/lib/settings-stores";
import { csvEscape, downloadCsvString } from "@/lib/csv-utils";

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface ProjectTemplatePart {
  id: string;
  name: string;
  input: CalculationInput;
  result: CalculationResult;
  normalizedProfile: NormalizedProfileSnapshot;
}

export type ProjectStatus = "draft" | "quoted" | "progress" | "hold" | "done" | "archived";

export const PROJECT_STATUSES: readonly ProjectStatus[] = [
  "draft",
  "quoted",
  "progress",
  "hold",
  "done",
  "archived",
];

export type ProjectCategory =
  | "structural"
  | "stairs_railings"
  | "roof_trusses"
  | "gates_fences"
  | "sheet_metal"
  | "maintenance"
  | "general";

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  "structural",
  "stairs_railings",
  "roof_trusses",
  "gates_fences",
  "sheet_metal",
  "maintenance",
  "general",
];

export interface ProjectAdditionalCost {
  id: string;
  label: string;
  amount: number;
  category?: "hardware" | "transport" | "finishing" | "other";
}

export interface ProjectCalculation {
  id: string;
  timestamp: string;
  input: CalculationInput;
  result: CalculationResult;
  normalizedProfile: NormalizedProfileSnapshot;
  note?: string;
  /** Sub-assembly grouping tag (e.g. "Stringers", "Treads", "Handrail"). */
  assembly?: string;
  /** Present when this entry represents a template added as a single item. */
  templateName?: string;
  /** Individual parts of the template with their own calculations. */
  templateParts?: ProjectTemplatePart[];
  /** How many times the template was multiplied when added. */
  quantityMultiplier?: number;
}

/**
 * One line of a project's history. Kinds are i18n keys, not sentences, so the
 * log reads in whatever language the app is in at the time it is *read* —
 * storing rendered text would freeze it in the language it was written.
 */
export type ProjectActivityKind =
  | "created"
  | "renamed"
  | "clientSet"
  | "statusChanged"
  | "dueDateSet"
  | "itemAdded"
  | "itemsAdded"
  | "itemRemoved"
  | "qtyChanged"
  | "quotePrinted";

export interface ProjectActivityEntry {
  id: string;
  at: string;
  kind: ProjectActivityKind;
  /** Subject of the event — a profile label, a project name, a count. */
  detail?: string;
  from?: string;
  to?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  /**
   * Who the job is for, by name. Kept alongside `customerId` so a quote or a
   * CSV never needs a lookup; renaming the customer rewrites it.
   */
  client?: string;
  /** The customer record (see useCustomers). Absent → linked by name on load. */
  customerId?: string;
  /** Absent means `draft`; stored only once it moves off the default. */
  status?: ProjectStatus;
  /** Fabrication category/tag. */
  category?: ProjectCategory;
  /** Per-project margin override (percentage, e.g. 15 for +15%). */
  marginPercent?: number;
  /** Estimated shop fabrication/welding hours. */
  laborHours?: number;
  /** Hourly shop labor rate in project currency. */
  laborRatePerHour?: number;
  /** Extra job expenses (Hardware, Transport, Finishing, etc.). */
  additionalCosts?: ProjectAdditionalCost[];
  /** ISO date (YYYY-MM-DD), not a timestamp — a due date has no clock. */
  dueDate?: string;
  /** Newest first, capped at MAX_ACTIVITY. */
  activity?: ProjectActivityEntry[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  calculations: ProjectCalculation[];
  /** One row per paint (primer, finish, extra). Surface comes from the items. */
  paintCoats?: ProjectPaintCoat[];
  /**
   * The customer pays for the coats on top of the cost lines. Absent on jobs
   * saved before the choice existed, which always billed them.
   */
  paintBilled?: boolean;
  /**
   * The work on top of the steel, each line charged its own way (per kg, m²,
   * hour, metre, piece, fixed, %). See lib/projects/pricing.ts. A job saved
   * before lines existed keeps `laborHours`/`additionalCosts` until the first
   * edit folds them in.
   */
  quoteLines?: QuoteLine[];
  /** Other ways to quote the same job (painted, galvanized…), kept side by side. */
  quoteOptions?: QuoteOption[];
  /** VAT the quote adds on the net. Absent: the quote shows no VAT line. */
  vatPercent?: number;
  /** The job preset it started from (for the label on the quote). */
  presetId?: string;
}

/**
 * What a project can be born with, set in the same write that creates it so
 * its history opens with one "created" line rather than four edits.
 */
export interface NewProjectMeta {
  client?: string;
  customerId?: string;
  /** ISO date, YYYY-MM-DD. */
  dueDate?: string;
  marginPercent?: number;
  /** The cost lines the job opens with (from a preset). */
  quoteLines?: QuoteLine[];
  vatPercent?: number;
  presetId?: string;
}

function withNewMeta(project: Project, meta: NewProjectMeta | undefined): Project {
  if (!meta) return project;
  const client = meta.client?.trim();
  const next: Project = { ...project };
  if (meta.client !== undefined) {
    next.client = client || undefined;
    next.customerId = client ? meta.customerId || undefined : undefined;
  }
  if (meta.dueDate !== undefined) next.dueDate = meta.dueDate.slice(0, 10) || undefined;
  if (meta.marginPercent !== undefined) {
    next.marginPercent = Math.max(0, Math.min(500, Number(meta.marginPercent) || 0));
  }
  if (meta.quoteLines !== undefined && meta.quoteLines.length > 0) {
    next.quoteLines = meta.quoteLines;
  }
  if (meta.vatPercent !== undefined && Number.isFinite(meta.vatPercent)) {
    next.vatPercent = Math.max(0, Math.min(100, meta.vatPercent));
  }
  if (meta.presetId) next.presetId = meta.presetId;
  return next;
}

/**
 * A new job opens priced the way the shop usually works: the preset's
 * services (its customer's, else the shop default) copied in as lines, and
 * the shop's quote VAT. Copies keep what the original had instead.
 */
function withJobDefaults(project: Project, meta: NewProjectMeta | undefined): Project {
  const next: Project = { ...project };
  if (meta?.quoteLines === undefined && !project.quoteLines) {
    const presetId = meta?.presetId ?? (defaultPresetIdStore.getSnapshot() || undefined);
    const seed = seedFromPreset(
      presetId,
      jobPresetsStore.getSnapshot(),
      rateCardStore.getSnapshot(),
    );
    if (seed) {
      if (seed.lines.length > 0) next.quoteLines = seed.lines;
      next.presetId = seed.presetId;
      if (meta?.marginPercent === undefined && seed.markupPercent !== undefined) {
        next.marginPercent = seed.markupPercent;
      }
    }
  }
  if (meta?.vatPercent === undefined && next.vatPercent === undefined) {
    const vat = quoteVatPercentStore.getSnapshot();
    if (vat > 0) next.vatPercent = vat;
  }
  return next;
}

export interface ProjectQuotePatch {
  /** The job's lines as the editor shows them; folds the old labour/extras fields in. */
  quoteLines?: QuoteLine[];
  quoteOptions?: QuoteOption[];
  /** null removes the VAT line. */
  vatPercent?: number | null;
  marginPercent?: number;
  paintBilled?: boolean;
}

export interface ProjectAggregates {
  totalWeightKg: number;
  totalCost: number;
  costPerKg: number;
  currency: CurrencyCode;
  count: number;
  totalSurfaceAreaM2: number;
  paintKgNeeded: number;
  totalPaintingCost: number;
  paintCoatTotals: ReturnType<typeof totalPaint>["coats"];
}

export interface ProjectCsvLabels {
  headers: readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  total: string;
  filePrefix: string;
  resolveGradeLabel?: (label: string) => string;
  resolveProfileLabel?: (profileId: string, fallback: string) => string;
}

/** A project list you can hold in your head; also the sync payload ceiling. */
export const MAX_PROJECTS = 20;
const MAX_CALCS_PER_PROJECT = 50;
/** The hourly rate a project started from an assembly opens with (editable). */
export const DEFAULT_ASSEMBLY_LABOR_RATE = 45;

function activeCount(projects: Project[]): number {
  return projects.filter((project) => !project.deletedAt).length;
}

/** An assembly's parts as project items, each quantity scaled by `mult`. */
function assemblyCalcs(
  entry: SavedEntry,
  mult: number,
  asmTag: string,
  now: string,
): ProjectCalculation[] {
  const calcs: ProjectCalculation[] = [];
  for (const part of entry.parts ?? []) {
    const itemQty = Math.max(1, Math.floor((part.input.quantity || 1) * mult));
    const nextInput = { ...part.input, quantity: itemQty };
    const calc = calculateMetal(nextInput);
    if (!calc.ok) continue;
    calcs.push({
      id: crypto.randomUUID(),
      timestamp: now,
      input: nextInput,
      result: calc.result,
      normalizedProfile: normalizeProfileSnapshot(nextInput),
      assembly: asmTag,
      note: part.name,
    });
  }
  return calcs;
}
/** The right rail shows a history, not an audit trail — old lines fall off. */
const MAX_ACTIVITY = 40;

export function projectStatus(project: Project): ProjectStatus {
  return project.status ?? "draft";
}

export function isArchivedProject(project: Project): boolean {
  return projectStatus(project) === "archived";
}

/** Finished work: delivered or shelved. It stays listed but stops counting as pipeline. */
export function isClosedProject(project: Project): boolean {
  const status = projectStatus(project);
  return status === "done" || status === "archived";
}

/** Prepend an event and re-stamp `updatedAt`. Pure — callers map over it. */
function withActivity(
  project: Project,
  kind: ProjectActivityKind,
  fields: Omit<ProjectActivityEntry, "id" | "at" | "kind"> = {},
): Project {
  const at = new Date().toISOString();
  const entry: ProjectActivityEntry = { id: crypto.randomUUID(), at, kind, ...fields };
  return {
    ...project,
    updatedAt: at,
    activity: [entry, ...(project.activity ?? [])].slice(0, MAX_ACTIVITY),
  };
}

const DEFAULT_PROJECT_CSV_LABELS: ProjectCsvLabels = {
  headers: [
    "Profile",
    "Profile Label",
    "Material",
    "Unit Weight (kg)",
    "Total Weight (kg)",
    "Surface Area (m²)",
    "Subtotal",
    "Waste",
    "VAT",
    "Grand Total",
    "Currency",
  ],
  total: "Total",
  filePrefix: "project",
};

/* ------------------------------------------------------------------ */
/*  Local-storage helpers (delegated to shared utility via hook)      */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Aggregation helper                                                */
/* ------------------------------------------------------------------ */

export function computeAggregates(project: Project): ProjectAggregates {
  const emptyPaint = { coats: [] as ReturnType<typeof totalPaint>["coats"], kg: 0, cost: 0 };
  if (project.calculations.length === 0) {
    return {
      totalWeightKg: 0,
      totalCost: 0,
      costPerKg: 0,
      currency: "EUR",
      count: 0,
      totalSurfaceAreaM2: 0,
      paintKgNeeded: 0,
      totalPaintingCost: 0,
      paintCoatTotals: [],
    };
  }
  let totalWeightKg = 0;
  let totalCost = 0;
  const currency = project.calculations[0].result.currency;
  for (const calc of project.calculations) {
    totalWeightKg += calc.result.totalWeightKg;
    totalCost += calc.result.grandTotalAmount;
  }
  const roundedWeight = Math.round(totalWeightKg * 100) / 100;
  const roundedCost = Math.round(totalCost * 100) / 100;
  const costPerKg = roundedWeight > 0 ? Math.round((roundedCost / roundedWeight) * 100) / 100 : 0;
  const roundedSurfaceArea = projectSurfaceM2(project.calculations);
  const paint = project.paintCoats?.length
    ? totalPaint(roundedSurfaceArea, project.paintCoats)
    : emptyPaint;
  return {
    totalWeightKg: roundedWeight,
    totalCost: roundedCost,
    costPerKg,
    currency,
    count: project.calculations.length,
    totalSurfaceAreaM2: roundedSurfaceArea,
    paintKgNeeded: paint.kg,
    totalPaintingCost: paint.cost,
    paintCoatTotals: paint.coats,
  };
}

/* ------------------------------------------------------------------ */
/*  CSV export                                                        */
/* ------------------------------------------------------------------ */

export function exportProjectCsv(
  project: Project,
  labels: ProjectCsvLabels = DEFAULT_PROJECT_CSV_LABELS,
): void {
  if (project.calculations.length === 0) return;

  const line = (cells: ReadonlyArray<string | number>) => cells.map(csvEscape).join(",");
  const rows = project.calculations.map((calc) => {
    const r = calc.result;
    if (calc.templateName) {
      return line([
        `${calc.templateName} x${calc.quantityMultiplier ?? 1}`,
        "",
        "Mixed",
        "",
        r.totalWeightKg,
        r.surfaceAreaM2 ?? "",
        "",
        "",
        "",
        r.grandTotalAmount,
        r.currency,
      ]);
    }
    return line([
      calc.normalizedProfile.shortLabel,
      labels.resolveProfileLabel
        ? labels.resolveProfileLabel(r.profileId, r.profileLabel)
        : r.profileLabel,
      labels.resolveGradeLabel ? labels.resolveGradeLabel(r.gradeLabel) : r.gradeLabel,
      r.unitWeightKg,
      r.totalWeightKg,
      r.surfaceAreaM2 ?? "",
      r.subtotalAmount,
      r.wasteAmount,
      r.vatAmount,
      r.grandTotalAmount,
      r.currency,
    ]);
  });

  // One cell per header: the totals sit under Total Weight, Surface Area,
  // Grand Total and Currency. The row used to be nine cells wide, which put
  // the weight under Unit Weight and the cost under Waste.
  const agg = computeAggregates(project);
  rows.push("");
  rows.push(
    line([
      labels.total,
      "",
      "",
      "",
      agg.totalWeightKg,
      agg.totalSurfaceAreaM2,
      "",
      "",
      "",
      agg.totalCost,
      agg.currency,
    ]),
  );

  const csv = [line(labels.headers), ...rows].join("\n");
  const safeName = project.name.replace(/[^a-zA-Z0-9_-]/g, "_");
  downloadCsvString(csv, `${labels.filePrefix}-${safeName}-${new Date().toISOString().slice(0, 10)}.csv`);
}

/* ------------------------------------------------------------------ */
/*  Hook                                                              */
/* ------------------------------------------------------------------ */

export interface UseProjectsReturn {
  projects: Project[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** The project currently being viewed in the drawer (null = list view). */
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  /** Null when the project limit is reached; nothing is stored then. */
  createProject: (name: string, meta?: NewProjectMeta) => Project | null;
  renameProject: (id: string, name: string) => void;
  updateProjectMeta: (
    id: string,
    patch: {
      client?: string;
      /**
       * With `client`: the customer that name belongs to. A client set without
       * one drops the old link, and the name is matched to a customer again.
       */
      customerId?: string;
      status?: ProjectStatus;
      dueDate?: string;
      category?: ProjectCategory;
      marginPercent?: number;
    },
  ) => void;
  /** Attach customers found by the client-name migration. Does not touch `updatedAt`. */
  linkProjectCustomers: (links: Record<string, string>) => void;
  /** A customer was renamed: rewrite the stored name on every job of theirs. */
  renameCustomerOnProjects: (customerId: string, name: string) => void;
  updateProjectLabor: (
    id: string,
    labor: { laborHours?: number; laborRatePerHour?: number },
  ) => void;
  updateProjectAdditionalCosts: (id: string, costs: ProjectAdditionalCost[]) => void;
  updateItemAssembly: (projectId: string, calcId: string, assembly?: string) => void;
  batchArchiveProjects: (ids: string[]) => void;
  batchDeleteProjects: (ids: string[]) => void;
  logQuotePrinted: (id: string) => void;
  deleteProject: (id: string) => void;
  /** Undo a delete — clears the tombstone so sync keeps the project alive. */
  restoreProject: (id: string) => void;
  /** With `meta`, the copy is a new job: its own name, customer and due date. */
  duplicateProject: (id: string, meta?: NewProjectMeta & { name?: string }) => Project | null;
  addCalculation: (
    projectId: string,
    input: CalculationInput,
    result: CalculationResult,
    assembly?: string,
  ) => boolean;
  /** Bulk add in one state update — see the note on the implementation. */
  addCalculations: (
    projectId: string,
    entries: Array<{ input: CalculationInput; result: CalculationResult }>,
  ) => void;
  /**
   * Drop a library assembly into a project: its cuts become items tagged with
   * the assembly's name, and its labour and hardware are added on top. The
   * source is a plain library entry — "template" was the same record in a
   * store of its own.
   */
  insertAssembly: (
    projectId: string,
    entry: SavedEntry,
    multiplier: number,
    customAssemblyName?: string,
  ) => boolean;
  scaleSubAssembly: (
    projectId: string,
    assemblyName: string,
    multiplier: number,
  ) => boolean;
  createProjectFromAssembly: (
    name: string,
    entry: SavedEntry,
    multiplier?: number,
    meta?: NewProjectMeta,
  ) => Project | null;
  removeCalculation: (projectId: string, calcId: string) => void;
  updateCalculationQuantity: (projectId: string, calcId: string, quantity: number) => void;
  updateCalculationNote: (projectId: string, calcId: string, note: string) => void;
  updateProjectDescription: (id: string, description: string) => void;
  updateProjectPaintCoats: (id: string, coats: ProjectPaintCoat[]) => void;
  /** Cost lines, quote options, VAT and markup — the job's price. */
  updateProjectQuote: (id: string, patch: ProjectQuotePatch) => void;
  /** Quick-add: shows a picker if multiple projects exist, otherwise adds to the only one. */
  projectCount: number;
}

export function useProjects(): UseProjectsReturn {
  const [allProjects, setAllProjects] = useState<Project[]>(() => {
    if (typeof window !== "undefined") {
      return loadProjects();
    }
    return [];
  });
  const projectsRef = useRef<Project[]>(allProjects);
  const [isOpen, setIsOpen] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  /**
   * The ref is the authoritative list, not the rendered state.
   *
   * React defers a state updater to the next render, so anything computed
   * inside one — a flag, a ref assignment, a persist — has not happened yet
   * when the caller returns. Creating a project and immediately adding to it
   * used to report failure for exactly that reason. Writes are folded here,
   * synchronously, and the render is told afterwards.
   */
  const setProjects = useCallback((updater: React.SetStateAction<Project[]>) => {
    const previous = projectsRef.current;
    const next = typeof updater === "function"
      ? (updater as (prev: Project[]) => Project[])(previous)
      : updater;
    if (next === previous) return;
    projectsRef.current = next;
    persistProjects(next);
    setAllProjects(next);
  }, []);

  const projects = useMemo(
    () => allProjects.filter((project) => isActiveSyncEntity(project)),
    [allProjects],
  );

  useEffect(() => {
    projectsRef.current = allProjects;
  }, [allProjects]);

  // A restored backup or a Drive pull rewrites storage behind this hook.
  useEffect(
    () =>
      subscribeCollectionsReplaced(() => {
        const next = loadProjects();
        projectsRef.current = next;
        setAllProjects(next);
      }),
    [],
  );

  const createProject = useCallback((name: string, meta?: NewProjectMeta): Project | null => {
    const now = new Date().toISOString();
    const trimmed = name.trim();
    const project: Project = withJobDefaults(
      withNewMeta(
        {
          id: crypto.randomUUID(),
          name: trimmed.length > 0 ? trimmed : `P-${now.slice(0, 10)}`,
          createdAt: now,
          updatedAt: now,
          calculations: [],
          activity: [{ id: crypto.randomUUID(), at: now, kind: "created" }],
        },
        meta,
      ),
      meta,
    );
    // The ref is folded synchronously, so a full list is known before returning:
    // a caller never gets back a project that was not stored.
    if (activeCount(projectsRef.current) >= MAX_PROJECTS) return null;
    setProjects((prev) => [project, ...prev]);
    return project;
  }, [setProjects]);

  const renameProject = useCallback((id: string, name: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id || p.deletedAt) return p;
        const next = name.trim();
        if (!next || next === p.name) return p;
        return withActivity({ ...p, name: next }, "renamed", { from: p.name, to: next });
      }),
    );
  }, [setProjects]);

  /**
   * Client, status and due date in one call. Each changed field logs its own
   * activity line, so the rail reads as a history rather than "project edited".
   */
  const updateProjectMeta = useCallback(
    (
      id: string,
      patch: {
        client?: string;
        customerId?: string;
        status?: ProjectStatus;
        dueDate?: string;
        category?: ProjectCategory;
        marginPercent?: number;
      },
    ) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id || p.deletedAt) return p;
          let next = p;
          if (patch.client !== undefined) {
            const client = patch.client.trim();
            const customerId = client ? patch.customerId || undefined : undefined;
            if (client !== (p.client ?? "")) {
              next = withActivity(
                { ...next, client: client || undefined, customerId },
                "clientSet",
                { to: client || undefined },
              );
            } else if (customerId && customerId !== p.customerId) {
              // Same name, a different record picked: relink without a history line.
              // An unchanged name with no id keeps whatever link it had.
              next = { ...next, customerId, updatedAt: new Date().toISOString() };
            }
          }
          if (patch.status !== undefined && patch.status !== projectStatus(p)) {
            next = withActivity({ ...next, status: patch.status }, "statusChanged", {
              from: projectStatus(p),
              to: patch.status,
            });
          }
          if (patch.dueDate !== undefined) {
            const dueDate = patch.dueDate.trim();
            if (dueDate !== (p.dueDate ?? "")) {
              next = withActivity({ ...next, dueDate: dueDate || undefined }, "dueDateSet", {
                to: dueDate || undefined,
              });
            }
          }
          if (patch.category !== undefined) {
            next = { ...next, category: patch.category || undefined, updatedAt: new Date().toISOString() };
          }
          if (patch.marginPercent !== undefined) {
            const m = Math.max(0, Math.min(500, Number(patch.marginPercent) || 0));
            next = { ...next, marginPercent: m, updatedAt: new Date().toISOString() };
          }
          return next;
        }),
      );
    },
    [setProjects],
  );

  const linkProjectCustomers = useCallback(
    (links: Record<string, string>) => {
      if (Object.keys(links).length === 0) return;
      setProjects((prev) => {
        let changed = false;
        const next = prev.map((p) => {
          const customerId = links[p.id];
          if (!customerId || p.customerId === customerId) return p;
          changed = true;
          return { ...p, customerId };
        });
        return changed ? next : prev;
      });
    },
    [setProjects],
  );

  const renameCustomerOnProjects = useCallback(
    (customerId: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setProjects((prev) => {
        let changed = false;
        const now = new Date().toISOString();
        const next = prev.map((p) => {
          if (p.deletedAt || p.customerId !== customerId || p.client === trimmed) return p;
          changed = true;
          return { ...p, client: trimmed, updatedAt: now };
        });
        return changed ? next : prev;
      });
    },
    [setProjects],
  );

  const updateProjectLabor = useCallback(
    (id: string, labor: { laborHours?: number; laborRatePerHour?: number }) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id || p.deletedAt) return p;
          return {
            ...p,
            laborHours: labor.laborHours !== undefined ? Math.max(0, Number(labor.laborHours) || 0) : p.laborHours,
            laborRatePerHour: labor.laborRatePerHour !== undefined ? Math.max(0, Number(labor.laborRatePerHour) || 0) : p.laborRatePerHour,
            updatedAt: new Date().toISOString(),
          };
        }),
      );
    },
    [setProjects],
  );

  const updateProjectAdditionalCosts = useCallback(
    (id: string, costs: ProjectAdditionalCost[]) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== id || p.deletedAt) return p;
          return {
            ...p,
            additionalCosts: costs,
            updatedAt: new Date().toISOString(),
          };
        }),
      );
    },
    [setProjects],
  );

  const updateItemAssembly = useCallback(
    (projectId: string, calcId: string, assembly?: string) => {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.deletedAt) return p;
          return {
            ...p,
            updatedAt: new Date().toISOString(),
            calculations: p.calculations.map((c) =>
              c.id === calcId ? { ...c, assembly: assembly?.trim() || undefined } : c,
            ),
          };
        }),
      );
    },
    [setProjects],
  );

  const batchArchiveProjects = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const targetSet = new Set(ids);
      setProjects((prev) =>
        prev.map((p) => {
          if (!targetSet.has(p.id) || p.deletedAt || p.status === "archived") return p;
          return withActivity({ ...p, status: "archived" }, "statusChanged", {
            from: projectStatus(p),
            to: "archived",
          });
        }),
      );
    },
    [setProjects],
  );

  const batchDeleteProjects = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const targetSet = new Set(ids);
      const deletedAt = new Date().toISOString();
      setProjects((prev) =>
        prev.map((p) => (targetSet.has(p.id) && !p.deletedAt ? markEntityDeleted(p, deletedAt) : p)),
      );
      setActiveProjectId((current) => (current && targetSet.has(current) ? null : current));
    },
    [setProjects],
  );

  /** Printing a quote is the one read that belongs in the history. */
  const logQuotePrinted = useCallback((id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id && !p.deletedAt ? withActivity(p, "quotePrinted") : p)),
    );
  }, [setProjects]);

  const updateProjectDescription = useCallback((id: string, description: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id && !p.deletedAt
          ? { ...p, description: description.trim() || undefined, updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  }, [setProjects]);

  const updateProjectPaintCoats = useCallback((id: string, coats: ProjectPaintCoat[]) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === id && !p.deletedAt
          ? { ...p, ...paintCoatsPatch(p, coats), updatedAt: new Date().toISOString() }
          : p,
      ),
    );
  }, [setProjects]);

  const updateProjectQuote = useCallback((id: string, patch: ProjectQuotePatch) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id || p.deletedAt) return p;
        let next: Project = { ...p, updatedAt: new Date().toISOString() };
        if (patch.quoteLines !== undefined) next = { ...next, ...quoteLinesPatch(patch.quoteLines) };
        if (patch.quoteOptions !== undefined) {
          next.quoteOptions = patch.quoteOptions.length > 0 ? patch.quoteOptions : undefined;
        }
        if (patch.vatPercent !== undefined) {
          next.vatPercent =
            patch.vatPercent === null || !Number.isFinite(patch.vatPercent)
              ? undefined
              : Math.max(0, Math.min(100, patch.vatPercent));
        }
        if (patch.paintBilled !== undefined) next.paintBilled = patch.paintBilled;
        if (patch.marginPercent !== undefined) {
          next.marginPercent = Math.max(0, Math.min(500, Number(patch.marginPercent) || 0));
        }
        return next;
      }),
    );
  }, [setProjects]);

  const deleteProject = useCallback((id: string) => {
    const deletedAt = new Date().toISOString();
    setProjects((prev) =>
      prev.map((project) => (
        project.id === id && !project.deletedAt ? markEntityDeleted(project, deletedAt) : project
      )),
    );
    setActiveProjectId((current) => (current === id ? null : current));
  }, [setProjects]);

  /**
   * Undo a delete. The tombstone is what sync propagates, so restoring is
   * clearing it — and `updatedAt` has to move, or a peer's delete wins the
   * next merge and the project vanishes again.
   */
  const restoreProject = useCallback((id: string) => {
    setProjects((prev) =>
      prev.map((project) => {
        if (project.id !== id || !project.deletedAt) return project;
        const { deletedAt: _deletedAt, ...rest } = project;
        void _deletedAt;
        return { ...rest, updatedAt: new Date().toISOString() };
      }),
    );
  }, [setProjects]);

  const duplicateProject = useCallback((id: string, meta?: NewProjectMeta & { name?: string }): Project | null => {
    let duplicate: Project | null = null;
    setProjects((prev) => {
      if (prev.filter((project) => !project.deletedAt).length >= MAX_PROJECTS) return prev;
      const original = prev.find((p) => p.id === id && !p.deletedAt);
      if (!original) return prev;
      const now = new Date().toISOString();
      duplicate = withNewMeta({
        ...original,
        id: crypto.randomUUID(),
        name: meta?.name?.trim() || `${original.name} (copy)`,
        createdAt: now,
        updatedAt: now,
        deletedAt: undefined,
        // A copy is a new job: it inherits the items and the client, not the
        // original's history or its quoted/archived state.
        status: undefined,
        activity: [{ id: crypto.randomUUID(), at: now, kind: "created" }],
        calculations: original.calculations.map((c) => ({ ...c, id: crypto.randomUUID() })),
      }, meta);
      return [duplicate, ...prev];
    });
    return duplicate;
  }, [setProjects]);

  const addCalculation = useCallback(
    (
      projectId: string,
      input: CalculationInput,
      result: CalculationResult,
      assembly?: string,
    ): boolean => {
      const fp = fingerprint(result);
      const target = projectsRef.current.find((p) => p.id === projectId && !p.deletedAt);
      if (!target) return false;
      if (target.calculations.length >= MAX_CALCS_PER_PROJECT) return false;
      if (target.calculations.some((c) => fingerprint(c.result) === fp)) return false;

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.deletedAt) return p;
          const calc: ProjectCalculation = {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            input,
            result,
            normalizedProfile: normalizeProfileSnapshot(input),
            assembly: assembly?.trim() || undefined,
          };
          return withActivity({ ...p, calculations: [...p.calculations, calc] }, "itemAdded", {
            detail: calc.normalizedProfile.shortLabel,
          });
        }),
      );
      return true;
    },
    [setProjects],
  );

  /**
   * Add several calculations in one state update.
   *
   * One write, one history line ("3 items added") instead of one per call, and
   * fingerprint-deduped against the project and against the batch itself.
   */
  const addCalculations = useCallback(
    (
      projectId: string,
      entries: Array<{ input: CalculationInput; result: CalculationResult }>,
    ): void => {
      if (entries.length === 0) return;
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.deletedAt) return p;
          const seen = new Set(p.calculations.map((c) => fingerprint(c.result)));
          const next: ProjectCalculation[] = [];
          for (const entry of entries) {
            if (p.calculations.length + next.length >= MAX_CALCS_PER_PROJECT) break;
            const fp = fingerprint(entry.result);
            if (seen.has(fp)) continue;
            seen.add(fp);
            next.push({
              id: crypto.randomUUID(),
              timestamp: new Date().toISOString(),
              input: entry.input,
              result: entry.result,
              normalizedProfile: normalizeProfileSnapshot(entry.input),
            });
          }
          if (next.length === 0) return p;
          const withItems = { ...p, calculations: [...p.calculations, ...next] };
          return next.length === 1
            ? withActivity(withItems, "itemAdded", {
                detail: next[0].normalizedProfile.shortLabel,
              })
            : withActivity(withItems, "itemsAdded", { detail: String(next.length) });
        }),
      );
    },
    [setProjects],
  );

  const insertAssembly = useCallback(
    (
      projectId: string,
      entry: SavedEntry,
      multiplier: number,
      customAssemblyName?: string,
    ): boolean => {
      const mult = Math.max(1, Math.floor(multiplier || 1));
      if (!entry.parts || entry.parts.length === 0) return false;

      const project = projectsRef.current.find((p) => p.id === projectId && !p.deletedAt);
      if (!project || project.calculations.length >= MAX_CALCS_PER_PROJECT) return false;

      const now = new Date().toISOString();
      const asmTag = customAssemblyName?.trim() || entry.name;

      // Only as many parts as the project still has room for.
      const newCalcs = assemblyCalcs(entry, mult, asmTag, now).slice(
        0,
        MAX_CALCS_PER_PROJECT - project.calculations.length,
      );

      if (newCalcs.length === 0) return false;

      // Scale labor hours
      let nextLaborHours = project.laborHours;
      if (entry.laborHours !== undefined && entry.laborHours > 0) {
        nextLaborHours = (project.laborHours ?? 0) + entry.laborHours * mult;
      }

      // Scale additional costs
      let nextAdditionalCosts = project.additionalCosts;
      if (entry.additionalCosts && entry.additionalCosts.length > 0) {
        const scaledCosts: ProjectAdditionalCost[] = entry.additionalCosts.map((c) => ({
          id: crypto.randomUUID(),
          label: mult > 1 ? `${c.label} (×${mult})` : c.label,
          amount: Math.round(c.amount * mult * 100) / 100,
          category: c.category,
        }));
        nextAdditionalCosts = [...(project.additionalCosts ?? []), ...scaledCosts];
      }

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.deletedAt) return p;
          return withActivity(
            {
              ...p,
              category: p.category || entry.category,
              calculations: [...p.calculations, ...newCalcs],
              laborHours: nextLaborHours,
              additionalCosts: nextAdditionalCosts,
              updatedAt: now,
            },
            "itemAdded",
            { detail: `${entry.name} (×${mult})` },
          );
        }),
      );
      return true;
    },
    [setProjects],
  );

  const scaleSubAssembly = useCallback(
    (projectId: string, assemblyName: string, multiplier: number): boolean => {
      const mult = Number(multiplier);
      if (!Number.isFinite(mult) || mult <= 0) return false;

      const project = projectsRef.current.find((p) => p.id === projectId && !p.deletedAt);
      if (!project) return false;

      const targetAsm = assemblyName.trim();
      let hasMatching = false;

      const updatedCalcs = project.calculations.map((c) => {
        const asm = c.assembly?.trim() || "";
        if (asm !== targetAsm) return c;

        hasMatching = true;

        // Composite template calculation with parts
        if (c.templateParts && c.templateParts.length > 0) {
          const recalculatedParts: ProjectTemplatePart[] = [];
          for (const part of c.templateParts) {
            const nextPartQty = Math.max(1, Math.round((part.input.quantity || 1) * mult));
            const nextPartInput = { ...part.input, quantity: nextPartQty };
            const partCalc = calculateMetal(nextPartInput);
            if (!partCalc.ok) continue;
            recalculatedParts.push({
              id: part.id,
              name: part.name,
              input: nextPartInput,
              result: partCalc.result,
              normalizedProfile: normalizeProfileSnapshot(nextPartInput),
            });
          }
          if (recalculatedParts.length === 0) return c;

          let totalWeightKg = 0;
          let totalCost = 0;
          let totalSurface = 0;
          for (const p of recalculatedParts) {
            totalWeightKg += p.result.totalWeightKg;
            totalCost += p.result.grandTotalAmount;
            if (p.result.surfaceAreaM2 != null) totalSurface += p.result.surfaceAreaM2;
          }
          totalWeightKg = Math.round(totalWeightKg * 100) / 100;
          totalCost = Math.round(totalCost * 100) / 100;
          totalSurface = Math.round(totalSurface * 100) / 100;

          const representative = recalculatedParts[0];
          const syntheticResult: CalculationResult = {
            ...representative.result,
            totalWeightKg,
            grandTotalAmount: totalCost,
            surfaceAreaM2: totalSurface > 0 ? totalSurface : null,
            unitWeightKg: representative.result.unitWeightKg,
            subtotalAmount: totalCost,
            wasteAmount: 0,
            vatAmount: 0,
          };

          const nextQuantityMultiplier = Math.max(1, Math.round((c.quantityMultiplier || 1) * mult));

          return {
            ...c,
            input: representative.input,
            result: syntheticResult,
            normalizedProfile: representative.normalizedProfile,
            templateParts: recalculatedParts,
            quantityMultiplier: nextQuantityMultiplier,
          };
        }

        const nextQty = Math.max(1, Math.round((c.input.quantity || 1) * mult));
        if (nextQty === c.input.quantity) return c;

        const nextInput = { ...c.input, quantity: nextQty };
        const res = calculateMetal(nextInput);
        if (!res.ok) return c;

        return {
          ...c,
          input: nextInput,
          result: res.result,
          normalizedProfile: normalizeProfileSnapshot(nextInput),
        };
      });

      if (!hasMatching) return false;

      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.deletedAt) return p;
          return withActivity(
            {
              ...p,
              calculations: updatedCalcs,
              updatedAt: new Date().toISOString(),
            },
            "qtyChanged",
            { detail: `${targetAsm || "General"} (×${mult})`, from: "1", to: String(mult) },
          );
        }),
      );
      return true;
    },
    [setProjects],
  );

  const createProjectFromAssembly = useCallback(
    (name: string, entry: SavedEntry, multiplier = 1, meta?: NewProjectMeta): Project | null => {
      if (activeCount(projectsRef.current) >= MAX_PROJECTS) return null;
      const mult = Math.max(1, Math.floor(multiplier || 1));
      const now = new Date().toISOString();
      const newId = crypto.randomUUID();

      const newCalcs = assemblyCalcs(entry, mult, entry.name, now).slice(0, MAX_CALCS_PER_PROJECT);

      const scaledCosts: ProjectAdditionalCost[] | undefined = entry.additionalCosts
        ? entry.additionalCosts.map((c) => ({
            id: crypto.randomUUID(),
            label: mult > 1 ? `${c.label} (×${mult})` : c.label,
            amount: Math.round(c.amount * mult * 100) / 100,
            category: c.category,
          }))
        : undefined;

      const project: Project = withJobDefaults(withNewMeta({
        id: newId,
        name: name.trim() || entry.name,
        category: entry.category,
        description: entry.notes,
        createdAt: now,
        updatedAt: now,
        calculations: newCalcs,
        laborHours: entry.laborHours ? entry.laborHours * mult : undefined,
        laborRatePerHour: DEFAULT_ASSEMBLY_LABOR_RATE,
        additionalCosts: scaledCosts,
        activity: [{ id: crypto.randomUUID(), at: now, kind: "created" }],
      }, meta), meta);

      setProjects((prev) => [project, ...prev]);
      setActiveProjectId(newId);
      return project;
    },
    [setProjects],
  );

  const removeCalculation = useCallback((projectId: string, calcId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId || p.deletedAt) return p;
        const removed = p.calculations.find((c) => c.id === calcId);
        if (!removed) return p;
        return withActivity(
          { ...p, calculations: p.calculations.filter((c) => c.id !== calcId) },
          "itemRemoved",
          { detail: removed.templateName ?? removed.normalizedProfile.shortLabel },
        );
      }),
    );
  }, [setProjects]);

  /**
   * Edit an item's piece count in place. The stored result is a snapshot, so
   * the quantity is re-run through the engine rather than scaled — waste, VAT
   * and rounding are not linear in quantity and scaling would drift.
   *
   * Template entries hold their own parts and an aggregate result; changing
   * one number there would desync the two, so they are left to the calculator.
   */
  const updateCalculationQuantity = useCallback(
    (projectId: string, calcId: string, quantity: number) => {
      const qty = Math.max(1, Math.floor(quantity));
      if (!Number.isFinite(qty)) return;
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId || p.deletedAt) return p;
          const target = p.calculations.find((c) => c.id === calcId);
          if (!target || target.templateName) return p;
          const previousQty = target.result.quantity;
          if (previousQty === qty) return p;
          const recalculated = calculateMetal({ ...target.input, quantity: qty });
          if (!recalculated.ok) return p;
          return withActivity(
            {
              ...p,
              calculations: p.calculations.map((c) =>
                c.id === calcId
                  ? { ...c, input: { ...c.input, quantity: qty }, result: recalculated.result }
                  : c,
              ),
            },
            "qtyChanged",
            {
              detail: target.normalizedProfile.shortLabel,
              from: String(previousQty),
              to: String(qty),
            },
          );
        }),
      );
    },
    [setProjects],
  );

  const updateCalculationNote = useCallback((projectId: string, calcId: string, note: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId || p.deletedAt) return p;
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          calculations: p.calculations.map((c) =>
            c.id === calcId ? { ...c, note: note.trim() || undefined } : c,
          ),
        };
      }),
    );
  }, [setProjects]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => {
    setIsOpen(false);
    setActiveProjectId(null);
  }, []);

  return {
    projects,
    isOpen,
    open,
    close,
    activeProjectId,
    setActiveProjectId,
    createProject,
    renameProject,
    updateProjectMeta,
    linkProjectCustomers,
    renameCustomerOnProjects,
    updateProjectLabor,
    updateProjectAdditionalCosts,
    updateItemAssembly,
    batchArchiveProjects,
    batchDeleteProjects,
    logQuotePrinted,
    deleteProject,
    restoreProject,
    duplicateProject,
    addCalculation,
    addCalculations,
    insertAssembly,
    scaleSubAssembly,
    createProjectFromAssembly,
    removeCalculation,
    updateCalculationQuantity,
    updateCalculationNote,
    updateProjectDescription,
    updateProjectPaintCoats,
    updateProjectQuote,
    projectCount: projects.length,
  };
}
