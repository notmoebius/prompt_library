import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminEmails, isLocalPostgresMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  if (isLocalPostgresMode()) {
    const cookieStore = await cookies();
    const session = cookieStore.get("local_admin_session")?.value;
    const username = cookieStore.get("local_admin_username")?.value ?? "admin";

    if (session !== "1") {
      redirect("/login");
    }

    return { email: `${username}@local` };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const adminEmails = getAdminEmails();
  const email = user.email?.toLowerCase().trim();
  if (adminEmails.length > 0 && (!email || !adminEmails.includes(email))) {
    redirect("/prompts");
  }

  return user;
}
