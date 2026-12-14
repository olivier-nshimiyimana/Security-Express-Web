import { effectivePatrol } from "@/lib/cfg-sms";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, LinkButton, Panel } from "@/components/ui";
import { ListCard, ListEmpty } from "@/components/list-card";
import { Shell } from "@/components/shell";
import { t } from "@/i18n/dictionaries";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function DevicesPage() {
  const [{ name: userName }, { locale, dict }, devices] = await Promise.all([
    getSession().then((s) => ({ name: s?.name ?? null })),
    getDictionary(),
    prisma.device.findMany({
      select: {
        id: true,
        deviceId: true,
        simNumber: true,
        ownerName: true,
        reviewStatus: true,
        patrolPrimaryOverride: true,
        patrolSecondaryOverride: true,
        station: { select: { name: true, primaryPhone: true, backupPhone: true } },
        createdBy: { select: { username: true } },
      },
      orderBy: [{ reviewStatus: "asc" }, { deviceId: "asc" }],
      take: 300,
    }),
  ]);
  const pending = devices.reduce((n, d) => n + (d.reviewStatus === "PENDING" ? 1 : 0), 0);

  return (
    <Shell
      title={dict.devices.title}
      description={
        pending
          ? t(dict.devices.descriptionPending, { count: pending })
          : dict.devices.descriptionOk
      }
      userName={userName}
      dict={dict}
      locale={locale}
      actions={
        <LinkButton href="/devices/new" variant="primary">
          {dict.devices.register}
        </LinkButton>
      }
    >
      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {devices.length === 0 ? (
          <ListEmpty>{dict.devices.empty}</ListEmpty>
        ) : (
          devices.map((device) => {
            const patrol = effectivePatrol(device, device.station);
            const status = device.reviewStatus as "PENDING" | "APPROVED" | "REJECTED";
            const action =
              status === "PENDING" ? dict.devices.reviewAction : dict.common.open;
            return (
              <ListCard
                key={device.id}
                href={`/devices/${device.id}`}
                title={device.deviceId}
                subtitle={
                  <>
                    {device.simNumber}
                    {device.ownerName ? ` · ${device.ownerName}` : ""}
                  </>
                }
                meta={
                  <>
                    {device.station.name} · P1 {patrol.primary}
                    {patrol.secondary ? ` · P2 ${patrol.secondary}` : ""}
                    {device.createdBy?.username ? ` · ${device.createdBy.username}` : ""}
                  </>
                }
                badge={
                  <Badge
                    tone={
                      status === "APPROVED" ? "ok" : status === "REJECTED" ? "warn" : "accent"
                    }
                  >
                    {dict.review[status] ?? device.reviewStatus}
                  </Badge>
                }
                actionLabel={action}
              />
            );
          })
        )}
      </div>

      {/* Desktop table */}
      <div className="se-table-wrap hidden md:block">
        <Panel>
          <table className="se-table">
            <thead>
              <tr>
                <th>{dict.devices.device}</th>
                <th>{dict.devices.stationPatrol}</th>
                <th>{dict.devices.review}</th>
                <th>{dict.devices.registeredBy}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {devices.map((device) => {
                const patrol = effectivePatrol(device, device.station);
                const status = device.reviewStatus as "PENDING" | "APPROVED" | "REJECTED";
                return (
                  <tr key={device.id}>
                    <td>
                      <div className="font-semibold">{device.deviceId}</div>
                      <div className="text-[13px] text-[var(--text-muted)]">{device.simNumber}</div>
                      <div className="text-[13px]">{device.ownerName || "—"}</div>
                    </td>
                    <td className="text-[13.5px]">
                      <div className="font-medium">{device.station.name}</div>
                      <div className="text-[var(--text-muted)]">
                        P1 {patrol.primary}
                        {patrol.secondary ? ` · P2 ${patrol.secondary}` : ""}
                      </div>
                    </td>
                    <td>
                      <Badge
                        tone={
                          status === "APPROVED" ? "ok" : status === "REJECTED" ? "warn" : "accent"
                        }
                      >
                        {dict.review[status] ?? device.reviewStatus}
                      </Badge>
                    </td>
                    <td className="text-[13.5px] text-[var(--text-muted)]">
                      {device.createdBy?.username ?? "—"}
                    </td>
                    <td className="text-right">
                      <LinkButton href={`/devices/${device.id}`}>
                        {status === "PENDING" ? dict.devices.reviewAction : dict.common.open}
                      </LinkButton>
                    </td>
                  </tr>
                );
              })}
              {devices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-[var(--text-muted)]">
                    {dict.devices.empty}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </Panel>
      </div>
    </Shell>
  );
}
