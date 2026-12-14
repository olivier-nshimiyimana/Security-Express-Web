import { notFound } from "next/navigation";
import {
  deleteStationAction,
  setStationStatusAction,
  updateStationAction,
} from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Shell } from "@/components/shell";
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  LinkButton,
  Select,
  TextArea,
} from "@/components/ui";
import { t } from "@/i18n/dictionaries";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function StationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const { locale, dict } = await getDictionary();
  const station = await prisma.station.findUnique({
    where: { id },
    include: { devices: { orderBy: { deviceId: "asc" } } },
  });
  if (!station) notFound();

  const targets = await prisma.station.findMany({
    where: { status: "ACTIVE", id: { not: station.id } },
    orderBy: { name: "asc" },
  });

  return (
    <Shell
      title={station.name}
      description={t(dict.stations.assignedCount, {
        area: station.area,
        count: station.devices.length,
      })}
      userName={session?.name}
      dict={dict}
      locale={locale}
      actions={
        <>
          <Badge tone={station.status === "ACTIVE" ? "ok" : "warn"}>
            {dict.stationStatus[station.status as "ACTIVE" | "OFFLINE"] ?? station.status}
          </Badge>
          <LinkButton href="/stations">{dict.common.back}</LinkButton>
        </>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title={dict.stations.editTitle} hint={dict.stations.editHint}>
          <form action={updateStationAction}>
            <input type="hidden" name="id" value={station.id} />
            <Field label={dict.common.name}>
              <Input name="name" required defaultValue={station.name} />
            </Field>
            <Field label={dict.stations.area}>
              <Input name="area" required defaultValue={station.area} />
            </Field>
            <Field label={dict.stations.primaryShort}>
              <Input name="primaryPhone" required defaultValue={station.primaryPhone} />
            </Field>
            <Field label={dict.stations.backupShort}>
              <Input name="backupPhone" defaultValue={station.backupPhone} />
            </Field>
            <Field label={dict.common.status}>
              <Select name="status" defaultValue={station.status}>
                <option value="ACTIVE">{dict.stationStatus.ACTIVE}</option>
                <option value="OFFLINE">{dict.stationStatus.OFFLINE}</option>
              </Select>
            </Field>
            <Field label={dict.common.notes}>
              <TextArea name="notes" rows={3} defaultValue={station.notes} />
            </Field>
            <Button type="submit" variant="primary">
              {dict.stations.saveChanges}
            </Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
            <form action={setStationStatusAction}>
              <input type="hidden" name="id" value={station.id} />
              <input
                type="hidden"
                name="status"
                value={station.status === "ACTIVE" ? "OFFLINE" : "ACTIVE"}
              />
              <Button type="submit" variant={station.status === "ACTIVE" ? "danger" : "primary"}>
                {station.status === "ACTIVE"
                  ? dict.stations.markOffline
                  : dict.stations.markActive}
              </Button>
            </form>
            <form action={deleteStationAction}>
              <input type="hidden" name="id" value={station.id} />
              <Button type="submit" variant="ghost">
                {dict.stations.deleteStation}
              </Button>
            </form>
          </div>
        </Card>

        <div className="space-y-5">
          <Card title={dict.stations.rerouteTitle} hint={dict.stations.rerouteHint}>
            <p className="mb-4 text-[14px] text-[var(--text-muted)]">
              {t(dict.stations.rerouteBody, { count: station.devices.length })}
            </p>
            {targets.length === 0 ? (
              <p className="text-[14px] text-[var(--accent)]">{dict.stations.noTarget}</p>
            ) : (
              <LinkButton href={`/stations/${station.id}/reroute`} variant="danger">
                {dict.stations.openReroute}
              </LinkButton>
            )}
          </Card>

          <Card title={dict.stations.assignedHomes}>
            <ul className="divide-y divide-[var(--border)]">
              {station.devices.map((device) => (
                <li
                  key={device.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="font-semibold">{device.deviceId}</div>
                    <div className="text-[13px] text-[var(--text-muted)]">{device.simNumber}</div>
                  </div>
                  <LinkButton href={`/devices/${device.id}`}>{dict.common.open}</LinkButton>
                </li>
              ))}
              {station.devices.length === 0 ? (
                <li className="text-[14px] text-[var(--text-muted)]">{dict.stations.noDevices}</li>
              ) : null}
            </ul>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
