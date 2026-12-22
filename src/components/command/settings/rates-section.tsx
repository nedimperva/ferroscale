"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CURRENCY_SYMBOLS } from "@ferroscale/metal-core";
import type { SharedCalcSettings } from "@/lib/settings-stores";
import { defaultPresetIdStore, quoteVatPercentStore } from "@/lib/settings-stores";
import { COST_UNITS, PERCENT_UNITS, type CostUnit, type JobPreset, type RateCardEntry } from "@/lib/projects/pricing";
import { pricingLabel } from "@/lib/projects/rate-card";
import { DraftNumber, QUOTE_INPUT } from "../projects/quote-lines";
import { setJobPresets, setRateCard, useRateCard } from "../projects/use-rate-card";

/**
 * Settings › Rates: the shop's price list for work on top of the steel, the
 * presets a new job starts from, and the VAT a new quote adds. A job copies
 * what it uses when it starts, so nothing here rewrites a quote already sent.
 */

const LABEL = "text-[10px] font-bold text-muted uppercase";

function NameInput({
  value,
  placeholder,
  ariaLabel,
  onCommit,
}: {
  value: string;
  placeholder?: string;
  ariaLabel: string;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [seeded, setSeeded] = useState(value);
  if (seeded !== value) {
    setSeeded(value);
    setDraft(value);
  }
  return (
    <input
      value={draft}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const next = draft.trim();
        if (next && next !== value) onCommit(next);
        else setDraft(value);
      }}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      className={`${QUOTE_INPUT} w-full min-w-0 font-sans`}
    />
  );
}

export function RatesSection({ shared, compact }: { shared: SharedCalcSettings; compact?: boolean }) {
  const t = useTranslations("command");
  const { rateCard, presets, defaultPresetId, quoteVatPercent } = useRateCard();
  const sym = CURRENCY_SYMBOLS[shared.currency] ?? "€";

  const patchRate = (id: string, next: Partial<RateCardEntry>) =>
    setRateCard(rateCard.map((r) => (r.id === id ? { ...r, ...next } : r)));
  const patchPreset = (id: string, next: Partial<JobPreset>) =>
    setJobPresets(presets.map((p) => (p.id === id ? { ...p, ...next } : p)));
  // A "@key" label is the starter name in the app's language; showing it
  // resolved and storing what the user types keeps both working.
  const shownLabel = (label: string, group: "services" | "presets" = "services") =>
    pricingLabel(label, t, group);

  const rateRow = (rate: RateCardEntry) => {
    const pct = PERCENT_UNITS.includes(rate.unit);
    return (
      <div
        key={rate.id}
        className={compact ? "flex flex-col gap-1.5 py-2.5" : "grid items-center gap-2 py-1.5"}
        style={{
          borderTop: "1px solid var(--border-faint)",
          ...(compact ? null : { gridTemplateColumns: "minmax(0, 1.6fr) 112px 92px 92px 92px 28px" }),
        }}
        data-rate-row=""
      >
        <NameInput
          value={shownLabel(rate.label)}
          ariaLabel={t("rates.service")}
          onCommit={(label) => patchRate(rate.id, { label })}
        />
        <div className={compact ? "grid grid-cols-[1fr_1fr_1fr_28px] gap-1.5" : "contents"}>
          <select
            value={rate.unit}
            onChange={(e) => {
              const unit = e.target.value as CostUnit;
              patchRate(rate.id, {
                unit,
                cost: PERCENT_UNITS.includes(unit) ? undefined : rate.cost,
                minCharge: PERCENT_UNITS.includes(unit) ? undefined : rate.minCharge,
              });
            }}
            aria-label={t("rates.per")}
            className={`${QUOTE_INPUT} font-sans cursor-pointer`}
            style={{ paddingLeft: 4 }}
          >
            {COST_UNITS.map((unit) => (
              <option key={unit} value={unit}>
                {t(`pricing.units.${unit}`)}
              </option>
            ))}
          </select>
          <DraftNumber
            value={rate.rate}
            onCommit={(v) => patchRate(rate.id, { rate: v ?? 0 })}
            ariaLabel={`${t("rates.customerPays")} · ${shownLabel(rate.label)}`}
            placeholder={pct ? "%" : sym}
            width="100%"
            min={pct ? -100 : 0}
          />
          {pct ? (
            <span />
          ) : (
            <DraftNumber
              value={rate.cost}
              onCommit={(v) => patchRate(rate.id, { cost: v })}
              ariaLabel={`${t("rates.youPay")} · ${shownLabel(rate.label)}`}
              placeholder="—"
              width="100%"
            />
          )}
          {!compact &&
            (pct ? (
              <span />
            ) : (
              <DraftNumber
                value={rate.minCharge}
                onCommit={(v) => patchRate(rate.id, { minCharge: v })}
                ariaLabel={`${t("rates.minimum")} · ${shownLabel(rate.label)}`}
                placeholder="—"
                width="100%"
              />
            ))}
          <button
            type="button"
            onClick={() => {
              setRateCard(rateCard.filter((r) => r.id !== rate.id));
              setJobPresets(presets.map((p) => ({ ...p, rateIds: p.rateIds.filter((id) => id !== rate.id) })));
            }}
            aria-label={t("rates.remove", { name: shownLabel(rate.label) })}
            className="h-11 sm:h-8 w-7 border-0 bg-transparent text-muted hover:text-[var(--red-text)] cursor-pointer"
          >
            ×
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-7" data-rates-section="">
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className={LABEL} style={{ letterSpacing: 1.2 }}>
            {t("rates.title")}
          </span>
          <button
            type="button"
            onClick={() =>
              setRateCard([
                ...rateCard,
                { id: crypto.randomUUID(), label: t("rates.newService"), unit: "kg", rate: 0 },
              ])
            }
            className="h-9 sm:h-7 px-0 border-0 bg-transparent text-[12px] font-semibold text-foreground-secondary cursor-pointer"
          >
            + {t("rates.add")}
          </button>
        </div>
        <p className="m-0 text-[12px] text-muted leading-snug">{t("rates.hint")}</p>
        {!compact && (
          <div
            className="grid gap-2 font-mono text-[10px] uppercase text-muted pt-2"
            style={{ gridTemplateColumns: "minmax(0, 1.6fr) 112px 92px 92px 92px 28px", letterSpacing: 1 }}
          >
            <span>{t("rates.service")}</span>
            <span>{t("rates.per")}</span>
            <span>{t("rates.customerPays")}</span>
            <span>{t("rates.youPay")}</span>
            <span>{t("rates.minimum")}</span>
            <span />
          </div>
        )}
        {compact && (
          <div className="grid grid-cols-[1fr_1fr_1fr_28px] gap-1.5 font-mono text-[10px] uppercase text-muted pt-1">
            <span>{t("rates.per")}</span>
            <span>{t("rates.customerPays")}</span>
            <span>{t("rates.youPay")}</span>
            <span />
          </div>
        )}
        <div className="flex flex-col">{rateCard.map(rateRow)}</div>
        <p className="m-0 text-[11px] text-muted-faint leading-snug">{t("rates.youPayHint")}</p>
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <span className={LABEL} style={{ letterSpacing: 1.2 }}>
            {t("rates.presetsTitle")}
          </span>
          <button
            type="button"
            onClick={() =>
              setJobPresets([
                ...presets,
                { id: crypto.randomUUID(), name: t("rates.newPreset"), rateIds: [] },
              ])
            }
            className="h-9 sm:h-7 px-0 border-0 bg-transparent text-[12px] font-semibold text-foreground-secondary cursor-pointer"
          >
            + {t("rates.addPreset")}
          </button>
        </div>
        <p className="m-0 text-[12px] text-muted leading-snug">{t("rates.presetsHint")}</p>
        <label className="flex flex-wrap items-center gap-2 text-[13px] py-1.5">
          <span>{t("rates.defaultPreset")}</span>
          <select
            value={defaultPresetId}
            onChange={(e) => defaultPresetIdStore.set(e.target.value)}
            aria-label={t("rates.defaultPreset")}
            className={`${QUOTE_INPUT} font-sans cursor-pointer`}
            style={{ paddingLeft: 4, minWidth: 180 }}
          >
            <option value="">{t("rates.defaultPresetNone")}</option>
            {presets.map((p) => (
              <option key={p.id} value={p.id}>
                {shownLabel(p.name, "presets")}
              </option>
            ))}
          </select>
        </label>
        {presets.map((preset) => (
          <div
            key={preset.id}
            className="flex flex-col gap-2 py-3"
            style={{ borderTop: "1px solid var(--border-faint)" }}
            data-preset-row=""
          >
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <NameInput
                  value={shownLabel(preset.name, "presets")}
                  ariaLabel={t("rates.presetName")}
                  onCommit={(name) => patchPreset(preset.id, { name })}
                />
              </div>
              <span className="text-[11px] text-muted whitespace-nowrap">{t("rates.presetMarkup")}</span>
              <DraftNumber
                value={preset.markupPercent}
                placeholder={t("rates.presetMarkupShop")}
                onCommit={(v) => patchPreset(preset.id, { markupPercent: v })}
                ariaLabel={`${t("rates.presetMarkup")} · ${shownLabel(preset.name, "presets")}`}
                width={64}
              />
              <span className="font-mono text-[11px] text-muted">%</span>
              <button
                type="button"
                onClick={() => {
                  setJobPresets(presets.filter((p) => p.id !== preset.id));
                  if (defaultPresetId === preset.id) defaultPresetIdStore.set("");
                }}
                aria-label={t("rates.removePreset", { name: shownLabel(preset.name, "presets") })}
                className="h-11 sm:h-8 w-7 border-0 bg-transparent text-muted hover:text-[var(--red-text)] cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {rateCard.map((rate) => {
                const on = preset.rateIds.includes(rate.id);
                return (
                  <button
                    key={rate.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      patchPreset(preset.id, {
                        rateIds: on
                          ? preset.rateIds.filter((id) => id !== rate.id)
                          : rateCard.filter((r) => r.id === rate.id || preset.rateIds.includes(r.id)).map((r) => r.id),
                      })
                    }
                    className="h-9 sm:h-7 px-2.5 text-[12px] cursor-pointer"
                    style={{
                      border: `1px solid ${on ? "var(--foreground)" : "var(--border)"}`,
                      background: on ? "var(--foreground)" : "transparent",
                      color: on ? "var(--background)" : "var(--foreground-secondary)",
                    }}
                  >
                    {shownLabel(rate.label)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <span className={LABEL} style={{ letterSpacing: 1.2 }}>
          {t("rates.vatTitle")}
        </span>
        <label className="flex items-center gap-2 text-[13px]">
          <span className="flex-1">{t("rates.vatLabel")}</span>
          <DraftNumber
            value={quoteVatPercent}
            onCommit={(v) => quoteVatPercentStore.set(v ?? 0)}
            ariaLabel={t("rates.vatLabel")}
            width={64}
          />
          <span className="font-mono text-[12px] text-muted">%</span>
        </label>
        <p className="m-0 text-[11px] text-muted-faint leading-snug">{t("rates.vatHint")}</p>
      </section>
    </div>
  );
}
