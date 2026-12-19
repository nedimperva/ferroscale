/**
 * App-wide setting stores for the Command shell. Pricing and the default
 * grade live inside the persisted CalculationInput (ferroscale-input-v1);
 * updates are read-modify-write so geometry fields survive untouched.
 */

import {
  createBoolStore,
  createJsonStore,
  createNumberStore,
  createStringStore,
} from "@/lib/external-stores";
import {
  INPUT_STORAGE_KEY,
  getDefaultInput,
  loadPersistedInput,
  persistInput,
} from "@/lib/calculator/input-storage";
import type { CalculationInput, LengthUnit } from "@/lib/calculator/types";
import type { CommandPricing } from "@ferroscale/metal-core";
import { markSettingsDirty } from "@/lib/sync/settings-dirty";
import { DEFAULT_PAINT_COVERAGE_M2_PER_KG, DEFAULT_PAINT_PRICE_PER_KG } from "@/lib/projects/paint";
import {
  normalizeJobPresets,
  normalizeRateCard,
  type JobPreset,
  type RateCardEntry,
} from "@/lib/projects/pricing";
import { STARTER_PRESETS, STARTER_RATE_CARD } from "@/lib/projects/rate-card";

/**
 * Stores passing `synced` travel to every device through Drive sync (see
 * lib/sync/settings-sync.ts). Haptics, theme and the current project stay per
 * device — they describe the device or the moment, not the shop.
 */
const synced = { onChange: markSettingsDirty };

export const weightAsMainStore = createBoolStore("ferroscale-weight-as-main", false, synced);
/**
 * Show a standard section's catalogue properties (Iy, Wel, Wpl…) in the
 * breakdown. Off by default: most jobs are weight and price, and the fold is
 * for whoever is checking a section, not for everyone.
 */
export const showSectionPropertiesStore = createBoolStore(
  "ferroscale-show-section-properties",
  false,
  synced,
);
/** Compare folded down to its header under the breakdown (per device). */
export const compareDockHiddenStore = createBoolStore("ferroscale-compare-dock-hidden", false);
/** Keypad/action vibration on phones that support it. */
export const hapticsStore = createBoolStore("ferroscale-haptics", true);
/**
 * Margin applied on top of cost to get a sell price. 0 keeps the app a cost
 * calculator; anything above turns a result into an offer.
 */
export const marginPercentStore = createNumberStore(
  "ferroscale-margin-percent",
  0,
  (value) => Math.min(500, Math.max(0, value)),
  synced,
);
/**
 * Mass tolerance, as ±%. Rolled steel is sold by theoretical mass but delivered
 * within a band, so a buyer working to a budget wants the worst case, not the
 * nominal. 0 (the default) hides the band entirely.
 *
 * This is the user's own figure, not a standard: the EN mass tolerances differ
 * per product standard, and some (EN 10029 plate) derive from a thickness class
 * rather than being one percentage. Wiring a per-family table in here is a data
 * task — see docs/REVIEW_2026-08.md §4.8 — and until it is done with a source
 * in hand the app must not put a standard's name next to a number.
 */
export const massTolerancePercentStore = createNumberStore(
  "ferroscale-mass-tolerance-percent",
  0,
  (value) => Math.min(20, Math.max(0, value)),
  synced,
);
export const defaultUnitStore = createStringStore<LengthUnit>("ferroscale-default-unit", "mm", synced);

/**
 * The project the user is working out of, remembered across sessions.
 *
 * Not a preference — it is what makes the calculator's primary action say
 * "Add to Gate job" instead of asking where this goes every single time. It
 * is set whenever something is filed into a project, and the shell ignores it
 * once that project is gone or archived.
 */
export const currentProjectStore = createStringStore<string>("ferroscale-current-project", "");
/** Shop default when adding a paint coat on a project. The project can override. */
export const defaultPaintPriceStore = createNumberStore(
  "ferroscale-paint-price",
  DEFAULT_PAINT_PRICE_PER_KG,
  (value) => Math.min(10_000, Math.max(0, value)),
  synced,
);
export const defaultPaintCoverageStore = createNumberStore(
  "ferroscale-paint-coverage",
  DEFAULT_PAINT_COVERAGE_M2_PER_KG,
  (value) => Math.min(200, Math.max(0.1, value)),
  synced,
);

/**
 * The shop's price list for work on top of the steel (Settings › Rates). A
 * job copies the services it uses when it starts, so a rate changed here
 * never rewrites a quote already sent.
 */
export const rateCardStore = createJsonStore<RateCardEntry[]>(
  "ferroscale-rate-card-v1",
  STARTER_RATE_CARD,
  normalizeRateCard,
  synced,
);
/** Named sets of services a new job opens with. */
export const jobPresetsStore = createJsonStore<JobPreset[]>(
  "ferroscale-job-presets-v1",
  STARTER_PRESETS,
  normalizeJobPresets,
  synced,
);
/** The preset a new job takes when its customer names none. "" = no lines. */
export const defaultPresetIdStore = createStringStore<string>("ferroscale-default-preset", "", synced);
/** VAT a new job's quote adds on the net. 0 = none. Each job can change it. */
export const quoteVatPercentStore = createNumberStore(
  "ferroscale-quote-vat-percent",
  0,
  (value) => Math.min(100, Math.max(0, value)),
  synced,
);

export type { CommandPricing };

/** Pricing plus the shared default material grade (= input.materialGradeId). */
export interface SharedCalcSettings extends CommandPricing {
  defaultGradeId: string;
}

function pickShared(input: CalculationInput): SharedCalcSettings {
  return {
    priceBasis: input.priceBasis,
    priceUnit: input.priceUnit,
    unitPrice: input.unitPrice,
    currency: input.currency,
    wastePercent: input.wastePercent,
    includeVat: input.includeVat,
    vatPercent: input.vatPercent,
    defaultGradeId: input.materialGradeId,
  };
}

export const DEFAULT_SHARED_SETTINGS: SharedCalcSettings = pickShared(getDefaultInput());

let _listeners: Array<() => void> = [];
let _cachedRaw: string | null | undefined;
let _cachedValue: SharedCalcSettings = DEFAULT_SHARED_SETTINGS;

function notify() {
  for (const l of _listeners) l();
}

function subscribe(cb: () => void) {
  _listeners = [..._listeners, cb];
  const onStorage = (event: StorageEvent) => {
    if (event.key === INPUT_STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    _listeners = _listeners.filter((l) => l !== cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Raw-string cache keeps the snapshot referentially stable for useSyncExternalStore. */
function getSnapshot(): SharedCalcSettings {
  try {
    const raw = localStorage.getItem(INPUT_STORAGE_KEY);
    if (raw === _cachedRaw) return _cachedValue;
    _cachedRaw = raw;
    const input = loadPersistedInput();
    _cachedValue = input ? pickShared(input) : DEFAULT_SHARED_SETTINGS;
    return _cachedValue;
  } catch {
    return DEFAULT_SHARED_SETTINGS;
  }
}

function getServerSnapshot(): SharedCalcSettings {
  return DEFAULT_SHARED_SETTINGS;
}

/**
 * Read-modify-write the persisted calculator input. Only the shared fields are
 * patched — geometry (profile, dimensions, length, quantity, rounding) is
 * preserved so the legacy calculator's working state survives.
 */
export function updateSharedCalcSettings(patch: Partial<SharedCalcSettings>): void {
  const base = loadPersistedInput() ?? getDefaultInput();
  const { defaultGradeId, ...pricing } = patch;
  persistInput({
    ...base,
    ...pricing,
    ...(defaultGradeId !== undefined ? { materialGradeId: defaultGradeId } : {}),
  });
  _cachedRaw = undefined; // force re-read on next snapshot
  notify();
  markSettingsDirty();
}

export const sharedCalcSettingsStore = {
  subscribe,
  getSnapshot,
  getServerSnapshot,
  update: updateSharedCalcSettings,
};
