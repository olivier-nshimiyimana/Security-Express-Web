import { createWorkerAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { PasswordInput } from "@/components/password-input";
import { SubmitButton } from "@/components/submit-button";
import { Card, Field, Input } from "@/components/ui";
import { Shell } from "@/components/shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function NewWorkerPage() {
  const session = await getSession();
  const { locale, dict } = await getDictionary();

  return (
    <Shell
      title={dict.workers.newTitle}
      description={dict.workers.newDesc}
      userName={session?.name}
      dict={dict}
      locale={locale}
    >
      <Card className="max-w-xl">
        <form action={createWorkerAction}>
          <Field label={dict.common.username} hint={dict.workers.usernameHint}>
            <Input name="username" required placeholder="jean.kabanga" />
          </Field>
          <Field label={dict.workers.displayName}>
            <Input name="name" required placeholder="Jean Kabanga" />
          </Field>
          <Field label={dict.workers.tempPassword}>
            <PasswordInput
              name="password"
              required
              minLength={4}
              showLabel={dict.common.showPassword}
              hideLabel={dict.common.hidePassword}
            />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-[14px] text-[var(--text)]">
            <input
              type="checkbox"
              name="canRegisterDevices"
              value="true"
              defaultChecked
              className="h-4 w-4 accent-[var(--accent)]"
            />
            {dict.workers.canRegisterHomes}
          </label>
          <label className="mb-5 flex items-center gap-2 text-[14px] text-[var(--text)]">
            <input
              type="checkbox"
              name="active"
              value="true"
              defaultChecked
              className="h-4 w-4 accent-[var(--accent)]"
            />
            {dict.workers.accountActive}
          </label>
          <SubmitButton pendingLabel={dict.toast.saving}>
            {dict.workers.create}
          </SubmitButton>
        </form>
      </Card>
    </Shell>
  );
}
