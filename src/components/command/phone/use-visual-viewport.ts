"use client";

import { useEffect, useState } from "react";

export interface VisualViewportState {
  /** Height to pin the shell to in px, or null to leave it to CSS inset-0. */
  height: number | null;
  /** Top offset reported by iOS Safari while the keyboard shifts the visual viewport. */
  offsetTop: number;
  /** True when the OS software keyboard appears to have shrunk the visual viewport. */
  keyboardOpen: boolean;
}

export const KEYBOARD_THRESHOLD_PX = 120;

/**
 * Whether the software keyboard is up.
 *
 * Comparing the visual viewport with `window.innerHeight` alone is not enough:
 * in an app opened from the iPhone Home Screen, iOS shrinks `innerHeight`
 * together with the visual viewport when the keyboard opens, so the two stay
 * equal and the keyboard was never seen. The tallest visual viewport seen at
 * this width is a baseline the keyboard cannot move.
 */
export function isKeyboardOpen(
  vvHeight: number,
  innerHeight: number,
  baseline: number,
  threshold = KEYBOARD_THRESHOLD_PX,
): boolean {
  return innerHeight - vvHeight > threshold || baseline - vvHeight > threshold;
}

/**
 * The height the shell is pinned to.
 *
 * An app opened from the iPhone Home Screen can start one status bar short
 * (WebKit bug 301108) and grow to the full screen a moment later. A height
 * measured at launch would hold it at the short size and leave an empty band
 * under the command bar, so there the shell follows the page by itself and is
 * pinned only while the keyboard is up.
 */
export function pinnedHeight(vvHeight: number, keyboardOpen: boolean, homeScreenApp: boolean): number | null {
  return homeScreenApp && !keyboardOpen ? null : Math.round(vvHeight);
}

/** Opened from the Home Screen rather than in a browser tab. */
function isHomeScreenApp(): boolean {
  return (
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
    (window.matchMedia?.("(display-mode: standalone)").matches ?? false)
  );
}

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

    // The tallest viewport per width: turning the phone changes the width,
    // and with it the height the keyboard is measured against.
    let baselineWidth = Math.round(vv.width);
    let baseline = vv.height;
    const homeScreenApp = isHomeScreenApp();

    const update = () => {
      const width = Math.round(vv.width);
      if (width !== baselineWidth) {
        baselineWidth = width;
        baseline = vv.height;
      }
      // Pinch zoom shrinks the visual viewport too; that is not a keyboard.
      if (vv.scale <= 1.01) baseline = Math.max(baseline, vv.height);

      const offsetTop = Math.max(0, Math.round(vv.offsetTop));
      const shrunk = isKeyboardOpen(vv.height, window.innerHeight, baseline);
      const height = pinnedHeight(vv.height, shrunk, homeScreenApp);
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
