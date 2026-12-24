"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CalculationInput } from "@ferroscale/metal-core";
import type { SavedEntry } from "@/hooks/useSaved";
import { marginPercentStore } from "@/lib/settings-stores";
import { buildBreakdownRows } from "../breakdown-rows";
import { DeskIcon } from "../desktop/desk-atoms";
import { DESK_PRIMARY, DESK_QUIET } from "../phone/soft";
import { RowMenu } from "../row-menu";
import type { SavedCardModel } from "../saved/saved-model";
import { PinIcon } from "../saved/pin-icon";
import { SteelBars } from "../steel-bar";
import type { PartsActions } from "./parts-view";

/**
 * Saved parts on the wide workspace: a wall of drawn tiles to recognise one
 * by its section, and the picked one opened beside it with its figures, what
 * it is made of, and everything you can do with it.
 */

/** What an entry is drawn from: every part of an assembly, or its one cut. */
export function entryInputs(entry: SavedEntry): CalculationInput[] {
  return entry.parts.length > 0 ? entry.parts.map((part) => part.input) : [entry.input];
}

export function partName(model: SavedCardModel): string {
  return model.entry.name.trim() || model.specLabel;
}

const weightText = (model: SavedCardModel) =>
  model.totalKg != null ? `${fsWeight(model.totalKg)} ${fsWeightUnit()}` : "—";
const priceText = (model: SavedCardModel) =>
  model.totalAmount != null ? `${model.currencySymbol} ${fsMoney(model.totalAmount)}` : "—";

/** The "···" of a saved part, the same from its row and its card. */
export function PartMenu({ model, actions, size = 36, bare = true }: {
  model: SavedCardModel;
  actions: PartsActions;
  size?: number;
  bare?: boolean;
}) {
  const t = useTranslations("command");
  const { entry } = model;
  return (
    <RowMenu
      soft
      bare={bare}
      size={size}
      // Not the entry's name: its own button already answers to that, so a
      // screen reader heard two identical controls side by side.
      ariaLabel={t("parts.moreAria", { name: partName(model) })}
      items={[
        {
          id: "pin",
          label: entry.pinned ? t("saved.unpin") : t("saved.pin"),
          onSelect: () => actions.onTogglePin(entry),
        },
        { id: "compare", label: t("saved.addToCompare"), onSelect: () => actions.onAddCompare(entry) },
        { id: "duplicate", label: t("saved.duplicate"), onSelect: () => actions.onDuplicate(entry) },
        ...(actions.onAddPart && actions.canAddCurrentLine
          ? [{ id: "addPart", label: t("saved.addPart"), onSelect: () => actions.onAddPart?.(entry) }]
          : []),
        {
          id: "remove",
          label: t("common.delete"),
          danger: true,
          onSelect: () => actions.onRemove(entry),
        },
      ]}
    />
  );
}

export function PartDeskTile({
  model,
  mode,
  active,
  onPick,
  onUse,
  selecting,
  checked,
  onToggleSelect,
}: {
  model: SavedCardModel;
  mode: "weight" | "price";
  /** Open in the card beside the wall. */
  active: boolean;
  onPick: () => void;
  onUse: () => void;
  /** Picking several for compare or delete: a click ticks instead of opening. */
  selecting: boolean;
  checked: boolean;
  onToggleSelect: () => void;
}) {
  const t = useTranslations("command");
  const { entry } = model;
  const name = partName(model);
  const inputs = useMemo(() => entryInputs(entry), [entry]);
  const spec = model.isAssembly
    ? t("parts.assemblyBadge", { count: entry.parts.length })
    : [name === model.specLabel ? null : model.specLabel, model.detailLine].filter(Boolean).join(" · ");
  const marked = selecting ? checked : active;
  return (
    <li className="flex min-w-0 list-none">
      <button
        type="button"
        onClick={selecting ? onToggleSelect : onPick}
        onDoubleClick={selecting ? undefined : onUse}
        aria-pressed={marked}
        aria-label={selecting ? t("saved.selectAria", { name }) : undefined}
        className="fs-pal-card relative flex w-full min-w-0 cursor-pointer flex-col p-4 text-left text-foreground hover:bg-[var(--surface-inset)]"
        style={
          marked ? { boxShadow: "inset 0 0 0 2px var(--accent)", background: "var(--surface-inset)" } : undefined
        }
      >
        <span className="flex h-[112px] w-full items-end overflow-hidden">
          <SteelBars inputs={inputs} width={190} height={108} align="start" className="max-w-full" />
        </span>
        {(selecting || entry.pinned) && (
          <span
            className="absolute top-4 right-4 flex h-6 w-6 items-center justify-center rounded-full text-[14px] font-bold"
            style={
              !selecting
                ? { color: "var(--accent)" }
                : checked
                  ? { background: "var(--accent)", color: "var(--accent-contrast)" }
                  : { boxShadow: "inset 0 0 0 2px var(--border-strong)" }
            }
            title={selecting ? undefined : t("parts.pinnedLabel")}
            aria-hidden="true"
          >
            {selecting ? (checked ? "✓" : "") : <PinIcon filled />}
          </span>
        )}
        <span className="mt-3 block w-full truncate text-[17px] leading-6 font-semibold">{name}</span>
        <span className="block w-full truncate font-mono text-[14px] text-muted">{spec}</span>
        <span className="mt-2 flex w-full items-baseline justify-between gap-2 font-mono">
          <span className="text-[17px] font-semibold whitespace-nowrap">
            {mode === "weight" ? weightText(model) : priceText(model)}
          </span>
          <span className="text-[14px] text-muted" title={t("parts.columns.used")}>
            {t("parts.usedTimes", { count: entry.useCount })}
          </span>
        </span>
      </button>
    </li>
  );
}

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[34px] items-center justify-between gap-4 text-[15px]">
      <dt className="flex-shrink-0 text-muted">{label}</dt>
      <dd className="m-0 min-w-0 text-right font-mono font-medium text-foreground">{children}</dd>
    </div>
  );
}

/** Type a cut and it joins the entry; several items on one line all do. */
function AddPartField({ onAdd }: { onAdd: (command: string) => boolean }) {
  const t = useTranslations("command");
  const [command, setCommand] = useState("");
  const [failed, setFailed] = useState(false);
  const submit = () => {
    const line = command.trim();
    if (!line) return;
    if (!onAdd(line)) {
      setFailed(true);
      return;
    }
    setCommand("");
    setFailed(false);
  };
  return (
    <div>
      <div
        className="flex items-center gap-2 rounded-2xl py-1 pr-1 pl-3.5"
        style={{
          background: "var(--surface-inset)",
          boxShadow: failed ? "inset 0 0 0 1px var(--red-interactive)" : undefined,
        }}
      >
        <span className="text-[20px] leading-none" style={{ color: "var(--accent)" }} aria-hidden="true">
          +
        </span>
        <input
          value={command}
          onChange={(e) => {
            setCommand(e.target.value);
            setFailed(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={t("saved.addPartPlaceholder")}
          aria-label={t("saved.addPart")}
          aria-invalid={failed}
          className="h-9 min-w-0 flex-1 border-0 bg-transparent px-1 font-mono text-[15px] text-foreground placeholder:text-muted"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!command.trim()}
          className={DESK_QUIET}
          style={{ height: 36, background: "var(--border)" }}
        >
          {t("common.add")}
        </button>
      </div>
      {failed && (
        <p className="m-0 mt-1.5 text-[14px]" style={{ color: "var(--red-text)" }}>
          {t("saved.addPartFailed")}
        </p>
      )}
    </div>
  );
}

/** The picked part: what it is, what it costs today, and what to do with it. */
export function PartDetailCard({ model, actions }: { model: SavedCardModel; actions: PartsActions }) {
  const t = useTranslations("command");
  const locale = useLocale();
  const [showAll, setShowAll] = useState(false);
  const marginPercent = useSyncExternalStore(
    marginPercentStore.subscribe,
    marginPercentStore.getSnapshot,
    marginPercentStore.getServerSnapshot,
  );
  const { entry, currencySymbol: sym } = model;
  const name = partName(model);
  const inputs = useMemo(() => entryInputs(entry), [entry]);
  const breakdown =
    showAll && !model.isAssembly && model.parsed ? buildBreakdownRows(model.parsed, t, { marginPercent }) : null;
  const subtitle = model.isAssembly
    ? model.parts.map((part) => part.specLabel.split(" ")[0]).join(" + ")
    : [name === model.specLabel ? null : model.specLabel, model.detailLine].filter(Boolean).join(" · ");
  const savedOn = new Date(entry.timestamp).toLocaleDateString(locale, { day: "numeric", month: "short" });
  const tags = entry.tags ?? [];

  return (
    <section aria-label={name} className="fs-pal-card flex min-h-0 flex-shrink-0 flex-col p-3 lg:h-full">
      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:overflow-y-auto">
        <div
          className="flex h-[130px] flex-shrink-0 items-end justify-center overflow-hidden rounded-[20px] p-5 lg:h-[210px]"
          style={{ background: "var(--surface-inset)" }}
        >
          <SteelBars inputs={inputs} width={320} height={170} align="center" className="h-full max-w-full" />
        </div>

        <div className="flex items-start justify-between gap-3 px-2">
          <div className="min-w-0">
            <h2 className="m-0 text-[24px] leading-8 font-semibold break-words text-foreground">{name}</h2>
            <div className="truncate font-mono text-[15px] text-muted">{subtitle}</div>
          </div>
          <button
            type="button"
            onClick={() => actions.onTogglePin(entry)}
            aria-pressed={!!entry.pinned}
            aria-label={entry.pinned ? t("saved.unpin") : t("saved.pin")}
            title={entry.pinned ? t("saved.unpin") : t("saved.pin")}
            className="flex h-9 w-9 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent hover:bg-[var(--surface-inset)]"
            style={{ color: entry.pinned ? "var(--accent)" : "var(--muted)" }}
          >
            <PinIcon filled={!!entry.pinned} size={20} />
          </button>
        </div>

        <div className="flex gap-2 px-2">
          {[
            [t("result.totalWeight"), weightText(model)],
            [t("result.totalCost"), priceText(model)],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0 flex-1 rounded-2xl px-3.5 pt-2.5 pb-3" style={{ background: "var(--surface-inset)" }}>
              <div className="truncate text-[14px] text-muted">{label}</div>
              <div className="truncate font-mono text-[20px] font-semibold text-foreground">{value}</div>
            </div>
          ))}
        </div>

        {model.repriced && (
          // The money above is today's; what it was is said, not hidden.
          <p
            className="m-0 mx-2 rounded-[12px] px-3 py-2 text-[14px] font-medium"
            style={{ background: "var(--amber-surface)", color: "var(--amber-text)" }}
            title={t("saved.repricedHint")}
          >
            {t("saved.repriced", { amount: `${sym} ${fsMoney(model.storedAmount)}` })}
          </p>
        )}

        {model.isAssembly && (
          <div className="px-2">
            <h3 className="m-0 pb-1 text-[16px] font-semibold text-foreground">{t("saved.parts")}</h3>
            {model.parts.map((part) => (
              <div key={part.id} className="flex min-h-[42px] items-center gap-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-foreground">{part.specLabel}</span>
                  <span className="block truncate font-mono text-[14px] text-muted">{part.detailLine}</span>
                </span>
                <span className="text-right font-mono whitespace-nowrap">
                  <span className="block text-[15px] font-medium text-foreground">
                    {fsWeight(part.totalKg)} {fsWeightUnit()}
                  </span>
                  <span className="block text-[14px] text-muted">
                    {part.totalAmount != null ? `${sym} ${fsMoney(part.totalAmount)}` : "—"}
                  </span>
                </span>
                {model.parts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => actions.onRemovePart(entry, part.id)}
                    aria-label={t("saved.removePart", { name: part.specLabel })}
                    className="flex h-9 w-9 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted hover:bg-[var(--surface-inset)] hover:text-foreground"
                  >
                    <DeskIcon name="close" size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <dl className="m-0 px-2">
          {!model.isAssembly && model.query && (
            <DetailRow label={t("parts.columns.spec")}>
              <span className="break-words">{model.query}</span>
            </DetailRow>
          )}
          {!model.isAssembly && (
            <DetailRow label={t("projects.itemColumns.grade")}>
              {model.parsed?.gradeLabel ?? entry.result.gradeLabel}
            </DetailRow>
          )}
          {model.kgm != null && (
            <DetailRow label={t("parts.detail.perMetre")}>{model.kgm.toFixed(2)} kg/m</DetailRow>
          )}
          {model.perPieceKg != null && (
            <DetailRow label={t("parts.detail.perPiece")}>
              {fsWeight(model.perPieceKg)} {fsWeightUnit()}
            </DetailRow>
          )}
          <DetailRow label={t("parts.detail.rate")}>{`${sym} ${fsMoney(model.rate)}/${model.rateUnit}`}</DetailRow>
          <DetailRow label={t("parts.columns.used")}>{t("parts.usedTimes", { count: entry.useCount })}</DetailRow>
          <DetailRow label={t("parts.detail.saved")}>{savedOn}</DetailRow>
          {tags.length > 0 && (
            <DetailRow label={t("saved.fieldTags")}>
              <span className="flex flex-wrap justify-end gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full px-2.5 py-0.5 text-[14px] font-medium"
                    style={{ background: "var(--surface-inset)" }}
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </DetailRow>
          )}
          {breakdown &&
            [...breakdown.geometry, ...breakdown.pricing].map((row) => (
              <DetailRow key={row.id} label={row.label}>
                {row.value}
              </DetailRow>
            ))}
        </dl>
        {!model.isAssembly && model.parsed && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            aria-expanded={showAll}
            className="mx-2 -mt-2.5 cursor-pointer self-start rounded-md border-0 bg-transparent p-0 text-[15px] font-medium text-foreground-secondary hover:text-foreground"
          >
            {showAll ? t("parts.detail.less") : t("saved.details")}
          </button>
        )}

        {entry.notes && (
          <p className="m-0 px-2 text-[15px] leading-relaxed whitespace-pre-wrap text-foreground-secondary">{entry.notes}</p>
        )}

        {actions.onAddPartsByCommand && (
          <div className="px-2">
            <AddPartField onAdd={(line) => actions.onAddPartsByCommand?.(entry, line) ?? false} />
          </div>
        )}
      </div>

      <div className="flex flex-shrink-0 flex-col gap-2 pt-3">
        <button
          type="button"
          onClick={() => actions.onPick(entry)}
          aria-label={t("parts.useAria", { name })}
          className={`${DESK_PRIMARY} w-full`}
          style={{ height: 50 }}
        >
          {t("parts.useInCalculator")}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => actions.onAddToProject(entry)}
            aria-label={t("parts.addToProjectAria", { name })}
            className={`${DESK_QUIET} min-w-0 flex-1`}
          >
            <DeskIcon name="projects" />
            {t("common.addProjectLong")}
          </button>
          <button
            type="button"
            onClick={() => actions.onEdit(entry)}
            aria-label={t("parts.editAria", { name })}
            className={DESK_QUIET}
          >
            {t("saved.edit")}
          </button>
          <PartMenu model={model} actions={actions} size={44} bare={false} />
        </div>
      </div>
    </section>
  );
}

/** One line of the compact view. */
export function PartsRow({ model, actions }: { model: SavedCardModel; actions: PartsActions }) {
  const t = useTranslations("command");
  const { entry } = model;
  const name = partName(model);
  const inputs = useMemo(() => entryInputs(entry), [entry]);
  // An assembly's "spec" is the sections it is made of, not the first part's
  // command line: that read as if the whole thing were one RHS.
  const specText = model.isAssembly
    ? model.parts.map((part) => part.specLabel.split(" ")[0]).join(" + ")
    : model.query || model.specLabel;
  const quiet = { height: 38 };

  return (
    <div role="row" className="flex min-h-[62px] items-center gap-3 rounded-2xl px-2 hover:bg-[var(--surface-inset)]">
      {/* The cell wrapper carries the table role: putting it on the button
          itself would strip its implicit button role and hide it from every
          getByRole("button") lookup. */}
      <div role="cell" className="flex min-w-0 flex-1">
        <button
          type="button"
          onClick={() => actions.onPick(entry)}
          aria-label={t("saved.openAria", { name })}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent p-0 text-left text-foreground"
        >
          <span className="fs-pal-tile flex h-[46px] w-[58px] flex-shrink-0 items-center justify-center">
            <SteelBars inputs={inputs} width={46} height={32} max={2} align="center" />
          </span>
          <span className="min-w-0">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[16px] font-semibold">{name}</span>
              {entry.pinned && (
                <span className="flex flex-shrink-0" style={{ color: "var(--accent)" }}>
                  <PinIcon filled size={14} />
                </span>
              )}
            </span>
            {(model.isAssembly || model.repriced) && (
              <span className="block truncate text-[14px] text-muted">
                {model.isAssembly && t("parts.assemblyBadge", { count: entry.parts.length })}
                {model.isAssembly && model.repriced && " · "}
                {/* The row shows no money, so without this a re-priced entry
                    would look the same as one whose rate never moved. */}
                {model.repriced && (
                  <span title={t("saved.repricedHint")}>
                    {t("saved.repriced", { amount: `${model.currencySymbol} ${fsMoney(model.storedAmount)}` })}
                  </span>
                )}
              </span>
            )}
          </span>
        </button>
      </div>
      <span role="cell" className="hidden w-[190px] truncate font-mono text-[14px] text-muted lg:block">
        {specText}
      </span>
      <span role="cell" className="w-[104px] flex-shrink-0 text-right font-mono text-[16px] font-semibold text-foreground">
        {weightText(model)}
      </span>
      <span role="cell" className="w-[44px] flex-shrink-0 text-right font-mono text-[14px] text-muted">
        {t("parts.usedTimes", { count: entry.useCount })}
      </span>
      <div role="cell" className="flex w-[270px] flex-shrink-0 items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => actions.onPick(entry)}
          aria-label={t("parts.useAria", { name })}
          className={DESK_QUIET}
          style={{ ...quiet, background: "var(--border)" }}
        >
          {t("parts.use")}
        </button>
        <button
          type="button"
          onClick={() => actions.onAddToProject(entry)}
          aria-label={t("parts.addToProjectAria", { name })}
          className={DESK_QUIET}
          style={quiet}
        >
          {t("parts.project")}
        </button>
        <button
          type="button"
          onClick={() => actions.onEdit(entry)}
          aria-label={t("parts.editAria", { name })}
          title={t("saved.edit")}
          className={DESK_QUIET}
          style={{ ...quiet, width: 38, padding: 0 }}
        >
          <DeskIcon name="pencil" />
        </button>
        <PartMenu model={model} actions={actions} />
      </div>
    </div>
  );
}
