import { SessionShell } from "@/components/layout/SessionShell";

export default function FacilitatorLayout({ children }: { children: React.ReactNode }) {
  return <SessionShell roles={["facilitator", "admin"]}>{children}</SessionShell>;
}
