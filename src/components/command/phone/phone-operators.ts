import { cmdAppendLineItem } from "@ferroscale/metal-core";

export type PhoneOperator = "x" | "m" | "@" | "+";

/**
 * Pinned on the accessory row: only the operators the letter keyboard lacks.
 * `x` and `m` are letters already, so pinning them only took room from the
 * chips.
 */
export const PHONE_OPERATORS: readonly PhoneOperator[] = ["+", "@"];

/**
 * Inserts one of the four pinned metal-command operators into the raw query
 * string without forcing the user to switch the native OS keyboard to its
 * symbols layer.
 */
export function insertPhoneOperator(query: string, op: PhoneOperator): string {
  if (op === "+") {
    const trimmed = query.trimEnd();
    if (!trimmed) return "";
    if (trimmed.endsWith("+")) return `${trimmed} `;
    return cmdAppendLineItem(query);
  }

  if (op === "m") {
    const trimmed = query.trimEnd();
    if (!trimmed) return "";
    // Attach directly after a bare number (`6` → `6m `), avoiding double `m`.
    if (/\d$/.test(trimmed)) {
      return `${trimmed}m `;
    }
    if (/(?:mm|cm|m)$/i.test(trimmed)) {
      return `${trimmed} `;
    }
    return `${trimmed} m `;
  }

  // `x` (quantity) and `@` (inline price override) start a new token.
  const base = query.trimEnd();
  if (!base) return op;
  // Avoid duplicating an operator that is already waiting at the end.
  if (base.endsWith(op)) return base;
  return `${base} ${op}`;
}
