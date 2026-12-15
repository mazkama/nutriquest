import { redirect } from "next/navigation";

/** The facilitator role was retired; old bookmarks land on the admin's participant monitor. */
export default function RetiredFacilitatorPage() {
  redirect("/admin/monitor");
}
