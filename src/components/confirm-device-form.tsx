"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { confirmDeviceAction } from "@/lib/actions";
import { Field, TextArea } from "@/components/ui";

function PendingSubmit({
  label,
  pendingLabel,
  variant,
}: {
  label: string;
  pendingLabel: string;
  variant: "approve" | "reject";
}) {
  const { pending } = useFormStatus();
  const styles =
    variant === "approve"
      ? "border-transparent bg-[var(--accent)] text-white shadow-[var(--shadow-sm)] hover:bg-[var(--accent-hover)]"
      : "border-[var(--border)] bg-white text-[var(--accent)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]";
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius)] border px-3.5 py-2.5 text-[13.5px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${styles}`}
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function ConfirmDeviceForm({
  deviceId,
  noteLabel,
  notePlaceholder,
  approveLabel,
  rejectLabel,
  pendingLabel,
}: {
  deviceId: string;
  noteLabel: string;
  notePlaceholder: string;
  approveLabel: string;
  rejectLabel: string;
  pendingLabel: string;
}) {
  const [note, setNote] = useState("");

  async function approveAction() {
    const formData = new FormData();
    formData.set("id", deviceId);
    formData.set("decision", "APPROVED");
    formData.set("note", note);
    await confirmDeviceAction(formData);
  }

  async function rejectAction() {
    const formData = new FormData();
    formData.set("id", deviceId);
    formData.set("decision", "REJECTED");
    formData.set("note", note);
    await confirmDeviceAction(formData);
  }

  return (
    <div className="space-y-3">
      <Field label={noteLabel}>
        <TextArea
          name="note"
          rows={2}
          placeholder={notePlaceholder}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Field>
      <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
        <form action={approveAction} className="w-full sm:w-auto">
          <PendingSubmit
            label={approveLabel}
            pendingLabel={pendingLabel}
            variant="approve"
          />
        </form>
        <form action={rejectAction} className="w-full sm:w-auto">
          <PendingSubmit
            label={rejectLabel}
            pendingLabel={pendingLabel}
            variant="reject"
          />
        </form>
      </div>
    </div>
  );
}
