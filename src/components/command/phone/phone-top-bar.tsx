"use client";

import { useTranslations } from "next-intl";
import { fsMoney, fsWeight, fsWeightUnit } from "@ferroscale/metal-core";
import type { SyncAttention } from "@/lib/sync/types";
import { IconBtn } from "./phone-atoms";

export interface SessionSummary {
  count: number;
  kg: number;
  amount: number;
}

/**
 * The phone shell's minimal header: brand mark, title, live Tape pill
 * (replaces the separate 32px SessionRibbon and History icon), Parts/Library
 * and Settings.
 */
export function PhoneTopBar({
  sessionSummary,
  isWeight,
  sym,
  onOpenLibrary,
  onOpenSettings,
  syncAttention,
}: {
  sessionSummary: SessionSummary;
  isWeight: boolean;
  sym: string;
  onOpenLibrary: (tab: "session" | "saved" | "projects") => void;
  onOpenSettings: () => void;
  syncAttention: SyncAttention | null;
}) {
  const t = useTranslations("command");
  const totalText =
    sessionSummary.count > 0
      ? isWeight
        ? `${fsWeight(sessionSummary.kg)} ${fsWeightUnit()}`
        : `${sym}${fsMoney(sessionSummary.amount)}`
      : null;

  return (
    <div
      className="flex items-center justify-between gap-2 px-4 pt-1 pb-2 flex-shrink-0"
      style={{
        background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <div
          className="w-5 h-5 rounded-none flex items-center justify-center flex-shrink-0"
          style={{ background: "var(--accent)" }}
        >
          <span
            className="w-2 h-2"
            style={{ background: "var(--accent-contrast)" }}
          />
        </div>
        <h1 className="text-[16px] font-extrabold tracking-tight truncate">
          FerroScale
        </h1>
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        {/* Merged session tape pill — quiet when empty, crisp bordered readout when filled. */}
        <button
          type="button"
          data-session-pill=""
          onClick={() => onOpenLibrary("session")}
          aria-label={t("aria.openSession")}
          className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-none cursor-pointer max-w-[168px] overflow-hidden active:bg-[var(--surface-inset)] transition-colors"
          style={{
            border:
              sessionSummary.count > 0
                ? "1px solid var(--border)"
                : "1px solid var(--border-faint)",
            background: sessionSummary.count > 0 ? "var(--surface-raised)" : "transparent",
            color: "var(--foreground)",
          }}
        >
          <span
            className="font-mono text-[10px] font-bold uppercase tracking-[0.9px] whitespace-nowrap flex-shrink-0"
            style={{ color: "var(--muted)" }}
          >
            {t("phone.tape")}
          </span>
          {totalText && (
            <span className="font-mono text-[12px] font-bold whitespace-nowrap truncate">
              {totalText}
            </span>
          )}
          {sessionSummary.count > 0 && (
            <span
              className="font-mono text-[10px] font-bold whitespace-nowrap flex-shrink-0"
              style={{ color: "var(--accent-text)" }}
            >
              ({sessionSummary.count})
            </span>
          )}
        </button>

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
