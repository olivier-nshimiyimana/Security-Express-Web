"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui";

export function LoginSubmitButton({
  label,
  pendingLabel,
  className,
}: {
  label: string;
  pendingLabel: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  const [stuck, setStuck] = useState(false);

  // Safety valve: if the request never completes (network/dev compile hang), unlock UI.
  useEffect(() => {
    if (!pending) {
      setStuck(false);
      return;
    }
    const t = window.setTimeout(() => setStuck(true), 20_000);
    return () => window.clearTimeout(t);
  }, [pending]);

  const busy = pending && !stuck;

  return (
    <Button
      type="submit"
      variant="primary"
      className={className}
      disabled={busy}
      aria-busy={busy}
    >
      {busy ? pendingLabel : label}
    </Button>
  );
}
