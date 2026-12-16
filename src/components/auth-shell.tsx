import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { Locale } from "@/i18n/config";

/**
 * Auth page layout matching mobile screenshot:
 * - Full-width red top margin line
 * - Language switcher top-right (outside the card)
 * - Single visible white login/portal card
 */
export function AuthShell({
  brand,
  subtitle,
  locale,
  langLabels,
  children,
}: {
  brand: string;
  subtitle: string;
  locale: Locale;
  langLabels: { fr: string; en: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="auth-stage">
      <div className="auth-top-accent" aria-hidden />

      <div className="auth-toolbar">
        <LanguageSwitcher locale={locale} labels={langLabels} />
      </div>

      <div className="auth-frame">
        <section className="auth-card">
          <header className="auth-brand">
            <span className="auth-mark">SE</span>
            <div className="auth-brand-copy">
              <h1 className="auth-title">{brand}</h1>
              <p className="auth-subtitle">{subtitle}</p>
            </div>
          </header>
          {children}
        </section>
      </div>
    </div>
  );
}
