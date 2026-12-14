import { LanguageSwitcher } from "@/components/language-switcher";
import { LoginSubmitButton } from "@/components/login-submit-button";
import { Field, Input } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { loginAction } from "@/lib/actions";

export function LoginForm({
  title,
  subtitle,
  portal,
  error,
  dict,
  locale,
}: {
  title: string;
  subtitle: string;
  portal: "admin" | "worker";
  error?: boolean;
  dict: Dictionary;
  locale: Locale;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute inset-x-0 top-0 h-1 bg-[var(--accent)]" />
      <div className="absolute right-4 top-4">
        <LanguageSwitcher locale={locale} labels={dict.lang} />
      </div>
      <div className="w-full max-w-[420px] rounded-[14px] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-md)] sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[var(--accent)] text-sm font-bold text-white">
            SE
          </span>
          <div>
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[var(--text)] sm:text-[18px]">
              {dict.brand}
            </p>
            <p className="text-[12.5px] text-[var(--text-muted)]">{subtitle}</p>
          </div>
        </div>

        <h1 className="text-[1.25rem] font-semibold tracking-[-0.02em] text-[var(--text)] sm:text-[1.35rem]">
          {title}
        </h1>

        {error ? (
          <p className="mt-4 rounded-[var(--radius)] border border-[#f1c0c4] bg-[var(--accent-soft)] px-3 py-2.5 text-[13px] text-[var(--accent)]">
            {dict.login.invalidCreds}
          </p>
        ) : null}

        <form action={loginAction} className="mt-6">
          <input type="hidden" name="portal" value={portal} />
          <Field label={dict.common.username}>
            <Input
              name="username"
              required
              autoComplete="username"
              placeholder={portal === "admin" ? "admin" : dict.common.username}
            />
          </Field>
          <Field label={dict.common.password}>
            <Input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder={dict.common.password}
            />
          </Field>
          <LoginSubmitButton
            className="mt-1 w-full py-2.5"
            label={dict.common.signIn}
            pendingLabel={dict.toast.loading}
          />
        </form>

        <p className="mt-5 text-center text-[13px]">
          <a href="/login" className="font-medium text-[var(--text-muted)] hover:text-[var(--accent)]">
            {dict.login.backToChoice}
          </a>
        </p>
      </div>
    </div>
  );
}
