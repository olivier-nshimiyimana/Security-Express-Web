import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, LinkButton, Panel } from "@/components/ui";
import { ListCard, ListEmpty } from "@/components/list-card";
import { Shell } from "@/components/shell";
import { formatDate, getDictionary } from "@/i18n/get-dictionary";

export default async function WorkerHomePage() {
  const [session, { locale, dict }] = await Promise.all([getSession(), getDictionary()]);
  if (!session) redirect("/login/worker");
  if (session.role === "ADMIN") redirect("/devices");

  if (!session.canRegisterDevices) {
    return (
      <Shell
        title={dict.nav.fieldRegistration}
        userName={session.name}
        role="WORKER"
        dict={dict}
        locale={locale}
      >
        <Panel>
          <p className="p-5 text-[14px] text-[var(--text-muted)]">{dict.worker.noPermission}</p>
        </Panel>
      </Shell>
    );
  }

  const devices = await prisma.device.findMany({
    where: { createdById: session.id },
    select: {
      id: true,
      deviceId: true,
      simNumber: true,
      reviewStatus: true,
      updatedAt: true,
      station: { select: { name: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });

  return (
    <Shell
      title={dict.worker.title}
      description={dict.worker.description}
      userName={session.name}
      role="WORKER"
      dict={dict}
      locale={locale}
      actions={
        <LinkButton href="/worker/devices/new" variant="primary">
          {dict.worker.registerNew}
        </LinkButton>
      }
    >
      <div className="space-y-3 md:hidden">
        {devices.length === 0 ? (
          <ListEmpty>{dict.worker.empty}</ListEmpty>
        ) : (
          devices.map((device) => {
            const status = device.reviewStatus as "PENDING" | "APPROVED" | "REJECTED";
            return (
              <ListCard
                key={device.id}
                href={`/worker/devices/${device.id}`}
                title={device.deviceId}
                subtitle={`${device.simNumber} · ${device.station.name}`}
                meta={formatDate(device.updatedAt, locale)}
                badge={
                  <Badge
                    tone={
                      status === "APPROVED" ? "ok" : status === "REJECTED" ? "warn" : "accent"
                    }
                  >
                    {dict.review[status] ?? device.reviewStatus}
                  </Badge>
                }
                actionLabel={dict.common.edit}
              />
            );
          })
        )}
      </div>

      <div className="se-table-wrap hidden md:block">
        <Panel>
          <table className="se-table">
            <thead>
              <tr>
                <th>{dict.devices.device}</th>
                <th>{dict.worker.station}</th>
                <th>{dict.common.status}</th>
                <th>{dict.worker.updated}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {devices.map((device) => {
                const status = device.reviewStatus as "PENDING" | "APPROVED" | "REJECTED";
                return (
                  <tr key={device.id}>
                    <td>
                      <div className="font-semibold">{device.deviceId}</div>
                      <div className="text-[13px] text-[var(--text-muted)]">{device.simNumber}</div>
                    </td>
                    <td className="text-[13.5px]">{device.station.name}</td>
                    <td>
                      <Badge
                        tone={
                          status === "APPROVED" ? "ok" : status === "REJECTED" ? "warn" : "accent"
                        }
                      >
                        {dict.review[status] ?? device.reviewStatus}
                      </Badge>
                    </td>
                    <td className="text-[13px] text-[var(--text-muted)]">
                      {formatDate(device.updatedAt, locale)}
                    </td>
                    <td className="text-right">
                      <LinkButton href={`/worker/devices/${device.id}`}>
                        {dict.common.edit}
                      </LinkButton>
                    </td>
                  </tr>
                );
              })}
              {devices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-[var(--text-muted)]">
                    {dict.worker.empty}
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
