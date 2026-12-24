"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import { isAssemblyEntry } from "@/hooks/useSaved";
import { DeskIcon } from "../desktop/desk-atoms";
import { RowMenu } from "../row-menu";
import { PinIcon } from "../saved/pin-icon";
import type { SavedCardModel } from "../saved/saved-model";
import { SteelBars } from "../steel-bar";
import type { PartsActions } from "./parts-view";

const ICON_BUTTON =
  "flex h-11 flex-1 items-center justify-center rounded-2xl border-0 bg-transparent text-foreground-secondary cursor-pointer active:bg-[var(--surface-inset)]";

/**
 * A saved part on the phone: the steel drawn, what it is and what it weighs.
 * Tapping it loads it into the bar; the row under it edits it, files it into
 * a project, and holds the rest.
 */
export function PartTile({ model, actions }: { model: SavedCardModel; actions: PartsActions }) {
  const t = useTranslations("command");
  const { entry } = model;
  const assembly = isAssemblyEntry(entry);
  const name = entry.name.trim() || model.specLabel;
  const inputs = useMemo(
    () => (entry.parts.length > 0 ? entry.parts.map((part) => part.input) : entry.input ? [entry.input] : []),
    [entry],
  );
  // The spec line says what the name doesn't: a part named after its section
  // only needs its cut.
  const spec = assembly
    ? t("parts.assemblyBadge", { count: entry.parts.length })
    : [name === model.specLabel ? null : model.specLabel, model.detailLine].filter(Boolean).join(" · ");

  return (
    <li className="fs-pal-group flex min-w-0 list-none flex-col">
      <button
        type="button"
        onClick={() => actions.onPick(entry)}
        aria-label={t("parts.useAria", { name })}
        className="flex w-full flex-1 cursor-pointer flex-col border-0 bg-transparent px-3.5 pt-3.5 pb-1 text-left text-foreground"
      >
        <span className="flex h-[74px] w-full items-end justify-between gap-2">
          <SteelBars inputs={inputs} width={108} height={70} align="start" />
          {entry.pinned && (
            <span className="flex-shrink-0 self-start" style={{ color: "var(--accent)" }}>
              <PinIcon filled size={14} />
            </span>
          )}
        </span>
        <span className="mt-2.5 line-clamp-2 text-[17px] leading-5 font-semibold break-words">{name}</span>
        <span className="mt-0.5 line-clamp-2 font-mono text-[14px] leading-[18px] text-muted">{spec}</span>
        <span className="mt-auto pt-1.5 font-mono text-[17px] font-semibold whitespace-nowrap">
          {model.totalKg != null ? `${fsWeight(model.totalKg)} ${fsWeightUnit()}` : "—"}
        </span>
      </button>
      <div className="flex items-center px-1 pb-1">
        <button
          type="button"
          onClick={() => actions.onEdit(entry)}
          aria-label={t("parts.editAria", { name })}
          title={t("saved.edit")}
          className={ICON_BUTTON}
        >
          <DeskIcon name="pencil" size={19} />
        </button>
        <button
          type="button"
          onClick={() => actions.onAddToProject(entry)}
          aria-label={t("parts.addToProjectAria", { name })}
          title={t("parts.project")}
          className={ICON_BUTTON}
        >
          <DeskIcon name="projects" size={19} />
        </button>
        <span className="flex flex-1 justify-center">
          <RowMenu
            soft
            bare
            size={44}
            ariaLabel={t("parts.moreAria", { name })}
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
        </span>
      </div>
    </li>
  );
}
