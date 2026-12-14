import { createDeviceAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { GatePhotoField } from "@/components/gate-photo-field";
import { SubmitButton } from "@/components/submit-button";
import { Card, Field, Input, Select } from "@/components/ui";
import { Shell } from "@/components/shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function NewDevicePage() {
  const session = await getSession();
  const { locale, dict } = await getDictionary();
  const stations = await prisma.station.findMany({ orderBy: { name: "asc" } });
  const photoLabels = {
    ...dict.gatePhoto,
    capture: dict.common.capture,
    cancel: dict.common.cancel,
    selected: dict.common.selected,
  };

  return (
    <Shell
      title={dict.devices.newTitle}
      description={dict.devices.newDesc}
      userName={session?.name}
      dict={dict}
      locale={locale}
    >
      <Card className="max-w-2xl">
        <form action={createDeviceAction}>
          <div className="grid gap-x-4 md:grid-cols-2">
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
          <div className="grid gap-x-4 md:grid-cols-2">
            <Field label={dict.devices.latitude}>
              <Input name="lat" required placeholder="-11.660942" />
            </Field>
            <Field label={dict.devices.longitude}>
              <Input name="lon" required placeholder="27.479418" />
            </Field>
          </div>
          <Field label={dict.devices.assignedStation}>
            <Select name="stationId" required defaultValue="">
              <option value="" disabled>
                {dict.devices.selectStation}
              </option>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.name} ({dict.stationStatus[station.status as "ACTIVE" | "OFFLINE"] ?? station.status})
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-x-4 md:grid-cols-2">
            <Field label={dict.devices.overrideP1} hint={dict.devices.leaveBlankP1}>
              <Input name="patrolPrimaryOverride" placeholder={dict.common.optional} />
            </Field>
            <Field label={dict.devices.overrideP2} hint={dict.devices.leaveBlankP2}>
              <Input name="patrolSecondaryOverride" placeholder={dict.common.optional} />
            </Field>
          </div>
          <GatePhotoField labels={photoLabels} />
          <SubmitButton pendingLabel={dict.toast.saving}>
            {dict.devices.saveDevice}
          </SubmitButton>
        </form>
      </Card>
    </Shell>
  );
}
