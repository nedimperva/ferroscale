"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CommandToastState } from "./command-atoms";

/** The shell's one toast: a plain notice, or one carrying an action. */
export function useCommandToast() {
  const [toast, setToast] = useState<CommandToastState | null>(null);
  // Pending clear timers, so none can fire after the shell unmounts.
  const timers = useRef(new Set<number>());

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      pending.clear();
    };
  }, []);

  const showToast = useCallback(
    (msg: string) => {
      setToast({ text: msg });
      schedule(() => setToast(null), 1700);
    },
    [schedule],
  );

  /** Toast with an action button (Undo, Name it) — stays up longer. */
  const showActionToast = useCallback(
    (msg: string, action: { label: string; onAction: () => void }) => {
      const entry = { text: msg, ...action };
      setToast(entry);
      schedule(() => {
        // Only clear if this toast is still the visible one.
        setToast((current) => (current === entry ? null : current));
      }, 5000);
    },
    [schedule],
  );

  return { toast, showToast, showActionToast };
}
