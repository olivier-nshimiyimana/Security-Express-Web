import Link from "next/link";
import type { ReactNode } from "react";

/** Touch-friendly list row for phones; pair with a desktop table. */
export function ListCard({
  href,
  title,
  subtitle,
  meta,
  badge,
  actionLabel,
}: {
  href: string;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  actionLabel: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-sm)] transition active:bg-[var(--bg-muted)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold text-[var(--text)]">{title}</div>
          {subtitle ? (
            <div className="mt-0.5 text-[13px] text-[var(--text-muted)]">{subtitle}</div>
          ) : null}
          {meta ? <div className="mt-2 text-[12.5px] text-[var(--text-faint)]">{meta}</div> : null}
        </div>
        {badge ? <div className="shrink-0">{badge}</div> : null}
      </div>
      <div className="mt-3 text-[13px] font-semibold text-[var(--accent)]">{actionLabel} →</div>
    </Link>
  );
}

export function ListEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-8 text-center text-[14px] text-[var(--text-muted)]">
      {children}
    </div>
  );
}
