"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions";
import type { Locale } from "@/i18n/config";
import { LanguageSwitcher } from "@/components/language-switcher";

export type NavItem = { href: string; label: string };

function isActive(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/worker") return pathname === "/worker";
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname.startsWith(`${href}/`) || pathname.startsWith(`${href}?`);
}

export function AppHeader({
  userName,
  role = "ADMIN",
  brand,
  portalLabel,
  signOutLabel,
  nav,
  locale,
  langLabels,
}: {
  userName?: string | null;
  role?: "ADMIN" | "WORKER";
  brand: string;
  portalLabel: string;
  signOutLabel: string;
  nav: NavItem[];
  locale: Locale;
  langLabels: { fr: string; en: string; label: string };
}) {
  const pathname = usePathname();
  const home = role === "WORKER" ? "/worker" : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,white_92%,transparent)] pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex min-h-[var(--header-h)] max-w-6xl items-center gap-2 px-3 py-2 sm:gap-4 sm:px-4 sm:py-0">
        <Link href={home} className="group flex min-w-0 shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-[13px] font-bold tracking-tight text-white shadow-[inset_0_-1px_0_rgba(0,0,0,0.15)] sm:h-8 sm:w-8">
            SE
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[14px] font-semibold text-[var(--text)] transition-colors group-hover:text-[var(--accent)] sm:text-[15px]">
              {brand}
            </span>
            <span className="block truncate text-[11px] font-medium tracking-[0.04em] text-[var(--text-faint)]">
              {portalLabel}
            </span>
          </span>
        </Link>

        <nav
          className="hidden h-[var(--header-h)] flex-1 items-stretch md:flex"
          aria-label="Primary"
        >
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={`relative mx-0.5 flex items-center px-2.5 text-[13px] font-medium transition-colors lg:px-3 lg:text-[13.5px] ${
                  active
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-2 bottom-0 h-[2px] rounded-full transition-opacity ${
                    active ? "bg-[var(--accent)] opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher locale={locale} labels={langLabels} />
          {userName ? (
            <span className="hidden max-w-[10rem] truncate text-[13px] text-[var(--text-muted)] lg:inline">
              {userName}
            </span>
          ) : null}
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center rounded-[var(--radius)] border border-[var(--border)] bg-white px-3 py-2 text-[13px] font-medium text-[var(--text-muted)] shadow-[var(--shadow-sm)] transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              {signOutLabel}
            </button>
          </form>
        </div>
      </div>

      <nav
        className="flex gap-1.5 overflow-x-auto border-t border-[var(--border)] px-3 py-2 [-ms-overflow-style:none] [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
        aria-label="Primary mobile"
      >
        {nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition ${
                active
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "bg-[var(--bg-muted)] text-[var(--text-muted)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
