"use client";

import { useTranslations } from "next-intl";
import { fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { CommandFamily, CommandParseResult } from "@ferroscale/metal-core";
import { haptic } from "@/lib/haptics";
import { CommandGlyph } from "../command-glyph";
import { EXAMPLE_LINE } from "../command-constants";
import { formatCommandParseName } from "../command-copy";
import { SteelTile } from "../steel-bar";

/**
 * The answer card before there is a line: the readout at zero, one sentence on how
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
          fontSize: compact ? 26 : 56,
          letterSpacing: compact ? -1 : -2.2,
          fontWeight: 500,
          color: "var(--muted-faint)",
        }}
      >
        0.0
      </span>
      <span className="font-mono font-medium text-muted" style={{ fontSize: compact ? 14 : 20 }}>
        {fsWeightUnit()}
      </span>
    </span>
  );

  if (compact) {
    return (
      <div
        data-phone-empty=""
        className="fs-pal-card mx-3 px-4 py-2.5 flex items-center justify-between gap-3 flex-shrink-0"
      >
        <span className="text-[14px] text-muted min-w-0 truncate">{t("phone.emptyPrompt")}</span>
        {zero}
      </div>
    );
  }

  const exampleText = EXAMPLE_LINE.map((part) => part.token).join(" ");
  return (
    <div data-phone-empty="" className="fs-pal-card mx-3 px-5 pt-5 pb-4 flex-shrink-0">
      {zero}
      <p className="m-0 mt-3 text-[16px] leading-snug text-foreground-secondary max-w-[320px]">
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
        className="fs-pal-control mt-4 w-full flex items-center justify-between gap-3 min-h-[52px] px-4 border-0 cursor-pointer text-left active:opacity-85 transition-opacity"
        style={{ background: "var(--surface-inset)" }}
      >
        <span className="font-mono text-[16px] font-medium text-foreground truncate">
          {exampleText}
        </span>
        <span className="flex-shrink-0 text-[15px] font-semibold whitespace-nowrap" style={{ color: "var(--accent-text)" }}>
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
      <div className="flex items-center justify-between px-2 pb-1">
        <span className="text-[14px] font-medium text-muted">
          {t("phone.startWithShape")}
        </span>
        <button
          type="button"
          onClick={onAll}
          className="min-h-[36px] p-0 bg-transparent border-0 cursor-pointer text-[14px] font-medium text-foreground-secondary"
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
            className="flex flex-col items-center justify-center gap-1.5 h-[76px] cursor-pointer rounded-[20px] border-0 bg-[var(--surface-raised)] active:bg-[var(--surface-inset)] transition-colors"
          >
            <span className="flex text-foreground" aria-hidden="true">
              <CommandGlyph fam={shape.fam} alias={shape.alias} size={26} />
            </span>
            <span className="font-mono text-[14px] font-semibold text-foreground">{shape.label}</span>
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
    <section className="px-3 pt-4 pb-4">
      <div className="px-2 pb-2 text-[14px] font-medium text-muted">{t("phone.yourLines")}</div>
      <ul className="fs-pal-group m-0 p-0 list-none">
        {rows.map(({ q, rp }) => (
          <li key={q}>
            <button
              type="button"
              onClick={() => onLoad(q)}
              aria-label={t("phone.loadLine", { line: q })}
              className="fs-pal-row w-full flex items-center gap-3 min-h-[62px] px-3 bg-transparent border-0 text-left cursor-pointer text-foreground"
            >
              {rp.calc && <SteelTile input={rp.calc.input} size={42} />}
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-medium truncate">
                  {formatCommandParseName(t, rp) ?? rp.name ?? q}
                </span>
                <span className="block font-mono text-[14px] text-muted truncate">{q}</span>
              </span>
              <span className="font-mono text-[16px] font-medium whitespace-nowrap">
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
 * The answer card right after Add: what went on the tape, and the likely next lines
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
    "fs-pal-control inline-flex items-center h-11 px-4 border-0 cursor-pointer bg-[var(--surface-inset)] text-[15px] font-medium text-foreground active:opacity-85 transition-opacity whitespace-nowrap";
  return (
    <div
      data-phone-added=""
      role="status"
      className="fs-drop fs-pal-card mx-3 px-5 pt-4 pb-4 flex-shrink-0"
    >
      <div className="flex items-start gap-2.5">
        <span
          className="font-mono text-[18px] leading-none mt-0.5"
          style={{ color: "var(--accent)" }}
          aria-hidden="true"
        >
          ✓
        </span>
        <span className="text-[17px] font-semibold text-foreground leading-snug">
          {t("phone.onTheTape", { line: added.title })}
        </span>
      </div>
      <p className="m-0 mt-1.5 text-[14px] text-muted">{t("phone.nextLine")}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onSameAgain}
          className={chip}
        >
          {t("phone.sameAgain")}
        </button>
        {added.stem && added.stemName && (
          <button
            type="button"
            onClick={onOtherLength}
            className={chip}
          >
            {t("phone.otherLength", { name: added.stemName })}
          </button>
        )}
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className={`${chip} ml-auto`}
          >
            {t("common.undo")}
          </button>
        )}
      </div>
    </div>
  );
}
