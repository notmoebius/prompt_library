import type { CategoryItem } from "@/types/category";
import type { PromptItem } from "@/types/prompt";
import { getAllCategories as fetchAllCategories } from "@/lib/categories-repository";
import { getAllPrompts as fetchAllPrompts, getPromptById as fetchPromptById, getPublishedPrompts as fetchPublishedPrompts } from "@/lib/prompts-repository";

function toPromptItem(row: PromptItem): PromptItem {
  return row;
}

export async function browserGetPublishedPrompts(): Promise<PromptItem[]> {
  return (await fetchPublishedPrompts()).map(toPromptItem);
}

export async function browserGetPromptById(id: string): Promise<PromptItem | null> {
  return fetchPromptById(id);
}

export async function browserGetAllPrompts(): Promise<PromptItem[]> {
  return (await fetchAllPrompts()).map(toPromptItem);
}

export async function browserGetAllCategories(): Promise<CategoryItem[]> {
  return fetchAllCategories();
}
