import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function LoginChooserPage() {
  const { locale, dict } = await getDictionary();

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]" />
      <div className="absolute right-4 top-4">
        <LanguageSwitcher locale={locale} labels={dict.lang} />
      </div>
      <div className="w-full max-w-[440px] rounded-[14px] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-md)] sm:p-8">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--accent)] text-sm font-bold text-white">
            SE
          </span>
          <div>
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--text)] sm:text-[18px]">
              {dict.brand}
            </p>
            <p className="text-[12.5px] text-[var(--text-muted)]">{dict.login.choosePortal}</p>
          </div>
        </div>

        <div className="grid gap-3">
          <Link
            href="/login/admin"
            className="rounded-[var(--radius)] border border-[var(--border)] bg-white px-4 py-4 shadow-[var(--shadow-sm)] transition hover:border-[var(--accent)] hover:shadow-[var(--shadow-md)]"
          >
            <span className="block text-[15px] font-semibold text-[var(--text)]">
              {dict.login.adminCard}
            </span>
            <span className="mt-1 block text-[13px] text-[var(--text-muted)]">
              {dict.login.adminCardDesc}
            </span>
          </Link>
          <Link
            href="/login/worker"
            className="rounded-[var(--radius)] border border-[var(--border)] bg-white px-4 py-4 shadow-[var(--shadow-sm)] transition hover:border-[var(--accent)] hover:shadow-[var(--shadow-md)]"
          >
            <span className="block text-[15px] font-semibold text-[var(--text)]">
              {dict.login.workerCard}
            </span>
            <span className="mt-1 block text-[13px] text-[var(--text-muted)]">
              {dict.login.workerCardDesc}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
