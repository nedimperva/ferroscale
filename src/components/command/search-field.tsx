"use client";

/**
 * The app's one search input. Settings, Projects and Parts all grew their own
 * copy of this label/icon/input sandwich; they share this instead so the three
 * search boxes stay the same shape.
 */
export function SearchField({
  value,
  onChange,
  placeholder,
  ariaLabel,
  compact,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  /** The phone: a rounded field, 46px tall. */
  compact?: boolean;
  autoFocus?: boolean;
}) {
  return (
    <label
      className={`flex items-center w-full ${compact ? "gap-2.5 px-3.5" : "gap-2 px-2.5"}`}
      style={
        compact
          ? { height: 46, borderRadius: 17, background: "var(--surface-raised)" }
          : { height: 28, border: "1px solid var(--border)", background: "var(--background)" }
      }
    >
      <span className="flex text-muted flex-shrink-0" aria-hidden="true">
        <svg
          width={compact ? 18 : 13}
          height={compact ? 18 : 13}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        className={`flex-1 min-w-0 bg-transparent outline-none text-foreground placeholder:text-muted-faint ${compact ? "text-[16px]" : "text-[13px]"}`}
      />
    </label>
  );
}
