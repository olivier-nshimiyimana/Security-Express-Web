export function PageSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-3 pb-10 pt-6 sm:px-4 sm:pt-8">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="h-8 w-48 rounded-lg bg-[var(--bg-muted)]" />
          <div className="h-4 w-72 max-w-full rounded bg-[var(--bg-muted)]" />
        </div>
        <div className="h-9 w-36 rounded-[var(--radius)] bg-[var(--bg-muted)]" />
      </div>
      <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-white">
        <div className="h-10 border-b border-[var(--border)] bg-[var(--bg-muted)]" />
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="flex gap-4 border-b border-[var(--border)] px-4 py-4 last:border-b-0"
          >
            <div className="h-4 flex-1 rounded bg-[var(--bg-muted)]" />
            <div className="hidden h-4 w-28 rounded bg-[var(--bg-muted)] sm:block" />
            <div className="h-4 w-16 rounded bg-[var(--bg-muted)]" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-3 pb-10 pt-6 sm:px-4 sm:pt-8">
      <div className="mb-7 h-8 w-56 rounded-lg bg-[var(--bg-muted)]" />
      <div className="max-w-xl space-y-4 rounded-[var(--radius)] border border-[var(--border)] bg-white p-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 w-24 rounded bg-[var(--bg-muted)]" />
            <div className="h-10 w-full rounded-[var(--radius)] bg-[var(--bg-muted)]" />
          </div>
        ))}
        <div className="h-10 w-32 rounded-[var(--radius)] bg-[var(--bg-muted)]" />
      </div>
    </div>
  );
}
