import { SessionShell } from "@/components/layout/SessionShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <SessionShell roles={["admin"]}>{children}</SessionShell>;
}
