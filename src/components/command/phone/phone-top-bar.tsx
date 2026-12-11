"use client";

import { useTranslations } from "next-intl";
import { fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { SyncAttention } from "@/lib/sync/types";
import { IconBtn } from "./phone-atoms";

export interface SessionSummary {
  count: number;
  kg: number;
  amount: number;
}

/**
 * The phone shell's header: the day, a pill with the tape's count and weight
 * (tapping it opens the full session), then Parts and Settings.
 */
export function PhoneTopBar({
  sessionSummary,
  onOpenLibrary,
  onOpenSettings,
  syncAttention,
  compact,
}: {
  sessionSummary: SessionSummary;
  onOpenLibrary: (tab: "session" | "saved" | "projects") => void;
  onOpenSettings: () => void;
  syncAttention: SyncAttention | null;
  /** Typing: a shorter title so the keyboard has room. */
  compact?: boolean;
}) {
  const t = useTranslations("command");
  const total =
    sessionSummary.count > 0 ? `${fsWeight(sessionSummary.kg)} ${fsWeightUnit()}` : null;

  return (
    <div className="flex items-center justify-between gap-2 pl-5 pr-2 pt-1 pb-1 flex-shrink-0">
      <span
        className="fs-title block truncate leading-none text-foreground min-w-0"
        style={{ fontSize: compact ? 22 : 30 }}
      >
        {t("phone.today")}
      </span>

      {/* The tape pill: how many lines today and what they weigh. A tap opens
          the whole session. Fixed height, so filling the tape never moves it. */}
      <button
        type="button"
        data-session-pill=""
        onClick={() => onOpenLibrary("session")}
        aria-label={
          total
            ? `${t("aria.openSession")} · ${t("phone.tapeTotal", { count: sessionSummary.count })} · ${total}`
            : t("aria.openSession")
        }
        className="ml-auto inline-flex items-center gap-2 h-9 px-2.5 flex-shrink-0 cursor-pointer bg-transparent text-foreground active:bg-[var(--surface-inset)] transition-colors"
        style={{ border: "1px solid var(--border)" }}
      >
        <span className="fs-track-label font-mono text-[10px] font-bold uppercase text-muted">
          {t("phone.tape")}
        </span>
        <span className="font-mono text-[12px] font-bold">{sessionSummary.count}</span>
        {total && (
          <span
            key={total}
            className="fs-pop font-mono text-[12px] font-bold whitespace-nowrap"
            style={{ color: "var(--accent-text)" }}
          >
            {total}
          </span>
        )}
      </button>

      <div className="flex items-center gap-1 flex-shrink-0">
        <IconBtn
          onClick={() => onOpenLibrary("saved")}
          ariaLabel={t("nav.parts")}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
          </svg>
        </IconBtn>

        <IconBtn
          onClick={onOpenSettings}
          ariaLabel={t("nav.settings")}
          alert={
            syncAttention === "reconnect"
              ? t("sync.attentionReconnect")
              : syncAttention === "passphrase"
                ? t("sync.attentionPassphrase")
                : null
          }
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </IconBtn>
      </div>
    </div>
  );
}
