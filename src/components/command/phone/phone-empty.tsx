"use client";

import { useTranslations } from "next-intl";
import { fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandFamily, CommandParseResult } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { CommandGlyph } from "../command-glyph";
import { EXAMPLE_LINE } from "../command-constants";
import { formatCommandParseName } from "../command-copy";

/**
 * The slab before there is a line: the readout at zero, one sentence on how
 * the app works, and the example line ready to try. The same place the answer
 * will appear, so the first tap teaches where to look.
 */
export function PhoneEmptyDisplay({
  compact,
  onTry,
}: {
  compact: boolean;
  onTry: () => void;
}) {
  const t = useTranslations("command");
  const zero = (
    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span
        className="font-mono leading-none fs-display-num"
        style={{
          fontSize: compact ? 26 : 52,
          letterSpacing: compact ? -1 : -2.2,
          fontWeight: 500,
          color: "var(--muted-faint)",
        }}
      >
        0.0
      </span>
      <span className="font-mono font-bold text-muted" style={{ fontSize: compact ? 12 : 17 }}>
        {fsWeightUnit()}
      </span>
    </span>
  );

  if (compact) {
    return (
      <div
        data-phone-empty=""
        className="dark fs-display mx-3 px-3.5 py-2.5 flex items-center justify-between gap-3 flex-shrink-0"
      >
        <span className="text-[12px] text-muted min-w-0 truncate">{t("phone.emptyPrompt")}</span>
        {zero}
      </div>
    );
  }

  const exampleText = EXAMPLE_LINE.map((part) => part.token).join(" ");
  return (
    <div data-phone-empty="" className="dark fs-display mx-3 px-4 pt-4 pb-3.5 flex-shrink-0">
      {zero}
      <p className="m-0 mt-3 text-[14px] leading-snug text-foreground-secondary max-w-[300px]">
        {t("phone.emptyPrompt")}
      </p>
      <button
        type="button"
        data-testid="example-line"
        onClick={() => {
          haptic("tap");
          onTry();
        }}
        aria-label={t("anatomy.aria", { line: exampleText })}
        className="mt-3 w-full flex items-center justify-between gap-3 min-h-[48px] px-3 cursor-pointer bg-transparent text-left active:bg-[var(--surface-inset)] transition-colors"
        style={{ border: "1px dashed var(--border-strong)" }}
      >
        <span className="font-mono text-[14px] font-medium truncate" style={{ color: "var(--blueprint)" }}>
          {exampleText}
        </span>
        <span className="flex-shrink-0 text-[13px] font-bold text-foreground whitespace-nowrap">
          {t("phone.tryIt")} <span aria-hidden="true">→</span>
        </span>
      </button>
    </div>
  );
}

const SHAPES: { alias: string; label: string; fam: CommandFamily }[] = [
  { alias: "hea", label: "HEA", fam: "beam" },
  { alias: "ipe", label: "IPE", fam: "beam" },
  { alias: "upn", label: "UPN", fam: "beam" },
  { alias: "l", label: "L", fam: "angle" },
  { alias: "shs", label: "SHS", fam: "shs" },
  { alias: "rhs", label: "RHS", fam: "rhs" },
  { alias: "chs", label: "CHS", fam: "chs" },
  { alias: "flt", label: "FLT", fam: "flat" },
];

/**
 * The eight shapes most lines start with, drawn, four to a row. Anything else
 * is one tap away in the full list the input offers while typing.
 */
export function PhoneShapeGrid({
  onPick,
  onAll,
}: {
  onPick: (alias: string) => void;
  onAll: () => void;
}) {
  const t = useTranslations("command");
  return (
    <section data-testid="profile-discovery" className="px-3 pt-4">
      <div className="flex items-baseline justify-between px-1 pb-2">
        <span className="fs-track-label text-[10px] font-bold uppercase text-muted">
          {t("phone.startWithShape")}
        </span>
        <button
          type="button"
          onClick={onAll}
          className="min-h-[32px] p-0 bg-transparent border-0 cursor-pointer text-[12px] font-semibold text-foreground-secondary"
        >
          {t("phone.allShapes")} <span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {SHAPES.map((shape) => (
          <button
            key={shape.alias}
            type="button"
            onClick={() => {
              haptic("tap");
              onPick(shape.alias);
            }}
            className="flex flex-col items-center justify-center gap-1.5 h-[68px] cursor-pointer rounded-none bg-[var(--surface-raised)] active:bg-[var(--surface-inset)] transition-colors"
            style={{ border: "1px solid var(--border)" }}
          >
            <span className="flex" style={{ color: "var(--accent)" }} aria-hidden="true">
              <CommandGlyph fam={shape.fam} alias={shape.alias} size={24} />
            </span>
            <span className="font-mono text-[12px] font-bold text-foreground">{shape.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** A few recent lines from earlier days, one tap from coming back. */
export function PhoneRecentLines({
  rows,
  onLoad,
}: {
  rows: { q: string; rp: CommandParseResult }[];
  onLoad: (q: string) => void;
}) {
  const t = useTranslations("command");
  if (rows.length === 0) return null;
  return (
    <section className="px-5 pt-5 pb-4">
      <div className="fs-track-label pb-1.5 text-[10px] font-bold uppercase text-muted">
        {t("phone.yourLines")}
      </div>
      <ul className="m-0 p-0 list-none">
        {rows.map(({ q, rp }) => (
          <li key={q} style={{ borderTop: "1px solid var(--border-faint)" }}>
            <button
              type="button"
              onClick={() => onLoad(q)}
              aria-label={t("phone.loadLine", { line: q })}
              className="w-full flex items-center justify-between gap-3 min-h-[48px] p-0 bg-transparent border-0 text-left cursor-pointer text-foreground active:bg-[var(--surface-inset)] transition-colors"
            >
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold truncate">
                  {formatCommandParseName(t, rp) ?? rp.name ?? q}
                </span>
                <span className="block font-mono text-[11px] text-muted truncate mt-0.5">{q}</span>
              </span>
              <span className="font-mono text-[13px] font-bold whitespace-nowrap">
                {fsWeight(rp.totalKg ?? 0)} {fsWeightUnit()}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface LastAdded {
  /** The line as it was typed. */
  query: string;
  /** What to call it: "HEA 120 · 6 m × 2", or the item count of an assembly. */
  title: string;
  /** History entries this add created, which Undo may take off again. */
  created: string[];
  /** Profile and size of a one-item line, for "same section, other length". */
  stem: string | null;
  stemName: string | null;
}

/**
 * The slab right after Add: what went on the tape, and the likely next lines
 * as one-tap starts. The input is already empty, so the same line can't be
 * added twice by a second tap.
 */
export function PhoneAddedDisplay({
  added,
  onSameAgain,
  onOtherLength,
  onUndo,
}: {
  added: LastAdded;
  onSameAgain: () => void;
  onOtherLength: () => void;
  onUndo: (() => void) | null;
}) {
  const t = useTranslations("command");
  const chip =
    "inline-flex items-center h-10 px-3 cursor-pointer bg-transparent text-[13px] font-semibold text-foreground active:bg-[var(--surface-inset)] transition-colors whitespace-nowrap";
  return (
    <div
      data-phone-added=""
      role="status"
      className="fs-drop dark fs-display mx-3 px-4 pt-3.5 pb-3.5 flex-shrink-0"
    >
      <div className="flex items-start gap-2.5">
        <span
          className="font-mono text-[18px] leading-none mt-0.5"
          style={{ color: "var(--accent)" }}
          aria-hidden="true"
        >
          ✓
        </span>
        <span className="text-[16px] font-semibold text-foreground leading-snug">
          {t("phone.onTheTape", { line: added.title })}
        </span>
      </div>
      <p className="m-0 mt-2 text-[12px] text-muted">{t("phone.nextLine")}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSameAgain}
          className={chip}
          style={{ border: "1px solid var(--border-strong)" }}
        >
          {t("phone.sameAgain")}
        </button>
        {added.stem && added.stemName && (
          <button
            type="button"
            onClick={onOtherLength}
            className={chip}
            style={{ border: "1px solid var(--border-strong)" }}
          >
            {t("phone.otherLength", { name: added.stemName })}
          </button>
        )}
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className={`${chip} ml-auto text-muted`}
            style={{ border: "1px solid transparent" }}
          >
            {t("common.undo")}
          </button>
        )}
      </div>
    </div>
  );
}
