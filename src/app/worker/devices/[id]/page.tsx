import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { updateDeviceAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { GatePhotoField } from "@/components/gate-photo-field";
import { Shell } from "@/components/shell";
import { Badge, Button, Card, Field, Input, LinkButton, Select } from "@/components/ui";
import { t } from "@/i18n/dictionaries";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function WorkerDeviceEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login/worker");
  if (session.role === "ADMIN") redirect(`/devices/${id}`);
  if (!session.canRegisterDevices) redirect("/worker");
  const { locale, dict } = await getDictionary();

  const [device, stations] = await Promise.all([
    prisma.device.findUnique({
      where: { id },
      include: { station: true, confirmedBy: true },
    }),
    prisma.station.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!device || device.createdById !== session.id) notFound();

  const status = device.reviewStatus as "PENDING" | "APPROVED" | "REJECTED";
  const photoLabels = {
    ...dict.gatePhoto,
    capture: dict.common.capture,
    cancel: dict.common.cancel,
    selected: dict.common.selected,
  };

  return (
    <Shell
      title={device.deviceId}
      description={dict.worker.editDesc}
      userName={session.name}
      role="WORKER"
      dict={dict}
      locale={locale}
      actions={
        <>
          <Badge
            tone={status === "APPROVED" ? "ok" : status === "REJECTED" ? "warn" : "accent"}
          >
            {dict.review[status] ?? device.reviewStatus}
          </Badge>
          <LinkButton href="/worker">{dict.common.back}</LinkButton>
        </>
      }
    >
      <Card className="max-w-2xl" title={dict.devices.houseTitle}>
        {device.reviewNote ? (
          <p className="mb-4 rounded-[var(--radius)] bg-[var(--bg-muted)] px-3 py-2 text-[13px] text-[var(--text-muted)]">
            {t(dict.devices.adminNote, { note: device.reviewNote })}
          </p>
        ) : null}
        {device.gatePhotoPath ? (
          <div className="relative mb-4 h-44 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] sm:h-52">
            <Image
              src={device.gatePhotoPath}
              alt={`Gate ${device.deviceId}`}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : null}
        <form action={updateDeviceAction}>
          <input type="hidden" name="id" value={device.id} />
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label={dict.devices.deviceId}>
              <Input name="deviceId" required defaultValue={device.deviceId} />
            </Field>
            <Field label={dict.devices.sim}>
              <Input name="simNumber" required defaultValue={device.simNumber} />
            </Field>
          </div>
          <Field label={dict.devices.owner}>
            <Input name="ownerName" defaultValue={device.ownerName} />
          </Field>
          <Field label={dict.devices.landmark}>
            <Input name="landmark" defaultValue={device.landmark} />
          </Field>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label={dict.devices.latitude}>
              <Input name="lat" required defaultValue={String(device.lat)} />
            </Field>
            <Field label={dict.devices.longitude}>
              <Input name="lon" required defaultValue={String(device.lon)} />
            </Field>
          </div>
          <Field label={dict.devices.assignedStation}>
            <Select name="stationId" required defaultValue={device.stationId}>
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.name}
                </option>
              ))}
            </Select>
          </Field>
          <input type="hidden" name="patrolPrimaryOverride" value="" />
          <input type="hidden" name="patrolSecondaryOverride" value="" />
          <GatePhotoField label={dict.devices.replacePhoto} labels={photoLabels} />
          <Button type="submit" variant="primary">
            {dict.worker.saveResubmit}
          </Button>
        </form>
      </Card>
    </Shell>
  );
}
