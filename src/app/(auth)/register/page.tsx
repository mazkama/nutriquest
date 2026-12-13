import { redirect } from "next/navigation";

// Participants now join with a code created by a facilitator (see /login), so self-registration is closed.
export default function RegisterPage() {
  redirect("/login");
}
