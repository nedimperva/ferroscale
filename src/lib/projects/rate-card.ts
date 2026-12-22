import type { JobPreset, RateCardEntry } from "@/lib/projects/pricing";

/**
 * The services a new install starts with: names and how each is charged, no
 * rates — a price list is the shop's own, so every rate starts at 0 until
 * it is typed in Settings › Rates. Labels starting with "@" are message
 * keys (`pricing.services.*`), so the starter list reads in the app's
 * language; a renamed service stores plain text.
 */
export const STARTER_RATE_CARD: RateCardEntry[] = [
  { id: "fabrication-kg", label: "@fabrication", unit: "kg", rate: 0 },
  { id: "fabrication-h", label: "@fabricationHourly", unit: "h", rate: 0 },
  { id: "installation-h", label: "@installation", unit: "h", rate: 0 },
  { id: "galvanizing-kg", label: "@galvanizing", unit: "kg", rate: 0 },
  { id: "painting-m2", label: "@painting", unit: "m2", rate: 0 },
  { id: "paint-over-zinc-m2", label: "@paintOverZinc", unit: "m2", rate: 0 },
  { id: "blasting-m2", label: "@blasting", unit: "m2", rate: 0 },
  { id: "cutting-pc", label: "@cutting", unit: "pc", rate: 0 },
  { id: "welding-m", label: "@welding", unit: "m", rate: 0 },
  { id: "transport-fixed", label: "@transport", unit: "fixed", rate: 0 },
  { id: "consumables-pct", label: "@consumables", unit: "pctSteel", rate: 0 },
];

export const STARTER_PRESETS: JobPreset[] = [
  { id: "supply", name: "@supply", rateIds: [] },
  { id: "painted", name: "@painted", rateIds: ["fabrication-kg", "painting-m2", "transport-fixed"] },
  { id: "galvanized", name: "@galvanized", rateIds: ["fabrication-kg", "galvanizing-kg", "transport-fixed"] },
  {
    id: "duplex",
    name: "@duplex",
    rateIds: ["fabrication-kg", "galvanizing-kg", "paint-over-zinc-m2", "transport-fixed"],
  },
];

type Translate = (key: string) => string;

/** A stored label or preset name as text: "@key" reads from the messages. */
export function pricingLabel(label: string, t: Translate, group: "services" | "presets" = "services"): string {
  if (label.startsWith("@")) return t(`pricing.${group}.${label.slice(1)}`);
  return label;
}

/** A cost line's name: its own label, else what its unit is usually for. */
export function quoteLineName(line: { label: string; unit: string }, t: Translate): string {
  if (line.label.trim()) return pricingLabel(line.label, t);
  return t(`pricing.unitDefault.${line.unit}`);
}
