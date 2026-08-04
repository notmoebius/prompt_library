"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocalAdminCredentials, isLocalPostgresMode } from "@/lib/env";

export async function loginAction(formData: FormData) {
  const usernameOrEmail = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!isLocalPostgresMode()) {
    redirect("/login?error=Mode%20PostgreSQL%20requis");
  }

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

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("local_admin_session");
  cookieStore.delete("local_admin_username");
  redirect("/login");
}
