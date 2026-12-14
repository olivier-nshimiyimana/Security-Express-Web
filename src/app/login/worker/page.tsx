import { LoginForm } from "@/components/login-form";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function WorkerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;
  const { locale, dict } = await getDictionary();
  return (
    <LoginForm
      title={dict.login.workerTitle}
      subtitle={dict.login.workerSubtitle}
      portal="worker"
      error={Boolean(query.error)}
      dict={dict}
      locale={locale}
    />
  );
}
