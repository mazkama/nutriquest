import { AdminDashboard, type AdminTab } from "@/features/admin/AdminDashboard";
import { getServerAuthContext } from "@/lib/auth/session";
import { getFlowSettings } from "@/lib/db/settings";
import { getAdminCatalogAction, getAdminUsersAction, getStaffParticipantReportsAction } from "@/features/admin/actions";

export async function AdminSection({ section }: { section: AdminTab }) {
  const [actor, reports, users, catalog] = await Promise.all([
    getServerAuthContext(),
    section === "overview" || section === "participants" || section === "reports"
      ? getStaffParticipantReportsAction() : null,
    section === "participants" ? getAdminUsersAction() : null,
    section === "games" || section === "education" || section === "assessments"
      ? getAdminCatalogAction() : null,
  ]);
  const participants = reports?.rows ?? [];
  const message = (catalog && !catalog.ok ? catalog.message : undefined)
    ?? (users && !users.ok ? users.message : undefined);
  return <AdminDashboard key={section} activeTab={section} participants={participants} initialUsers={users?.data ?? []}
    catalog={catalog?.data} message={message} currentUserId={actor?.userId}
    flowSettings={section === "settings" && actor?.role === "admin" ? getFlowSettings() : undefined} />;
}
