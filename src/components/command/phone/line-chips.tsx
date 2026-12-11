"use client";

import { Fragment } from "react";
import { useTranslations } from "next-intl";
import { cmdClassifyToken } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { lineChips } from "../line-edit";
import type { PhoneOperator } from "./phone-operators";

/**
 * The line taken apart into its words, each one tappable to change it, with
 * the parts it can still take (pieces, a price) as dashed slots. On a phone
 * this is quicker than putting the caret inside the text.
 */
export function PhoneLineChips({
  query,
  complete,
  onEdit,
  onOperator,
}: {
  query: string;
  /** Offer the optional parts only once the line answers. */
  complete: boolean;
  /** Pull this token back into the input as the word being typed. */
  onEdit: (item: number, token: number) => void;
  onOperator: (op: PhoneOperator) => void;
}) {
  const t = useTranslations("command");
  // Read the whole line as finished words: nothing is being typed while the
  // keyboard is down.
  const { groups } = lineChips(`${query.trimEnd()} `);
  const last = groups[groups.length - 1];
  if (!last || last.tokens.length === 0) return null;
  const kinds = last.tokens.map(cmdClassifyToken);

  const chip =
    "inline-flex items-center h-9 px-2.5 cursor-pointer font-mono text-[13px] font-semibold rounded-none active:bg-[var(--surface-inset)] transition-colors whitespace-nowrap";

  return (
    <div
      role="group"
      aria-label={t("phone.lineChips")}
      data-line-chips=""
      className="flex flex-wrap items-center gap-1.5 px-4 pt-3"
    >
      {groups.map((group, gi) => (
        <Fragment key={group.item}>
          {gi > 0 && (
            <span className="font-mono text-[13px] text-muted px-0.5" aria-hidden="true">
              +
            </span>
          )}
          {group.tokens.map((token, ti) => (
            <button
              key={`${group.item}-${ti}-${token}`}
              type="button"
              onClick={() => {
                haptic("tap");
                onEdit(group.item, ti);
              }}
              aria-label={t("phone.editToken", { token })}
              className={chip}
              style={{
                border: "1px solid var(--border)",
                background: "var(--surface-raised)",
                color: "var(--foreground)",
              }}
            >
              {token}
            </button>
          ))}
        </Fragment>
      ))}
      {complete && !kinds.includes("qty") && (
        <button
          type="button"
          onClick={() => onOperator("x")}
          className={chip}
          style={{ border: "1px dashed var(--border-strong)", color: "var(--muted)" }}
        >
          {t("phone.addPieces")}
        </button>
      )}
      {complete && !kinds.includes("price") && (
        <button
          type="button"
          onClick={() => onOperator("@")}
          className={chip}
          style={{ border: "1px dashed var(--border-strong)", color: "var(--muted)" }}
        >
          {t("phone.addPrice")}
        </button>
      )}
      {complete && (
        <button
          type="button"
          data-phone-add-item=""
          onClick={() => onOperator("+")}
          className={chip}
          style={{ border: "1px dashed var(--border-strong)", color: "var(--muted)" }}
        >
          {t("phone.addItemSlot")}
        </button>
      )}
    </div>
  );
}
