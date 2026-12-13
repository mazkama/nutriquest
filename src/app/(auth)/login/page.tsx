import { LoginForm } from "@/features/auth/LoginForm";
import { redirect } from "next/navigation";
import { ROLE_HOME } from "@/lib/auth/routes";
import { getServerAuthContext } from "@/lib/auth/session";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; status?: string }>;
}) {
  const session = await getServerAuthContext();
  if (session) redirect(ROLE_HOME[session.role]);
  const { redirectTo, status } = await searchParams;
  return <LoginForm redirectTo={redirectTo} status={status} />;
}
