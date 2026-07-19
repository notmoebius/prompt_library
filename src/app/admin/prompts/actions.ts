"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createPrompt, deletePrompt, updatePrompt } from "@/lib/prompts-repository";

function parsePromptFormData(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim();
  const tagsRaw = String(formData.get("tags") ?? "");
  const published = formData.get("published") === "on";

  if (!title || !content || !categoryId) {
    throw new Error("Le titre, le contenu et la categorie sont obligatoires.");
  }

  const tags = tagsRaw
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  return { title, content, categoryId, tags, published };
}

export async function createPromptAction(formData: FormData) {
  await requireAdmin();
  const payload = parsePromptFormData(formData);
  await createPrompt(payload);
  revalidatePath("/prompts");
  revalidatePath("/admin/prompts");
  redirect("/admin/prompts");
}

export async function updatePromptAction(id: string, formData: FormData) {
  await requireAdmin();
  const payload = parsePromptFormData(formData);
  await updatePrompt(id, payload);
  revalidatePath("/prompts");
  revalidatePath("/admin/prompts");
  revalidatePath(`/prompts/${id}`);
  redirect("/admin/prompts");
}

export async function deletePromptAction(id: string) {
  await requireAdmin();
  await deletePrompt(id);
  revalidatePath("/prompts");
  revalidatePath("/admin/prompts");
}
