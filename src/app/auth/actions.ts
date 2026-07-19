"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocalAdminCredentials, isLocalPostgresMode } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function loginAction(formData: FormData) {
  const usernameOrEmail = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (isLocalPostgresMode()) {
    const cookieStore = await cookies();
    const localAuth = getLocalAdminCredentials();
    const username = usernameOrEmail || localAuth.username;

    if (!localAuth.password) {
      redirect("/login?error=LOCAL_ADMIN_PASSWORD%20manquant%20dans%20.env.local");
    }

    if (password !== localAuth.password || username !== localAuth.username) {
      redirect("/login?error=Identifiants%20invalides");
    }

    cookieStore.set("local_admin_session", "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
    cookieStore.set("local_admin_username", username, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });

    redirect("/admin/prompts");
  }

  const email = usernameOrEmail;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/admin/prompts");
}

export async function logoutAction() {
  if (isLocalPostgresMode()) {
    const cookieStore = await cookies();
    cookieStore.delete("local_admin_session");
    cookieStore.delete("local_admin_username");
    redirect("/login");
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}
