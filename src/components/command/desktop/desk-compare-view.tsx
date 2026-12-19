"use client";

import { useTranslations } from "next-intl";
import type { CalculationInput } from "@/lib/calculator/types";
import type { CompareItem } from "@/hooks/useCompare";
import { DeskViewHeader } from "./desk-rail";
import { DeskBtn, DeskIcon } from "./desk-atoms";
import { CompareBoard } from "../compare-board";

export function DeskCompareView({
  compareItems,
  canAdd,
  currentValid,
  onAddCurrent,
  onRemove,
  onMakeBase,
  onAddSize,
  onClearAll,
  gotoCalc,
  onPick,
}: {
  compareItems: CompareItem[];
  canAdd: boolean;
  /** The live line can be compared right here — no detour via the calculator. */
  currentValid: boolean;
  onAddCurrent: () => void;
  onRemove: (id: string) => void;
  onMakeBase: (id: string) => void;
  onAddSize: (base: CompareItem, profileId: string, sizeId: string) => void;
  onClearAll: () => void;
  gotoCalc: () => void;
  onPick: (input: CalculationInput) => void;
}) {
  const t = useTranslations("command");
  return (
    <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
      <DeskViewHeader
        title={t("nav.compare")}
        subtitle={
          compareItems.length
            ? t("compare.subtitleCount", { count: compareItems.length })
            : t("compare.subtitleEmpty")
        }
        actions={
          <>
            {compareItems.length > 0 && (
              <DeskBtn small onClick={onClearAll}>
                <DeskIcon name="trash" />
                {t("common.clearAll")}
              </DeskBtn>
            )}
            {/* A computable line is added on the spot; only a dead or empty
                bar sends the user back to the calculator. */}
            <DeskBtn
              small
              primary
              disabled={currentValid && !canAdd}
              onClick={currentValid ? onAddCurrent : gotoCalc}
            >
              <DeskIcon name="plus" stroke="var(--background)" />
              {currentValid ? t("compare.addCurrent") : t("compare.addFromCalculator")}
            </DeskBtn>
          </>
        }
      />
      {compareItems.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center text-center" style={{ maxWidth: 380 }}>
            <DeskIcon name="compare" />
            <div className="font-extrabold text-[17px] text-foreground mt-4">
              {t("compare.emptyTitle")}
            </div>
            <div className="text-[13px] text-muted mt-1.5" style={{ lineHeight: 1.5 }}>
              {t("compare.emptyBody")}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto" style={{ padding: "24px 32px 32px" }}>
          <CompareBoard
            items={compareItems}
            canAdd={canAdd}
            onRemove={onRemove}
            onMakeBase={onMakeBase}
            onOpen={(item) => onPick(item.input)}
            onAddSize={onAddSize}
          />
        </div>
      )}
    </div>
  );
}
