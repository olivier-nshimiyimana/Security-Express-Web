"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    setVisible(true);
    setKey((k) => k + 1);
    const done = window.setTimeout(() => setVisible(false), 450);
    return () => window.clearTimeout(done);
  }, [pathname, searchParams]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] overflow-hidden">
      <div
        key={key}
        className="h-full w-full origin-left bg-[var(--accent)]"
        style={{ animation: "se-progress 0.45s ease-out forwards" }}
      />
    </div>
  );
}
