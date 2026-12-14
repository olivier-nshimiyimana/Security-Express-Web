import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, LinkButton, Panel } from "@/components/ui";
import { ListCard, ListEmpty } from "@/components/list-card";
import { Shell } from "@/components/shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function WorkersPage() {
  const [{ name: userName }, { locale, dict }, workers] = await Promise.all([
    getSession().then((s) => ({ name: s?.name ?? null })),
    getDictionary(),
    prisma.user.findMany({
      where: { role: "WORKER" },
      select: {
        id: true,
        username: true,
        name: true,
        canRegisterDevices: true,
        active: true,
        _count: { select: { createdDevices: true } },
      },
      orderBy: { username: "asc" },
      take: 200,
    }),
  ]);

  return (
    <Shell
      title={dict.workers.title}
      description={dict.workers.description}
      userName={userName}
      dict={dict}
      locale={locale}
      actions={
        <LinkButton href="/workers/new" variant="primary">
          {dict.workers.add}
        </LinkButton>
      }
    >
      <div className="space-y-3 md:hidden">
        {workers.length === 0 ? (
          <ListEmpty>{dict.workers.empty}</ListEmpty>
        ) : (
          workers.map((worker) => (
            <ListCard
              key={worker.id}
              href={`/workers/${worker.id}`}
              title={worker.username}
              subtitle={worker.name}
              meta={
                <>
                  {worker.canRegisterDevices
                    ? dict.workers.canRegister
                    : dict.workers.noRegister}
                  {" · "}
                  {worker._count.createdDevices} {dict.workers.homes.toLowerCase()}
                </>
              }
              badge={
                <Badge tone={worker.active ? "ok" : "neutral"}>
                  {worker.active ? dict.common.active : dict.common.disabled}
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
                <th>{dict.common.username}</th>
                <th>{dict.common.name}</th>
                <th>{dict.workers.permission}</th>
                <th>{dict.workers.homes}</th>
                <th>{dict.common.active}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {workers.map((worker) => (
                <tr key={worker.id}>
                  <td className="font-semibold">{worker.username}</td>
                  <td>{worker.name}</td>
                  <td>
                    <Badge tone={worker.canRegisterDevices ? "ok" : "warn"}>
                      {worker.canRegisterDevices
                        ? dict.workers.canRegister
                        : dict.workers.noRegister}
                    </Badge>
                  </td>
                  <td>{worker._count.createdDevices}</td>
                  <td>
                    <Badge tone={worker.active ? "ok" : "neutral"}>
                      {worker.active ? dict.common.active : dict.common.disabled}
                    </Badge>
                  </td>
                  <td className="text-right">
                    <LinkButton href={`/workers/${worker.id}`}>{dict.common.open}</LinkButton>
                  </td>
                </tr>
              ))}
              {workers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-[var(--text-muted)]">
                    {dict.workers.empty}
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
