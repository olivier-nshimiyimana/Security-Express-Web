import type { ReactNode } from "react";
import { AppHeader } from "@/components/app-header";
import { ToastHost } from "@/components/toast";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { peekFlash } from "@/lib/flash";

export async function Shell({
  title,
  description,
  children,
  actions,
  userName,
  role = "ADMIN",
  dict,
  locale,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  userName?: string | null;
  role?: "ADMIN" | "WORKER";
  dict: Dictionary;
  locale: Locale;
}) {
  const flash = await peekFlash();
  const nav =
    role === "WORKER"
      ? [
          { href: "/worker", label: dict.nav.myHomes },
          { href: "/worker/devices/new", label: dict.nav.registerHome },
        ]
      : [
          { href: "/dashboard", label: dict.nav.dashboard },
          { href: "/stations", label: dict.nav.stations },
          { href: "/devices", label: dict.nav.devices },
          { href: "/workers", label: dict.nav.workers },
          { href: "/provisioning", label: dict.nav.provisioning },
        ];

  return (
    <div className="min-h-screen min-w-0 overflow-x-hidden">
      <AppHeader
        userName={userName}
        role={role}
        brand={dict.brand}
        portalLabel={role === "WORKER" ? dict.nav.fieldRegistration : dict.nav.centralAdmin}
        signOutLabel={dict.common.signOut}
        nav={nav}
        locale={locale}
        langLabels={dict.lang}
      />
      <main className="mx-auto w-full min-w-0 max-w-6xl px-3 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-5 sm:px-4 sm:pb-12 sm:pt-8">
        <div className="mb-4 flex flex-col gap-3 sm:mb-7 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-[1.35rem] font-semibold tracking-[-0.02em] text-[var(--text)] sm:text-[1.75rem]">
              {title}
            </h1>
            {description ? (
              <p className="mt-1 max-w-2xl text-[13px] leading-snug text-[var(--text-muted)] sm:text-[14px] sm:leading-normal">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center [&>a]:w-full [&>button]:w-full sm:[&>a]:w-auto sm:[&>button]:w-auto">
              {actions}
            </div>
          ) : null}
        </div>
        {children}
      </main>
      <ToastHost initial={flash} />
    </div>
  );
}
