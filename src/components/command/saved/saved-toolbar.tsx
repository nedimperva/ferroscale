"use client";

import { useTranslations } from "next-intl";
import type { SavedSort } from "@/lib/saved/query";

export type SavedDensity = "grid" | "table";

export interface SavedToolbarState {
  search: string;
  sort: SavedSort;
  tags: string[];
}

/** Bulk action bar shown while entries are selected. */
export function SavedBulkBar({
  count,
  onCompare,
  onDelete,
  onClear,
}: {
  count: number;
  onCompare: () => void;
  onDelete: () => void;
  onClear: () => void;
}) {
  const t = useTranslations("command");
  const btn = "h-10 cursor-pointer rounded-[14px] border-0 px-4 text-[15px] font-medium whitespace-nowrap";
  return (
    <div
      className="flex flex-shrink-0 flex-wrap items-center gap-2 rounded-[20px] p-2.5 pl-4"
      style={{ background: "var(--accent-surface)" }}
    >
      <span className="text-[15px] font-semibold" style={{ color: "var(--accent-text)" }}>
        {t("saved.selectedCount", { count })}
      </span>
      <span className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onCompare}
          className={btn}
          style={{ background: "var(--surface-raised)", color: "var(--foreground)" }}
        >
          {t("common.compare")}
        </button>
        <button
          type="button"
          onClick={onDelete}
          className={btn}
          style={{ background: "var(--red-surface)", color: "var(--red-text)" }}
        >
          {t("common.delete")}
        </button>
        <button
          type="button"
          onClick={onClear}
          className={`${btn} bg-transparent`}
          style={{ color: "var(--foreground-secondary)" }}
        >
          {t("common.cancel")}
        </button>
      </span>
    </div>
  );
}
