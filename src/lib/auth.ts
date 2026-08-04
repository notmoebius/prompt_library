import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLocalPostgresMode } from "@/lib/env";

export async function requireAdmin() {
  if (!isLocalPostgresMode()) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  const session = cookieStore.get("local_admin_session")?.value;
  const username = cookieStore.get("local_admin_username")?.value ?? "admin";

  if (session !== "1") {
    redirect("/login");
  }

  return { email: `${username}@local` };
}
