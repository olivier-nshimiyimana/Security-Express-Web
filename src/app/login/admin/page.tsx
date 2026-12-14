import { LoginForm } from "@/components/login-form";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const { locale, dict } = await getDictionary();
  return (
    <LoginForm
      title={dict.login.adminTitle}
      subtitle={dict.login.adminSubtitle}
      portal="admin"
      error={Boolean(query.error)}
      dict={dict}
      locale={locale}
    />
  );
}
