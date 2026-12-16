import { AuthShell } from "@/components/auth-shell";
import { LoginSubmitButton } from "@/components/login-submit-button";
import { PasswordInput } from "@/components/password-input";
import { Field, Input } from "@/components/ui";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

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
    <AuthShell
      brand={dict.brand}
      subtitle={subtitle}
      locale={locale}
      langLabels={dict.lang}
    >
      <h2 className="auth-form-heading">{title}</h2>

      {error ? (
        <p className="auth-error">{dict.login.invalidCreds}</p>
      ) : null}

      {/* API route (not Server Action) — reliable on LAN IP as well as localhost */}
      <form action="/api/auth/login" method="post" className="auth-form">
        <input type="hidden" name="portal" value={portal} />
        <Field label={dict.common.username}>
          <Input
            name="username"
            required
            autoComplete="username"
            placeholder={dict.common.username}
          />
        </Field>
        <Field label={dict.common.password}>
          <PasswordInput
            name="password"
            required
            autoComplete="current-password"
            placeholder={dict.common.password}
            showLabel={dict.common.showPassword}
            hideLabel={dict.common.hidePassword}
          />
        </Field>
        <LoginSubmitButton
          className="auth-submit"
          label={dict.common.signIn}
          pendingLabel={dict.toast.loading}
        />
      </form>

      <p className="auth-back">
        <a href="/login">{dict.login.backToChoice}</a>
      </p>
    </AuthShell>
  );
}
