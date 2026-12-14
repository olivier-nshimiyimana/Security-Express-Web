"use client";

import { useEffect, useState } from "react";
import { clearFlash } from "@/lib/flash-actions";
import type { FlashMessage } from "@/lib/flash";

export function ToastHost({ initial }: { initial: FlashMessage | null }) {
  const [flash, setFlash] = useState<FlashMessage | null>(initial);

  useEffect(() => {
    setFlash(initial);
    if (initial) {
      void clearFlash();
    }
  }, [initial]);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 4200);
    return () => window.clearTimeout(timer);
  }, [flash]);

  if (!flash) return null;

  const tone =
    flash.type === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : flash.type === "error"
        ? "border-red-200 bg-red-50 text-red-900"
        : "border-sky-200 bg-sky-50 text-sky-900";

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 sm:bottom-6 sm:justify-end"
      role="status"
      aria-live="polite"
    >
      <div
        className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-[12px] border px-4 py-3 text-[13.5px] font-medium shadow-[var(--shadow-md)] ${tone}`}
      >
        <span className="flex-1">{flash.message}</span>
        <button
          type="button"
          className="shrink-0 text-[12px] opacity-70 hover:opacity-100"
          onClick={() => setFlash(null)}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
