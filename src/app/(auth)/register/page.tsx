import { redirect } from "next/navigation";
import { ROLE_HOME } from "@/lib/auth/routes";
import { getServerAuthContext } from "@/lib/auth/session";
import { RegisterForm } from "@/features/auth/RegisterForm";

export default async function RegisterPage() {
  const session = await getServerAuthContext();
  if (session) redirect(ROLE_HOME[session.role]);
  return <RegisterForm />;
}
