// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { isKeyboardOpen, pinnedHeight, useVisualViewport } from "./use-visual-viewport";

class FakeViewport extends EventTarget {
  width = 390;
  height = 844;
  offsetTop = 0;
  scale = 1;
  set(next: Partial<Pick<FakeViewport, "width" | "height" | "offsetTop" | "scale">>) {
    Object.assign(this, next);
    this.dispatchEvent(new Event("resize"));
  }
}

function setWindow(key: "innerHeight" | "visualViewport", value: unknown) {
  Object.defineProperty(window, key, { value, writable: true, configurable: true });
}

describe("isKeyboardOpen", () => {
  it("sees the keyboard in Safari, where innerHeight stays tall", () => {
    expect(isKeyboardOpen(435, 844, 844)).toBe(true);
  });

  it("sees the keyboard in a Home Screen app, where innerHeight shrinks with it", () => {
    expect(isKeyboardOpen(435, 435, 844)).toBe(true);
  });

  it("does not take a short leftover gap for a keyboard", () => {
    // iOS can leave the viewport ~24px short after the keyboard closes.
    expect(isKeyboardOpen(820, 844, 844)).toBe(false);
  });
});

describe("pinnedHeight", () => {
  it("pins the shell to the visible height in a browser tab", () => {
    expect(pinnedHeight(781.6, false, false)).toBe(782);
  });

  it("leaves a Home Screen app to fill the page, which can grow after launch", () => {
    expect(pinnedHeight(812, false, true)).toBeNull();
  });

  it("pins a Home Screen app above the keyboard", () => {
    expect(pinnedHeight(435, true, true)).toBe(435);
  });
});

describe("useVisualViewport", () => {
  const original = { innerHeight: window.innerHeight, visualViewport: window.visualViewport };
  afterEach(() => {
    setWindow("innerHeight", original.innerHeight);
    setWindow("visualViewport", original.visualViewport);
  });

  it("reports the keyboard when innerHeight shrinks together with the viewport", () => {
    const vv = new FakeViewport();
    setWindow("visualViewport", vv);
    setWindow("innerHeight", 844);

    const { result } = renderHook(() => useVisualViewport(true));
    expect(result.current).toEqual({ height: 844, offsetTop: 0, keyboardOpen: false });

    act(() => {
      setWindow("innerHeight", 435);
      vv.set({ height: 435 });
    });
    expect(result.current).toEqual({ height: 435, offsetTop: 0, keyboardOpen: true });

    act(() => {
      setWindow("innerHeight", 844);
      vv.set({ height: 844 });
    });
    expect(result.current.keyboardOpen).toBe(false);
  });

  it("measures again after the phone turns", () => {
    const vv = new FakeViewport();
    setWindow("visualViewport", vv);
    setWindow("innerHeight", 844);
    const { result } = renderHook(() => useVisualViewport(true));

    act(() => {
      setWindow("innerHeight", 390);
      vv.set({ width: 844, height: 390 });
    });
    expect(result.current.keyboardOpen).toBe(false);
  });

  it("does not take pinch zoom for a keyboard baseline", () => {
    const vv = new FakeViewport();
    setWindow("visualViewport", vv);
    setWindow("innerHeight", 844);
    const { result } = renderHook(() => useVisualViewport(true));

    act(() => vv.set({ height: 422, scale: 2 }));
    act(() => vv.set({ height: 844, scale: 1 }));
    expect(result.current.keyboardOpen).toBe(false);
  });
});
