import type { PromptItem } from "@/types/prompt";
import type { PromptRow } from "@/lib/supa-types";
import { isLocalPostgresMode } from "@/lib/env";
import { getPostgresPool } from "@/lib/postgres";
import { formatSupabaseError } from "@/lib/supabase-error";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type PromptMutationInput = {
  title: string;
  content: string;
  categoryId: string;
  tags: string[];
  published: boolean;
};

type PublishedPromptFilters = {
  q?: string;
  category?: string;
};

function fromRow(row: PromptRow): PromptItem {
  const categoryName = Array.isArray(row.categories)
    ? row.categories[0]?.name
    : row.categories?.name;

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    category: categoryName ?? "Sans categorie",
    tags: row.tags ?? [],
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function fromLocalRow(row: {
  id: string;
  title: string;
  content: string;
  category_id: string;
  category_name: string;
  tags: string[] | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}): PromptItem {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    categoryId: row.category_id,
    category: row.category_name,
    tags: row.tags ?? [],
    published: row.published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getAllPrompts(): Promise<PromptItem[]> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query(
      "select p.*, c.name as category_name from prompts p join categories c on c.id = p.category_id order by p.updated_at desc",
    );
    return result.rows.map((row) => fromLocalRow(row));
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(formatSupabaseError("Failed to load prompts", error));
  }

  return (data ?? []).map((row) => fromRow(row as PromptRow));
}

export async function getPublishedPrompts(
  filters: PublishedPromptFilters = {},
): Promise<PromptItem[]> {
  const q = filters.q?.trim();
  const category = filters.category?.trim();

  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const whereParts = ["p.published = true"];
    const values: string[] = [];

    if (category) {
      values.push(category);
      whereParts.push(`c.name = $${values.length}`);
    }

    if (q) {
      values.push(`%${q}%`);
      whereParts.push(
        `(p.title ilike $${values.length} or p.content ilike $${values.length})`,
      );
    }

    const sql = `select p.*, c.name as category_name from prompts p join categories c on c.id = p.category_id where ${whereParts.join(
      " and ",
    )} order by p.updated_at desc`;
    const result = await pool.query(sql, values);
    return result.rows.map((row) => fromLocalRow(row));
  }

  const supabase = createSupabaseAdminClient();
  let query = supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .eq("published", true);

  if (category) {
    query = query.eq("categories.name", category);
  }

  if (q) {
    const escaped = q.replace(/,/g, " ");
    query = query.or(`title.ilike.%${escaped}%,content.ilike.%${escaped}%`);
  }

  const { data, error } = await query.order("updated_at", { ascending: false });

  if (error) {
    throw new Error(formatSupabaseError("Failed to load published prompts", error));
  }

  return (data ?? []).map((row) => fromRow(row as PromptRow));
}

export async function getPublishedPromptCategories(): Promise<string[]> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query(
      "select distinct c.name as category from prompts p join categories c on c.id = p.category_id where p.published = true order by c.name asc",
    );
    return result.rows
      .map((row) => String(row.category))
      .filter(Boolean);
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .select("name,prompts!inner(id)")
    .eq("prompts.published", true)
    .order("name", { ascending: true });

  if (error) {
    throw new Error(formatSupabaseError("Failed to load prompt categories", error));
  }

  const values = Array.from(
    new Set((data ?? []).map((item: { name: string }) => String(item.name)).filter(Boolean)),
  );

  return values;
}

export async function getPromptById(id: string): Promise<PromptItem | null> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    const result = await pool.query(
      "select p.*, c.name as category_name from prompts p join categories c on c.id = p.category_id where p.id = $1 limit 1",
      [id],
    );
    return result.rows[0] ? fromLocalRow(result.rows[0]) : null;
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("prompts")
    .select("id,title,content,category_id,tags,published,created_at,updated_at,categories(name)")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(formatSupabaseError("Failed to load prompt", error));
  }

  return data ? fromRow(data as PromptRow) : null;
}

export async function createPrompt(input: PromptMutationInput): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query(
      "insert into prompts (title, content, category_id, tags, published) values ($1, $2, $3, $4, $5)",
      [input.title, input.content, input.categoryId, input.tags, input.published],
    );
    return;
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("prompts").insert({
    title: input.title,
    content: input.content,
    category_id: input.categoryId,
    tags: input.tags,
    published: input.published,
  });

  if (error) {
    throw new Error(formatSupabaseError("Failed to create prompt", error));
  }
}

export async function updatePrompt(id: string, input: PromptMutationInput): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query(
      "update prompts set title = $1, content = $2, category_id = $3, tags = $4, published = $5, updated_at = now() where id = $6",
      [input.title, input.content, input.categoryId, input.tags, input.published, id],
    );
    return;
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("prompts")
    .update({
      title: input.title,
      content: input.content,
      category_id: input.categoryId,
      tags: input.tags,
      published: input.published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(formatSupabaseError("Failed to update prompt", error));
  }
}

export async function deletePrompt(id: string): Promise<void> {
  if (isLocalPostgresMode()) {
    const pool = getPostgresPool();
    await pool.query("delete from prompts where id = $1", [id]);
    return;
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("prompts").delete().eq("id", id);

  if (error) {
    throw new Error(formatSupabaseError("Failed to delete prompt", error));
  }
}
