import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, LinkButton, Panel } from "@/components/ui";
import { ListCard, ListEmpty } from "@/components/list-card";
import { Shell } from "@/components/shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function StationsPage() {
  const [{ name: userName }, { locale, dict }, stations] = await Promise.all([
    getSession().then((s) => ({ name: s?.name ?? null })),
    getDictionary(),
    prisma.station.findMany({
      select: {
        id: true,
        name: true,
        area: true,
        primaryPhone: true,
        backupPhone: true,
        status: true,
        _count: { select: { devices: true } },
      },
      orderBy: { name: "asc" },
      take: 200,
    }),
  ]);

  return (
    <Shell
      title={dict.stations.title}
      description={dict.stations.description}
      userName={userName}
      dict={dict}
      locale={locale}
      actions={
        <LinkButton href="/stations/new" variant="primary">
          {dict.stations.add}
        </LinkButton>
      }
    >
      <div className="space-y-3 md:hidden">
        {stations.length === 0 ? (
          <ListEmpty>{dict.stations.empty}</ListEmpty>
        ) : (
          stations.map((station) => (
            <ListCard
              key={station.id}
              href={`/stations/${station.id}`}
              title={station.name}
              subtitle={station.area}
              meta={
                <>
                  P1 · {station.primaryPhone}
                  {" · "}
                  P2 · {station.backupPhone || "—"}
                  {" · "}
                  {station._count.devices} {dict.stations.homes.toLowerCase()}
                </>
              }
              badge={
                <Badge tone={station.status === "ACTIVE" ? "ok" : "warn"}>
                  {dict.stationStatus[station.status as "ACTIVE" | "OFFLINE"] ?? station.status}
                </Badge>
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
                <th>{dict.stations.station}</th>
                <th>{dict.stations.phones}</th>
                <th>{dict.common.status}</th>
                <th>{dict.stations.homes}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {stations.map((station) => (
                <tr key={station.id}>
                  <td>
                    <div className="font-semibold text-[var(--text)]">{station.name}</div>
                    <div className="text-[13px] text-[var(--text-muted)]">{station.area}</div>
                  </td>
                  <td className="text-[13.5px]">
                    <div>P1 · {station.primaryPhone}</div>
                    <div className="text-[var(--text-muted)]">
                      P2 · {station.backupPhone || "—"}
                    </div>
                  </td>
                  <td>
                    <Badge tone={station.status === "ACTIVE" ? "ok" : "warn"}>
                      {dict.stationStatus[station.status as "ACTIVE" | "OFFLINE"] ??
                        station.status}
                    </Badge>
                  </td>
                  <td className="font-medium">{station._count.devices}</td>
                  <td className="text-right">
                    <LinkButton href={`/stations/${station.id}`}>{dict.common.open}</LinkButton>
                  </td>
                </tr>
              ))}
              {stations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-[var(--text-muted)]">
                    {dict.stations.empty}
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
