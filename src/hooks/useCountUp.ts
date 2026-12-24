"use client";

import { useEffect, useRef, useState } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}

/**
 * Announce that a value moved for reasons other than the user's own input
 * (a restored line, a share link, a tape recall) so an in-flight tween does
 * not animate between two unrelated totals. The next tween snaps instead.
 */
let externalChangeNonce = 0;
export function markExternalValueChange() {
  externalChangeNonce += 1;
}

/**
 * Tween a number toward `target` (easeOutCubic) so the hero metric counts up
 * when a query settles. `resetKey` snaps instead of tweening whenever the scale
 * changes (weight↔price, kg↔t) — a cross-unit tween would be nonsense. Honors
 * prefers-reduced-motion, and never animates the first paint (starts at target).
 */
export function useCountUp(
  target: number | null,
  resetKey: string,
  durationMs = 420,
): number | null {
  const reduce = usePrefersReducedMotion();
  const [value, setValue] = useState<number | null>(target);
  // The value currently on screen — the start point when a new target arrives
  // mid-tween, so interruptions continue from where the eye is.
  const currentRef = useRef<number>(target ?? 0);
  const keyRef = useRef<string>(resetKey);
  const nonceRef = useRef<number>(externalChangeNonce);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (target == null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(null);
      currentRef.current = 0;
      keyRef.current = resetKey;
      nonceRef.current = externalChangeNonce;
      return;
    }
    const keyChanged = keyRef.current !== resetKey;
    keyRef.current = resetKey;
    const externallyReplaced = nonceRef.current !== externalChangeNonce;
    nonceRef.current = externalChangeNonce;
    if (reduce || keyChanged || externallyReplaced || currentRef.current === target) {
      // Snap (no tween) across scale changes or when reduced motion is on.
      setValue(target);
      currentRef.current = target;
      return;
    }
    const from = currentRef.current;
    const start = performance.now();
    const step = (now: number) => {
      // A frame can carry a time from before this effect ran. Unclamped, the
      // easing would send the figure far below zero for that frame.
      const t = Math.min(1, Math.max(0, (now - start) / durationMs));
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = from + (target - from) * eased;
      currentRef.current = cur;
      setValue(cur);
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [target, resetKey, reduce, durationMs]);

  return value;
}
