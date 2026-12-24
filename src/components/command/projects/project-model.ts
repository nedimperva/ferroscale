import { CURRENCY_SYMBOLS } from "@ferroscale/metal-core";
import type { CalculationInput, CurrencyCode } from "@/lib/calculator/types";
import type { NormalizedProfileSnapshot } from "@/lib/profiles/normalize";
import { priceProject, type ProjectPrice } from "@/lib/projects/pricing";
import {
  type computeAggregates,
  projectStatus,
  type Project,
  type ProjectActivityEntry,
  type ProjectCalculation,
  type ProjectCategory,
  type ProjectStatus,
} from "@/hooks/useProjects";

/**
 * Everything the Projects list and the project detail page render, derived
 * once per project. Both surfaces (the wide workspace and the library sheet)
 * read the same rows, so a column means the same thing wherever you see it.
 */

type CommandT = (key: string, values?: Record<string, string | number>) => string;

/**
 * "2 h ago" — coarse on purpose. A project list wants to say "recent" or
 * "a while back"; anything finer is noise that changes on every render.
 */
export function formatRelativeTime(iso: string | undefined, t: CommandT): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "—";
  const minutes = Math.floor((Date.now() - ms) / 60000);
  if (minutes < 2) return t("time.justNow");
  if (minutes < 60) return t("time.minutes", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("time.hours", { count: hours });
  const days = Math.floor(hours / 24);
  if (days <= 14) return t("time.days", { count: days });
  return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function formatShortDate(iso: string | undefined): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "—";
  return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/** An `<input type="date">` wants YYYY-MM-DD and nothing else. */
export function toDateInputValue(iso: string | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export interface ProjectItemRow {
  calc: ProjectCalculation;
  id: string;
  specLabel: string;
  gradeLabel: string;
  /** "6.000 m", or "—" for items with no length (plate, piece). */
  lengthLabel: string;
  quantity: number;
  weightKg: number;
  amount: number;
  note?: string;
  assembly?: string;
  profileId?: string;
  normalizedProfile?: NormalizedProfileSnapshot;
  /** Templates hold their own parts; their quantity is not editable here. */
  isTemplate: boolean;
}

function formatLengthM(mm: number | undefined): string {
  if (!mm || mm <= 0) return "—";
  return `${(mm / 1000).toFixed(3)} m`;
}

export function projectItemRows(project: Project): ProjectItemRow[] {
  return project.calculations.map((calc) => ({
    calc,
    id: calc.id,
    specLabel:
      calc.templateName ?? calc.normalizedProfile?.shortLabel ?? calc.result.profileLabel,
    gradeLabel: calc.templateName ? "—" : (calc.result.gradeLabel ?? "—"),
    lengthLabel: calc.templateName ? "—" : formatLengthM(calc.result.lengthMm),
    // A template's own result carries the first part's piece count; the number
    // that means anything about the entry is how many of the assembly went in.
    quantity: calc.templateName ? (calc.quantityMultiplier ?? 1) : calc.result.quantity,
    weightKg: calc.result.totalWeightKg,
    amount: calc.result.grandTotalAmount,
    note: calc.note,
    assembly: calc.assembly,
    profileId: calc.input?.profileId,
    normalizedProfile: calc.normalizedProfile,
    isTemplate: Boolean(calc.templateName),
  }));
}

export interface ProjectSummary {
  project: Project;
  status: ProjectStatus;
  category?: ProjectCategory;
  itemCount: number;
  totalWeightKg: number;
  /** The steel at its own rate. */
  totalCost: number;
  /** Material cost plus the margin the quote adds on top. */
  materialQuotedTotal: number;
  /** Effective margin percentage (project override or global default). */
  marginPercent: number;
  /** Hours on the job's hourly lines, and what they charge. */
  laborHours: number;
  laborCost: number;
  hasLabor: boolean;
  /** Every other cost line (per kg, m², fixed…), summed. */
  additionalCostsTotal: number;
  hasAdditionalCosts: boolean;
  paintKgNeeded: number;
  /** Paint the customer pays for; 0 when the coats are only bought. */
  paintingCost: number;
  totalSurfaceAreaM2: number;
  paintCoatTotals: ReturnType<typeof computeAggregates>["paintCoatTotals"];
  /** Quoted material plus painting, when a paint rate is set. */
  quotedWithPaint: number;
  /** The quote before VAT: material with markup, paint and every cost line. */
  quotedTotal: number;
  /** What the customer pays: the net plus the job's VAT (equal to the net without one). */
  grossTotal: number;
  hasPainting: boolean;
  currency: CurrencyCode;
  currencySymbol: string;
  isEmpty: boolean;
  /** The full price build-up (lines, VAT, paid out and kept). */
  price: ProjectPrice;
}

export function projectSummary(project: Project, globalMarginPercent: number): ProjectSummary {
  const price = priceProject(project, globalMarginPercent);
  const hourly = price.lines.filter((line) => line.line.unit === "h");
  const laborHours = Math.round(hourly.reduce((s, l) => s + l.qty, 0) * 100) / 100;
  const laborCost = Math.round(hourly.reduce((s, l) => s + l.amount, 0) * 100) / 100;
  const additionalCostsTotal = Math.round((price.linesTotal - laborCost) * 100) / 100;
  const hasPainting = (project.paintCoats?.length ?? 0) > 0 && price.paintCharged > 0;

  return {
    project,
    status: projectStatus(project),
    category: project.category,
    itemCount: project.calculations.length,
    totalWeightKg: price.quantities.kg,
    totalCost: price.materialCost,
    materialQuotedTotal: price.materialSell,
    marginPercent: price.marginPercent,
    laborHours,
    laborCost,
    hasLabor: laborCost !== 0,
    additionalCostsTotal,
    hasAdditionalCosts: additionalCostsTotal !== 0,
    paintKgNeeded: price.paintKg,
    paintingCost: price.paintCharged,
    totalSurfaceAreaM2: price.quantities.m2,
    paintCoatTotals: price.paintCoats,
    quotedWithPaint: Math.round((price.materialSell + price.paintCharged) * 100) / 100,
    quotedTotal: price.netTotal,
    grossTotal: price.grossTotal,
    hasPainting,
    currency: price.currency,
    currencySymbol: CURRENCY_SYMBOLS[price.currency] ?? "€",
    isEmpty: price.isEmpty,
    price,
  };
}

/**
 * An activity line, rendered from its kind rather than stored as a sentence.
 * "Client set to —" reads badly, so clearing a field has its own message.
 */
export function formatActivity(entry: ProjectActivityEntry, t: CommandT): string {
  const values = {
    detail: entry.detail ?? "",
    from: entry.from ?? "",
    to: entry.to ?? "",
  };
  if (entry.kind === "clientSet" && !entry.to) return t("projects.activity.clientCleared");
  if (entry.kind === "dueDateSet" && !entry.to) return t("projects.activity.dueDateCleared");
  if (entry.kind === "statusChanged") {
    return t("projects.activity.statusChanged", {
      from: entry.from ? t(`projects.status.${entry.from}`) : "",
      to: entry.to ? t(`projects.status.${entry.to}`) : "",
    });
  }
  return t(`projects.activity.${entry.kind}`, values);
}

export interface ProjectMixSlice {
  label: string;
  /** Whole percent of the project's steel by weight. */
  pct: number;
}

/**
 * Every section in the job, heaviest line first, for drawing what it is made
 * of. An assembly stands for the parts inside it.
 */
export function projectSections(project: Project): CalculationInput[] {
  return [...project.calculations]
    .sort((a, b) => b.result.totalWeightKg - a.result.totalWeightKg)
    .flatMap((calc) =>
      calc.templateParts?.length ? calc.templateParts.map((part) => part.input) : calc.input ? [calc.input] : [],
    );
}

/** "HEA 120" → "HEA", "L 50×50×5" → "L": the family a buyer thinks in. */
function profileFamily(calc: ProjectCalculation): string {
  if (calc.templateName) return "ASM";
  const label = (calc.normalizedProfile?.shortLabel ?? calc.result.profileLabel ?? "").trim();
  const family = label.split(/[\s×x0-9]/)[0]?.toUpperCase().slice(0, 4);
  return family || "—";
}

/**
 * What a project is made of, by weight and by profile family — the strip on a
 * card. The three heaviest families are named, the remainder is folded into
 * `otherLabel`. Empty when nothing weighs anything.
 */
export function projectMix(project: Project, otherLabel: string): ProjectMixSlice[] {
  const byFamily = new Map<string, number>();
  let total = 0;
  for (const calc of project.calculations) {
    const kg = calc.result.totalWeightKg;
    if (!(kg > 0)) continue;
    total += kg;
    const family = profileFamily(calc);
    byFamily.set(family, (byFamily.get(family) ?? 0) + kg);
  }
  if (total <= 0) return [];
  const sorted = [...byFamily.entries()].sort((a, b) => b[1] - a[1]);
  const named = sorted.slice(0, 3);
  const rest = sorted.slice(3).reduce((s, [, kg]) => s + kg, 0);
  const slices = named.map(([label, kg]) => ({ label, pct: Math.max(1, Math.round((kg / total) * 100)) }));
  if (rest > 0) slices.push({ label: otherLabel, pct: Math.max(1, Math.round((rest / total) * 100)) });
  return slices;
}
