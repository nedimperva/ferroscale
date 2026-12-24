"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useSyncAttention } from "@/hooks/useSyncAttention";
import { useTranslations } from "next-intl";
import { APP_VERSION } from "@/lib/changelog";
import { useTheme } from "@/hooks/useTheme";
import { CommandDocsSection, useCommandLocaleSwitch } from "../sheets/settings-sheet";
import { SyncSection } from "../sheets/sync-section";
import { BackupSection } from "../backup-section";
import { InstallAppSection } from "../install-section";
import { PriceBookSection } from "../price-book-section";
import { RatesSection } from "../settings/rates-section";
import { usePriceBook } from "@/hooks/usePriceBook";
import {
  hapticsStore,
  showSectionPropertiesStore,
  marginPercentStore,
  massTolerancePercentStore,
  defaultPaintPriceStore,
  defaultPaintCoverageStore,
  type SharedCalcSettings,
} from "@/lib/settings-stores";
import type { LengthUnit } from "@/lib/calculator/types";
import {
  buildSettingsFields,
  settingsFieldMatches,
  SETTINGS_GROUPS,
  type SettingsField,
  type SettingsGroupId,
} from "../settings-model";
import { SettingsFieldControl } from "../settings/settings-controls";
import { EmptyState } from "../empty-state";
import { SearchField } from "../search-field";
import { DeskViewHeader } from "./desk-rail";

/** Groups whose pane is a panel of its own rather than a list of fields. */
const PANEL_GROUPS: readonly SettingsGroupId[] = ["rates", "priceBook", "sync", "help"];

function GroupRailItem({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={`flex h-[52px] w-full cursor-pointer items-center gap-2 rounded-[18px] border-0 px-4 text-left text-[16px] font-medium ${
        active ? "" : "hover:bg-[var(--surface-inset)]"
      }`}
      style={{
        background: active ? "var(--border)" : undefined,
        color: active ? "var(--foreground)" : "var(--foreground-secondary)",
      }}
    >
      <span className="flex-1 min-w-0 truncate">{label}</span>
      {count != null && (
        <span className="font-mono text-[14px] text-muted">{count}</span>
      )}
    </button>
  );
}

function SettingsRow({ field }: { field: SettingsField }) {
  return (
    <div className="flex min-h-[78px] flex-wrap items-center gap-x-6 gap-y-2 py-2.5">
      <div className="min-w-0 flex-[1_1_220px]">
        <div className="text-[17px] font-medium text-foreground">{field.label}</div>
        {field.description && (
          <div className="mt-0.5 text-[15px] leading-snug text-muted">{field.description}</div>
        )}
      </div>
      <div className="ml-auto max-w-full flex-shrink-0">
        <SettingsFieldControl field={field} />
      </div>
    </div>
  );
}

function GroupHeading({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="mb-2">
      <h2 className="m-0 text-[22px] leading-7 font-semibold text-foreground">{label}</h2>
      {hint && <p className="m-0 text-[15px] text-muted">{hint}</p>}
    </div>
  );
}

const CARD = "fs-pal-card flex-shrink-0 px-6 py-5";

export function DeskSettingsView({
  shared,
  onUpdateShared,
  weightAsMain,
  onSetWeightAsMain,
  defaultUnit,
  onSetDefaultUnit,
}: {
  shared: SharedCalcSettings;
  onUpdateShared: (patch: Partial<SharedCalcSettings>) => void;
  weightAsMain: boolean;
  onSetWeightAsMain: (value: boolean) => void;
  defaultUnit: LengthUnit;
  onSetDefaultUnit: (unit: LengthUnit) => void;
}) {
  const t = useTranslations("command");
  const { locale, setLocale } = useCommandLocaleSwitch();
  const { theme, setTheme } = useTheme();
  const priceBook = usePriceBook();
  // Until the user picks a group, a sync that needs them opens on the sync
  // pane — that is what the dot on the rail's Settings button promised.
  const syncAttention = useSyncAttention();
  const [pickedGroup, setGroup] = useState<SettingsGroupId | null>(null);
  const group: SettingsGroupId = pickedGroup ?? (syncAttention ? "sync" : "pricing");
  const [search, setSearch] = useState("");

  const marginPercent = useSyncExternalStore(
    marginPercentStore.subscribe,
    marginPercentStore.getSnapshot,
    marginPercentStore.getServerSnapshot,
  );
  const massTolerancePercent = useSyncExternalStore(
    massTolerancePercentStore.subscribe,
    massTolerancePercentStore.getSnapshot,
    massTolerancePercentStore.getServerSnapshot,
  );
  const defaultPaintPrice = useSyncExternalStore(
    defaultPaintPriceStore.subscribe,
    defaultPaintPriceStore.getSnapshot,
    defaultPaintPriceStore.getServerSnapshot,
  );
  const defaultPaintCoverage = useSyncExternalStore(
    defaultPaintCoverageStore.subscribe,
    defaultPaintCoverageStore.getSnapshot,
    defaultPaintCoverageStore.getServerSnapshot,
  );
  const haptics = useSyncExternalStore(
    hapticsStore.subscribe,
    hapticsStore.getSnapshot,
    hapticsStore.getServerSnapshot,
  );
  const showSectionProperties = useSyncExternalStore(
    showSectionPropertiesStore.subscribe,
    showSectionPropertiesStore.getSnapshot,
    showSectionPropertiesStore.getServerSnapshot,
  );

  const fields = buildSettingsFields({
    t,
    shared,
    onUpdateShared,
    weightAsMain,
    onSetWeightAsMain,
    showSectionProperties,
    onSetShowSectionProperties: showSectionPropertiesStore.set,
    defaultUnit,
    onSetDefaultUnit,
    locale,
    setLocale,
    theme,
    onSetTheme: setTheme,
    haptics,
    onSetHaptics: hapticsStore.set,
    marginPercent,
    onSetMarginPercent: marginPercentStore.set,
    massTolerancePercent,
    onSetMassTolerancePercent: massTolerancePercentStore.set,
    defaultPaintPrice,
    onSetDefaultPaintPrice: defaultPaintPriceStore.set,
    defaultPaintCoverage,
    onSetDefaultPaintCoverage: defaultPaintCoverageStore.set,
  });

  const searching = search.trim().length > 0;
  const matches = useMemo(
    () => (searching ? fields.filter((field) => settingsFieldMatches(field, search)) : []),
    [fields, search, searching],
  );

  const groupLabel = (id: SettingsGroupId) => t(`settings.groups.${id}`);
  const groupHint = (id: SettingsGroupId) => t(`settings.groupHints.${id}`);
  const fieldsIn = (id: SettingsGroupId) => fields.filter((field) => field.group === id);

  /** Panel groups match on their own name — they have no fields to search. */
  const panelMatches = searching
    ? PANEL_GROUPS.filter((id) =>
        `${groupLabel(id)} ${groupHint(id)}`.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : [];

  const renderPanel = (id: SettingsGroupId) => {
    switch (id) {
      case "rates":
        return <RatesSection shared={shared} />;
      case "priceBook":
        return <PriceBookSection shared={shared} priceBook={priceBook} />;
      case "sync":
        return (
          <div className="flex flex-col">
            <BackupSection />
            <SyncSection />
            <InstallAppSection />
          </div>
        );
      case "help":
        return (
          <div className="flex flex-col gap-3">
            <CommandDocsSection className="mt-0" />
            <p className="m-0 text-[14px] text-muted">
              {t("settings.version", { version: APP_VERSION })}
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <DeskViewHeader
        title={t("nav.settings")}
        subtitle={t("settings.deviceSubtitle")}
        actions={
          <div className="w-[260px] max-w-full">
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder={t("settings.searchPlaceholder")}
              ariaLabel={t("settings.searchAria")}
            />
          </div>
        }
      />

      <div className="flex min-h-0 flex-1 gap-3">
        <nav
          aria-label={t("settings.groupsLabel")}
          className="fs-pal-card flex w-[200px] flex-shrink-0 flex-col gap-0.5 overflow-y-auto p-2.5 lg:w-[272px]"
        >
          {SETTINGS_GROUPS.map((id) => (
            <GroupRailItem
              key={id}
              active={!searching && group === id}
              label={groupLabel(id)}
              count={searching ? undefined : fieldsIn(id).length || undefined}
              onClick={() => {
                setSearch("");
                setGroup(id);
              }}
            />
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto">
          {searching ? (
            matches.length === 0 && panelMatches.length === 0 ? (
              <EmptyState compact title={t("settings.noMatchTitle")} body={t("settings.noMatchBody")} />
            ) : (
              <>
                {/* Search crosses groups, so matches keep their heading:
                    otherwise "Margin" and "Mass tolerance" arrive as one
                    undifferentiated list. */}
                {SETTINGS_GROUPS.map((id) => {
                  const groupMatches = matches.filter((field) => field.group === id);
                  if (groupMatches.length === 0) return null;
                  return (
                    <section key={id} className={CARD}>
                      <GroupHeading label={groupLabel(id)} />
                      {groupMatches.map((field) => (
                        <SettingsRow key={field.id} field={field} />
                      ))}
                    </section>
                  );
                })}
                {panelMatches.map((id) => (
                  <section key={id} className={CARD}>
                    <GroupHeading label={groupLabel(id)} hint={groupHint(id)} />
                    {renderPanel(id)}
                  </section>
                ))}
              </>
            )
          ) : (
            <section className={CARD}>
              <GroupHeading label={groupLabel(group)} hint={groupHint(group)} />
              {PANEL_GROUPS.includes(group)
                ? renderPanel(group)
                : fieldsIn(group).map((field) => <SettingsRow key={field.id} field={field} />)}
              {group === "pricing" && (
                <p className="m-0 mt-2 text-[14px] text-muted">
                  {t("settings.inlinePriceHint", {
                    example: `@${shared.unitPrice}/${shared.priceUnit}`,
                  })}
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
