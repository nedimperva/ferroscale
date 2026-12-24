import type { CalculationResult, CurrencyCode } from "@/lib/calculator/types";
import type { Project, ProjectCalculation } from "@/hooks/useProjects";
import { isPlateProfile } from "@/lib/projects/stock";
import { projectSurfaceM2, totalPaint, type PaintCoatTotal } from "@/lib/projects/paint";

/**
 * How a job is priced: the steel (with its markup), then a list of cost
 * lines, each charged the way the work is really billed — galvanizing by the
 * kilo, painting by the square metre, fitting by the hour, transport as one
 * amount. A line takes its quantity from the job wherever the job knows it
 * (weight, surface, length, pieces), so only the rate is typed.
 *
 * Pure and UI-free: the job page, the list cards, the pipeline strip, the
 * customer page and the printed quote all read the same numbers from here.
 */

export const COST_UNITS = ["kg", "m2", "h", "m", "pc", "fixed", "pctSteel", "pctAll"] as const;
export type CostUnit = (typeof COST_UNITS)[number];

/** Units whose quantity comes from the job's items. */
export const JOB_QTY_UNITS: readonly CostUnit[] = ["kg", "m2", "m", "pc"];
/** Units whose `rate` is a percentage of something else on the quote. */
export const PERCENT_UNITS: readonly CostUnit[] = ["pctSteel", "pctAll"];

export interface QuoteLine {
  id: string;
  /** Empty means the unit's default name (an hour line reads "Labour"). */
  label: string;
  unit: CostUnit;
  /** What the customer pays per unit; a percentage for the % units. Can be negative (a discount). */
  rate: number;
  /** What you pay per unit, for work you send out. Absent = your own work. */
  cost?: number;
  /** Hours / count for `h` and `fixed`; for job units an override of what the job says. */
  qty?: number;
  /** The least this line charges once it charges anything (a galvanizer's batch minimum). */
  minCharge?: number;
  /** kg lines: weight gained in the process (zinc), as a percentage. */
  addedPct?: number;
  /** Only the items of these assemblies ("" = items in no assembly). Absent = whole job. */
  scope?: string[];
  /** The rate-card service the line was copied from. */
  rateId?: string;
}

/** One way to quote the same job — painted, galvanized, duplex… */
export interface QuoteOption {
  id: string;
  name: string;
  lines: QuoteLine[];
  marginPercent?: number;
}

/* ------------------------------------------------------------------ */
/*  Normalizers                                                       */
/* ------------------------------------------------------------------ */

function finite(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function nonNegative(value: unknown): number | undefined {
  const n = finite(value);
  return n === undefined ? undefined : Math.max(0, n);
}

export function normalizeQuoteLine(raw: unknown): QuoteLine | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Partial<QuoteLine>;
  if (typeof c.id !== "string" || !c.id) return null;
  if (!COST_UNITS.includes(c.unit as CostUnit)) return null;
  const rate = finite(c.rate) ?? 0;
  const scope = Array.isArray(c.scope)
    ? c.scope.filter((s): s is string => typeof s === "string").slice(0, 40)
    : undefined;
  return {
    id: c.id,
    label: typeof c.label === "string" ? c.label.trim().slice(0, 80) : "",
    unit: c.unit as CostUnit,
    rate: Math.max(-1_000_000, Math.min(1_000_000, rate)),
    cost: nonNegative(c.cost),
    qty: nonNegative(c.qty),
    minCharge: nonNegative(c.minCharge),
    addedPct: c.unit === "kg" ? nonNegative(c.addedPct) : undefined,
    scope: scope && scope.length > 0 ? scope : undefined,
    rateId: typeof c.rateId === "string" && c.rateId ? c.rateId : undefined,
  };
}

export function normalizeQuoteLines(raw: unknown): QuoteLine[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw
    .map((entry) => normalizeQuoteLine(entry))
    .filter((line): line is QuoteLine => line != null)
    .slice(0, 40);
}

export function normalizeQuoteOptions(raw: unknown): QuoteOption[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: QuoteOption[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const c = entry as Partial<QuoteOption>;
    if (typeof c.id !== "string" || !c.id) continue;
    const margin = finite(c.marginPercent);
    out.push({
      id: c.id,
      name: typeof c.name === "string" && c.name.trim() ? c.name.trim().slice(0, 60) : "—",
      lines: normalizeQuoteLines(c.lines) ?? [],
      marginPercent: margin === undefined ? undefined : Math.max(0, Math.min(500, margin)),
    });
  }
  return out.length > 0 ? out.slice(0, 6) : undefined;
}

/* ------------------------------------------------------------------ */
/*  Legacy fields as lines                                            */
/* ------------------------------------------------------------------ */

/** Ids of lines read from the old labour / extras fields — never stored. */
export const LEGACY_LABOUR_ID = "legacy-labour";
export const LEGACY_EXTRA_PREFIX = "legacy-extra-";

export function isLegacyLineId(id: string): boolean {
  return id === LEGACY_LABOUR_ID || id.startsWith(LEGACY_EXTRA_PREFIX);
}

/**
 * The job's cost lines: its own, then what the older fields still hold
 * (hours × rate, the lump extras — an assembly dropped in can still bring
 * those). Nothing is migrated on load; the first edit writes the whole list
 * as lines and clears the old fields (`quoteLinesPatch`), so a total never
 * moves because a job was opened.
 */
export function effectiveQuoteLines(project: Project): QuoteLine[] {
  const lines: QuoteLine[] = [...(project.quoteLines ?? [])];
  const hours = project.laborHours ?? 0;
  const rate = project.laborRatePerHour ?? 0;
  if (hours > 0 || rate > 0) {
    lines.push({ id: LEGACY_LABOUR_ID, label: "", unit: "h", rate, qty: hours });
  }
  for (const cost of project.additionalCosts ?? []) {
    lines.push({
      id: `${LEGACY_EXTRA_PREFIX}${cost.id}`,
      label: cost.label,
      unit: "fixed",
      rate: cost.amount,
      qty: 1,
    });
  }
  return lines;
}

/** What to write when the lines change: the lines (with real ids) and the old fields cleared. */
export function quoteLinesPatch(
  lines: QuoteLine[],
  newId: () => string = () => crypto.randomUUID(),
): Pick<Project, "quoteLines" | "laborHours" | "laborRatePerHour" | "additionalCosts"> {
  return {
    quoteLines: lines.map((line) => (isLegacyLineId(line.id) ? { ...line, id: newId() } : line)),
    laborHours: undefined,
    laborRatePerHour: undefined,
    additionalCosts: undefined,
  };
}

/* ------------------------------------------------------------------ */
/*  Quantities from the job                                           */
/* ------------------------------------------------------------------ */

export interface JobQuantities {
  kg: number;
  m2: number;
  /** Metres of bar and section (plates and sheets do not count). */
  m: number;
  pc: number;
}

function partsOf(calc: ProjectCalculation): Array<{ profileId: string; result: CalculationResult }> {
  if (calc.templateParts && calc.templateParts.length > 0) {
    const mult = Math.max(1, calc.quantityMultiplier ?? 1);
    return calc.templateParts.map((part) => ({
      profileId: part.input.profileId,
      result: { ...part.result, quantity: part.result.quantity * mult },
    }));
  }
  return [{ profileId: calc.input?.profileId ?? calc.result.profileId, result: calc.result }];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function jobQuantities(calcs: ProjectCalculation[]): JobQuantities {
  let kg = 0;
  let m = 0;
  let pc = 0;
  for (const calc of calcs) {
    kg += calc.result.totalWeightKg ?? 0;
    for (const part of partsOf(calc)) {
      const qty = Math.max(0, part.result.quantity ?? 0);
      pc += qty;
      if (!isPlateProfile(part.profileId) && part.result.lengthMm > 0) {
        m += (part.result.lengthMm / 1000) * qty;
      }
    }
  }
  return { kg: round2(kg), m2: projectSurfaceM2(calcs), m: round2(m), pc: Math.round(pc) };
}

/** The items a line applies to: all of them, or those of the assemblies it names. */
export function scopedCalculations(project: Project, scope: string[] | undefined): ProjectCalculation[] {
  if (!scope || scope.length === 0) return project.calculations;
  const wanted = new Set(scope);
  return project.calculations.filter((calc) => wanted.has(calc.assembly?.trim() ?? ""));
}

/* ------------------------------------------------------------------ */
/*  The price                                                         */
/* ------------------------------------------------------------------ */

export interface QuoteLineTotal {
  line: QuoteLine;
  /** The quantity the line is charged on (kg incl. added weight, m², h…), or the % base. */
  qty: number;
  /** What the job says, before an override; null for typed units. */
  jobQty: number | null;
  amount: number;
  /** What this line costs you (qty × your rate). */
  paidOut: number;
  /** The minimum charge lifted the amount. */
  minApplied: boolean;
}

export interface ProjectPrice {
  currency: CurrencyCode;
  isEmpty: boolean;
  quantities: JobQuantities;
  /** The steel at its own rate (VAT left out when the job adds VAT itself). */
  materialCost: number;
  marginPercent: number;
  /** The steel at the customer's price: cost plus markup. */
  materialSell: number;
  /** What the coats cost to buy, billed or not. */
  paintCost: number;
  /** The part of it the customer pays: all of it, or nothing. */
  paintCharged: number;
  /** The job charges for the paint itself, on top of any painting line. */
  paintBilled: boolean;
  paintKg: number;
  paintCoats: PaintCoatTotal[];
  lines: QuoteLineTotal[];
  linesTotal: number;
  /** Everything before VAT. */
  netTotal: number;
  /** Null when the job adds no VAT line. */
  vatPercent: number | null;
  vatAmount: number;
  grossTotal: number;
  /** Steel, paint and work sent out: what leaves the shop. */
  paidOut: number;
  /** Net minus what is paid out: your own work and profit. */
  kept: number;
  /** Net per kg of steel; null for a job with no weight. */
  perKg: number | null;
}

function lineAmount(
  line: QuoteLine,
  qty: number,
): { amount: number; paidOut: number; minApplied: boolean } {
  const raw = qty * line.rate;
  const min = line.minCharge ?? 0;
  const minApplied = qty > 0 && min > 0 && raw < min;
  return {
    amount: round2(minApplied ? min : raw),
    paidOut: round2(qty * (line.cost ?? 0)),
    minApplied,
  };
}

/**
 * Price a job. `globalMarginPercent` is the shop default the job falls back
 * to when it sets no markup of its own.
 */
export function priceProject(
  project: Project,
  globalMarginPercent: number,
  overrides?: { lines?: QuoteLine[]; marginPercent?: number },
): ProjectPrice {
  const calcs = project.calculations;
  const currency: CurrencyCode = calcs[0]?.result.currency ?? "EUR";
  const vatPercent =
    typeof project.vatPercent === "number" && Number.isFinite(project.vatPercent)
      ? project.vatPercent
      : null;

  // A job that adds VAT itself prices the steel without the calculator's VAT,
  // or the steel would carry it twice.
  let materialCost = 0;
  for (const calc of calcs) {
    const gross = calc.result.grandTotalAmount ?? 0;
    materialCost += vatPercent != null ? gross - (calc.result.vatAmount ?? 0) : gross;
  }
  materialCost = round2(materialCost);

  const marginPercent =
    overrides?.marginPercent ?? project.marginPercent ?? globalMarginPercent;
  const materialSell = round2(materialCost * (1 + marginPercent / 100));

  const quantities = jobQuantities(calcs);
  const paint = project.paintCoats?.length
    ? totalPaint(quantities.m2, project.paintCoats)
    : { coats: [] as PaintCoatTotal[], kg: 0, cost: 0 };

  // Painting is charged by its own line; the coats say what to buy. They only
  // add to the price when the job bills the paint itself, as jobs saved before
  // that choice existed always did.
  const paintBilled = project.paintBilled ?? true;
  const paintCharged = paintBilled ? paint.cost : 0;

  const lines = overrides?.lines ?? effectiveQuoteLines(project);
  const totals: QuoteLineTotal[] = new Array(lines.length);

  // Everything but "% of all" first, so those lines know what they are a share of.
  let subtotal = materialSell + paintCharged;
  lines.forEach((line, i) => {
    if (line.unit === "pctAll") return;
    let qty: number;
    let jobQty: number | null = null;
    if (line.unit === "pctSteel") {
      const scoped = scopedCalculations(project, line.scope);
      const base =
        scoped === calcs
          ? materialCost
          : scoped.reduce(
              (s, c) =>
                s + (c.result.grandTotalAmount ?? 0) - (vatPercent != null ? c.result.vatAmount ?? 0 : 0),
              0,
            );
      qty = round2(base);
      const amount = round2((base * line.rate) / 100);
      totals[i] = { line, qty, jobQty: null, amount, paidOut: 0, minApplied: false };
      subtotal += amount;
      return;
    }
    if (JOB_QTY_UNITS.includes(line.unit)) {
      const scoped = scopedCalculations(project, line.scope);
      const q = scoped === calcs ? quantities : jobQuantities(scoped);
      const fromJob = line.unit === "m2" ? q.m2 : (q as unknown as Record<string, number>)[line.unit];
      jobQty = round2(
        line.unit === "kg" ? fromJob * (1 + (line.addedPct ?? 0) / 100) : fromJob,
      );
      qty = line.qty ?? jobQty;
    } else {
      qty = line.qty ?? (line.unit === "fixed" ? 1 : 0);
    }
    const { amount, paidOut, minApplied } = lineAmount(line, qty);
    totals[i] = { line, qty, jobQty, amount, paidOut, minApplied };
    subtotal += amount;
  });
  const pctBase = round2(subtotal);
  lines.forEach((line, i) => {
    if (line.unit !== "pctAll") return;
    totals[i] = {
      line,
      qty: pctBase,
      jobQty: null,
      amount: round2((pctBase * line.rate) / 100),
      paidOut: 0,
      minApplied: false,
    };
  });

  const linesTotal = round2(totals.reduce((s, t) => s + t.amount, 0));
  const netTotal = round2(materialSell + paintCharged + linesTotal);
  const vatAmount = vatPercent != null ? round2((netTotal * vatPercent) / 100) : 0;
  const paidOut = round2(materialCost + paint.cost + totals.reduce((s, t) => s + t.paidOut, 0));

  return {
    currency,
    isEmpty: calcs.length === 0,
    quantities,
    materialCost,
    marginPercent,
    materialSell,
    paintCost: paint.cost,
    paintCharged,
    paintBilled,
    paintKg: paint.kg,
    paintCoats: paint.coats,
    lines: totals,
    linesTotal,
    netTotal,
    vatPercent,
    vatAmount,
    grossTotal: round2(netTotal + vatAmount),
    paidOut,
    kept: round2(netTotal - paidOut),
    perKg: quantities.kg > 0 ? round2(netTotal / quantities.kg) : null,
  };
}

/* ------------------------------------------------------------------ */
/*  Rate card and presets                                             */
/* ------------------------------------------------------------------ */

/** A service on the shop's price list. Jobs copy it in; they never point back at it. */
export interface RateCardEntry {
  id: string;
  label: string;
  unit: CostUnit;
  rate: number;
  cost?: number;
  minCharge?: number;
  addedPct?: number;
}

/** A named set of services (and optionally a markup) a job starts with. */
export interface JobPreset {
  id: string;
  name: string;
  /** Absent: the job takes the customer's or the shop's markup. */
  markupPercent?: number;
  rateIds: string[];
}

export function normalizeRateCard(raw: unknown): RateCardEntry[] | null {
  if (!Array.isArray(raw)) return null;
  const out: RateCardEntry[] = [];
  for (const entry of raw) {
    const line = normalizeQuoteLine(entry);
    if (!line) continue;
    out.push({
      id: line.id,
      label: line.label || "—",
      unit: line.unit,
      rate: line.rate,
      cost: line.cost,
      minCharge: line.minCharge,
      addedPct: line.addedPct,
    });
  }
  return out.slice(0, 60);
}

export function normalizeJobPresets(raw: unknown): JobPreset[] | null {
  if (!Array.isArray(raw)) return null;
  const out: JobPreset[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const c = entry as Partial<JobPreset>;
    if (typeof c.id !== "string" || !c.id) continue;
    const markup = finite(c.markupPercent);
    out.push({
      id: c.id,
      name: typeof c.name === "string" && c.name.trim() ? c.name.trim().slice(0, 60) : "—",
      markupPercent: markup === undefined ? undefined : Math.max(0, Math.min(500, markup)),
      rateIds: Array.isArray(c.rateIds)
        ? c.rateIds.filter((id): id is string => typeof id === "string").slice(0, 30)
        : [],
    });
  }
  return out.slice(0, 20);
}

/** A rate-card service as a line on one job: its numbers copied, nothing linked. */
export function lineFromRate(
  rate: RateCardEntry,
  newId: () => string = () => crypto.randomUUID(),
): QuoteLine {
  return {
    id: newId(),
    label: rate.label,
    unit: rate.unit,
    rate: rate.rate,
    cost: rate.cost,
    minCharge: rate.minCharge,
    addedPct: rate.unit === "kg" ? rate.addedPct : undefined,
    qty: rate.unit === "h" ? 0 : undefined,
    rateId: rate.id,
  };
}

/** The lines (and markup) a new job opens with under a preset. */
export function seedFromPreset(
  presetId: string | undefined,
  presets: JobPreset[],
  rateCard: RateCardEntry[],
  newId?: () => string,
): { lines: QuoteLine[]; markupPercent?: number; presetId?: string } | null {
  if (!presetId) return null;
  const preset = presets.find((p) => p.id === presetId);
  if (!preset) return null;
  const byId = new Map(rateCard.map((r) => [r.id, r]));
  const lines = preset.rateIds
    .map((id) => byId.get(id))
    .filter((r): r is RateCardEntry => r != null)
    .map((r) => lineFromRate(r, newId));
  return { lines, markupPercent: preset.markupPercent, presetId: preset.id };
}
