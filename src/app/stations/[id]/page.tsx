import { notFound } from "next/navigation";
import {
  deleteStationAction,
  setStationStatusAction,
  updateStationAction,
} from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ListCard } from "@/components/list-card";
import { Shell } from "@/components/shell";
import { SubmitButton } from "@/components/submit-button";
import {
  Badge,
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
  const [session, { locale, dict }, station] = await Promise.all([
    getSession(),
    getDictionary(),
    prisma.station.findUnique({
      where: { id },
      include: {
        devices: {
          select: {
            id: true,
            deviceId: true,
            simNumber: true,
            ownerName: true,
            reviewStatus: true,
          },
          orderBy: { deviceId: "asc" },
        },
      },
    }),
  ]);
  if (!station) notFound();

  const targets = await prisma.station.findMany({
    where: { status: "ACTIVE", id: { not: station.id } },
    select: { id: true },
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
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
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
            <SubmitButton pendingLabel={dict.toast.saving}>
              {dict.stations.saveChanges}
            </SubmitButton>
          </form>
          <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border)] pt-4 sm:flex-row sm:flex-wrap">
            <form action={setStationStatusAction} className="sm:contents">
              <input type="hidden" name="id" value={station.id} />
              <input
                type="hidden"
                name="status"
                value={station.status === "ACTIVE" ? "OFFLINE" : "ACTIVE"}
              />
              <SubmitButton
                variant={station.status === "ACTIVE" ? "danger" : "primary"}
                pendingLabel={dict.toast.saving}
                className="w-full sm:w-auto"
              >
                {station.status === "ACTIVE"
                  ? dict.stations.markOffline
                  : dict.stations.markActive}
              </SubmitButton>
            </form>
            <form action={deleteStationAction} className="sm:contents">
              <input type="hidden" name="id" value={station.id} />
              <SubmitButton
                variant="ghost"
                pendingLabel={dict.toast.saving}
                className="w-full sm:w-auto"
              >
                {dict.stations.deleteStation}
              </SubmitButton>
            </form>
          </div>
        </Card>

        <div className="space-y-4 sm:space-y-5">
          <Card title={dict.stations.rerouteTitle} hint={dict.stations.rerouteHint}>
            <p className="mb-4 text-[14px] text-[var(--text-muted)]">
              {t(dict.stations.rerouteBody, { count: station.devices.length })}
            </p>
            {targets.length === 0 ? (
              <p className="text-[14px] text-[var(--accent)]">{dict.stations.noTarget}</p>
            ) : (
              <LinkButton
                href={`/stations/${station.id}/reroute`}
                variant="danger"
                className="w-full sm:w-auto"
              >
                {dict.stations.openReroute}
              </LinkButton>
            )}
          </Card>

          <Card title={dict.stations.assignedHomes}>
            {station.devices.length === 0 ? (
              <p className="text-[14px] text-[var(--text-muted)]">{dict.stations.noDevices}</p>
            ) : (
              <ul className="space-y-3">
                {station.devices.map((device) => {
                  const status = device.reviewStatus as
                    | "PENDING"
                    | "APPROVED"
                    | "REJECTED";
                  return (
                    <li key={device.id}>
                      <ListCard
                        href={`/devices/${device.id}`}
                        title={device.deviceId}
                        subtitle={
                          <>
                            {device.simNumber}
                            {device.ownerName ? ` · ${device.ownerName}` : ""}
                          </>
                        }
                        badge={
                          <Badge
                            tone={
                              status === "APPROVED"
                                ? "ok"
                                : status === "REJECTED"
                                  ? "warn"
                                  : "accent"
                            }
                          >
                            {dict.review[status] ?? device.reviewStatus}
                          </Badge>
                        }
                        actionLabel={dict.common.open}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </Shell>
  );
}
