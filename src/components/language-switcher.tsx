"use client";

import type { Locale } from "@/i18n/config";

export function LanguageSwitcher({
  locale,
  labels,
}: {
  locale: Locale;
  labels: { fr: string; en: string; label: string };
}) {
  return (
    <form
      action="/api/locale"
      method="post"
      className="inline-flex items-center rounded-[var(--radius)] border border-[var(--border)] bg-white p-0.5 shadow-[var(--shadow-sm)]"
      aria-label={labels.label}
    >
      {(["fr", "en"] as const).map((code) => (
        <button
          key={code}
          type="submit"
          name="locale"
          value={code}
          className={`min-h-9 rounded-[8px] px-3 py-1.5 text-[12px] font-semibold transition ${
            locale === code
              ? "bg-[var(--accent)] text-white"
              : "text-[var(--text-muted)] hover:text-[var(--text)]"
          }`}
        >
          {labels[code]}
        </button>
      ))}
    </form>
  );
}
