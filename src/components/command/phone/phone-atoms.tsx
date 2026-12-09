"use client";

import { AlertDot } from "../desktop/desk-rail";

export function IconBtn({
  children,
  onClick,
  ariaLabel,
  alert,
}: {
  children: React.ReactNode;
  onClick: () => void;
  ariaLabel: string;
  /** Something behind this button needs the user — read aloud and dotted. */
  alert?: string | null;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={alert ? `${ariaLabel}, ${alert}` : ariaLabel}
      title={alert ?? undefined}
      className="relative w-[44px] h-[44px] rounded-button border border-transparent bg-transparent hover:bg-[var(--surface-raised)] active:bg-[var(--surface-inset)] flex items-center justify-center cursor-pointer text-foreground-secondary hover:text-foreground transition-colors"
    >
      {children}
      {alert && <AlertDot />}
    </button>
  );
}

export function Chev() {
  return (
    <svg
      width="7"
      height="12"
      viewBox="0 0 7 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 1l4.5 5L1 11" />
    </svg>
  );
}
