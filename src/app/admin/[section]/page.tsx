import { notFound } from "next/navigation";
import { AdminSection } from "@/features/admin/AdminSection";

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  switch (section) {
    case "participants":
    case "games":
    case "education":
    case "assessments":
    case "reports":
    case "settings":
      return <AdminSection section={section} />;
    default:
      notFound();
  }
}
