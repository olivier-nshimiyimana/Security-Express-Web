import { createStationAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { SubmitButton } from "@/components/submit-button";
import { Card, Field, Input, TextArea } from "@/components/ui";
import { Shell } from "@/components/shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function NewStationPage() {
  const session = await getSession();
  const { locale, dict } = await getDictionary();

  return (
    <Shell
      title={dict.stations.newTitle}
      description={dict.stations.newDesc}
      userName={session?.name}
      dict={dict}
      locale={locale}
    >
      <Card className="max-w-xl">
        <form action={createStationAction}>
          <Field label={dict.common.name}>
            <Input name="name" required placeholder="Lubumbashi Centre" />
          </Field>
          <Field label={dict.stations.area}>
            <Input name="area" required placeholder="Lubumbashi" />
          </Field>
          <Field label={dict.stations.primaryPhone}>
            <Input name="primaryPhone" required placeholder="+2438…" />
          </Field>
          <Field label={dict.stations.backupPhone}>
            <Input name="backupPhone" placeholder="+2438…" />
          </Field>
          <Field label={dict.common.notes}>
            <TextArea name="notes" rows={3} />
          </Field>
          <input type="hidden" name="status" value="ACTIVE" />
          <SubmitButton pendingLabel={dict.toast.saving}>
            {dict.stations.saveStation}
          </SubmitButton>
        </form>
      </Card>
    </Shell>
  );
}
