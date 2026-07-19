"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/lib/categories-repository";
import { toSlug } from "@/lib/slug";

function parseCategoryFormData(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) {
    throw new Error("Le nom de categorie est obligatoire.");
  }

  return {
    name,
    slug: toSlug(name),
    description: description || null,
  };
}

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const payload = parseCategoryFormData(formData);
  await createCategory(payload);
  revalidatePath("/");
  revalidatePath("/prompts");
  revalidatePath("/admin/prompts/new");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function updateCategoryAction(id: string, formData: FormData) {
  await requireAdmin();
  const payload = parseCategoryFormData(formData);
  await updateCategory(id, payload);
  revalidatePath("/");
  revalidatePath("/prompts");
  revalidatePath("/admin/prompts/new");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  await deleteCategory(id);
  revalidatePath("/");
  revalidatePath("/prompts");
  revalidatePath("/admin/prompts/new");
  revalidatePath("/admin/categories");
}
