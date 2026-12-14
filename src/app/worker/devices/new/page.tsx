import { redirect } from "next/navigation";
import { createDeviceAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { GatePhotoField } from "@/components/gate-photo-field";
import { SubmitButton } from "@/components/submit-button";
import { Card, Field, Input, Select } from "@/components/ui";
import { Shell } from "@/components/shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function WorkerNewDevicePage() {
  const session = await getSession();
  if (!session) redirect("/login/worker");
  if (session.role === "ADMIN") redirect("/devices/new");
  if (!session.canRegisterDevices) redirect("/worker");
  const { locale, dict } = await getDictionary();

  const stations = await prisma.station.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
  });
  const photoLabels = {
    ...dict.gatePhoto,
    capture: dict.common.capture,
    cancel: dict.common.cancel,
    selected: dict.common.selected,
  };

  return (
    <Shell
      title={dict.worker.newTitle}
      description={dict.worker.newDesc}
      userName={session.name}
      role="WORKER"
      dict={dict}
      locale={locale}
    >
      <Card className="max-w-2xl">
        <form action={createDeviceAction}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label={dict.devices.deviceId}>
              <Input name="deviceId" required placeholder="LUB-HOME-0042" />
            </Field>
            <Field label={dict.devices.sim}>
              <Input name="simNumber" required placeholder="+2438…" />
            </Field>
          </div>
          <Field label={dict.devices.owner}>
            <Input name="ownerName" />
          </Field>
          <Field label={dict.devices.landmark}>
            <Input name="landmark" />
          </Field>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label={dict.devices.latitude}>
              <Input name="lat" required />
            </Field>
            <Field label={dict.devices.longitude}>
              <Input name="lon" required />
            </Field>
          </div>
          <Field label={dict.devices.assignedStation}>
            <Select name="stationId" required defaultValue="">
              <option value="" disabled>
                {dict.devices.selectStation}
              </option>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.name}
                </option>
              ))}
            </Select>
          </Field>
          <GatePhotoField labels={photoLabels} />
          <SubmitButton pendingLabel={dict.toast.saving}>
            {dict.worker.submit}
          </SubmitButton>
        </form>
      </Card>
    </Shell>
  );
}
