import Image from "next/image";
import { notFound } from "next/navigation";
import {
  deleteDeviceAction,
  markProvisionedAction,
  updateDeviceAction,
} from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { deviceWithStationCfg } from "@/lib/cfg-sms";
import { prisma } from "@/lib/db";
import { ConfirmDeviceForm } from "@/components/confirm-device-form";
import { GatePhotoField } from "@/components/gate-photo-field";
import { SmsComposeButton } from "@/components/sms-compose-button";
import { SubmitButton } from "@/components/submit-button";
import { Shell } from "@/components/shell";
import {
  Badge,
  Card,
  Field,
  Input,
  LinkButton,
  Select,
} from "@/components/ui";
import { t } from "@/i18n/dictionaries";
import { formatDate, getDictionary } from "@/i18n/get-dictionary";

export default async function DeviceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const { locale, dict } = await getDictionary();
  const [device, stations] = await Promise.all([
    prisma.device.findUnique({
      where: { id },
      include: {
        station: true,
        createdBy: true,
        confirmedBy: true,
        logs: { orderBy: { createdAt: "desc" }, take: 8, include: { user: true } },
      },
    }),
    prisma.station.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!device) notFound();

  const { payload, patrol } = deviceWithStationCfg(device);
  const approved = device.reviewStatus === "APPROVED";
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
      description={device.ownerName || device.landmark || "TTGO"}
      userName={session?.name}
      dict={dict}
      locale={locale}
      actions={
        <>
          <Badge
            tone={status === "APPROVED" ? "ok" : status === "REJECTED" ? "warn" : "accent"}
          >
            {dict.review[status] ?? device.reviewStatus}
          </Badge>
          <LinkButton href="/devices">{dict.common.back}</LinkButton>
        </>
      }
    >
      <div className="grid min-w-0 gap-4 sm:gap-5 lg:grid-cols-2">
        <Card title={dict.devices.houseTitle} hint={dict.devices.houseHint}>
          {device.gatePhotoPath ? (
            <div className="relative mb-4 h-44 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] sm:h-48">
              <Image
                src={device.gatePhotoPath}
                alt={`Gate ${device.deviceId}`}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : null}
          <p className="mb-4 text-[13px] text-[var(--text-muted)]">
            {t(dict.devices.registeredByLine, {
              user: device.createdBy?.username ?? "—",
            })}
            {device.confirmedBy
              ? t(dict.devices.confirmedByLine, { user: device.confirmedBy.username })
              : ""}
          </p>
          <form action={updateDeviceAction}>
            <input type="hidden" name="id" value={device.id} />
            <div className="grid min-w-0 gap-x-4 sm:grid-cols-2">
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
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Field label={dict.devices.overrideP1}>
                <Input
                  name="patrolPrimaryOverride"
                  defaultValue={device.patrolPrimaryOverride ?? ""}
                />
              </Field>
              <Field label={dict.devices.overrideP2}>
                <Input
                  name="patrolSecondaryOverride"
                  defaultValue={device.patrolSecondaryOverride ?? ""}
                />
              </Field>
            </div>
            <GatePhotoField label={dict.devices.replacePhoto} labels={photoLabels} />
            <SubmitButton pendingLabel={dict.toast.saving}>
              {dict.devices.saveDevice}
            </SubmitButton>
          </form>
          <form action={deleteDeviceAction} className="mt-4 border-t border-[var(--border)] pt-4">
            <input type="hidden" name="id" value={device.id} />
            <SubmitButton variant="danger" pendingLabel={dict.toast.saving}>
              {dict.devices.deleteDevice}
            </SubmitButton>
          </form>
        </Card>

        <div className="min-w-0 space-y-4 sm:space-y-5">
          <Card title={dict.devices.confirmTitle} hint={dict.devices.confirmHint}>
            {device.reviewNote ? (
              <p className="mb-3 text-[13px] text-[var(--text-muted)]">
                {t(dict.devices.adminNote, { note: device.reviewNote })}
              </p>
            ) : null}
            {status === "PENDING" ? (
              <ConfirmDeviceForm
                deviceId={device.id}
                noteLabel={dict.devices.reviewNote}
                notePlaceholder={dict.devices.reviewNotePh}
                approveLabel={dict.devices.approve}
                rejectLabel={dict.devices.reject}
                pendingLabel={dict.toast.saving}
              />
            ) : (
              <p className="text-[14px] text-[var(--text-muted)]">
                {status === "APPROVED"
                  ? dict.devices.alreadyApproved
                  : dict.devices.alreadyRejected}
              </p>
            )}
          </Card>

          <Card
            title={dict.devices.cfgTitle}
            hint={
              approved
                ? t(dict.devices.cfgHint, {
                    p1: patrol.primary,
                    p2: patrol.secondary ? ` · P2 ${patrol.secondary}` : "",
                  })
                : dict.devices.cfgLocked
            }
          >
            {approved ? (
              <>
                <pre className="se-code">{payload}</pre>
                <div className="mt-4 flex min-w-0 flex-col gap-2">
                  <SmsComposeButton
                    simNumber={device.simNumber}
                    body={payload}
                    label={dict.devices.sendViaPhone}
                    copyLabel={dict.devices.copyCfg}
                    copyNumberLabel={dict.devices.copyNumber}
                    copiedLabel={dict.devices.cfgCopied}
                    pasteHint={dict.devices.cfgPasteHint}
                  />
                  <form action={markProvisionedAction} className="w-full sm:w-auto">
                    <input type="hidden" name="id" value={device.id} />
                    <SubmitButton
                      variant="secondary"
                      pendingLabel={dict.toast.saving}
                      className="w-full sm:w-auto"
                    >
                      {dict.devices.markAsSent}
                    </SubmitButton>
                  </form>
                </div>
                <p className="mt-3 text-[12.5px] text-[var(--text-faint)]">
                  {t(dict.devices.lastProvisioned, {
                    when: device.lastProvisionedAt
                      ? formatDate(device.lastProvisionedAt, locale)
                      : dict.common.never.toLowerCase(),
                    version: device.configVersion,
                  })}
                </p>
              </>
            ) : (
              <p className="text-[14px] text-[var(--text-muted)]">{dict.devices.unlockAfter}</p>
            )}
          </Card>

          <Card title={dict.devices.recentProv}>
            <ul className="divide-y divide-[var(--border)]">
              {device.logs.map((log) => (
                <li key={log.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="text-[13.5px] font-semibold">
                    {formatDate(log.createdAt, locale)}
                    <span className="ml-2 font-medium text-[var(--text-faint)]">{log.method}</span>
                  </div>
                  <div className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                    {log.user?.name ?? "—"} — {log.note || "—"}
                  </div>
                </li>
              ))}
              {device.logs.length === 0 ? (
                <li className="text-[14px] text-[var(--text-muted)]">{dict.devices.noProv}</li>
              ) : null}
            </ul>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
