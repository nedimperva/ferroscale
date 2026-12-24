"use client";

import type { CalculationInput, CalculationResult } from "@/lib/calculator/types";
import { loadArrayFromStorage, loadFromStorage, persistToStorage } from "@/lib/storage";
import { normalizeProfileSnapshot } from "@/lib/profiles/normalize";
import type { CompareItem } from "@/hooks/useCompare";
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type Project,
  type ProjectActivityEntry,
  type ProjectAdditionalCost,
  type ProjectCategory,
  type ProjectStatus,
} from "@/hooks/useProjects";
import { normalizePaintCoats } from "@/lib/projects/paint";
import { normalizeQuoteLines, normalizeQuoteOptions } from "@/lib/projects/pricing";
import type { SavedEntry, SavedPart } from "@/hooks/useSaved";
import type { Customer } from "@/hooks/useCustomers";
import { invalidatePriceBookCache, type PriceBookEntry } from "@/hooks/usePriceBook";
import { SYNC_COLLECTION_UPDATED_AT_KEYS, SYNC_PRICE_BOOK_REMOVED_KEY, SYNC_STORAGE_KEYS } from "./keys";
import { stampPriceBookEdit, type PriceBookRemovals } from "./price-book-merge";
import { notifySyncedCollectionDirty } from "./registry";
import type { SyncEntityCollectionKey, SyncListCollectionKey, SyncEntityRecord } from "./types";

interface PersistOptions {
  markDirty?: boolean;
  updatedAt?: string;
}

interface PriceBookPersistOptions extends PersistOptions {
  /** Tombstones to store as-is — only for writes that are not a user edit. */
  removed?: PriceBookRemovals;
}

function nowIso(): string {
  return new Date().toISOString();
}

function readListUpdatedAt(key: SyncListCollectionKey): string {
  if (typeof window === "undefined") return new Date(0).toISOString();
  const raw = localStorage.getItem(SYNC_COLLECTION_UPDATED_AT_KEYS[key]);
  return raw?.trim() || new Date(0).toISOString();
}

function writeListUpdatedAt(key: SyncListCollectionKey, value: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SYNC_COLLECTION_UPDATED_AT_KEYS[key], value);
  } catch {
    // noop
  }
}

function maybeNotify(collectionKey: SyncEntityCollectionKey | SyncListCollectionKey, shouldMarkDirty = true): void {
  if (!shouldMarkDirty) return;
  queueMicrotask(() => {
    notifySyncedCollectionDirty(collectionKey);
  });
}

/**
 * `fallbackId` is derived from the entry, never random: normalizing runs on
 * every load, and a fresh id each time would change the record's content hash
 * and push the same entry to Drive again and again.
 */
function normalizeTemplatePart(raw: unknown, fallbackId: string): SavedPart | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<SavedPart>;
  if (!candidate.input || !candidate.result) return null;
  return {
    id: candidate.id ?? fallbackId,
    name: candidate.name?.trim() || candidate.result.profileLabel,
    input: candidate.input,
    result: candidate.result,
    normalizedProfile: candidate.normalizedProfile ?? normalizeProfileSnapshot(candidate.input),
  };
}

function normalizeAdditionalCosts(raw: unknown): ProjectAdditionalCost[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out = raw
    .filter(
      (c): c is ProjectAdditionalCost =>
        Boolean(
          c &&
            typeof c === "object" &&
            typeof (c as ProjectAdditionalCost).id === "string" &&
            typeof (c as ProjectAdditionalCost).label === "string" &&
            typeof (c as ProjectAdditionalCost).amount === "number",
        ),
    )
    .map((c) => ({
      id: c.id,
      label: c.label.trim(),
      amount: Math.max(0, Number(c.amount) || 0),
      category: c.category,
    }))
    .filter((c) => c.label.length > 0);
  return out.length > 0 ? out : undefined;
}

export function normalizeSavedEntry(raw: unknown): SavedEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<SavedEntry>;
  if (!candidate.id || !candidate.timestamp || !candidate.name || !candidate.input || !candidate.result) {
    return null;
  }

  const normalizedParts = Array.isArray(candidate.parts)
    ? candidate.parts
        .map((part, index) => normalizeTemplatePart(part, `${candidate.id}:part-${index}`))
        .filter((part): part is SavedPart => Boolean(part))
    : [];

  const fallbackPart: SavedPart = {
    id: `${candidate.id}:part-0`,
    name: candidate.result.profileLabel,
    input: candidate.input,
    result: candidate.result,
    normalizedProfile: candidate.normalizedProfile ?? normalizeProfileSnapshot(candidate.input),
  };

  const parts = normalizedParts.length > 0 ? normalizedParts : [fallbackPart];
  return {
    id: candidate.id,
    timestamp: candidate.timestamp,
    name: candidate.name,
    notes: candidate.notes?.trim() || undefined,
    tags: Array.isArray(candidate.tags)
      ? candidate.tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 8)
      : undefined,
    pinned: candidate.pinned === true || undefined,
    useCount: Math.max(0, Number(candidate.useCount ?? 0) || 0),
    lastUsedAt: candidate.lastUsedAt,
    updatedAt: candidate.updatedAt ?? candidate.lastUsedAt ?? candidate.timestamp,
    deletedAt: candidate.deletedAt,
    isAssembly: candidate.isAssembly === true || undefined,
    // What a project inherits from this entry. Dropping these here is what
    // used to make a template's labour and hardware vanish on reload.
    category: PROJECT_CATEGORIES.includes(candidate.category as ProjectCategory)
      ? candidate.category
      : undefined,
    laborHours:
      typeof candidate.laborHours === "number" && Number.isFinite(candidate.laborHours)
        ? Math.max(0, candidate.laborHours)
        : undefined,
    additionalCosts: normalizeAdditionalCosts(candidate.additionalCosts),
    parts,
    input: parts[0].input,
    result: parts[0].result,
    normalizedProfile: parts[0].normalizedProfile,
  };
}

export function normalizeProject(raw: unknown): Project | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<Project>;
  if (!candidate.id || !candidate.name || !candidate.createdAt || !candidate.updatedAt || !Array.isArray(candidate.calculations)) {
    return null;
  }

  const normalizedCalculations = candidate.calculations.map((calc) => {
    if (!calc || typeof calc !== "object") return calc;
    return {
      ...calc,
      assembly: typeof calc.assembly === "string" ? calc.assembly.trim() || undefined : undefined,
    };
  });

  const normalizedAdditionalCosts = normalizeAdditionalCosts(candidate.additionalCosts);

  return {
    id: candidate.id,
    name: candidate.name,
    description: candidate.description?.trim() || undefined,
    client: candidate.client?.trim() || undefined,
    customerId:
      typeof candidate.customerId === "string" && candidate.customerId.trim()
        ? candidate.customerId.trim()
        : undefined,
    // A status written by a newer build (or corrupted on disk) falls back to
    // the default rather than hiding the project in a bucket nothing lists.
    status: PROJECT_STATUSES.includes(candidate.status as ProjectStatus)
      ? candidate.status
      : undefined,
    category: PROJECT_CATEGORIES.includes(candidate.category as ProjectCategory)
      ? candidate.category
      : undefined,
    marginPercent:
      typeof candidate.marginPercent === "number" && !Number.isNaN(candidate.marginPercent)
        ? Math.max(0, Math.min(500, candidate.marginPercent))
        : undefined,
    laborHours:
      typeof candidate.laborHours === "number" && !Number.isNaN(candidate.laborHours)
        ? Math.max(0, candidate.laborHours)
        : undefined,
    laborRatePerHour:
      typeof candidate.laborRatePerHour === "number" && !Number.isNaN(candidate.laborRatePerHour)
        ? Math.max(0, candidate.laborRatePerHour)
        : undefined,
    additionalCosts:
      normalizedAdditionalCosts && normalizedAdditionalCosts.length > 0
        ? normalizedAdditionalCosts
        : undefined,
    dueDate: candidate.dueDate?.slice(0, 10) || undefined,
    activity: Array.isArray(candidate.activity)
      ? candidate.activity
          .filter(
            (entry): entry is ProjectActivityEntry =>
              Boolean(entry) && typeof entry === "object" && Boolean(entry.id) && Boolean(entry.at),
          )
          .slice(0, 40)
      : undefined,
    createdAt: candidate.createdAt,
    updatedAt: candidate.updatedAt,
    deletedAt: candidate.deletedAt,
    calculations: normalizedCalculations,
    paintCoats: normalizePaintCoats(candidate.paintCoats, {
      paintingPricePerKg: (candidate as { paintingPricePerKg?: number }).paintingPricePerKg,
      paintingCoverageM2PerKg: (candidate as { paintingCoverageM2PerKg?: number })
        .paintingCoverageM2PerKg,
      paintingCoats: (candidate as { paintingCoats?: number }).paintingCoats,
    }),
    paintBilled: typeof candidate.paintBilled === "boolean" ? candidate.paintBilled : undefined,
    quoteLines: normalizeQuoteLines(candidate.quoteLines),
    quoteOptions: normalizeQuoteOptions(candidate.quoteOptions),
    vatPercent:
      typeof candidate.vatPercent === "number" && Number.isFinite(candidate.vatPercent)
        ? Math.max(0, Math.min(100, candidate.vatPercent))
        : undefined,
    presetId: optionalText(candidate.presetId),
  };
}

function optionalText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function normalizeCustomer(raw: unknown): Customer | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<Customer>;
  const name = optionalText(candidate.name);
  if (!candidate.id || !name || !candidate.createdAt || !candidate.updatedAt) return null;
  return {
    id: candidate.id,
    name,
    contact: optionalText(candidate.contact),
    phone: optionalText(candidate.phone),
    email: optionalText(candidate.email),
    notes: optionalText(candidate.notes),
    marginPercent:
      typeof candidate.marginPercent === "number" && Number.isFinite(candidate.marginPercent)
        ? Math.max(0, Math.min(500, candidate.marginPercent))
        : undefined,
    presetId: optionalText(candidate.presetId),
    archivedAt: optionalText(candidate.archivedAt),
    createdAt: candidate.createdAt,
    updatedAt: candidate.updatedAt,
    deletedAt: optionalText(candidate.deletedAt),
  };
}

export function normalizeCustomers(entries: unknown[]): Customer[] {
  return entries
    .map((entry) => normalizeCustomer(entry))
    .filter((entry): entry is Customer => Boolean(entry));
}

function normalizeCompareItem(raw: unknown): CompareItem | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<CompareItem>;
  if (!candidate.id || !candidate.timestamp || !candidate.input || !candidate.result) return null;
  return {
    id: candidate.id,
    timestamp: candidate.timestamp,
    input: candidate.input,
    result: candidate.result,
    normalizedProfile: candidate.normalizedProfile ?? normalizeProfileSnapshot(candidate.input),
  };
}

export function normalizeSavedEntries(entries: unknown[]): SavedEntry[] {
  return entries
    .map((entry) => normalizeSavedEntry(entry))
    .filter((entry): entry is SavedEntry => Boolean(entry));
}

export function normalizeProjects(entries: unknown[]): Project[] {
  return entries
    .map((entry) => normalizeProject(entry))
    .filter((entry): entry is Project => Boolean(entry));
}

export function normalizeCompareItems(entries: unknown[]): CompareItem[] {
  return entries
    .map((entry) => normalizeCompareItem(entry))
    .filter((entry): entry is CompareItem => Boolean(entry));
}

export function isActiveSyncEntity<T extends SyncEntityRecord>(entity: T): boolean {
  return !entity.deletedAt;
}

export function loadSavedEntries(): SavedEntry[] {
  const next = normalizeSavedEntries(loadArrayFromStorage<unknown>(SYNC_STORAGE_KEYS.saved));
  if (next.length > 0) return next;
  return normalizeSavedEntries(loadArrayFromStorage<unknown>(SYNC_STORAGE_KEYS.savedLegacy));
}

export function persistSavedEntries(entries: SavedEntry[], options?: PersistOptions): void {
  persistToStorage(SYNC_STORAGE_KEYS.saved, entries);
  maybeNotify("saved", options?.markDirty ?? true);
}

export function loadProjects(): Project[] {
  return normalizeProjects(loadArrayFromStorage<unknown>(SYNC_STORAGE_KEYS.projects));
}

export function persistProjects(entries: Project[], options?: PersistOptions): void {
  persistToStorage(SYNC_STORAGE_KEYS.projects, entries);
  maybeNotify("projects", options?.markDirty ?? true);
}

export function loadCustomers(): Customer[] {
  return normalizeCustomers(loadArrayFromStorage<unknown>(SYNC_STORAGE_KEYS.customers));
}

export function persistCustomers(entries: Customer[], options?: PersistOptions): void {
  persistToStorage(SYNC_STORAGE_KEYS.customers, entries);
  maybeNotify("customers", options?.markDirty ?? true);
}

export function loadCompareItems(): CompareItem[] {
  return normalizeCompareItems(loadArrayFromStorage<unknown>(SYNC_STORAGE_KEYS.compare));
}

export function getCompareUpdatedAt(): string {
  const stored = readListUpdatedAt("compare");
  if (stored !== new Date(0).toISOString()) return stored;
  const items = loadCompareItems();
  const derived = items.reduce((latest, item) => (item.timestamp > latest ? item.timestamp : latest), stored);
  return derived;
}

export function persistCompareItems(items: CompareItem[], options?: PersistOptions): void {
  const updatedAt = options?.updatedAt ?? nowIso();
  persistToStorage(SYNC_STORAGE_KEYS.compare, items);
  writeListUpdatedAt("compare", updatedAt);
  maybeNotify("compare", options?.markDirty ?? true);
}

/** Price-book rows: one rate per material grade, in the pricing block's unit. */
export function normalizePriceBook(raw: unknown[]): PriceBookEntry[] {
  const seen = new Set<string>();
  const out: PriceBookEntry[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") continue;
    const candidate = row as Partial<PriceBookEntry>;
    const gradeId = typeof candidate.gradeId === "string" ? candidate.gradeId.trim() : "";
    const unitPrice = Number(candidate.unitPrice);
    if (!gradeId || seen.has(gradeId)) continue;
    if (!Number.isFinite(unitPrice) || unitPrice < 0) continue;
    seen.add(gradeId);
    const updatedAt = typeof candidate.updatedAt === "string" && candidate.updatedAt ? candidate.updatedAt : undefined;
    out.push(updatedAt ? { gradeId, unitPrice, updatedAt } : { gradeId, unitPrice });
  }
  return out;
}

export function normalizePriceBookRemovals(raw: unknown): PriceBookRemovals {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: PriceBookRemovals = {};
  for (const [gradeId, at] of Object.entries(raw as Record<string, unknown>)) {
    if (gradeId.trim() && typeof at === "string" && at) out[gradeId.trim()] = at;
  }
  return out;
}

/** Grades removed from the price book, and when — so the removal syncs too. */
export function loadPriceBookRemovals(): PriceBookRemovals {
  return normalizePriceBookRemovals(loadFromStorage<unknown>(SYNC_PRICE_BOOK_REMOVED_KEY, {}));
}

export function loadPriceBook(): PriceBookEntry[] {
  return normalizePriceBook(loadArrayFromStorage<unknown>(SYNC_STORAGE_KEYS.priceBook));
}

export function getPriceBookUpdatedAt(): string {
  return readListUpdatedAt("priceBook");
}

export function persistPriceBook(items: PriceBookEntry[], options?: PriceBookPersistOptions): void {
  const updatedAt = options?.updatedAt ?? nowIso();
  const markDirty = options?.markDirty ?? true;
  // A user edit is stamped per grade here, so every writer (the hook, backup
  // restore) gets per-grade sync without knowing about it. Writes from Drive
  // already carry their stamps and tombstones.
  const next = markDirty
    ? stampPriceBookEdit({ items: loadPriceBook(), removed: loadPriceBookRemovals() }, items, nowIso())
    : { items, removed: options?.removed ?? loadPriceBookRemovals() };
  persistToStorage(SYNC_STORAGE_KEYS.priceBook, next.items);
  persistToStorage(SYNC_PRICE_BOOK_REMOVED_KEY, next.removed);
  writeListUpdatedAt("priceBook", updatedAt);
  // A remote pull writes here without going through the hook — tell the UI
  // store its cache is stale.
  if (options?.markDirty === false) invalidatePriceBookCache();
  maybeNotify("priceBook", options?.markDirty ?? true);
}

export function loadQuickHistory(): string[] {
  return loadArrayFromStorage<string>(SYNC_STORAGE_KEYS.quickHistory).filter((entry) => typeof entry === "string" && entry.trim().length > 0);
}

export function getQuickHistoryUpdatedAt(): string {
  const stored = readListUpdatedAt("quickHistory");
  if (stored !== new Date(0).toISOString()) return stored;
  if (loadQuickHistory().length === 0) return stored;

  // Initialize a stable timestamp once for existing legacy history entries.
  const initialized = nowIso();
  writeListUpdatedAt("quickHistory", initialized);
  return initialized;
}

export function persistQuickHistory(items: string[], options?: PersistOptions): void {
  const updatedAt = options?.updatedAt ?? nowIso();
  persistToStorage(SYNC_STORAGE_KEYS.quickHistory, items);
  writeListUpdatedAt("quickHistory", updatedAt);
  maybeNotify("quickHistory", options?.markDirty ?? true);
}

export function markEntityDeleted<T extends SyncEntityRecord>(entity: T, deletedAt = nowIso()): T {
  return {
    ...entity,
    updatedAt: deletedAt,
    deletedAt,
  };
}

export function createSavedPart(
  name: string,
  input: CalculationInput,
  result: CalculationResult,
): SavedPart {
  return {
    id: crypto.randomUUID(),
    name: name.trim() || result.profileLabel,
    input,
    result,
    normalizedProfile: normalizeProfileSnapshot(input),
  };
}
