import { SessionShell } from "@/components/layout/SessionShell";

export default function PlayerLayout({ children }: { children: React.ReactNode }) {
  return <SessionShell>{children}</SessionShell>;
}
