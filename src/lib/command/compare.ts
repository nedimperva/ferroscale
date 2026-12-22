import type { CompareItem } from "@/hooks/useCompare";
import { getProfileById } from "@/lib/datasets/profiles";
import { getSectionProperties, PROFILE_DEFINITIONS } from "@ferroscale/metal-core";
import type { ProfileId, StandardProfileDefinition } from "@ferroscale/metal-core";

/**
 * Compare: the first item is the base, and every other column reads against
 * it — the same rule on the phone and the desk. On the calc screen the base is
 * the line in the bar, so the pinned sizes read against what you are typing. A column can be weighed at
 * the base's length × pieces, so a 6 m × 4 HEA 200 and an IPE 270 typed at
 * some other length still compare like for like, and standard sections bring
 * their catalogue strength (Iy, Wel.y, Wel.z) so the question "can I use a
 * lighter one here?" has an answer on the screen.
 */

export interface CompareDelta {
  id: string;
  /** Signed fraction vs the base (the first item); 0 for the base. */
  deltaFraction: number;
  /** Pre-formatted label ("—" for the base and ties, "+12%" / "-5%" otherwise). */
  label: string;
}

function pctLabel(fraction: number): string {
  const pct = Math.round(fraction * 100);
  if (pct === 0) return "—";
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

/** Each item's total-weight delta vs the base (the first item). */
export function computeCompareDeltas(items: CompareItem[]): CompareDelta[] {
  if (items.length === 0) return [];
  const base = items[0].result.totalWeightKg;
  if (!(base > 0)) {
    return items.map((item) => ({ id: item.id, deltaFraction: 0, label: "—" }));
  }
  return items.map((item, i) => {
    if (i === 0) return { id: item.id, deltaFraction: 0, label: "—" };
    const fraction = item.result.totalWeightKg / base - 1;
    return { id: item.id, deltaFraction: fraction, label: Math.abs(fraction) < 1e-9 ? "—" : pctLabel(fraction) };
  });
}

/** "HEA 200 · L 6000 mm" → "HEA 200": length and count have their own row. */
export function compareName(item: CompareItem): string {
  const label = item.normalizedProfile?.shortLabel ?? item.result.profileLabel ?? "";
  return label.replace(/\s*(?:·|x)\s*L\s*[\d.]+\s*mm\s*$/i, "").trim() || item.result.profileLabel;
}

export interface CompareSection {
  depthMm: number;
  /** Flange width, web and flange thickness, mm: enough to draw it to scale. */
  widthMm: number;
  webMm: number;
  flangeMm: number;
  /** I/H beams and U channels get a silhouette; anything else a glyph. */
  shape: "I" | "U" | null;
  iyCm4: number;
  welYCm3: number;
  welZCm3: number;
}

export interface CompareColumn {
  item: CompareItem;
  name: string;
  isBase: boolean;
  /** kg per metre; null for items with no length (plates by area, pieces). */
  kgm: number | null;
  /** Run the column is weighed at, metres × pieces. */
  lengthM: number;
  qty: number;
  /** Weighed at the base's run rather than as typed. */
  rescaled: boolean;
  totalKg: number;
  amount: number;
  /** Painting surface for the run, m²; null where the catalogue has no perimeter. */
  surfaceM2: number | null;
  section: CompareSection | null;
  /** Fractions vs the base; null on the base itself or where either side lacks the figure. */
  delta: {
    kg: number | null;
    amount: number | null;
    iy: number | null;
    welY: number | null;
    welZ: number | null;
  };
}

function sectionOf(item: CompareItem): CompareSection | null {
  const profile = getProfileById(item.input?.profileId);
  if (profile?.mode !== "standard") return null;
  const s = getSectionProperties(item.input.selectedSizeId);
  if (!s) return null;
  const family = String(item.input.profileId).split("_")[0];
  return {
    depthMm: s.hMm,
    widthMm: s.bMm,
    webMm: s.twMm,
    flangeMm: s.tfMm,
    shape: family === "beam" ? "I" : family === "channel" ? "U" : null,
    iyCm4: s.iyCm4,
    welYCm3: s.welYCm3,
    welZCm3: s.welZCm3,
  };
}

const frac = (value: number | undefined, base: number | undefined) =>
  value != null && base != null && base > 0 ? value / base - 1 : null;

/**
 * Build the columns. `sameRun` weighs every linear item at the base's
 * length × pieces; an item without a length (a plate) stays as typed.
 */
export function buildCompare(items: CompareItem[], sameRun: boolean): CompareColumn[] {
  if (items.length === 0) return [];
  const baseR = items[0].result;
  const baseLengthM = baseR.lengthMm / 1000;
  const baseQty = Math.max(1, baseR.quantity || 1);

  const raw = items.map((item, i) => {
    const r = item.result;
    const lengthM = r.lengthMm / 1000;
    const qty = Math.max(1, r.quantity || 1);
    const kgm = lengthM > 0 && r.unitWeightKg > 0 ? r.unitWeightKg / lengthM : null;
    const canRescale = sameRun && i > 0 && kgm != null && baseLengthM > 0;
    const rescaled = canRescale && (Math.abs(lengthM - baseLengthM) > 1e-6 || qty !== baseQty);
    const runLength = rescaled ? baseLengthM : lengthM;
    const runQty = rescaled ? baseQty : qty;
    const totalKg = rescaled && kgm != null ? kgm * runLength * runQty : r.totalWeightKg;
    // Price follows how it was charged: per kg with the weight, per metre
    // with the run, per piece with the count.
    const basis = item.input?.priceBasis;
    const scale = !rescaled
      ? 1
      : basis === "length"
        ? (runLength * runQty) / (lengthM * qty)
        : basis === "piece"
          ? runQty / qty
          : r.totalWeightKg > 0
            ? totalKg / r.totalWeightKg
            : 1;
    return {
      item,
      name: compareName(item),
      isBase: i === 0,
      kgm,
      lengthM: runLength,
      qty: runQty,
      rescaled,
      totalKg: Math.round(totalKg * 100) / 100,
      amount: Math.round(r.grandTotalAmount * scale * 100) / 100,
      surfaceM2:
        r.surfaceAreaM2 == null
          ? null
          : rescaled && lengthM > 0
            ? Math.round(r.surfaceAreaM2 * ((runLength * runQty) / (lengthM * qty)) * 100) / 100
            : r.surfaceAreaM2,
      section: sectionOf(item),
    };
  });

  const base = raw[0];
  return raw.map((col) => ({
    ...col,
    delta: col.isBase
      ? { kg: null, amount: null, iy: null, welY: null, welZ: null }
      : {
          kg: frac(col.totalKg, base.totalKg),
          amount: frac(col.amount, base.amount),
          iy: frac(col.section?.iyCm4, base.section?.iyCm4),
          welY: frac(col.section?.welYCm3, base.section?.welYCm3),
          welZ: frac(col.section?.welZCm3, base.section?.welZCm3),
        },
  }));
}

export interface CompareVerdict {
  /** The lighter column that holds up. */
  column: CompareColumn;
  lighterPct: number;
  iyPct: number;
  welYPct: number;
  /** Positive = deeper than the base. */
  depthDiffMm: number;
  welZPct: number;
  /** The weak axis drops by more than a fifth: bracing matters. */
  weakAxisWarning: boolean;
}

/**
 * The lightest column that is at least as stiff and as strong about y-y as
 * the base, by the catalogue. A hint, not a design check: it says nothing
 * about buckling, connections or the load.
 */
export function compareVerdict(columns: CompareColumn[]): CompareVerdict | null {
  const base = columns[0];
  if (!base?.section) return null;
  const candidates = columns
    .slice(1)
    .filter(
      (c) =>
        c.section != null &&
        c.delta.kg != null &&
        c.delta.kg < -0.005 &&
        (c.delta.iy ?? -1) >= 0 &&
        (c.delta.welY ?? -1) >= 0,
    )
    .sort((a, b) => a.totalKg - b.totalKg);
  const best = candidates[0];
  if (!best || !best.section) return null;
  const welZPct = Math.round((best.delta.welZ ?? 0) * 100);
  return {
    column: best,
    lighterPct: Math.round(-(best.delta.kg ?? 0) * 100),
    iyPct: Math.round((best.delta.iy ?? 0) * 100),
    welYPct: Math.round((best.delta.welY ?? 0) * 100),
    depthDiffMm: Math.round(best.section.depthMm - base.section.depthMm),
    welZPct,
    weakAxisWarning: welZPct <= -20,
  };
}

/**
 * Whether a column is at least as stiff and as strong about y-y as the base,
 * by the catalogue; null where either side has no catalogue section.
 */
export function holdsUp(column: CompareColumn): boolean | null {
  if (column.isBase || column.delta.iy == null || column.delta.welY == null) return null;
  return column.delta.iy >= 0 && column.delta.welY >= 0;
}

/** Index of the best value in a row: the least for weight and money, the most for strength. */
export function bestIndex(values: Array<number | null | undefined>, prefer: "min" | "max"): number {
  let best = -1;
  values.forEach((v, i) => {
    if (v == null || !Number.isFinite(v)) return;
    if (best < 0) best = i;
    else if (prefer === "min" ? v < (values[best] as number) : v > (values[best] as number)) best = i;
  });
  // Only worth marking when the row has something to choose between.
  const defined = values.filter((v) => v != null && Number.isFinite(v));
  return defined.length > 1 && new Set(defined).size > 1 ? best : -1;
}

export interface CompareSuggestion {
  profileId: string;
  sizeId: string;
  label: string;
  /** One size down, one size up, or the lightest of the family's shapes that still holds. */
  kind: "down" | "up" | "lighter";
}

function standardProfile(profileId: string | undefined): StandardProfileDefinition | null {
  const profile = profileId ? getProfileById(profileId as ProfileId) : undefined;
  return profile?.mode === "standard" ? (profile as StandardProfileDefinition) : null;
}

/**
 * Sizes worth weighing next to the base: its neighbours in the same table and,
 * for beams and channels, the lightest section of the same shape (I/H or U)
 * that is at least as stiff and as strong about y-y. Sizes already on the
 * board are left out.
 */
export function compareSuggestions(items: CompareItem[]): CompareSuggestion[] {
  const base = items[0];
  const profile = standardProfile(base?.input?.profileId);
  if (!base || !profile) return [];
  const sizeId = base.input.selectedSizeId;
  const on = new Set(items.map((item) => `${item.input?.profileId}:${item.input?.selectedSizeId}`));
  const free = (pid: string, sid: string) => !on.has(`${pid}:${sid}`);
  const out: CompareSuggestion[] = [];
  const index = profile.sizes.findIndex((size) => size.id === sizeId);
  if (index < 0) return [];
  const down = profile.sizes[index - 1];
  const up = profile.sizes[index + 1];
  if (down && free(profile.id, down.id)) out.push({ profileId: profile.id, sizeId: down.id, label: down.label, kind: "down" });
  if (up && free(profile.id, up.id)) out.push({ profileId: profile.id, sizeId: up.id, label: up.label, kind: "up" });

  const baseSection = getSectionProperties(sizeId);
  const baseArea = profile.sizes[index].areaMm2;
  const shape = profile.id.split("_")[0];
  if (baseSection && (shape === "beam" || shape === "channel")) {
    let best: CompareSuggestion | null = null;
    let bestArea = baseArea * 0.995;
    for (const candidate of PROFILE_DEFINITIONS) {
      if (candidate.mode !== "standard" || candidate.id.split("_")[0] !== shape) continue;
      for (const size of (candidate as StandardProfileDefinition).sizes) {
        if (size.areaMm2 >= bestArea) continue;
        const s = getSectionProperties(size.id);
        if (!s || s.iyCm4 < baseSection.iyCm4 || s.welYCm3 < baseSection.welYCm3) continue;
        best = { profileId: candidate.id, sizeId: size.id, label: size.label, kind: "lighter" };
        bestArea = size.areaMm2;
      }
    }
    if (best && free(best.profileId, best.sizeId) && !out.some((o) => o.sizeId === best.sizeId)) {
      out.push(best);
    }
  }
  return out;
}
