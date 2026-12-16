import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function LoginChooserPage() {
  const { locale, dict } = await getDictionary();

  return (
    <AuthShell
      brand={dict.brand}
      subtitle={dict.login.choosePortal}
      locale={locale}
      langLabels={dict.lang}
    >
      <div className="auth-options">
        <Link href="/login/admin" className="auth-option">
          <span className="auth-option-icon auth-option-icon-admin">AD</span>
          <span className="auth-option-copy">
            <span className="auth-option-title">{dict.login.adminCard}</span>
            <span className="auth-option-desc">{dict.login.adminCardDesc}</span>
          </span>
          <span className="auth-option-chevron" aria-hidden>
            ›
          </span>
        </Link>
        <Link href="/login/worker" className="auth-option">
          <span className="auth-option-icon auth-option-icon-worker">FW</span>
          <span className="auth-option-copy">
            <span className="auth-option-title">{dict.login.workerCard}</span>
            <span className="auth-option-desc">{dict.login.workerCardDesc}</span>
          </span>
          <span className="auth-option-chevron" aria-hidden>
            ›
          </span>
        </Link>
      </div>
    </AuthShell>
  );
}
