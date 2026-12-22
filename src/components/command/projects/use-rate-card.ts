"use client";

import { useSyncExternalStore } from "react";
import {
  defaultPresetIdStore,
  jobPresetsStore,
  quoteVatPercentStore,
  rateCardStore,
} from "@/lib/settings-stores";
import type { JobPreset, QuoteLine, RateCardEntry } from "@/lib/projects/pricing";

/** The shop's price list, presets and quote defaults, live. */
export function useRateCard() {
  const rateCard = useSyncExternalStore(
    rateCardStore.subscribe,
    rateCardStore.getSnapshot,
    rateCardStore.getServerSnapshot,
  );
  const presets = useSyncExternalStore(
    jobPresetsStore.subscribe,
    jobPresetsStore.getSnapshot,
    jobPresetsStore.getServerSnapshot,
  );
  const defaultPresetId = useSyncExternalStore(
    defaultPresetIdStore.subscribe,
    defaultPresetIdStore.getSnapshot,
    defaultPresetIdStore.getServerSnapshot,
  );
  const quoteVatPercent = useSyncExternalStore(
    quoteVatPercentStore.subscribe,
    quoteVatPercentStore.getSnapshot,
    quoteVatPercentStore.getServerSnapshot,
  );
  return { rateCard, presets, defaultPresetId, quoteVatPercent };
}

export function setRateCard(next: RateCardEntry[]) {
  rateCardStore.set(next);
}

export function setJobPresets(next: JobPreset[]) {
  jobPresetsStore.set(next);
}

/**
 * Push a job line's numbers back to the price list: onto the service it came
 * from, or as a new service when it came from none. Returns the service id.
 */
export function saveLineAsRate(line: QuoteLine, rateCard: RateCardEntry[]): string {
  const existing = line.rateId ? rateCard.find((r) => r.id === line.rateId) : undefined;
  const entry: RateCardEntry = {
    id: existing?.id ?? crypto.randomUUID(),
    label: line.label || existing?.label || "—",
    unit: line.unit,
    rate: line.rate,
    cost: line.cost,
    minCharge: line.minCharge,
    addedPct: line.unit === "kg" ? line.addedPct : undefined,
  };
  setRateCard(
    existing ? rateCard.map((r) => (r.id === existing.id ? entry : r)) : [...rateCard, entry],
  );
  return entry.id;
}
