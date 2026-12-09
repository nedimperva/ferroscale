"use client";

import { useEffect, useState } from "react";

export interface VisualViewportState {
  /** Live visual viewport height in px, or null when falling back to CSS inset-0. */
  height: number | null;
  /** Top offset reported by iOS Safari while the keyboard shifts the visual viewport. */
  offsetTop: number;
  /** True when the OS software keyboard appears to have shrunk the visual viewport. */
  keyboardOpen: boolean;
}

const KEYBOARD_THRESHOLD_PX = 120;

/**
 * Tracks `window.visualViewport` on phones so the bottom-docked command bar
 * rides flush on top of the native iOS/Android keyboard instead of sliding
 * underneath it or leaving a gap.
 */
export function useVisualViewport(enabled: boolean): VisualViewportState {
  const [state, setState] = useState<VisualViewportState>({
    height: null,
    offsetTop: 0,
    keyboardOpen: false,
  });

  useEffect(() => {
    if (!enabled) return;
    const vv = window.visualViewport;
    if (!vv) return;

    const update = () => {
      const height = Math.round(vv.height);
      const offsetTop = Math.max(0, Math.round(vv.offsetTop));
      const shrunk = window.innerHeight - vv.height > KEYBOARD_THRESHOLD_PX;
      setState((prev) =>
        prev.height === height && prev.offsetTop === offsetTop && prev.keyboardOpen === shrunk
          ? prev
          : { height, offsetTop, keyboardOpen: shrunk },
      );
    };

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [enabled]);

  if (!enabled) {
    return { height: null, offsetTop: 0, keyboardOpen: false };
  }
  return state;
}
