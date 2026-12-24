"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

/**
 * The "···" overflow menu. Projects and Parts both grew rows with more actions
 * than fit as icons; this is the one dropdown they share, so a destructive
 * action looks the same wherever it appears.
 *
 * The panel is portalled to <body> and positioned in viewport coordinates.
 * Rendering it inside the row put it inside the table's `overflow: hidden`
 * rounding, which clipped it away entirely whenever the list was shorter than
 * the menu — the shorter the list, the less of the menu you could see.
 *
 * It closes on outside pointer-down, on Escape, and after any item runs — a
 * menu still open behind a toast is a menu you have to dismiss twice.
 */

export interface RowMenuItem {
  id: string;
  label: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}

const MENU_WIDTH = 196;
const VIEWPORT_MARGIN = 8;
/** 9px padding above and below a 13px line, plus the panel's own border. */
const ITEM_HEIGHT = 35;
/** The phone's menu: wider, and every row a full thumb target. */
const SOFT_MENU_WIDTH = 240;
const SOFT_ITEM_HEIGHT = 46;

export function RowMenu({
  items,
  ariaLabel,
  align = "end",
  size = 30,
  soft = false,
  bare = false,
}: {
  items: RowMenuItem[];
  ariaLabel?: string;
  align?: "start" | "end";
  size?: number;
  /** The phone's menu: borderless round trigger, rounded panel, taller rows. */
  soft?: boolean;
  /** With `soft`: no fill behind the dots, for a menu inside a list row. */
  bare?: boolean;
}) {
  const t = useTranslations("command");
  const menuWidth = soft ? SOFT_MENU_WIDTH : MENU_WIDTH;
  const itemHeight = soft ? SOFT_ITEM_HEIGHT : ITEM_HEIGHT;
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  /**
   * Where the panel goes, from the trigger's rect and the height the item
   * count implies. Measuring the rendered panel instead would mean painting it
   * once in the wrong place — the flicker is more visible than the pixel or
   * two the estimate can be out by.
   *
   * It sits below the trigger, and flips above when it would run off-screen.
   * Null when the trigger is not on screen at all, which is the one case where
   * there is nothing sensible to anchor to.
   */
  const placement = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    if (rect.bottom < 0 || rect.top > window.innerHeight) return null;
    const height = items.length * itemHeight + (soft ? 12 : 2);
    const below = rect.bottom + 5;
    const flip = below + height > window.innerHeight - VIEWPORT_MARGIN;
    const rawLeft = align === "end" ? rect.right - menuWidth : rect.left;
    return {
      top: flip ? Math.max(VIEWPORT_MARGIN, rect.top - 5 - height) : below,
      left: Math.min(
        Math.max(VIEWPORT_MARGIN, rawLeft),
        window.innerWidth - menuWidth - VIEWPORT_MARGIN,
      ),
    };
  }, [align, items.length, itemHeight, menuWidth, soft]);

  const toggle = useCallback(() => {
    setOpen((wasOpen) => {
      if (wasOpen) return false;
      const next = placement();
      if (!next) return false;
      setPosition(next);
      return true;
    });
  }, [placement]);

  useEffect(() => {
    if (!open) return;
    // Move focus into the menu on open, like a native context menu — arrow
    // keys and Enter then work without reaching for the mouse again.
    panelRef.current
      ?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')
      ?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const moveFocus = (step: 1 | -1 | "first" | "last") => {
      const focusable = Array.from(
        panelRef.current?.querySelectorAll<HTMLButtonElement>(
          '[role="menuitem"]:not(:disabled)',
        ) ?? [],
      );
      if (focusable.length === 0) return;
      const current = focusable.indexOf(document.activeElement as HTMLButtonElement);
      const next =
        step === "first"
          ? 0
          : step === "last"
            ? focusable.length - 1
            : (current + step + focusable.length) % focusable.length;
      focusable[next]?.focus();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case "Escape":
          setOpen(false);
          triggerRef.current?.focus();
          break;
        case "ArrowDown":
          event.preventDefault();
          moveFocus(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          moveFocus(-1);
          break;
        case "Home":
          event.preventDefault();
          moveFocus("first");
          break;
        case "End":
          event.preventDefault();
          moveFocus("last");
          break;
      }
    };
    /**
     * A portalled panel does not travel with its row, so it has to be put back
     * where the trigger now is. This used to close instead, which sounds
     * cheaper until you open the menu while a scroll is still settling — a tap
     * near the bottom of a sheet on a phone does exactly that — and the menu
     * vanishes the moment it appears. It only closes when the trigger has
     * actually left the screen.
     */
    const onReflow = () => {
      const next = placement();
      if (next) setPosition(next);
      else setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onReflow, true);
    window.addEventListener("resize", onReflow);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onReflow, true);
      window.removeEventListener("resize", onReflow);
    };
  }, [open, placement]);

  const panel = open && position && typeof document !== "undefined" && (
    createPortal(
      <div
        ref={panelRef}
        role="menu"
        // Portalled to <body>, outside the shell's palette: without the class
        // the menu came out in the warm paper of the rest of the site.
        className="fs-palette text-foreground fixed z-[60] rounded-none overflow-hidden"
        style={{
          borderRadius: soft ? 20 : 0,
          top: position.top,
          left: position.left,
          width: menuWidth,
          padding: soft ? 5 : 0,
          border: "1px solid var(--border-faint)",
          background: soft ? "var(--surface-raised)" : "var(--surface)",
          boxShadow: soft ? "0 16px 44px rgba(0,0,0,0.3)" : "0 10px 30px rgba(0,0,0,0.16)",
        }}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onClick={() => {
              setOpen(false);
              item.onSelect();
            }}
            className={`flex w-full items-center text-left whitespace-nowrap ${
              soft ? "text-[16px] font-medium" : "text-[13px] font-semibold"
            }`}
            style={{
              height: soft ? SOFT_ITEM_HEIGHT : undefined,
              padding: soft ? "0 13px" : "9px 14px",
              borderRadius: soft ? 15 : 0,
              background: "transparent",
              color: item.danger ? "var(--red-text)" : "var(--foreground)",
              cursor: item.disabled ? "default" : "pointer",
              opacity: item.disabled ? 0.4 : 1,
            }}
          >
            {item.label}
          </button>
        ))}
      </div>,
      document.body,
    )
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel ?? t("common.more")}
        className="flex items-center justify-center rounded-none cursor-pointer flex-shrink-0"
        style={{
          width: size,
          height: size,
          borderRadius: soft ? 16 : 0,
          border: soft ? 0 : size >= 40 ? "1px solid var(--border)" : "1px solid var(--border-faint)",
          background: soft
            ? open
              ? "var(--border)"
              : bare
                ? "transparent"
                : "var(--surface-inset)"
            : open
              ? "var(--surface-inset)"
              : "var(--surface)",
          color: soft ? (bare ? "var(--muted)" : "var(--foreground)") : size >= 40 ? "var(--foreground-secondary)" : "var(--muted)",
        }}
      >
        <svg width={soft ? 19 : 15} height={soft ? 19 : 15} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="1.7" />
          <circle cx="12" cy="12" r="1.7" />
          <circle cx="19" cy="12" r="1.7" />
        </svg>
      </button>
      {panel}
    </>
  );
}
