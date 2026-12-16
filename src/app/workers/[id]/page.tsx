import { notFound } from "next/navigation";
import { deleteWorkerAction, updateWorkerAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PasswordInput } from "@/components/password-input";
import { Shell } from "@/components/shell";
import { Button, Card, Field, Input, LinkButton } from "@/components/ui";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function WorkerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const { locale, dict } = await getDictionary();
  const worker = await prisma.user.findUnique({ where: { id } });
  if (!worker || worker.role !== "WORKER") notFound();

  return (
    <Shell
      title={worker.username}
      description={worker.name}
      userName={session?.name}
      dict={dict}
      locale={locale}
      actions={<LinkButton href="/workers">{dict.common.back}</LinkButton>}
    >
      <Card className="max-w-xl" title={dict.workers.accountTitle}>
        <form action={updateWorkerAction}>
          <input type="hidden" name="id" value={worker.id} />
          <Field label={dict.common.username}>
            <Input name="username" required defaultValue={worker.username} />
          </Field>
          <Field label={dict.workers.displayName}>
            <Input name="name" required defaultValue={worker.name} />
          </Field>
          <Field label={dict.workers.newPassword} hint={dict.workers.keepPassword}>
            <PasswordInput
              name="password"
              minLength={4}
              showLabel={dict.common.showPassword}
              hideLabel={dict.common.hidePassword}
            />
          </Field>
          <label className="mb-4 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              name="canRegisterDevices"
              value="true"
              defaultChecked={worker.canRegisterDevices}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            {dict.workers.canRegisterHomes}
          </label>
          <label className="mb-5 flex items-center gap-2 text-[14px]">
            <input
              type="checkbox"
              name="active"
              value="true"
              defaultChecked={worker.active}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            {dict.workers.accountActive}
          </label>
          <Button type="submit" variant="primary">
            {dict.workers.saveWorker}
          </Button>
        </form>
        <form action={deleteWorkerAction} className="mt-4 border-t border-[var(--border)] pt-4">
          <input type="hidden" name="id" value={worker.id} />
          <Button type="submit" variant="danger">
            {dict.workers.deleteWorker}
          </Button>
        </form>
      </Card>
    </Shell>
  );
}
