"use client";

import type { ReactNode } from "react";

/**
 * The pieces lists and pages are made of: buttons, cards and figure tiles in
 * the soft shapes of the answer card, so a project or a customer reads like
 * the calculator it was opened from.
 */

const BUTTON =
  "fs-pal-control inline-flex flex-shrink-0 items-center justify-center gap-1.5 whitespace-nowrap border-0 cursor-pointer active:opacity-85 transition-opacity disabled:cursor-default disabled:opacity-40";

/** The one filled button on a screen. */
export const SOFT_PRIMARY = `${BUTTON} h-[46px] px-4 text-[15px] font-semibold bg-[var(--action)] text-[var(--action-contrast)]`;

/** Everything else that sits on a card. */
export const SOFT_QUIET = `${BUTTON} h-11 px-4 text-[15px] font-medium bg-[var(--surface-inset)] text-foreground`;

/** The same two for a mouse: 44px, on the desk's header or on a card. */
export const DESK_PRIMARY = `${BUTTON} h-11 px-5 text-[15px] font-semibold bg-[var(--action)] text-[var(--action-contrast)]`;
export const DESK_QUIET = `${BUTTON} h-11 px-4 text-[15px] font-medium bg-[var(--surface-inset)] text-foreground hover:bg-[var(--border)]`;
/** A quiet button standing on the ground instead of on a card. */
export const DESK_GROUND = `${BUTTON} h-11 px-4 text-[15px] font-medium bg-[var(--surface-raised)] text-foreground hover:bg-[var(--surface-inset)]`;

/** A row of filter pills that scrolls past both edges of the page. */
export const SOFT_PILL_ROW = "-mx-3 flex gap-1.5 overflow-x-auto px-3 [scrollbar-width:none]";

/** A titled card. */
export function SoftCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="fs-pal-group flex-shrink-0 px-4 pt-3.5 pb-4">
      <div className="flex min-h-[28px] items-center justify-between gap-3 pb-1.5">
        <h3 className="m-0 text-[17px] font-semibold text-foreground">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One figure on a card, named above it. */
export function SoftFigure({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1 rounded-2xl px-3 pt-2 pb-2.5" style={{ background: "var(--surface-inset)" }}>
      <div className="truncate text-[14px] text-muted">{label}</div>
      <div className="truncate font-mono text-[17px] font-semibold text-foreground">{value}</div>
    </div>
  );
}

/** When something is due, in a pill once it presses. */
export function DuePill({ text, tone }: { text: string; tone: "late" | "soon" | "none" }) {
  if (tone === "none") {
    return <span className="whitespace-nowrap text-[14px] text-muted">{text}</span>;
  }
  return (
    <span
      className="whitespace-nowrap rounded-[10px] px-2 py-0.5 text-[14px] font-semibold"
      style={
        tone === "late"
          ? { background: "var(--red-surface)", color: "var(--red-text)" }
          : { background: "var(--accent-surface)", color: "var(--accent-text)" }
      }
    >
      {text}
    </span>
  );
}
