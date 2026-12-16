"use client";

import { useState } from "react";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  showLabel: string;
  hideLabel: string;
};

/** Flex shell keeps the eye inside the field on iOS/Android (absolute was falling out). */
export function PasswordInput({ showLabel, hideLabel, className = "", ...props }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className={`flex min-h-11 w-full items-stretch overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-white shadow-[inset_0_1px_2px_rgba(21,32,51,0.03)] transition focus-within:border-[var(--focus)] focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.15)] hover:border-[var(--border-strong)] ${className}`}
    >
      <input
        {...props}
        type={visible ? "text" : "password"}
        className="min-w-0 flex-1 border-0 bg-transparent px-3.5 py-2.5 text-[16px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)] sm:text-[14px]"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="mr-2 ml-1 flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-md text-[var(--text-muted)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text)]"
        aria-label={visible ? hideLabel : showLabel}
        title={visible ? hideLabel : showLabel}
      >
        {visible ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A9.8 9.8 0 0 1 12 5c5 0 9.3 3.1 11 7-1 2.2-2.7 4.1-4.8 5.4M6.1 6.1C4.2 7.4 2.7 9.3 1.8 12c1.7 3.9 6 7 10.2 7 1.4 0 2.8-.3 4-.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M1.8 12C3.5 8.1 7.8 5 12 5s8.5 3.1 10.2 7c-1.7 3.9-6 7-10.2 7S3.5 15.9 1.8 12Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </button>
    </div>
  );
}
