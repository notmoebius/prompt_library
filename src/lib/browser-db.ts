import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { CategoryItem } from "@/types/category";
import type { PromptItem } from "@/types/prompt";

type PromptRow = {
  id: string;
  title: string;
  content: string;
  category_id: string;
  tags: string[] | null;
  published: boolean;
  created_at: string;
  updated_at: string;
  categories?: { name: string } | Array<{ name: string }> | null;
};

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

function categoryNameFromRelation(categories: PromptRow["categories"]) {
  if (Array.isArray(categories)) return categories[0]?.name ?? "Sans categorie";
  return categories?.name ?? "Sans categorie";
}

export async function browserGetPublishedPrompts(): Promise<PromptItem[]> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .eq("published", true)
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as PromptRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    category: categoryNameFromRelation(row.categories),
    tags: row.tags ?? [],
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function browserGetPromptById(id: string): Promise<PromptItem | null> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  const row = data as PromptRow;
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    category: categoryNameFromRelation(row.categories),
    tags: row.tags ?? [],
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function browserGetAllPrompts(): Promise<PromptItem[]> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as PromptRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    category: categoryNameFromRelation(row.categories),
    tags: row.tags ?? [],
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function browserGetAllCategories(): Promise<CategoryItem[]> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw new Error(error.message);

  return ((data ?? []) as CategoryRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}
