import Link from "next/link";
import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  title,
  hint,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  hint?: string;
}) {
  return (
    <section
      className={`min-w-0 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)] ${className}`}
    >
      {title ? (
        <div className="border-b border-[var(--border)] px-4 py-3.5 sm:px-5">
          <h2 className="text-[15px] font-semibold text-[var(--text)]">{title}</h2>
          {hint ? <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">{hint}</p> : null}
        </div>
      ) : null}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = "secondary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}) {
  const styles =
    variant === "primary"
      ? "bg-[var(--accent)] text-white border-transparent shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
      : variant === "danger"
        ? "bg-white text-[var(--accent)] border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
        : variant === "ghost"
          ? "bg-transparent text-[var(--text-muted)] border-transparent hover:bg-[var(--bg-muted)] hover:text-[var(--text)]"
          : "bg-white text-[var(--text)] border-[var(--border)] shadow-[var(--shadow-sm)] hover:border-[var(--border-strong)]";
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius)] border px-3.5 py-2.5 text-[13.5px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0 sm:py-2 ${styles} ${props.className ?? ""}`}
    >
      {children}
    </button>
  );
}

export function Input({ className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  // Same shell metrics as PasswordInput so username/password look identical.
  return (
    <div
      className={`flex min-h-11 w-full max-w-full min-w-0 items-stretch overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-white shadow-[inset_0_1px_2px_rgba(21,32,51,0.03)] transition focus-within:border-[var(--focus)] focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)] hover:border-[var(--border-strong)] has-[:disabled]:bg-[var(--bg-muted)] ${className}`}
    >
      <input
        {...props}
        className="min-w-0 flex-1 border-0 bg-transparent px-3.5 py-2.5 text-[16px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)] disabled:bg-transparent sm:text-[14px]"
      />
    </div>
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-[var(--radius)] border border-[var(--border)] bg-white px-3.5 py-2.5 text-[16px] text-[var(--text)] shadow-[inset_0_1px_2px_rgba(21,32,51,0.03)] transition placeholder:text-[var(--text-faint)] hover:border-[var(--border-strong)] focus:border-[var(--focus)] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.15)] focus:outline-none sm:text-[14px] ${props.className ?? ""}`}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`se-select ${props.className ?? ""}`} />;
}

export function Label({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-[12.5px] font-semibold tracking-[0.01em] text-[var(--text-muted)]">
      {children}
    </label>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-4 min-w-0">
      <Label>{label}</Label>
      {children}
      {hint ? (
        <p className="mt-1.5 break-words text-[12px] text-[var(--text-faint)]">{hint}</p>
      ) : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "ok" | "warn" | "neutral" | "accent";
}) {
  const color =
    tone === "ok"
      ? "bg-[var(--ok-soft)] text-[var(--ok)]"
      : tone === "warn"
        ? "bg-[var(--warn-soft)] text-[var(--warn)]"
        : tone === "accent"
          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
          : "bg-[var(--bg-muted)] text-[var(--text-muted)]";
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11.5px] font-semibold tracking-[0.02em] ${color}`}
    >
      {children}
    </span>
  );
}

export function LinkButton({
  href,
  children,
  variant = "secondary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
}) {
  const styles =
    variant === "primary"
      ? "bg-[var(--accent)] text-white border-transparent shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
      : variant === "danger"
        ? "bg-white text-[var(--accent)] border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
        : variant === "ghost"
          ? "bg-transparent text-[var(--text-muted)] border-transparent hover:bg-[var(--bg-muted)] hover:text-[var(--text)]"
          : "bg-white text-[var(--text)] border-[var(--border)] shadow-[var(--shadow-sm)] hover:border-[var(--border-strong)]";
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius)] border px-3.5 py-2.5 text-[13.5px] font-semibold transition sm:min-h-0 sm:py-2 ${styles} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Stat({
  label,
  value,
  tone = "neutral",
  className = "",
}: {
  label: string;
  value: ReactNode;
  tone?: "neutral" | "ok" | "warn" | "accent";
  className?: string;
}) {
  const valueColor =
    tone === "ok"
      ? "text-[var(--ok)]"
      : tone === "warn"
        ? "text-[var(--warn)]"
        : tone === "accent"
          ? "text-[var(--accent)]"
          : "text-[var(--text)]";
  return (
    <div
      className={`rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 shadow-[var(--shadow-sm)] sm:p-4 ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-faint)] sm:text-[12px]">
        {label}
      </p>
      <p className={`mt-1.5 text-[1.55rem] font-semibold tracking-[-0.03em] sm:mt-2 sm:text-[1.85rem] ${valueColor}`}>
        {value}
      </p>
    </div>
  );
}
