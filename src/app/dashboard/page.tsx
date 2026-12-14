import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge, Card, LinkButton, Stat } from "@/components/ui";
import { Shell } from "@/components/shell";
import { t } from "@/i18n/dictionaries";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function DashboardPage() {
  const [session, { locale, dict }, devices, activeStations, offlineStations, pending, workers] =
    await Promise.all([
      getSession(),
      getDictionary(),
      prisma.device.count(),
      prisma.station.count({ where: { status: "ACTIVE" } }),
      prisma.station.count({ where: { status: "OFFLINE" } }),
      prisma.device.count({ where: { reviewStatus: "PENDING" } }),
      prisma.user.count({ where: { role: "WORKER", active: true } }),
    ]);

  return (
    <Shell
      title={dict.dashboard.title}
      description={dict.dashboard.description}
      userName={session?.name}
      dict={dict}
      locale={locale}
      actions={
        <>
          <LinkButton href="/workers/new">{dict.dashboard.addWorker}</LinkButton>
          <LinkButton href="/devices/new" variant="primary">
            {dict.dashboard.registerDevice}
          </LinkButton>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label={dict.dashboard.devices} value={devices} />
        <Stat label={dict.dashboard.pendingReview} value={pending} tone="accent" />
        <Stat label={dict.dashboard.workers} value={workers} />
        <Stat label={dict.dashboard.activeStations} value={activeStations} tone="ok" />
        <Stat
          label={dict.dashboard.offlineStations}
          value={offlineStations}
          tone="warn"
          className="col-span-2 lg:col-span-1"
        />
      </div>

      <Card className="mt-6" title={dict.dashboard.howTitle} hint={dict.dashboard.howHint}>
        <ul className="space-y-3 text-[14px] text-[var(--text-muted)]">
          <li className="flex items-start gap-2.5">
            <Badge tone="accent">1</Badge>
            <span>{dict.dashboard.step1}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Badge tone="ok">2</Badge>
            <span>{dict.dashboard.step2}</span>
          </li>
          <li className="flex items-start gap-2.5">
            <Badge tone="warn">3</Badge>
            <span>{dict.dashboard.step3}</span>
          </li>
        </ul>
        {pending > 0 ? (
          <div className="mt-4">
            <LinkButton href="/devices" variant="primary">
              {t(dict.dashboard.reviewPending, { count: pending })}
            </LinkButton>
          </div>
        ) : null}
      </Card>
    </Shell>
  );
}
