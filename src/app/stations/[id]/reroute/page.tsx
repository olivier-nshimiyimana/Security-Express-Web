import { notFound } from "next/navigation";
import { markProvisionedAction, rerouteStationAction } from "@/lib/actions";
import { getSession } from "@/lib/auth";
import { deviceWithStationCfg } from "@/lib/cfg-sms";
import { prisma } from "@/lib/db";
import { SmsComposeButton } from "@/components/sms-compose-button";
import { Shell } from "@/components/shell";
import { Button, Card, Field, LinkButton, Select } from "@/components/ui";
import { t } from "@/i18n/dictionaries";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function ReroutePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ to?: string; count?: string; ids?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const session = await getSession();
  const { locale, dict } = await getDictionary();
  const from = await prisma.station.findUnique({ where: { id } });
  if (!from) notFound();

  const targets = await prisma.station.findMany({
    where: { status: "ACTIVE", id: { not: id } },
    orderBy: { name: "asc" },
  });

  const movedIds = (query.ids ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  // Success when redirect includes `to=` (including empty stations with count=0).
  const alreadyMoved = Boolean(query.to);
  const toStation = query.to
    ? await prisma.station.findUnique({ where: { id: query.to } })
    : null;

  const devices = alreadyMoved
    ? await prisma.device.findMany({
        where: { id: { in: movedIds } },
        include: { station: true },
        orderBy: { deviceId: "asc" },
      })
    : await prisma.device.findMany({
        where: { stationId: id },
        include: { station: true },
        orderBy: { deviceId: "asc" },
      });

  const payloads = alreadyMoved
    ? devices.map((device) => ({ device, ...deviceWithStationCfg(device) }))
    : [];

  return (
    <Shell
      title={t(dict.stations.reroutePageTitle, { name: from.name })}
      description={dict.stations.reroutePageDesc}
      userName={session?.name}
      dict={dict}
      locale={locale}
      actions={<LinkButton href={`/stations/${id}`}>{dict.common.back}</LinkButton>}
    >
      {!alreadyMoved ? (
        <Card className="max-w-xl" title={dict.stations.chooseTarget}>
          <p className="mb-4 text-[14px] text-[var(--text-muted)]">
            {t(dict.stations.moveConfirm, { count: devices.length, name: from.name })}
          </p>
          <form action={rerouteStationAction}>
            <input type="hidden" name="fromStationId" value={from.id} />
            <Field label={dict.stations.targetActive}>
              <Select name="toStationId" required defaultValue={query.to ?? ""}>
                <option value="" disabled>
                  {dict.stations.select}
                </option>
                {targets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {target.name} — P1 {target.primaryPhone}
                  </option>
                ))}
              </Select>
            </Field>
            <Button type="submit" variant="danger">
              {dict.stations.confirmReroute}
            </Button>
          </form>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <p className="text-[14px] text-[var(--text-muted)]">
              {t(dict.stations.rerouteDone, { name: toStation?.name ?? "" })}
            </p>
          </Card>
          {payloads.map(({ device, payload, patrol }) => (
            <Card key={device.id} title={device.deviceId}>
              <p className="mb-3 text-[13.5px] text-[var(--text-muted)]">
                SIM {device.simNumber} · P1 {patrol.primary}
                {patrol.secondary ? ` · P2 ${patrol.secondary}` : ""}
              </p>
              <pre className="se-code">{payload}</pre>
              <div className="mt-4 flex flex-col gap-2">
                <SmsComposeButton
                  simNumber={device.simNumber}
                  body={payload}
                  label={dict.stations.sendCfg}
                  copyLabel={dict.devices.copyCfg}
                  copyNumberLabel={dict.devices.copyNumber}
                  copiedLabel={dict.devices.cfgCopied}
                  pasteHint={dict.devices.cfgPasteHint}
                />
                <form action={markProvisionedAction}>
                  <input type="hidden" name="id" value={device.id} />
                  <input
                    type="hidden"
                    name="note"
                    value={`Reroute batch to ${toStation?.name}`}
                  />
                  <Button type="submit">{dict.stations.markSent}</Button>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Shell>
  );
}
