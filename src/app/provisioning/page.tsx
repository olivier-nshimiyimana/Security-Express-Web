import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LinkButton, Panel } from "@/components/ui";
import { ListCard, ListEmpty } from "@/components/list-card";
import { Shell } from "@/components/shell";
import { formatDate, getDictionary } from "@/i18n/get-dictionary";

export default async function ProvisioningPage() {
  const [{ name: userName }, { locale, dict }, logs] = await Promise.all([
    getSession().then((s) => ({ name: s?.name ?? null })),
    getDictionary(),
    prisma.provisioningLog.findMany({
      select: {
        id: true,
        createdAt: true,
        method: true,
        note: true,
        device: { select: { id: true, deviceId: true } },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 80,
    }),
  ]);

  return (
    <Shell
      title={dict.provisioning.title}
      description={dict.provisioning.description}
      userName={userName}
      dict={dict}
      locale={locale}
    >
      <div className="space-y-3 md:hidden">
        {logs.length === 0 ? (
          <ListEmpty>{dict.provisioning.empty}</ListEmpty>
        ) : (
          logs.map((log) => (
            <ListCard
              key={log.id}
              href={`/devices/${log.device.id}`}
              title={log.device.deviceId}
              subtitle={formatDate(log.createdAt, locale)}
              meta={
                <>
                  {log.method}
                  {" · "}
                  {log.user?.name ?? "—"}
                  {log.note ? ` · ${log.note}` : ""}
                </>
              }
              actionLabel={dict.common.open}
            />
          ))
        )}
      </div>

      <div className="se-table-wrap hidden md:block">
        <Panel>
          <table className="se-table">
            <thead>
              <tr>
                <th>{dict.common.when}</th>
                <th>{dict.provisioning.device}</th>
                <th>{dict.common.admin}</th>
                <th>{dict.common.note}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="text-[13.5px] text-[var(--text-muted)]">
                    {formatDate(log.createdAt, locale)}
                  </td>
                  <td>
                    <div className="font-semibold">{log.device.deviceId}</div>
                    <div className="text-[12px] text-[var(--text-faint)]">{log.method}</div>
                  </td>
                  <td className="text-[13.5px]">{log.user?.name ?? "—"}</td>
                  <td className="text-[13.5px] text-[var(--text-muted)]">{log.note || "—"}</td>
                  <td className="text-right">
                    <LinkButton href={`/devices/${log.device.id}`}>{dict.common.open}</LinkButton>
                  </td>
                </tr>
              ))}
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-[var(--text-muted)]">
                    {dict.provisioning.empty}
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
